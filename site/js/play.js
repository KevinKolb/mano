// One case, on clue.html#key. A sealed case shows its cover and how to buy the atlas.
import { ATLASES, gridOf } from "./catalog.js";
import { eraFor, loadFonts } from "./eras.js";
import { travel } from "./trip.js";
import { el, say, button, machine } from "./dom.js";
import { PUZZLES, sameEntry } from "./puzzles.js";
import { PENALTY, loadGame, saveGame, entryFor, penalties, caseTime, clockText, isClosed } from "./game.js";
import { loadStops, buyBox } from "./shop.js";
import { drawSheet } from "./sheet.js";
import { soundFor, playing } from "./sound.js";
import { makeWalk } from "./walk.js";

const ID = "new-orleans";
const atlas = ATLASES[ID];
const main = document.getElementById("case");
const clock = el("p", { role: "timer" });
const game = loadGame(ID);
const { stops, owned } = await loadStops(ID);
let ticking = null; // the case whose clock is running

const walk = makeWalk({ stops, covers: atlas.stops, city: atlas.name, solved: (key) => Boolean(game.log[key]?.parts[0]?.solved), onscreen: () => document.documentElement.dataset.stop });

// Players have to be there. "At home" is only for trying the free case before a trip, and for testing in the preview.
const homeAllowed = (key) => key === atlas.free || Boolean(document.querySelector('meta[name="preview"]'));

const save = () => saveGame(ID, game);
const paragraphs = (texts) => texts.map((text) => el("p", {}, text));

function open() {
  const key = atlas.stops.some((stop) => stop.key === location.hash.slice(1)) ? location.hash.slice(1) : atlas.free;
  const number = atlas.stops.findIndex((stop) => stop.key === key) + 1;
  const cover = atlas.stops[number - 1];
  const era = eraFor(cover.year);
  loadFonts(era);
  document.documentElement.className = era.name;
  document.documentElement.dataset.stop = key;
  document.title = `${cover.title} | The Murder Atlas: New Orleans`;
  ticking = null;
  document.getElementById("machine").replaceChildren(
    el("p", { className: "set" }, "Time machine set to ", el("b", {}, String(cover.year))), clock,
    el("a", { href: atlas.page }, `Return to ${new Date().getFullYear()}`));
  clock.replaceChildren();
  travel(cover.year, walk.on() && playing());
  if (stops[key]) showCase(stops[key], key, number);
  else { showSealed(cover, number); soundFor(null, false, walk.on()); }
  // The bookstore's list for this stop, when its script is on the page.
  const books = document.getElementById("books");
  books.replaceChildren();
  window.showBooks?.(key);
  scrollTo(0, 0);
}

const folio = (number, cover) => el("p", { className: "folio" }, el("span", {}, `Stop ${number} of ${atlas.stops.length}`), el("span", {}, `Sheet square ${gridOf(atlas, cover.spot)}`));

/* ---------- A sealed case ---------- */

function showSealed(cover, number) {
  main.replaceChildren(
    el("section", { className: "sealed-case" },
      el("div", { className: "sealed-text" }, folio(number, cover),
        el("p", { className: "when" }, String(cover.year)),
        el("h1", {}, cover.title),
        el("p", { className: "lede" }, cover.hook),
        el("p", {}, `This case is sealed. You can see it’s in the ${cover.area === "Off Canal Street" ? "block off Canal Street" : cover.area} part of the map. The atlas has the exact spot, the file and the puzzles.`),
        el("div", { className: "actions" }, el("a", { className: "button quiet", href: `#${atlas.free}` }, "Play the free case"), el("a", { className: "button quiet", href: atlas.page }, "Back to the map"))),
      buyBox(ID)),
    el("section", { className: "wide" }, drawSheet(atlas, { game, owned, here: cover.key, label: "Where this case is" }).node));
}

/* ---------- An open case ---------- */

