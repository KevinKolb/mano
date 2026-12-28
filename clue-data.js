// The cases. Each clue has its own address: clue.html#hennessy-1, clue.html#hennessy-2 and so on.
//
// place     where players stand to solve it
// question  the big headline
// story     the paragraph under it
// image     a tall picture, and alt describes it
// answers   what people choose from, and answer is the right one, spelled the same way
// solved    shown when they get it right: [bold part, the rest]
// nudge     shown when they get it wrong: [bold part, the rest]
const CASES = {
  hennessy: {
    title: "Who shot the chief?",
    clues: [
      {
        place: "Tulane and Loyola avenues",
        question: "Which way home?",
        story: "October 15, 1890, a little after eleven at night. Police chief David Hennessy leaves headquarters, which stood at this corner when it was Common and Basin. Basin Street runs straight to his house on Girod. But it has rained hard all day.",
        image: "img/hennessy-1.webp",
        alt: "Newspaper portrait of David Hennessy in a round frame",
        answers: ["Straight up Basin", "Around by Rampart", "Down to the river", "He stays the night"],
        answer: "Around by Rampart",
        solved: ["Right. Basin was flooded.", "He and Captain William O’Connor walked toward the river, then up Rampart. Follow them to South Rampart and Poydras."],
        nudge: ["Not that way.", "Think about what heavy rain does to a New Orleans street."],
      },
      {
        place: "South Rampart and Poydras",
        question: "What did he drink?",
        story: "The two men stopped here at Dominick Virget’s saloon for a late plate of oysters. The chief never touched alcohol, so he ordered something else to wash them down.",
        image: "img/hennessy-2.webp",
        alt: "Photograph of oyster boats tied up at the New Orleans levee",
        answers: ["Coffee", "Lemonade", "Milk", "Root beer"],
        answer: "Milk",
        solved: ["Milk, with oysters.", "At half past eleven they set off again. Walk up South Rampart to Girod."],
        nudge: ["Try again.", "It’s the last thing you’d want with oysters."],
      },
      {
        place: "South Rampart and Girod",
        question: "What did the boy do?",
        story: "They said good night outside the schoolhouse on this corner. The chief was less than two blocks from home, so he sent O’Connor away and turned down Girod alone. Ahead of him a boy ran out of a doorway toward Basin Street.",
        image: "img/hennessy-3.webp",
        alt: "Photograph of a long, empty New Orleans street lined with galleries",
        answers: ["Fired a pistol", "Whistled", "Rang a bell", "Called his name"],
        answer: "Whistled",
        solved: ["He whistled, loudly.", "The boy was later named as a lookout. Follow the chief along Girod to Loyola Avenue, which was Basin Street then."],
        nudge: ["Not that.", "It’s a signal you can make with nothing in your hands."],
      },
      {
        place: "Girod and Loyola",
        question: "How far did he get?",
        story: "Shotguns fired from under a shed across Girod. Hennessy was hit, drew his revolver and shot back as the men ran. Then he went after them.",
        image: "img/hennessy-4.webp",
        alt: "Newspaper drawing of Hennessy firing his revolver into a dark street",
        answers: ["His own front door", "Steps on Basin Street", "Back to the saloon", "Police headquarters"],
        answer: "Steps on Basin Street",
        solved: ["The steps of 189 Basin Street.", "O’Connor found him there. He died the next morning without identifying a single gunman. Now walk to the Henry Clay statue in Lafayette Square."],
        nudge: ["He never got there.", "He turned the corner, and that was all."],
      },
      {
        place: "Lafayette Square, at the Henry Clay statue",
        question: "When did Clay move here?",
        story: "Nineteen men were charged. On March 13, 1891, a jury cleared six and couldn’t agree on three. The next morning a crowd gathered at this statue, marched on the parish prison and killed eleven of the prisoners. But the statue stood on Canal Street that day. Read its base.",
        image: "img/hennessy-5.webp",
        alt: "Photograph of the Henry Clay statue on Canal Street, with a streetcar horse in front",
        answers: ["1860", "1865", "1891", "1900"],
        answer: "1900",
        solved: ["1900 it is.", "Of the eleven men killed, three had been cleared the day before and five had never been tried. Turn to face Gallier Hall for the last question."],
        nudge: ["Look closer.", "The base has more than one date. You want the one after “removed.”"],
      },
      {
        place: "Lafayette Square, facing Gallier Hall",
        question: "Who shot the chief?",
        story: "This was City Hall, and Hennessy lay in state here. You’ve walked his last route and heard what the jury heard. Close the case.",
        image: "img/hennessy-6.webp",
        alt: "Photograph of City Hall, now Gallier Hall, seen from Lafayette Square",
        answers: ["The Provenzanos", "The Matrangas", "Captain O’Connor", "It was never proved"],
        answer: "It was never proved",
        solved: ["Case closed, unsolved.", "Nobody was ever convicted of killing David Hennessy, or of the eleven lynchings. In 2019 the mayor apologized for them on the city’s behalf."],
        nudge: ["Can you prove it?", "The jury couldn’t. Think about what the evidence really showed."],
      },
    ],
  },
};
