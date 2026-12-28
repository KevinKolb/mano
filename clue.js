// Draws the clue named in the address (clue.html#2) in the same layout as the home page.
function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function message([bold, rest], extra) {
  const paragraph = element("p", {}, element("strong", {}, bold), " " + rest);
  return extra ? [paragraph, extra] : [paragraph];
}

function showClue() {
  const number = location.hash.slice(1) in CLUES ? location.hash.slice(1) : Object.keys(CLUES)[0];
  const clue = CLUES[number];

  const buttons = clue.answers.map((answer) => element("button", { type: "button", value: answer }, answer));
  const result = element("div", { className: "result", ariaLive: "polite" });
  const form = element("form", { className: "clue" },
    element("fieldset", {},
      element("legend", {}, "Pick an answer"),
      element("div", { className: "choices" }, ...buttons)),
    result,
    templateFor("wrong", message(clue.nudge)),
    templateFor("right", message(clue.solved,
      element("a", { className: "button", href: clue.next[1] }, clue.next[0]))));
  form.dataset.answer = clue.answer;

  document.getElementById("clue").replaceChildren(
    element("img", { className: "door", src: clue.image, alt: clue.alt }),
    element("div", { className: "hero-text" },
      element("h1", {}, clue.question),
      element("p", { className: "lede" }, clue.story),
      form));
  document.getElementById("progress").textContent = `Clue ${number} of ${LAST_CLUE}`;
  document.title = `Clue ${number} | Murder Atlas: New Orleans`;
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
