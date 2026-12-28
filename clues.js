// Each .clue form names its right answer in data-answer.
// The messages for a right and a wrong answer live in the page as <template>s.
for (const clue of document.querySelectorAll(".clue")) {
  const buttons = clue.querySelectorAll(".choices button");
  const result = clue.querySelector(".result");

  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const other of buttons) other.setAttribute("aria-pressed", other === button);
      const outcome = button.value === clue.dataset.answer ? "right" : "wrong";
      const message = clue.querySelector(`template[data-for="${outcome}"]`);
      result.replaceChildren(message.content.cloneNode(true));
    });
  }
}
