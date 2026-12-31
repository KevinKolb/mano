// The puzzles players solve at a stop. Each kind takes the `puzzle` of a stop and gives back:
//   node          what goes on the page
//   read()        what the players entered, or null if a part is still empty
//   finish(text)  shows the right answer and locks the puzzle
//   grade(text)   optional: something useful to say about a wrong answer
import { el as element, svg } from "./dom.js";

const plain = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const sameEntry = (a, b) => plain(a) === plain(b);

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

// Tap one corner in each row of an old map, bottom to top. Each corner drops a letter.
function routePuzzle({ img, alt, start, rows, cols, letters, answer }) {
  const picks = rows.map(() => null);
  const line = svg("polyline", { class: "way" });
  const dots = [];
  const draw = () => {
    const path = [start];
    picks.forEach((col, row) => { if (col !== null) path.push([cols[col], rows[row][1]]); });
    line.setAttribute("points", path.map((point) => point.join(",")).join(" "));
    dots.forEach(({ dot, row, col }) => {
      dot.classList.toggle("on", picks[row] === col);
      dot.ariaPressed = String(picks[row] === col);
      dot.textContent = picks[row] === col ? letters[row][col] : "";
    });
    out.textContent = picks.map((col, row) => (col === null ? "·" : letters[row][col])).join(" ");
  };
  const out = element("output", { className: "taken" });
  const map = element("div", { className: "tapmap" }, element("img", { src: img, alt }),
    svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, line),
    element("span", { className: "cross", style: `left:${start[0]}%;top:${start[1]}%`, ariaHidden: "true" }, "×"),
    rows.map(([name, y], row) => [element("span", { className: "street", style: `top:${y}%`, ariaHidden: "true" }, name),
      cols.map((x, col) => {
        const dot = element("button", { type: "button", className: "corner", style: `left:${x}%;top:${y}%`, "aria-label": `${name}, corner ${col + 1} of ${cols.length} from the left`, onclick: () => { picks[row] = col; draw(); } });
        dots.push({ dot, row, col });
        return dot;
      })]).flat(2));
  draw();
  return {
    node: element("div", { className: "stack" }, map, out),
    read: () => (picks.includes(null) ? null : picks.map((col, row) => letters[row][col]).join("")),
    finish(text) { [...text].forEach((letter, row) => { picks[row] = letters[row].indexOf(letter); }); draw(); dots.forEach(({ dot }) => { dot.disabled = true; }); },
  };
}

// Put each statement in a pile: proved, claimed or legend.
const PILES = [["P", "Proved"], ["C", "Claimed"], ["L", "Legend"]];
function sortPuzzle({ items, answer }) {
  const rows = items.map((text, i) => {
    const picks = PILES.map(([value, name]) => element("input", { type: "radio", name: `pile${i}`, id: `pile${i}${value}`, value }));
    return { picks, node: element("fieldset", {}, element("legend", {}, text),
      element("div", { className: "piles" }, picks.map((pick, j) => element("label", {}, pick, element("span", {}, PILES[j][1]))))) };
  });
  const chosen = (row) => row.picks.find((pick) => pick.checked)?.value;
  return {
    node: element("div", { className: "proof" }, rows.map((row) => row.node)),
    read: () => (rows.every(chosen) ? rows.map(chosen).join("") : null),
    grade: (text) => `${[...text].filter((pile, i) => pile === answer[i]).length} of ${items.length} are in the right pile.`,
    finish(text) { rows.forEach((row, i) => row.picks.forEach((pick) => { pick.checked = pick.value === text[i]; pick.disabled = true; })); },
  };
}

export const PUZZLES = { boxes: boxesPuzzle, dials: dialsPuzzle, grid: gridPuzzle, letters: lettersPuzzle, room: roomPuzzle, record: recordPuzzle, route: routePuzzle, sort: sortPuzzle };
