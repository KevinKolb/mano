// The home page: one plate for each era, dressed in its own look. They are samples, not links, so nobody lands in a city by accident.
import { eraFor, loadFonts } from "./eras.js";
import { el } from "./dom.js";

const years = [1834, 1883, 1890, 1900, 1918, 1927, 2006];
loadFonts(...new Set(years.map(eraFor)));
document.getElementById("years").replaceChildren(...years.map((year) => el("li", { className: `${eraFor(year).name} plate` },
  el("div", {}, el("span", { className: "when" }, String(year)), el("strong", {}, eraFor(year).title)))));
