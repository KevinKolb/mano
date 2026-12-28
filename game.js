// Runs a case from briefing to verdict: clue.html#hennessy
//
// briefing -> (walk -> clue) for every stop -> verdict
//
// The game is saved on the player's own phone, so a team can close the page and come back.
const PENALTY = { hint: 2, wrong: 5, reveal: 10 }; // minutes
const RANKS = [[6, "Chief"], [4, "Captain"], [2, "Detective"], [0, "Patrol officer"]]; // clean answers needed

const caseName = location.hash.match(/^#([a-z]+)/)?.[1];
const name = Object.hasOwn(CASES, caseName ?? "") ? caseName : Object.keys(CASES)[0];
const mystery = CASES[name];
const stops = mystery.clues;
const saveKey = `murder-atlas-${name}-1`;
let game = load();

/* ---------- Saving and the clock ---------- */

function load() {
  try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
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
    screen: "walk",      // walk, clue or verdict
    stop: 1,
    log: stops.map(() => ({ wrong: [], hint: false, revealed: false, solved: false })),
    walked: 0,           // milliseconds on the clock before it was last started
    since: Date.now(),   // when the clock was last started, or null while it is stopped
  };
}

const played = () => game.walked + (game.since ? Date.now() - game.since : 0);
const penalties = () => game.log.reduce((total, entry) => total + entry.wrong.length * PENALTY.wrong
  + (entry.hint ? PENALTY.hint : 0) + (entry.revealed ? PENALTY.reveal : 0), 0);
const totalTime = () => played() + penalties() * 60000;
const cleanAnswers = () => game.log.filter((entry) => entry.solved && !entry.wrong.length && !entry.hint && !entry.revealed).length;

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
  const found = stops.filter((stop, i) => game.log[i].solved).map((stop) => element("li", {}, stop.evidence));
  return found.length ? element("ol", { className: "evidence" }, ...found) : element("p", {}, "Empty so far. Every clue you solve adds a line.");
}

