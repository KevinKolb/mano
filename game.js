// Runs the hunt: clue.html
//
// briefing -> map -> (find a stop -> clue) for every stop, in any order -> verdict
//
// The game is saved on the player's own phone, so a team can close the page and come back.
// clue.html#hennessy opens the way to that stop, once the clock is running.
const PENALTY = { hint: 2, wrong: 5, reveal: 10 }; // minutes
const RANKS = [[7, "Chief"], [5, "Captain"], [3, "Detective"], [0, "Patrol officer"]]; // clean answers needed

const names = Object.keys(CASES);
const saveKey = "murder-atlas-map-2";
const freshEntry = () => ({ wrong: [], hint: false, revealed: false, missing: false, solved: false });
let game = load();

/* ---------- Saving and the clock ---------- */

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved) return null;
    // Stops may have been added or archived since the game was saved.
    saved.log = Object.fromEntries(names.map((name) => [name, saved.log[name] || freshEntry()]));
    if (saved.stop && !CASES[saved.stop]) Object.assign(saved, { stop: null, screen: saved.screen === "verdict" ? "verdict" : "map" });
    return saved;
  } catch { return null; }
}

// Private browsing can refuse storage. The game still works until the page is closed.
function save() {
  try {
    if (game) localStorage.setItem(saveKey, JSON.stringify(game));
    else localStorage.removeItem(saveKey);
  } catch {}
}

function newGame(team, atHome) {
  return {
    team, atHome,
    screen: "map",       // map, walk, clue or verdict
    stop: null,          // the name of the case they are on
    log: Object.fromEntries(names.map((name) => [name, freshEntry()])),
    walked: 0,           // milliseconds on the clock before it was last started
    since: Date.now(),   // when the clock was last started, or null while it is stopped
  };
}

const played = () => game.walked + (game.since ? Date.now() - game.since : 0);
const entries = () => Object.values(game.log);
const solved = () => names.filter((name) => game.log[name].solved);
const penalties = () => entries().reduce((total, entry) => total + entry.wrong.length * PENALTY.wrong
  + (entry.hint ? PENALTY.hint : 0) + (entry.revealed ? PENALTY.reveal : 0), 0);
const totalTime = () => played() + penalties() * 60000;
const cleanAnswers = () => entries().filter((entry) => entry.solved && !entry.wrong.length && !entry.hint && !entry.revealed && !entry.missing).length;

function stopClock() {
  game.walked = played();
  game.since = null;
}

function clockText(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  const pad = (number) => String(number).padStart(2, "0");
  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}

/* ---------- Building blocks ---------- */

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function button(text, onclick, quiet) {
  return element("button", { type: "button", className: quiet ? "button quiet" : "button", onclick }, text);
}

const message = ([bold, rest]) => element("p", {}, element("strong", {}, bold), " " + rest);

function caseFile() {
  const found = solved().sort((a, b) => CASES[a].year - CASES[b].year).map((name) => element("li", {}, element("strong", {}, `${CASES[name].year}. `), CASES[name].evidence));
  return found.length ? element("ul", { className: "evidence" }, ...found) : element("p", {}, "Nothing in it yet. Every case you solve adds a line.");
}

function go(screen, stop = game.stop) {
  Object.assign(game, { screen, stop });
  render();
}