function showCase(stop, key, number) {
  const cover = atlas.stops[number - 1];
  const entry = entryFor(game, key, stop.parts.length);
  const atHome = () => game.home && homeAllowed(key);
  if (!entry.closed) ticking = entry;

  // What the investigator says about an answer, in the words of the stop's own year.
  const talk = { unfinished: "You’re not finished.", again: "You gave me that already.", wrong: "That’s not it.", ...stop.talk };

  const lead = el("div", { className: "lead" });
  const drawLead = () => {
    if (!stop.lead) return lead.remove();
    const { img, alt, caption } = (entry.parts[0].solved && stop.lead.solved) || stop.lead;
    const picture = el("img", { src: img, alt });
    lead.replaceChildren(el("figure", { className: stop.lead.document ? "document" : "" },
      stop.lead.document ? el("a", { href: img, target: "_blank", rel: "noopener" }, picture) : picture, el("figcaption", {}, caption)));
  };
  drawLead();

  const parts = el("section", { className: "parts" }, el("h2", {}, stop.parts.length > 1 ? `Work the case in ${{ 2: "two", 3: "three" }[stop.parts.length]} parts` : "Work the case"));
  const closing = el("section", { className: "closing", ariaLive: "polite" });
  const sections = stop.parts.map((part, i) => partSection(part, entry.parts[i], i));

  function refresh(moved) {
    save();
    drawLead();
    soundFor(stop.sound, entry.parts[0].solved, walk.on());
    const next = entry.parts.findIndex((part) => !part.solved);
    sections.forEach((section, i) => section.show(next < 0 || i <= next));
    if (next < 0 && !entry.closed) { entry.closed = true; ticking = null; save(); }
    if (entry.closed) drawClosing(closing, stop, key, entry);
    tick();
    if (moved) (next < 0 ? closing : sections[next].node).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  function partSection(part, log, i) {
    const lock = PUZZLES[part.kind](part);
    const result = el("div", { className: "result", ariaLive: "polite" });
    const field = el("div", { className: "onsite" });
    const send = el("button", { type: "submit", className: "button" }, "Check it");
    const hint = button(`Ask the time machine for a hint, adds ${PENALTY.hint} min`, () => { log.hint = true; draw(); }, true);
    const giveUp = button(`Give up and see the answer, adds ${PENALTY.reveal} min`, () => { log.revealed = log.solved = true; draw(); refresh(); }, true);
    const missing = button("The sign is gone or blocked", () => { log.missing = true; draw(); }, true);
    const onward = button(i + 1 < stop.parts.length ? `Go to part ${i + 2}` : "Close the case", () => refresh(true));
    const form = el("form", { className: "puzzle", noValidate: true, autocomplete: "off", onsubmit: check }, lock.node, send);

    function check(event) {
      event.preventDefault();
      if (log.solved) return;
      const attempt = lock.read();
      if (attempt === null) return draw(say([talk.unfinished, "Fill in every part first. Nothing added."]));
      if (sameEntry(attempt, part.answer)) { log.solved = true; draw(); return refresh(); }
      // The same wrong answer twice only costs once.
      if (log.wrong.some((old) => sameEntry(old, attempt))) return draw(say([talk.again, "Nothing added."]));
      log.wrong.push(attempt);
      draw(say([talk.wrong, `${lock.grade ? `${lock.grade(attempt)} ` : ""}${PENALTY.wrong} minutes added.`]));
    }

    function draw(note) {
      save();
      if (log.solved) lock.finish(part.answer);
      const away = atHome() || log.missing;
      send.hidden = hint.hidden = giveUp.hidden = log.solved;
      hint.hidden ||= log.hint;
      missing.hidden = !part.onsite || log.solved || away;
      onward.hidden = !log.solved || entry.closed;
      // Players at home can't see the real thing, so they get it in words.
      field.replaceChildren(...(part.onsite && !log.solved && away ? [machine(`${atHome() ? "What you’d see there." : "What it said."} ${part.onsite}`)] : []));
      result.replaceChildren(...[note, log.hint && !log.solved && machine(part.nudge.join(" ")), log.solved && say(part.after)].filter(Boolean));
      tick();
    }

    const body = el("div", { className: "part-body" }, el("p", { className: "ask" }, part.ask), machine(part.machine), field, form, result, el("div", { className: "actions" }, onward, hint, giveUp, missing));
    const shut = el("p", { className: "shut" }, "Opens when you’ve solved the part before it.");
    const node = el("section", { className: "part" }, el("h3", {}, el("span", { className: "number" }, String(i + 1)), part.title), body, shut);
    draw();
    return { node, draw, show(visible) { body.hidden = !visible; shut.hidden = visible; node.classList.toggle("locked", !visible); } };
  }

  parts.append(...sections.map((section) => section.node));

  const place = (home, text) => el("label", {}, el("input", { type: "radio", name: "where", checked: Boolean(game.home) === home, onchange: () => { game.home = home; sections.forEach((section) => section.draw()); } }), el("span", {}, text));
  const where = el("section", { className: "getting-there console" },
    el("div", {}, el("h2", {}, "Getting there"), el("p", {}, stop.directions),
      el("div", { className: "actions" },
        el("a", { className: "button quiet", target: "_blank", rel: "noopener", href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(stop.destination)}` }, "Open in Google Maps"),
        el("a", { className: "button quiet", href: atlas.page }, "See the whole sheet"))),
    walk.box(),
    homeAllowed(key) && el("fieldset", { className: "piles" }, el("legend", {}, "Where are you working from?"), place(false, "I’m standing there"), place(true, "At home"),
      el("p", {}, key === atlas.free ? "Trying it before your trip? The time machine will tell you what the signs say. The other six cases need you there." : "Only in this preview, for testing. On the real site, this case needs you there.")));

  main.replaceChildren(
    el("section", { className: "opening" },
      el("header", { className: "label" },
        el("div", { className: "where" }, el("p", {}, "LA, New Orleans"), el("p", { className: "when" }, stop.date)),
        el("h1", {}, stop.title),
        el("p", { className: "victim" }, el("b", {}, "×"), ` ${stop.victims}`),
        el("dl", {}, stop.label.map(([term, text]) => el("div", {}, el("dt", {}, term), el("dd", {}, text)))),
        el("address", {}, stop.address)),
      lead,
      el("div", { className: "story" }, folio(number, cover), paragraphs(stop.story))),
    where,
    stop.exhibits.length ? el("section", { className: "exhibits" }, el("h2", {}, "The evidence"), el("div", { className: "wall" }, stop.exhibits.map(exhibit))) : "",
    parts, closing);
  refresh();
}

function exhibit({ name, kind, head, text = [], rows, img, alt, caption, pins, key }) {
  const picture = img && el("div", { className: "picture" }, el("img", { src: img, alt, loading: "lazy" }),
    pins?.map(([mark, x, y]) => el("span", { className: mark === "×" ? "pin kill" : "pin", style: `left:${x}%;top:${y}%`, ariaHidden: "true" }, mark)));
  return el("figure", { className: `exhibit ${kind}` },
    el("p", { className: "tag" }, name), picture, head && el("h3", {}, head), paragraphs(text),
    rows && el("dl", {}, rows.map(([term, amount]) => el("div", {}, el("dt", {}, term), el("dd", {}, amount)))),
    key && el("ol", { className: "key" }, key.map(([mark, title, note]) => el("li", {}, el("b", {}, mark), " ", el("strong", {}, title), ` ${note}`))),
    el("figcaption", {}, caption));
}

function drawClosing(node, stop, key, entry) {
  const { head, text, machine: later, img, alt } = stop.closing;
  const added = penalties(entry);
  const index = atlas.stops.findIndex((other) => other.key === key);
  const after = [...atlas.stops.slice(index + 1), ...atlas.stops.slice(0, index)].find((other) => !isClosed(game, other.key));
  const onward = [];
  if (!owned) {
    onward.push(el("div", { className: "offer" }, el("div", {},
      el("h2", {}, game.home ? "Six more cases where that came from" : "Six more cases, and you’re already standing there"),
      el("p", {}, `The next one is 0.1 mile away: ${atlas.stops[1].title}, ${atlas.stops[1].year}. ${atlas.stops[1].hook}`),
      el("a", { href: atlas.page }, "See all seven on the map")), buyBox(ID)));
  } else if (after) {
    onward.push(el("div", { className: "actions" }, el("a", { className: "button", href: `#${after.key}` }, `Next: ${after.title}, ${after.year}`), el("a", { className: "button quiet", href: atlas.page }, "Back to the map")));
  } else onward.push(el("div", { className: "actions" }, el("a", { className: "button", href: `${atlas.page}#result` }, "See your time and rank")));
  node.replaceChildren(el("div", { className: "verdict" }, img && el("img", { src: img, alt, loading: "lazy" }),
    el("div", {}, el("p", { className: "stamp" }, "Case closed"), el("h2", {}, head), el("p", {}, text), machine(later),
      el("p", { className: "time" }, `Your time: ${clockText(caseTime(entry))}`, added ? `, with ${added} minutes added` : ""))), ...onward);
}

/* ---------- The clock: runs only while an unsolved case is open on screen ---------- */

function tick() { clock.replaceChildren(...(ticking ? ["Time on this case ", el("b", {}, clockText(caseTime(ticking)))] : [])); }
setInterval(() => {
  if (!ticking || document.hidden) return;
  ticking.ms += 1000;
  save();
  tick();
}, 1000);

addEventListener("hashchange", open);
open();
