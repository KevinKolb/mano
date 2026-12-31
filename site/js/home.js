// The storefront: the big map, and the seven stops dressed in their own years.
import { ATLASES, dollars } from "./catalog.js";
import { eraFor, loadFonts } from "./eras.js";
import { el } from "./dom.js";
import { loadGame } from "./game.js";
import { savedCode } from "./shop.js";
import { drawSheet } from "./sheet.js";

const atlas = ATLASES["new-orleans"];
document.getElementById("sheet").replaceChildren(drawSheet(atlas, { game: loadGame("new-orleans"), owned: Boolean(savedCode("new-orleans")), label: "Map of the New Orleans atlas" }).node);
document.querySelectorAll("[data-price]").forEach((node) => { node.textContent = dollars(atlas.price); });

const inOrder = [...atlas.stops].sort((a, b) => a.year - b.year);
loadFonts(...new Set(inOrder.map((stop) => eraFor(stop.year))));
document.getElementById("years").replaceChildren(...inOrder.map((stop) => el("li", { className: `${eraFor(stop.year).name} plate` },
  el("a", { href: `clue.html#${stop.key}` }, el("span", { className: "when" }, String(stop.year)), el("strong", {}, stop.title), el("span", { className: "hook" }, stop.hook),
    el("em", { className: "state" }, stop.key === atlas.free ? "Play it free" : "Sealed")))));
