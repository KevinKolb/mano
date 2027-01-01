// The atlas's own page: the sheet, the index of stops, the way to buy it, and the result.
import { ATLASES, PHONES, SELLING, gridOf } from "./catalog.js";
import { eraFor, loadFonts } from "./eras.js";
import { el, button } from "./dom.js";
import { loadGame, clearGame, isClosed, isClean, caseTime, penalties, clockText } from "./game.js";
import { loadStops, buyBox, finishPurchase, savedCode, groupOf, shareButton, isBought, joinGroup } from "./shop.js";
import { drawSheet } from "./sheet.js";
import { makeWalk } from "./walk.js";

const ID = "new-orleans";
const atlas = ATLASES[ID];
const game = loadGame(ID);
const bought = await finishPurchase(ID);
const { stops, owned } = await loadStops(ID);
const put = (id, ...nodes) => document.getElementById(id).replaceChildren(...nodes);

if (bought?.code) {
  const note = el("div", { className: "joining" });
  put("welcome", el("h2", {}, "It’s yours. Here’s your code"), el("p", { className: "access" }, bought.code),
    el("p", {}, `It opens all seven cases on up to ${PHONES} phones, yours included. Buying didn’t use one up, so open it on the phone you’ll walk with. The code is on your Stripe receipt too.`),
    el("div", { className: "actions" }, button("Open it on this phone", () => joinGroup(ID, { session: bought.session }, note)), shareButton(ID, bought.code)), note);
}
if (bought?.error) put("welcome", el("h2", {}, "I couldn’t open it yet"), el("p", {}, `${bought.error} If you’ve paid, use the code on your Stripe receipt below.`));

const { node, locate } = drawSheet(atlas, { game, owned, label: "Map of all seven stops" });
const said = el("p", { role: "status" });
put("sheet", node, el("div", { className: "under" },
  el("p", { className: "legend" }, el("span", { className: "pin open" }, "1"), " Open ", ...(owned ? [] : [el("span", { className: "pin sealed" }, "2"), " Sealed "]), el("span", { className: "pin closed" }, owned ? "2" : "3"), " Case closed"),
  button("Find me on the map", async () => { said.textContent = "Finding you…"; said.textContent = await locate(); }, true), said));

const walkBox = makeWalk({ stops, covers: atlas.stops, city: atlas.name, solved: (key) => Boolean(game.log[key]?.parts[0]?.solved) }).box();
put("walk", el("h2", {}, "Your time machine"), el("p", {}, "It’s your phone, and nobody else can see it. Pick a stop and it takes you to that year."), walkBox);
if (location.hash === "#walk") requestAnimationFrame(() => document.getElementById("walk").scrollIntoView());

loadFonts(...new Set(atlas.stops.map((stop) => eraFor(stop.year))));
put("index", ...atlas.stops.map((stop, i) => {
  const free = stop.key === atlas.free;
  const state = isClosed(game, stop.key) ? "Case closed" : owned ? "Open" : free ? "Play it free" : "Sealed";
  return el("li", { className: `${eraFor(stop.year).name} plate` }, el("a", { href: `clue.html#${stop.key}` },
    el("span", { className: "when" }, String(stop.year)), el("strong", {}, stop.title), el("span", { className: "hook" }, stop.hook),
    el("span", { className: "facts" }, `Stop ${i + 1}, ${stop.area}, square ${gridOf(atlas, stop.spot)}`), el("em", { className: "state" }, state)));
}));

document.getElementById("buy").hidden = !SELLING;
const count = el("p", { className: "count" });
if (SELLING && owned && isBought(savedCode(ID))) groupOf(ID).then((group) => { if (group) count.textContent = `${group.used} of ${PHONES} phones opened`; });
if (!SELLING) put("buy");
else if (owned && !isBought(savedCode(ID))) put("buy", el("div", { className: "buy" }, el("h2", {}, "Open for testing"), el("p", {}, "You used a test code, so all seven cases are open on this phone. It stops working when sales start.")));
else if (owned) put("buy", el("div", { className: "buy" }, el("h2", {}, "You own this edition"), el("p", { className: "access" }, savedCode(ID)),
  el("p", {}, `This code opens it on up to ${PHONES} phones, yours included. Everyone plays their own game.`), count, shareButton(ID, savedCode(ID))));
else put("buy", buyBox(ID));

const closed = atlas.stops.filter((stop) => isClosed(game, stop.key) && stops[stop.key]);
if (closed.length) {
  const entries = closed.map((stop) => game.log[stop.key]);
  const clean = entries.filter(isClean).length;
  const time = clockText(entries.reduce((total, entry) => total + caseTime(entry), 0));
  const rank = atlas.ranks.find(([needed]) => clean >= needed)[1];
  const all = closed.length === atlas.stops.length;
  const result = `We closed ${closed.length} of ${atlas.stops.length} New Orleans murders in ${time}, ${clean} of them clean. Rank: ${rank}. The Murder Atlas: New Orleans`;
  const copy = button("Copy our result", async () => {
    try { await navigator.clipboard.writeText(result); copy.textContent = "Copied"; } catch { copy.textContent = "Couldn’t copy. Take a screenshot"; }
  });
  let sure = false;
  const again = button("Start over", () => { if (sure) { clearGame(ID); location.reload(); } sure = true; again.textContent = "Tap again to erase your game"; }, true);
  const figure = (term, text) => el("div", {}, el("dt", {}, term), el("dd", {}, text));
  put("result", el("h2", {}, all ? "Good work. That’s all seven" : "Your case file"),
    el("dl", { className: "figures" }, figure("Your time", time), figure("Cases closed", `${closed.length} of ${atlas.stops.length}`), figure("Closed clean", String(clean)), figure("Minutes added", String(entries.reduce((total, entry) => total + penalties(entry), 0))), ...(all ? [figure("Rank", rank)] : [])),
    el("ol", { className: "file" }, closed.sort((a, b) => a.year - b.year).map((stop) => el("li", {}, el("b", {}, String(stop.year)), ` ${stops[stop.key].evidence}`))),
    el("div", { className: "actions" }, copy, again));
  document.getElementById("result").hidden = false;
  if (location.hash === "#result") document.getElementById("result").scrollIntoView();
}
