// The puzzles players solve at a stop. Each kind takes the `puzzle` from clue-data.js and gives back:
//   node          what goes on the page
//   read()        what the players entered, or null if a part is still empty
//   finish(text)  shows the right answer and locks the puzzle
const plain = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");
const sameEntry = (a, b) => plain(a) === plain(b);

const textBox = (label, props = {}) => element("input", {
  type: "text", ariaLabel: label, autocomplete: "off", autocapitalize: "characters", spellcheck: false, ...props,
});

// Boxes in groups, filled by typing one line. The numbered ones drop their letters into a second word.
function boxesPuzzle({ label, shape, picks }) {
  const size = shape.reduce((a, b) => a + b);
  const cells = Array.from({ length: size }, (_, i) => {
    const order = picks.indexOf(i + 1);
    return element("span", { className: order < 0 ? "cell" : "cell picked" }, element("b"), order < 0 ? "" : element("small", {}, String(order + 1)));
  });
  let from = 0;
  const words = shape.map((length) => element("span", { className: "word" }, ...cells.slice(from, from += length)));
  const found = picks.map((_, i) => element("span", { className: "cell picked" }, element("b"), element("small", {}, String(i + 1))));
  const line = textBox(label, { id: "entry", maxLength: 40 });
  const draw = () => {
    const letters = plain(line.value);
    cells.forEach((cell, i) => { cell.firstChild.textContent = letters[i] || ""; });
    found.forEach((cell, i) => { cell.firstChild.textContent = letters[picks[i] - 1] || ""; });
  };
  line.addEventListener("input", draw);
  return {
    node: element("div", { className: "stack" },
      element("label", { htmlFor: "entry" }, label), line,
      element("div", { className: "cells", ariaHidden: "true" }, ...words),
      element("div", { className: "cells found" }, element("span", { className: "word" }, ...found))),
    read: () => (plain(line.value) ? line.value : null),
    finish(text) { line.value = text; line.disabled = true; draw(); },
  };
}

// Eight number dials in two rows of four. Letters only turn when the lock opens, so nobody can read their way in.
function dialsPuzzle({ cipher }) {
  const values = [...cipher].map(() => 0);
  let touched = false;
  const letters = [...cipher].map((letter) => element("b", {}, letter));
  const numbers = values.map((_, i) => element("output", {}, "0"));
  const turn = (i, by) => { touched = true; values[i] = (values[i] + by + 10) % 10; numbers[i].textContent = values[i]; };
  const step = (i, by, sign, word) => element("button", { type: "button", ariaLabel: `Dial ${i + 1} ${word}`, onclick: () => turn(i, by) }, sign);
  const dials = values.map((_, i) => element("div", { className: "dial" }, letters[i], step(i, 1, "+", "up"), numbers[i], step(i, -1, "−", "down")));
  return {
    node: element("div", { className: "dials" }, ...dials),
    read: () => (touched ? values.join("") : null),
    finish(text) {
      [...text].forEach((digit, i) => {
        numbers[i].textContent = digit;
        letters[i].textContent = String.fromCharCode((cipher.charCodeAt(i) - 65 - digit + 26) % 26 + 65);
      });
      dials.forEach((dial) => dial.querySelectorAll("button").forEach((item) => { item.disabled = true; }));
    },
  };
}

// A square of letters with numbered rows and columns.
function gridPuzzle({ label, grid, answer }) {
  const head = (text, scope) => element("th", { scope }, String(text));
  const table = element("table", { className: "letters", ariaLabel: "Letters by row and column" },
    element("tr", {}, element("td"), ...[...grid[0]].map((_, i) => head(i + 1, "col"))),
    ...grid.map((row, i) => element("tr", {}, head(i + 1, "row"), ...[...row].map((letter) => element("td", {}, letter)))));
  const line = textBox(label, { id: "entry", maxLength: answer.length });
  return {
    node: element("div", { className: "stack" }, table, element("label", { htmlFor: "entry" }, label), line),
    read: () => (plain(line.value).length === answer.length ? line.value : null),
    finish(text) { line.value = text; line.disabled = true; },
  };
}

// One letter from each clue, read top to bottom.
function lettersPuzzle({ clues }) {
  const inputs = clues.map(([text, place]) => textBox(`${text}. Letter ${place}`, { maxLength: 1 }));
  inputs.forEach((input, i) => input.addEventListener("input", () => { if (input.value) inputs[i + 1]?.focus(); }));
  return {
    node: element("ol", { className: "takes" }, ...clues.map(([text, place], i) => element("li", {},
      element("span", {}, text, element("strong", {}, ` Letter ${place}`)), inputs[i]))),
    read: () => (inputs.every((input) => plain(input.value)) ? inputs.map((input) => input.value).join("") : null),
    finish(text) { inputs.forEach((input, i) => { input.value = text[i]; input.disabled = true; }); },
  };
}

// Put names to places around a room.
function roomPuzzle({ start, slots, choices }) {
  const picks = slots.map((slot, i) => element("select", { id: `slot${i}` },
    element("option", { value: "" }, "Choose a mural"), ...choices.map((choice) => element("option", { value: choice }, choice))));
  return {
    node: element("ol", { className: "takes room" },
      element("li", {}, element("span", {}, "Start facing"), element("strong", {}, start)),
      ...slots.map((slot, i) => element("li", {}, element("label", { htmlFor: `slot${i}` }, slot), picks[i]))),
    read: () => (picks.every((pick) => pick.value) ? picks.map((pick) => pick.value).join(", ") : null),
    finish(text) { text.split(", ").forEach((name, i) => { picks[i].value = name; picks[i].disabled = true; }); },
  };
}

// Sentences with a number missing from each.
function recordPuzzle({ lines }) {
  const inputs = lines.map(([before, after]) => textBox(`${before} blank ${after}`, { inputMode: "numeric", maxLength: 4 }));
  return {
    node: element("div", { className: "record" }, ...lines.map(([before, after], i) => element("p", {}, `${before} `, inputs[i], after && ` ${after}`))),
    read: () => (inputs.every((input) => plain(input.value)) ? inputs.map((input) => input.value.trim()).join(", ") : null),
    finish(text) { text.split(", ").forEach((number, i) => { inputs[i].value = number; inputs[i].disabled = true; }); },
  };
}

const PUZZLES = { boxes: boxesPuzzle, dials: dialsPuzzle, grid: gridPuzzle, letters: lettersPuzzle, room: roomPuzzle, record: recordPuzzle };
