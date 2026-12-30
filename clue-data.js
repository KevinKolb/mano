// The stops on the atlas, oldest first. Each one is a different case, at clue.html#name, such as clue.html#hennessy.
//
// title       its name on the map. It must not give the answer away
// year        when it happened
// place       where players stand to solve it
// directions  how to find it
// destination what to look up in Google Maps
// spot        where its pin goes on the map in map.js, as x and y. Stops 1 and 6 are nudged apart so the pins don't touch
// question    the big headline
// story       the paragraph under it
// image       a tall picture, and alt describes it
// answers     what people choose from, and answer is the right one, spelled the same way
// solved      shown when they get it right: [bold part, the rest]
// nudge       the hint, shown when they pay for one: [bold part, the rest]
// evidence    the line it adds to the case file
const CASES = {
  lalaurie: {
    title: "The house on Royal Street",
    year: 1834,
    place: "1140 Royal Street, French Quarter",
    directions: "It’s the big three-story house at the corner of Royal and Governor Nicholls, in the French Quarter. It’s a private home, so stay on the sidewalk.",
    destination: "1140 Royal Street, New Orleans, LA",
    spot: [650, 714],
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
  oaks: {
    title: "The duel in the park",
    year: 1840,
    place: "The Dueling Oaks, City Park",
    directions: "Look for the old oak where Dueling Oaks Drive meets Dreyfous Drive in City Park, near the art museum. The Canal streetcar’s City Park line stops at the park entrance.",
    destination: "Dueling Oaks Drive and Dreyfous Drive, New Orleans, LA",
    spot: [358, 491],
    question: "What started it?",
    story: "Men came to these oaks to kill each other by appointment. In the spring of 1840 two fencing masters, Thimécourt and Pulaga, crossed broadswords in a public match. Thimécourt won. Then Pulaga said something, and they left for the oaks at once. Only Thimécourt came back.",
    image: "img/oaks.webp",
    alt: "Photograph of a huge live oak hung with moss beside a park road",
    answers: ["A love letter", "A crack about his fencing", "A gambling debt", "A dispute over a horse"],
    answer: "A crack about his fencing",
    solved: ["He called him a good indoor fencer.", "It meant Thimécourt could only win when it didn’t count. One of the two famous oaks came down in 1949. The other is still here."],
    nudge: ["He’d just lost.", "What does a sore loser say to a fencing master?"],
    evidence: "Thimécourt killed Pulaga under the oaks, over one sneer about his fencing.",
  },
  townsend: {
    title: "The will on Basin Street",
    year: 1883,
    place: "Elk Place at Cleveland Avenue",
    directions: "Go to Elk Place and Cleveland Avenue, just off Canal Street. This stretch was the start of Basin Street then, and the house stood on this block.",
    destination: "Elk Place and Cleveland Avenue, New Orleans, LA",
    spot: [529, 792],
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
    destination: "Girod Street and Loyola Avenue, New Orleans, LA",
    spot: [511, 859],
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
    destination: "1504 Oretha Castle Haley Blvd, New Orleans, LA",
    spot: [486, 932],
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
  axeman: {
    title: "The Axeman’s letter",
    year: 1918,
    place: "Preservation Hall, French Quarter",
    directions: "Go to 726 St. Peter Street in the French Quarter, between Royal and Bourbon. You can solve this one from the sidewalk, so you don’t need a ticket.",
    destination: "Preservation Hall, 726 St. Peter Street, New Orleans, LA",
    spot: [602, 768],
    question: "What would save you?",
    story: "In 1918 and 1919 someone broke into homes around the city at night and attacked people with an axe. Grocer Joseph Maggio and his wife, Catherine, were killed in their bed Uptown. Then the Times-Picayune printed a letter claiming to be from the killer. He’d strike again on St. Joseph’s night, but spare any house that had one thing. What was it? The answer is in front of you.",
    image: "img/axeman.svg",
    alt: "Drawing of an axe in front of a door with one panel cut out",
    answers: ["A cross on the door", "A lamp in every window", "A jazz band playing", "A dog in the yard"],
    answer: "A jazz band playing",
    solved: ["A jazz band, in full swing.", "Dance halls filled up, bands played in houses all over town, and nobody was killed that night. The Axeman was never identified. This hall didn’t open until 1961, but he’d have had to pass it by."],
    nudge: ["Listen.", "What is this hall here to preserve?"],
    evidence: "The Axeman killed Joseph and Catherine Maggio. He was never identified.",
  },
};
