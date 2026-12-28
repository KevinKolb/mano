// Checks answers. Each .clue form names its right answer in data-answer,
// and holds its two messages as <template data-for="right"> and "wrong".
function startClue(clue) {
  const buttons = clue.querySelectorAll(".choices button");
  const result = clue.querySelector(".result");

  for (const button of buttons) {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      for (const other of buttons) other.setAttribute("aria-pressed", other === button);
      const outcome = button.value === clue.dataset.answer ? "right" : "wrong";
      const message = clue.querySelector(`template[data-for="${outcome}"]`);
      result.replaceChildren(message.content.cloneNode(true));
    });
  }
}

document.querySelectorAll(".clue").forEach(startClue);
