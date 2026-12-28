// One entry per clue. The key is the number in the address: clue.html#2.
// Clue 1 is written into index.html, because it is the home page.
//
// question  the big headline          answers  what people choose from
// story     the paragraph under it    answer   the right one, exactly as in answers
// image     a tall engraving          solved   shown when they get it right
// alt       describes the image       nudge    shown when they get it wrong
// next      the button after solving: [label, address]
const CLUES = {
  2: {
    question: "How many spires?",
    story: "Stand in Jackson Square and face the cathedral. Count for yourself, because this old engraving leaves something out.",
    image: "img/cathedral.webp",
    alt: "Engraving of the cathedral on Jackson Square, seen from one side",
    answers: ["One", "Two", "Three", "Four"],
    answer: "Three",
    solved: ["Three it is.", "One tall, two short. The engraving cuts off the third."],
    nudge: ["Count again.", "Look at both sides of the tall one."],
    next: ["Go to the next clue", "clue.html#3"],
  },
  3: {
    question: "What kept the Axeman away?",
    story: "In March 1919 the newspapers printed a letter signed by the Axeman. He would pass over the city the next Tuesday night, it said, and spare any house where he heard one thing.",
    image: "img/parade.webp",
    alt: "Engraving of a torchlit Mardi Gras night parade in New Orleans",
    answers: ["Church bells", "A jazz band", "A prayer", "A barking dog"],
    answer: "A jazz band",
    solved: ["Right. A jazz band.", "Dance halls filled, bands played in hundreds of homes, and nobody was killed that night."],
    nudge: ["He’d have come in.", "Think about what this city does best after dark."],
    next: ["See the cases", "index.html#cases"],
  },
};
const LAST_CLUE = 3;