// Puts a screen on the page. `picture` goes on the left, `text` on the right, `below` in the white band.
function show(picture, text, below) {
  const words = element("div", { className: "hero-text" }, ...text);
  document.getElementById("clue").replaceChildren(picture, words);
  document.getElementById("below").replaceChildren(...below);
  document.getElementById("below").hidden = !below.length;
  showBooks(game?.screen === "clue" ? game.stop : null); // books.js
  tick();
  scrollTo(0, 0);
  const heading = words.querySelector("h1");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function tick() {
  document.getElementById("progress").textContent = game ? `${solved().length} of ${names.length} solved` : "";
  document.getElementById("time").textContent = game ? clockText(totalTime()) : "";
  document.getElementById("break").hidden = !game?.since;
}

function render() {
  save();
  if (!game) showBriefing();
  else if (game.screen === "verdict") showVerdict();
  else if (!game.since) showBreak();
  else if (game.screen === "walk") showWalk();
  else if (game.screen === "clue") showClue();
  else showMap();
}

// Pins and list links lead to #name. The address is cleared afterward so the same pin works twice.
function followAddress() {
  const name = location.hash.slice(1);
  if (!game || !Object.hasOwn(CASES, name)) return false;
  history.replaceState(null, "", "#");
  if (game.since && game.screen !== "verdict") go(game.log[name].solved ? "clue" : "walk", name);
  return true;
}

/* ---------- Screens ---------- */

function showBriefing() {
  const team = element("input", { id: "team", maxLength: 40, autocomplete: "off", placeholder: "The Night Watch" });
  const place = (value, text, checked) => element("label", { className: "pick" },
    element("input", { type: "radio", name: "where", value, checked }), text);
  const where = element("div", { className: "choices" }, place("street", "Around the city", true), place("home", "At home", false));
  const start = () => {
    game = newGame(team.value.trim() || team.placeholder, where.querySelector("input:checked").value === "home");
    if (!followAddress()) render();
  };
  team.addEventListener("keydown", (event) => { if (event.key === "Enter") start(); });

  const rule = (title, text) => element("div", {}, element("h3", {}, title), element("p", {}, text));
  show(element("div", { className: "still" }, drawMap()), [
    element("h1", {}, "Here’s the job"),
    element("p", { className: "lede" }, `Seven stops across New Orleans, each one a real killing, and some of them cold cases. I can give you the file, but you’ll need something that’s really there to solve it. The numbers follow the easiest walk, about ${ROUTE.miles} or ${ROUTE.time} on foot. Take them in any order you like.`),
    element("div", { className: "briefing" },
      element("label", { htmlFor: "team" }, "What do I call your team?"), team,
      element("fieldset", {}, element("legend", {}, "Where are you working from?"), where),
      button("Start the clock", start)),
  ], [
    element("h2", {}, "Before you go"),
    element("div", { className: "points" },
      rule("Lowest time wins", "The clock runs until you close your last case. Race another team or your own best."),
      rule(`Hint, ${PENALTY.hint} minutes`, "I’ll point you the right way once on each case, if you ask."),
      rule(`Wrong answer, ${PENALTY.wrong} minutes`, "Talk it over with your team before you bring it to me."),
      rule(`Give up, ${PENALTY.reveal} minutes`, "I’ll tell you the answer and you move on."),
      rule("Gone or blocked? No minutes", "If what you need is missing or blocked, I’ll tell you what it said. The case won’t count as clean."),
      rule("Take a break", "Stop the clock for lunch, or until tomorrow. Never drive to save time."),
      rule("Fill the case file", "Each case you solve adds a line. Get me all seven and we’re done.")),
  ]);
}

function showMap() {
  const done = solved();
  const list = element("ol", { className: "stops" }, ...names.map((name) => element("li", {},
    element("a", { href: `#${name}` }, CASES[name].title),
    ` ${game.log[name].solved ? "Solved" : CASES[name].year}`)));
  const end = done.length ? [element("div", { className: "actions" }, button("End the hunt here", () => { stopClock(); go("verdict"); }, true))] : [];
  show(drawMap(done), [
    element("h1", {}, done.length ? "Where to next?" : "Where do you want to start?"),
    element("p", { className: "lede" }, `Tap a number on the map, or choose from the list.${game.atHome ? "" : ` In order, it’s about ${ROUTE.miles}, or ${ROUTE.time} of walking.`}`),
    list, ...end,
  ], [element("h2", {}, "Case file"), caseFile(), startOver()]);
}

function showWalk() {
  const stop = CASES[game.stop];
  const actions = element("div", { className: "actions" }, button(game.atHome ? "Go there" : "We’re here", () => go("clue")));
  if (!game.atHome) {
    actions.append(element("a", {
      className: "button quiet", target: "_blank", rel: "noopener",
      href: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(stop.destination),
    }, "Open in Google Maps"));
  }
  actions.append(button("Pick another stop", () => go("map"), true));
  show(drawMap(solved(), game.stop), [
    element("p", { className: "place" }, `Stop ${names.indexOf(game.stop) + 1}, ${stop.year}`),
    element("h1", {}, stop.title),
    element("p", { className: "lede" }, stop.directions),
    actions,
  ], []);
}

function showClue() {
  const stop = CASES[game.stop];
  const entry = game.log[game.stop];
  const result = element("div", { className: "result", ariaLive: "polite" });

  const lock = PUZZLES[stop.puzzle.kind](stop.puzzle);

  function check(event) {
    event.preventDefault();
    if (entry.solved) return;
    const attempt = lock.read();
    if (attempt === null) return update(message(["You’re not finished.", "Fill in every part first. Nothing added."]));
    if (sameEntry(attempt, stop.puzzle.answer)) entry.solved = true;
    // The same wrong answer twice only costs once.
    else if (entry.wrong.some((old) => sameEntry(old, attempt))) return update(message(["You gave me that already.", "Nothing added."]));
    else entry.wrong.push(attempt);
    update(!entry.solved && message(["That’s not it.", `${PENALTY.wrong} minutes added.`]));
  }

  const send = element("button", { type: "submit", className: "button" }, "Check it");
  const form = element("form", { className: "puzzle", onsubmit: check, noValidate: true, autocomplete: "off" }, lock.node, send);
  const missing = button("It’s gone or blocked", () => { entry.missing = true; update(); }, true);
  const field = element("div", { className: "onsite" });

  const hint = button(`Hint, adds ${PENALTY.hint} min`, () => { entry.hint = true; update(); }, true);
  const giveUp = button(`Give up, adds ${PENALTY.reveal} min`, () => { entry.revealed = entry.solved = true; update(); }, true);
  const file = element("div");
  const picture = element("figure", { className: "door" });

  // A stop with a caption shows a document: it opens full size, and can change once the case is solved.
  function drawPicture() {
    const after = entry.solved && stop.solvedImage;
    const src = after || stop.image;
    if (picture.dataset.src === src) return;
    picture.dataset.src = src;
    const image = element("img", { src, alt: after ? stop.solvedAlt : stop.alt });
    if (!stop.caption) return picture.replaceChildren(image);
    picture.classList.add("document");
    picture.replaceChildren(
      element("a", { href: src, target: "_blank", rel: "noopener" }, image),
      element("figcaption", {}, after ? stop.solvedCaption : stop.caption, " Tap it to read it full size."));
  }

  function update(note) {
    const finished = solved().length === names.length;
    if (finished && game.since) stopClock();
    save();
    if (entry.solved) lock.finish(stop.puzzle.answer);
    send.hidden = entry.solved;
    missing.hidden = entry.solved || entry.missing || game.atHome;
    // Players at home can't see the real thing, so they get it in words.
    const told = !entry.solved && (game.atHome || entry.missing);
    field.replaceChildren(...(told ? [message([game.atHome ? "What you’d see there." : "What it said.", stop.puzzle.onsite])] : []));
    hint.hidden = entry.hint || entry.solved;
    giveUp.hidden = entry.solved;
    result.replaceChildren(...[note, entry.hint && !entry.solved && message(stop.nudge)].filter(Boolean));
    if (entry.solved) {
      result.append(message(stop.solved),
        finished ? button("See your time", () => go("verdict")) : button("Back to the map", () => go("map")));
    }
    file.replaceChildren(caseFile());
    drawPicture();
    tick();
  }

  show(picture, [
    element("h1", {}, stop.question),
    element("p", { className: "place" }, stop.place),
    element("p", { className: "lede" }, stop.story),
    element("p", { className: "ask" }, stop.puzzle.ask),
    field, form, result, element("div", { className: "actions" }, hint, giveUp, missing),
  ], [element("h2", {}, "Case file"), file]);
  update();
}

function showBreak() {
  // The clock also stops on the last answer, before the verdict is opened.
  if (solved().length === names.length) return showClue();
  show(element("div", { className: "still" }, drawMap(solved(), game.screen === "map" ? null : game.stop)), [
    element("h1", {}, "The clock is stopped"),
    element("p", { className: "lede" }, "Your notes are saved on this phone. Cold cases can wait."),
    element("div", { className: "actions" }, button("Start the clock again", () => { game.since = Date.now(); render(); })),
  ], []);
}

function showVerdict() {
  const done = solved().length;
  const clean = cleanAnswers();
  const rank = RANKS.find(([needed]) => clean >= needed)[1];
  const result = `${game.team} solved ${solved().length} of ${names.length} New Orleans murders in ${clockText(totalTime())}, ${clean} of them clean. Rank: ${rank}.`;
  const copy = button("Copy our result", async () => {
    try { await navigator.clipboard.writeText(`${result} Murder Atlas: New Orleans`); copy.textContent = "Copied"; }
    catch { copy.textContent = "Couldn’t copy. Take a screenshot"; }
  });
  const figure = (label, value) => element("div", {}, element("dt", {}, label), element("dd", {}, value));
  show(element("div", { className: "still" }, drawMap(solved())), [
    element("p", { className: "place" }, done === names.length ? `Good work, ${game.team}. That’s all seven` : `${game.team}, here’s where you got to`),
    element("h1", {}, clockText(totalTime())),
    element("dl", { className: "score" },
      figure("Cases solved", `${solved().length} of ${names.length}`),
      figure("Solved clean", `${clean} of ${names.length}`),
      figure("Minutes added", String(penalties())),
      figure("Rank", rank)),
    element("div", { className: "actions" }, copy, element("a", { className: "button quiet", href: "index.html" }, "Back to the cover")),
  ], [element("h2", {}, "What goes in the file"), caseFile(), startOver()]);
}

function startOver() {
  let sure = false;
  const again = button("Start over", () => {
    if (sure) { game = null; render(); return; }
    sure = true;
    again.textContent = "Tap again to erase this game";
  }, true);
  return element("div", { className: "actions" }, again);
}

document.getElementById("break").addEventListener("click", () => { stopClock(); render(); });
setInterval(tick, 1000);
addEventListener("hashchange", followAddress);
if (!followAddress()) render();
else if (!game.since || game.screen === "verdict") render();
