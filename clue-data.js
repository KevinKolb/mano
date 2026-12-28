// The cases. Each one is played at clue.html#name, such as clue.html#hennessy.
//
// place       where players stand to solve it
// directions  how to walk there from the stop before
// destination what to look up in Google Maps
// walk        the same walk on the map, as points from map.js
// pin         where its number goes, if that isn't the end of the walk
// question  the big headline
// story     the paragraph under it
// image     a tall picture, and alt describes it
// answers   what people choose from, and answer is the right one, spelled the same way
// solved    shown when they get it right: [bold part, the rest]
// nudge     the hint, shown when they pay for one: [bold part, the rest]
// evidence  the line it adds to the case file
// atHome    extra help for people who can't see the place, if they need it
const CASES = {
  hennessy: {
    title: "Who shot the chief?",
    briefing: "Follow police chief David Hennessy on his last walk home, October 15, 1890. Six stops and about a mile on foot. Start at Tulane and Loyola avenues, solve the clue at each stop, then name the killer.",
    clues: [
      {
        place: "Tulane and Loyola avenues",
        directions: "Go to the corner of Tulane and Loyola avenues, downtown. In 1890 it was Common and Basin.",
        destination: "Tulane Avenue and Loyola Avenue, New Orleans, LA",
        walk: [[1205, 280]],
        question: "Which way home?",
        story: "October 15, 1890, a little after eleven at night. Police chief David Hennessy leaves headquarters, which stood at this corner when it was Common and Basin. Basin Street runs straight to his house on Girod. But it has rained hard all day.",
        image: "img/hennessy-1.webp",
        alt: "Newspaper portrait of David Hennessy in a round frame",
        answers: ["Straight up Basin", "Around by Rampart", "Down to the river", "He stays the night"],
        answer: "Around by Rampart",
        solved: ["Right. Basin was flooded.", "He and Captain William O’Connor walked toward the river, then up Rampart."],
        nudge: ["Not that way.", "Think about what heavy rain does to a New Orleans street."],
        evidence: "Basin Street was flooded, so the chief walked home by Rampart.",
      },
      {
        place: "South Rampart and Poydras",
        directions: "Walk one block toward the river to South Rampart. Turn right and follow Rampart to Poydras.",
        destination: "South Rampart Street and Poydras Street, New Orleans, LA",
        walk: [[1205, 280], [1225, 400], [1065, 470], [870, 550], [690, 622]],
        question: "What did he drink?",
        story: "The two men stopped here at Dominick Virget’s saloon for a late plate of oysters. The chief never touched alcohol, so he ordered something else to wash them down.",
        image: "img/hennessy-2.webp",
        alt: "Photograph of oyster boats tied up at the New Orleans levee",
        answers: ["Coffee", "Lemonade", "Milk", "Root beer"],
        answer: "Milk",
        solved: ["Milk, with oysters.", "At half past eleven they set off again."],
        nudge: ["Try again.", "It’s the last thing you’d want with oysters."],
        evidence: "He stopped for oysters and milk, and left at half past eleven.",
      },
      {
        place: "South Rampart and Girod",
        directions: "Cross Poydras at the light and keep going on South Rampart until you reach Girod.",
        destination: "South Rampart Street and Girod Street, New Orleans, LA",
        walk: [[690, 622], [520, 690], [375, 765]],
        question: "What did the boy do?",
        story: "They said good night outside the schoolhouse on this corner. The chief was less than two blocks from home, so he sent O’Connor away and turned down Girod alone. Ahead of him a boy ran out of a doorway toward Basin Street.",
        image: "img/hennessy-3.webp",
        alt: "Photograph of a long, empty New Orleans street lined with galleries",
        answers: ["Fired a pistol", "Whistled", "Rang a bell", "Called his name"],
        answer: "Whistled",
        solved: ["He whistled, loudly.", "The boy was later named as a lookout."],
        nudge: ["Not that.", "It’s a signal you can make with nothing in your hands."],
        evidence: "A boy whistled as he turned down Girod, and was later named as a lookout.",
      },
      {
        place: "Girod and Loyola",
        directions: "Turn right on Girod and walk to Loyola Avenue. It was Basin Street then, and the chief was nearly home.",
        destination: "Girod Street and Loyola Avenue, New Orleans, LA",
        walk: [[375, 765], [320, 638]],
        question: "How far did he get?",
        story: "Shotguns fired from under a shed across Girod. Hennessy was hit, drew his revolver and shot back as the men ran. Then he went after them.",
        image: "img/hennessy-4.webp",
        alt: "Newspaper drawing of Hennessy firing his revolver into a dark street",
        answers: ["His own front door", "Steps on Basin Street", "Back to the saloon", "Police headquarters"],
        answer: "Steps on Basin Street",
        solved: ["The steps of 189 Basin Street.", "O’Connor found him there. He died the next morning without identifying a single gunman."],
        nudge: ["He never got there.", "He turned the corner, and that was all."],
        evidence: "He was shot on Girod, and died without identifying a single gunman.",
      },
      {
        place: "Lafayette Square, at the Henry Clay statue",
        directions: "This is the long one. Go back along Girod, toward the river, as far as St. Charles Avenue. Turn left. Lafayette Square is on your right, with the statue in the middle.",
        destination: "Henry Clay Monument, Lafayette Square, New Orleans, LA",
        walk: [[320, 638], [375, 765], [440, 858], [510, 965], [580, 1135], [640, 1300], [750, 1247], [850, 1300]],
        question: "When did Clay move here?",
        story: "Nineteen men were charged. On March 13, 1891, a jury cleared six and couldn’t agree on three. The next morning a crowd gathered at this statue, marched on the parish prison and killed eleven of the prisoners. But the statue stood on Canal Street that day. Read its base.",
        image: "img/hennessy-5.webp",
        alt: "Photograph of the Henry Clay statue on Canal Street, with a streetcar horse in front",
        answers: ["1860", "1865", "1891", "1900"],
        answer: "1900",
        solved: ["1900 it is.", "Of the eleven men killed, three had been cleared the day before and five had never been tried. One question left."],
        nudge: ["Look closer.", "The base has more than one date. You want the one after “removed.”"],
        evidence: "The jury cleared six men and couldn’t agree on three. A crowd killed eleven anyway.",
        atHome: "At home? It moved nine years after the crowd met here.",
      },
      {
        place: "Lafayette Square, facing Gallier Hall",
        directions: "Walk to the St. Charles Avenue side of the square and look across at the building with the columns.",
        destination: "Gallier Hall, New Orleans, LA",
        walk: [[850, 1300], [765, 1240]],
        question: "Who shot the chief?",
        story: "This was City Hall, and Hennessy lay in state here. You’ve walked his last route and your case file is full. Who do you accuse?",
        image: "img/hennessy-6.webp",
        alt: "Photograph of City Hall, now Gallier Hall, seen from Lafayette Square",
        answers: ["The Provenzanos", "The Matrangas", "Captain O’Connor", "It was never proved"],
        answer: "It was never proved",
        solved: ["Case closed, unsolved.", "Nobody was ever convicted of killing David Hennessy, or of the eleven lynchings. In 2019 the mayor apologized for them on the city’s behalf."],
        nudge: ["Can you prove it?", "The jury couldn’t. Think about what the evidence really showed."],
        evidence: "Nobody was ever convicted of killing David Hennessy.",
      },
    ],
  },
};
