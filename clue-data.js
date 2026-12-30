// The stops on the atlas, in walking order: their numbers come from the order here. Each one is a different case, at clue.html#name, such as clue.html#hennessy.
//
// title       its name on the map. It must not give the answer away
// year        when it happened
// place       where players stand to solve it
// directions  how to find it
// walk        how far it is from the stop before, and the streets to take
// destination what to look up in Google Maps
// spot        where its pin goes on the map in map.js, as x and y. Stops 1 and 2 are nudged apart so the pins don't touch
// question    the big headline
// story       the paragraph under it
// image       a tall picture, and alt describes it
// answers     what people choose from, and answer is the right one, spelled the same way
// solved      shown when they get it right: [bold part, the rest]
// nudge       the hint, shown when they pay for one: [bold part, the rest]
// evidence    the line it adds to the case file
const ROUTE = {
  miles: "2¼ miles",
  time: "45 minutes",
  // The walk from the first stop to the last, on the same drawing as the pins in map.js. Redraw it if a stop moves.
  line: "M739 203L527 475L477 436L471 441L409 396L391 418L387 418L365 452L350 511L349 552L320 670L315 700L333 714L316 745L318 747L252 851L254 853",
};

const CASES = {
  lalaurie: {
    title: "The house on Royal Street",
    year: 1834,
    place: "1140 Royal Street, French Quarter",
    directions: "It’s the big three-story house at the corner of Royal and Governor Nicholls, in the French Quarter. It’s a private home, so stay on the sidewalk.",
    destination: "1140 Royal Street, New Orleans, LA",
    spot: [755, 189],
    question: "Whose house was this?",
    story: "On April 10, 1834, a fire broke out in the kitchen here. The cook was chained to the stove. Neighbors broke down the doors and found more enslaved people upstairs, starved and tortured. A crowd wrecked the house while its owner escaped in a carriage.",
    image: "img/door.webp",
    alt: "Engraving of an arched stone entrance with an iron gate and a carved door",
    answers: ["Jean Lafitte", "The Ursuline nuns", "Delphine LaLaurie", "Micaela Pontalba"],
    answer: "Delphine LaLaurie",
    solved: ["Delphine LaLaurie.", "She made it to Paris and never stood trial. The house was rebuilt after 1838."],
    nudge: ["Think society hostess.", "She was a wealthy Creole woman, married three times, and people still tell ghost stories about her."],
    evidence: "Delphine LaLaurie tortured the people she enslaved. She fled to Paris and was never tried.",
  },
  moity: {
    title: "The trunks on Ursulines",
    year: 1927,
    place: "715 Ursulines, French Quarter",
    directions: "Go to 715 Ursulines Avenue, between Royal and Bourbon. People live here, so keep it quiet and stay on the sidewalk.",
    walk: ["0.1 mile", "Down Royal, then right on Ursulines."],
    destination: "715 Ursulines Avenue, New Orleans, LA",
    spot: [702, 238],
    question: "What gave him away?",
    story: "October 27, 1927. A housekeeper found blood in the second-floor apartment here, and two trunks. Inside were the bodies of Theresa Moity and her sister-in-law, Leonide. Theresa’s husband, Henry, had run. He got aboard a freighter under a false name, but the crew had read about him in the papers. They looked at his arm and turned him in.",
    image: "img/moity-times-clue.webp",
    alt: "Newspaper article headed “Sailor is named as killer.” It says Henry Moity was hunted for four days and denied the murders. The last line reads “Identified by,” then two words are blacked out.",
    caption: "Washington Times, October 31, 1927. We blacked out the answer.",
    solvedImage: "img/moity-times.webp",
    solvedAlt: "The same article with nothing blacked out. The last line reads “Identified by tatoo marks upon.”",
    solvedCaption: "Washington Times, October 31, 1927. The spelling is theirs.",
    answers: ["A knife wound", "His tattoo", "A missing finger", "Her wedding ring"],
    answer: "His tattoo",
    solved: ["His tattoo.", "It was a flower with a lady’s face in it. Henry blamed a red-haired sailor, then confessed to both murders. He got life, escaped in 1944, was caught in 1946 and was pardoned in 1948."],
    nudge: ["Plenty of sailors have one.", "It’s ink, and it doesn’t wash off."],
    evidence: "Henry Moity killed Theresa and Leonide Moity. He was pardoned in 1948.",
  },
  axeman: {
    title: "The Axeman’s letter",
    year: 1918,
    place: "Preservation Hall, French Quarter",
    directions: "Go to 726 St. Peter Street in the French Quarter, between Royal and Bourbon. You can solve this one from the sidewalk, so you don’t need a ticket.",
    walk: ["0.3 mile", "Down Royal, then right on St. Peter."],
    destination: "Preservation Hall, 726 St. Peter Street, New Orleans, LA",
    spot: [635, 323],
    question: "What would save you?",
    story: "In 1918 and 1919 someone broke into homes around the city at night and attacked people with an axe. Grocer Joseph Maggio and his wife, Catherine, were killed in their bed Uptown. Then the Times-Picayune printed a letter claiming to be from the killer. He’d strike again on St. Joseph’s night, but spare any house that had one thing. What was it? The answer is in front of you.",
    image: "img/axeman-herald-clue.webp",
    alt: "Newspaper article from March 20, 1919, headed “That Ax-Man’s Letter.” It says the letter promised all kinds of things on Tuesday night to those who would not comply with his requirements. What he required is blacked out.",
    caption: "The Herald, New Orleans, March 20, 1919. We blacked out the answer.",
    solvedImage: "img/axeman-herald.webp",
    solvedAlt: "The same article with nothing blacked out. It says the letter required a jazz band to play in the front yard.",
    solvedCaption: "The Herald, New Orleans, March 20, 1919. The whole article.",
    answers: ["A cross on the door", "A lamp in every window", "A jazz band playing", "A dog in the yard"],
    answer: "A jazz band playing",
    solved: ["A jazz band, in full swing.", "Dance halls filled up, bands played in houses all over town, and nobody was killed that night. The Axeman was never identified. This hall didn’t open until 1961, but he’d have had to pass it by."],
    nudge: ["Listen.", "What is this hall here to preserve?"],
    evidence: "The Axeman killed Joseph and Catherine Maggio. He was never identified.",
  },
  townsend: {
    title: "The will on Basin Street",
    year: 1883,
    place: "Elk Place at Cleveland Avenue",
    directions: "Go to Elk Place and Cleveland Avenue, just off Canal Street. This stretch was the start of Basin Street then, and the house stood on this block.",
    walk: ["0.8 mile", "Down Royal, right on Canal, then left on Elk Place."],
    destination: "Elk Place and Cleveland Avenue, New Orleans, LA",
    spot: [388, 418],
    question: "How much did he get?",
    story: "Kate Townsend ran a brownstone and marble brothel here. In November 1883 her old lover, Troisville Sykes, stabbed her to death. He said it was self-defense and a jury agreed. Her will left everything to him, and the estate was worth about $82,000. The court fight lasted until 1888.",
    image: "img/townsend.webp",
    alt: "Photograph of tall brick houses with towers and arched windows on Basin Street",
    answers: ["$34", "$8,200", "$41,000", "All of it"],
    answer: "$34",
    solved: ["Thirty-four dollars.", "Fees ate about $30,000 and the State of Louisiana took most of the rest."],
    nudge: ["Think about the lawyers.", "Then think lower."],
    evidence: "Troisville Sykes killed Kate Townsend, walked free and inherited $34.",
  },
  hennessy: {
    title: "The chief on Girod Street",
    year: 1890,
    place: "Girod and Loyola",
    directions: "Go to the corner of Girod Street and Loyola Avenue, downtown. Loyola was Basin Street then, and the chief lived on Girod.",
    walk: ["0.5 mile", "Down Elk Place, which turns into Loyola Avenue."],
    destination: "Girod Street and Loyola Avenue, New Orleans, LA",
    spot: [331, 626],
    question: "Who shot the chief?",
    story: "October 15, 1890, close to midnight. Police chief David Hennessy was almost home when shotguns fired from across Girod. He shot back, went after the men and collapsed around the corner on Basin. He died the next morning. Nineteen men were charged. Who do you accuse?",
    image: "img/hennessy.webp",
    alt: "Newspaper drawing of police chief David Hennessy firing his revolver into a dark street",
    answers: ["The Provenzanos", "The Matrangas", "Captain O’Connor", "It was never proved"],
    answer: "It was never proved",
    solved: ["It was never proved.", "A jury cleared six men and couldn’t agree on three. The next morning a mob killed eleven of the prisoners. Nobody was convicted of either crime, and in 2019 the mayor apologized for the lynchings."],
    nudge: ["Can you prove it?", "The jury couldn’t. Hennessy died without identifying a single gunman."],
    evidence: "Nobody was ever convicted of killing David Hennessy, or the eleven men lynched for it.",
  },
  mabry: {
    title: "The night on Rousseau Street",
    year: 1900,
    place: "Oretha Castle Haley and Martin Luther King Jr. boulevards",
    directions: "Go to Oretha Castle Haley and Martin Luther King Jr. boulevards in Central City. The historical marker is in the median, so use the crosswalk.",
    walk: ["0.6 mile", "Down Loyola, left on Howard, then right on Oretha Castle Haley."],
    destination: "1504 Oretha Castle Haley Blvd, New Orleans, LA",
    spot: [252, 855],
    question: "What did the mob burn?",
    story: "In July 1900 police tried to arrest a Black man named Robert Charles, and he shot back. White mobs then hunted Black people across the city. Hannah Mabry was shot in her bed on Rousseau Street. At least seven people were murdered. The mob also burned a building. Read the marker to find out which.",
    image: "img/mabry.svg",
    alt: "Drawing of a small wooden cottage at night with one shutter torn off its window",
    answers: ["A church", "A school", "A hospital", "A newspaper office"],
    answer: "A school",
    solved: ["The Thomy Lafon School.", "For almost twenty years afterward, Black children in New Orleans had no public school past fifth grade. Nobody was convicted of killing Hannah Mabry."],
    nudge: ["It was named for Thomy Lafon.", "Think about who would miss it for the next twenty years."],
    evidence: "A white mob killed Hannah Mabry in her bed. Nobody was convicted.",
  },
};