// Puts a screen on the page. `picture` goes on the left, `text` on the right, `below` in the white band.
function show(picture, text, below) {
  const words = element("div", { className: "hero-text" }, ...text);
  document.getElementById("clue").replaceChildren(picture, words);
  document.getElementById("below").replaceChildren(...below);
  document.getElementById("below").hidden = !below.length;
  tick();
  scrollTo(0, 0);
  const heading = words.querySelector("h1");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function tick() {
  const label = !game ? "" : game.screen === "verdict" ? "Case closed" : `Stop ${game.stop} of ${stops.length}`;
  document.getElementById("progress").textContent = label;
  document.getElementById("time").textContent = game ? clockText(totalTime()) : "";
  document.getElementById("break").hidden = !game?.since;
}

function render() {
  save();
  if (!game) showBriefing();
  else if (game.screen === "verdict") showVerdict();
  else if (!game.since) showBreak();
  else if (game.screen === "walk") showWalk();
  else showClue();
}

/* ---------- Screens ---------- */

function showBriefing() {
  const team = element("input", { id: "team", maxLength: 40, autocomplete: "off", placeholder: "The Night Watch" });
  const place = (value, text, checked) => element("label", { className: "pick" },
    element("input", { type: "radio", name: "where", value, checked }), text);
  const where = element("div", { className: "choices" }, place("street", "Downtown, on foot", true), place("home", "At home", false));
  const start = () => {
    game = newGame(team.value.trim() || team.placeholder, where.querySelector("input:checked").value === "home");
    render();
  };
  team.addEventListener("keydown", (event) => { if (event.key === "Enter") start(); });
  const form = element("div", { className: "briefing" },
    element("label", { htmlFor: "team" }, "Team name"), team,
    element("fieldset", {}, element("legend", {}, "Where are you playing?"), where),
    button("Start the clock", start));

  const rule = (title, text) => element("div", {}, element("h3", {}, title), element("p", {}, text));
  show(drawMap(stops, 1, true), [
    element("h1", {}, mystery.title),
    element("p", { className: "lede" }, mystery.briefing),
    form,
  ], [
    element("h2", {}, "The rules"),
    element("div", { className: "points" },
      rule("Lowest time wins", "The clock runs from the first stop to your verdict. Play against another team or your own best."),
      rule(`Hint, ${PENALTY.hint} minutes`, "One nudge for each clue, if you ask for it."),
      rule(`Wrong answer, ${PENALTY.wrong} minutes`, "Talk it over before you tap."),
      rule(`Give up, ${PENALTY.reveal} minutes`, "We’ll tell you the answer and you keep walking."),
      rule("Take a break", "Stop the clock for a drink or a red light. Never run for time."),
      rule("Name the killer", "Your case file grows as you go. You’ll need it at the last stop.")),
  ]);
}

function showWalk() {
  const stop = stops[game.stop - 1];
  const arrive = button(game.atHome ? "Go there" : "We’re here", () => { game.screen = "clue"; render(); });
  const actions = element("div", { className: "actions" }, arrive);
  if (!game.atHome) {
    actions.append(element("a", {
      className: "button quiet", target: "_blank", rel: "noopener",
      href: "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" + encodeURIComponent(stop.destination),
    }, "Open in Google Maps"));
  }
  show(drawMap(stops, game.stop, false), [
    element("p", { className: "place" }, game.stop === 1 ? "Your first stop" : "Your next stop"),
    element("h1", {}, stop.place),
    element("p", { className: "lede" }, stop.directions),
    actions,
  ], [element("h2", {}, "Case file"), caseFile(), startOver()]);
}

function showClue() {
  const stop = stops[game.stop - 1];
  const entry = game.log[game.stop - 1];
  const last = game.stop === stops.length;
  const result = element("div", { className: "result", ariaLive: "polite" });

  const choices = stop.answers.map((answer) => element("button", {
    type: "button", onclick() {
      if (entry.solved || entry.wrong.includes(answer)) return;
      if (answer === stop.answer) entry.solved = true;
      else entry.wrong.push(answer);
      update(answer !== stop.answer && message(["Not that.", `${PENALTY.wrong} minutes added.`]));
    },
  }, answer));

  const hint = button(`Hint, adds ${PENALTY.hint} min`, () => { entry.hint = true; update(); }, true);
  const giveUp = button(`Give up, adds ${PENALTY.reveal} min`, () => { entry.revealed = entry.solved = true; update(); }, true);
  const help = element("div", { className: "actions" }, hint, giveUp);
  const file = element("div");

  function update(note) {
    save();
    choices.forEach((choice, i) => {
      const answer = stop.answers[i];
      const right = entry.solved && answer === stop.answer;
      choice.setAttribute("aria-pressed", right);
      choice.classList.toggle("out", entry.wrong.includes(answer));
      choice.setAttribute("aria-disabled", entry.solved || entry.wrong.includes(answer));
    });
    hint.hidden = entry.hint || entry.solved;
    giveUp.hidden = entry.solved;
    result.replaceChildren(...[note, entry.hint && !entry.solved && message(stop.nudge)].filter(Boolean));
    if (entry.solved) {
      if (last && game.since) { stopClock(); save(); }
      result.append(message(stop.solved), button(last ? "See your verdict" : "Where next?", next));
    }
    file.replaceChildren(caseFile());
    tick();
  }

  function next() {
    if (last) game.screen = "verdict";
    else { game.stop += 1; game.screen = "walk"; }
    render();
  }

  show(element("img", { className: "door", src: stop.image, alt: stop.alt }), [
    element("h1", {}, stop.question),
    element("p", { className: "place" }, stop.place),
    element("p", { className: "lede" }, stop.story),
    ...(game.atHome && stop.atHome ? [element("p", { className: "lede" }, stop.atHome)] : []),
    element("fieldset", {}, element("legend", {}, last ? "Make your accusation" : "Pick an answer"),
      element("div", { className: "choices" }, ...choices)),
    result, help,
  ], [
    element("div", { className: "split top" },
      element("div", {}, element("h2", {}, "Case file"), file, startOver()),
      drawMap(stops, game.stop, true)),
  ]);
  update();
}

function showBreak() {
  // The clock also stops on the last answer, before the verdict is opened.
  if (game.log.at(-1).solved) return showClue();
  show(drawMap(stops, game.stop, game.screen === "clue"), [
    element("h1", {}, "The clock is stopped"),
    element("p", { className: "lede" }, "Your place is saved on this phone. Come back whenever you like."),
    element("div", { className: "actions" }, button("Start the clock again", () => { game.since = Date.now(); render(); })),
  ], []);
}

function showVerdict() {
  const clean = cleanAnswers();
  const rank = RANKS.find(([needed]) => clean >= needed)[1];
  const result = `${game.team} closed “${mystery.title}” in ${clockText(totalTime())}, with ${clean} of ${stops.length} clues solved clean. Rank: ${rank}.`;
  const copy = button("Copy our result", async () => {
    try { await navigator.clipboard.writeText(`${result} Murder Atlas: New Orleans`); copy.textContent = "Copied"; }
    catch { copy.textContent = "Couldn’t copy. Take a screenshot"; }
  });
  const figure = (label, value) => element("div", {}, element("dt", {}, label), element("dd", {}, value));
  show(drawMap(stops, stops.length, true), [
    element("p", { className: "place" }, `${game.team}, your final time`),
    element("h1", {}, clockText(totalTime())),
    element("dl", { className: "score" },
      figure("On the clock", clockText(played())),
      figure("Added", `${penalties()} min`),
      figure("Solved clean", `${clean} of ${stops.length}`),
      figure("Rank", rank)),
    element("div", { className: "actions" }, copy, element("a", { className: "button quiet", href: "index.html#cases" }, "Back to the cases")),
  ], [element("h2", {}, "What you found"), caseFile(), startOver()]);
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
document.title = `${mystery.title} | Murder Atlas: New Orleans`;
render();
