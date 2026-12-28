// Draws the clue named in the address (clue.html#hennessy-2) in the same layout as the home page.
function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function message([bold, rest], extra) {
  const paragraph = element("p", {}, element("strong", {}, bold), " " + rest);
  return extra ? [paragraph, extra] : [paragraph];
}

// "hennessy-2" is the second clue of that case. Anything else starts the first case.
function findClue() {
  const [, name, number] = location.hash.match(/^#([a-z]+)-(\d+)$/) ?? [];
  if (Object.hasOwn(CASES, name ?? "") && CASES[name].clues[number - 1]) return [name, Number(number)];
  return [Object.keys(CASES)[0], 1];
}

function showClue() {
  const [name, number] = findClue();
  const { title, clues } = CASES[name];
  const clue = clues[number - 1];
  const next = number < clues.length
    ? element("a", { className: "button", href: `#${name}-${number + 1}` }, "Go to the next clue")
    : element("a", { className: "button", href: "index.html#cases" }, "Back to the cases");

  const buttons = clue.answers.map((answer) => element("button", { type: "button", value: answer }, answer));
  const result = element("div", { className: "result", ariaLive: "polite" });
  const form = element("form", { className: "clue" },
    element("fieldset", {},
      element("legend", {}, "Pick an answer"),
      element("div", { className: "choices" }, ...buttons)),
    result,
    templateFor("wrong", message(clue.nudge)),
    templateFor("right", message(clue.solved, next)));
  form.dataset.answer = clue.answer;

  document.getElementById("clue").replaceChildren(
    element("img", { className: "door", src: clue.image, alt: clue.alt }),
    element("div", { className: "hero-text" },
      element("h1", {}, clue.question),
      element("p", { className: "place" }, clue.place),
      element("p", { className: "lede" }, clue.story),
      form));
  document.getElementById("progress").textContent = `Clue ${number} of ${clues.length}`;
  document.title = `${title} Clue ${number} | Murder Atlas: New Orleans`;
  startClue(form);
  scrollTo(0, 0);
}

function templateFor(outcome, nodes) {
  const template = document.createElement("template");
  template.dataset.for = outcome;
  template.content.append(...nodes);
  return template;
}

addEventListener("hashchange", showClue);
showClue();
