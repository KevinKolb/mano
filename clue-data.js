// Voice: one police investigator briefing another, who is the player. Never add a fact for effect.
//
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
// puzzle      what players solve, using something they can only read or see at the stop. The kinds are in puzzles.js
//               ask      what to look for and what to do with it
//               answer   the right entry. Capitals, spaces and punctuation don't matter
//               onsite   what the real thing says. Players at home see it, and so does anyone who reports it gone
//               source   the dated record the puzzle was built from. CHECK it in person before anyone pays to play
// solved      shown when they get it right: [bold part, the rest]
// nudge       the hint, shown when they pay for one: [bold part, the rest]
// evidence    the line it adds to the case file
const ROUTE = {
  miles: "3 miles",
  time: "65 minutes",
  // The walk from the first stop to the last, on the same drawing as the pins in map.js. Redraw it if a stop moves.
  line: "M739 203L721 226L693 204L671 189L647 169L619 147L581 197L562 222L550 236L540 249L568 271L593 290L612 308L640 330L527 475L477 436L471 441L409 396L391 418L387 418L365 452L350 511L349 552L320 670L315 700L267 699L315 700L333 714L316 745L318 747L252 851L254 853",
};

const CASES = {
  lalaurie: {
    title: "The house on Royal Street",
    year: 1834,
    place: "1140 Royal Street, French Quarter",
    directions: "Head for the big three-story house at the corner of Royal and Governor Nicholls, in the French Quarter. That’s the address. It’s a private home, so work from the sidewalk.",
    destination: "1140 Royal Street, New Orleans, LA",
    spot: [755, 189],
    question: "What became of her?",
    story: "Here’s what we have. April 10, 1834, a fire in the kitchen of Delphine LaLaurie’s house. The cook was chained to the stove. Neighbors broke down the doors and found more enslaved people upstairs, starved and tortured. A crowd came for the owner and wrecked the place. We know who did it. I need you to find out what happened to her.",
    image: "img/door.webp",
    alt: "Engraving of an arched stone entrance with an iron gate and a carved door",
    puzzle: {
      kind: "boxes",
      ask: "Start with the address. The house stood at Royal and a street that isn’t on your map, because its name has changed. The Spanish name is still on a tile sign at this corner. There’s more than one tile, so find the one that fits. The numbered boxes will tell you what LaLaurie did next.",
      label: "The old street name",
      shape: [5, 3, 8],
      picks: [5, 11, 1, 2, 12, 7, 6],
      answer: "CALLE DEL HOSPITAL",
      onsite: "Two tile signs. One says this street bore the name Calle Real. The other says Calle del Hospital.",
      // hmdb.org/m.asp?m=296172, photographed February 14, 2026. The decoy is m=249672, June 14, 2024.
      source: "HMDB 296172, February 2026",
    },
    solved: ["She escaped.", "Her carriage got her out through the crowd. She made it to Paris and never stood trial. For your notes, Hospital Street became Governor Nicholls Street, and the house was rebuilt after 1838."],
    nudge: ["Check the side street.", "Calle Real is Royal Street, so that’s the wrong tile. You want three words: five letters, three and eight."],
    evidence: "Delphine LaLaurie tortured the people she enslaved. She fled to Paris and was never tried.",
  },
  moity: {
    title: "The trunks on Ursulines",
    year: 1927,
    place: "Ursulines and Bourbon, French Quarter",
    directions: "Walk past 715 Ursulines Avenue. That’s the scene. Then stop at the corner of Bourbon and work from there. People live at 715, so keep your voice down.",
    walk: ["0.1 mile", "Down Royal, then right on Ursulines to Bourbon."],
    destination: "Ursulines Avenue and Bourbon Street, New Orleans, LA",
    spot: [690, 215],
    question: "What gave him away?",
    story: "October 27, 1927. A housekeeper found blood in the second-floor apartment at 715 Ursulines, and two trunks. Inside were Theresa Moity and her sister-in-law, Leonide. Theresa’s husband, Henry, had run. He got aboard a freighter under a false name, but the crew had read about him in the papers. One look and they turned him in. I want to know what they saw.",
    image: "img/moity-times-clue.webp",
    alt: "Newspaper article headed “Sailor is named as killer.” It says Henry Moity was hunted for four days and denied the murders. The last line reads “Identified by,” then two words are blacked out.",
    caption: "Washington Times, October 31, 1927. We blacked out the answer.",
    solvedImage: "img/moity-times.webp",
    solvedAlt: "The same article with nothing blacked out. The last line reads “Identified by tatoo marks upon.”",
    solvedCaption: "Washington Times, October 31, 1927. The spelling is theirs.",
    puzzle: {
      kind: "dials",
      ask: "Let’s open the trunk. Henry ran under a false name, and this street has gone by another name too. A tile sign at the corner of Bourbon and Ursulines gives the old one, and the years it was used. Set the first year on the top row and the last year on the bottom. Each number moves its letter that many places back in the alphabet.",
      cipher: "UHZVPWEG",
      answer: "17621803",
      onsite: "A tile sign: When New Orleans was the capital of the Spanish province of Luisiana, 1762–1803, this street bore the name Calle del Arsenal y de las Ursulinas.",
      // hmdb.org/m.asp?m=249709, photographed June 15, 2024. The same years are on every Spanish street tile in the Quarter.
      source: "HMDB 249709, June 2024",
    },
    solved: ["He was tattooed.", "A flower with a lady’s face in it, on his arm. Henry blamed a red-haired sailor, then confessed to both murders. He got life, escaped in 1944, was caught in 1946 and was pardoned in 1948. I don’t like it either."],
    nudge: ["Look for the years Spain ran the city.", "They’re on the tile, above the old street name. The first starts with 17 and the second with 18."],
    evidence: "Henry Moity killed Theresa and Leonide Moity. He was pardoned in 1948.",
  },
  addie: {
    title: "The apartment on Rampart",
    year: 2006,
    place: "North Rampart and Dumaine, French Quarter",
    directions: "Go to North Rampart and Dumaine. The scene is 826 North Rampart, a few doors toward St. Ann. The apartment was upstairs, over the Voodoo Spiritual Temple, which moved after a fire in 2016. Work from the corner building at 840. This one is recent, and people who loved her are still around. Keep it respectful.",
    walk: ["0.4 mile", "Up Ursulines to North Rampart, then left to Dumaine."],
    destination: "840 North Rampart Street, New Orleans, LA",
    spot: [574, 206],
    question: "What did she see?",
    story: "Addie Hall tended bar in the Quarter. When Katrina hit in 2005, she and her boyfriend, Zackery Bowen, wouldn’t leave. They cooked over fallen branches and traded liquor for clean water. A year later they’d just moved in here. On October 5, 2006, he strangled her. He left a confession and took his own life twelve days after. So there’s no killer to find. I want something of hers in the file. With the power out, she told a reporter there was one thing they could see for the first time. Find out what.",
    image: "img/rampart.webp",
    alt: "Etching of a small Creole cottage with a dormer window on Rampart Street in 1927, a man standing on the sidewalk outside",
    puzzle: {
      kind: "letters",
      ask: "The building at 840 was J&M, where Cosimo Matassa recorded some of the first rock and roll. Find the plaques that list who played here. Each clue is part of a name. Finish it, and the number says which letter to take.",
      clues: [
        ["Smiley", 5],
        ["Dave", 4],
        ["Professor", 6],
        ["Little", 1],
        ["The singer billed with Lee", 1],
      ],
      answer: "STARS",
      onsite: "Two plaques. Both name Dave Bartholomew, Professor Longhair, Smiley Lewis, Little Richard, and Shirley and Lee, along with Fats Domino, Lloyd Price and Roy Brown.",
      // hmdb.org/m.asp?m=148817 and m=149066, both photographed April 25, 2020. The building was sold in 2025, so check they're still up.
      source: "HMDB 148817 and 149066, April 2020",
    },
    solved: ["The stars.", "“Before, this was a 24-hour lit city,” she said. “Now it’s peaceful.” Most people who tell this story only tell you what he did. Put her words in the file."],
    nudge: ["You want last names.", "Smiley Lewis, Dave Bartholomew, Professor Longhair, Little Richard. The last one is a first name: Shirley."],
    evidence: "Zackery Bowen killed Addie Hall. She stayed through Katrina and saw the stars over New Orleans.",
  },
  axeman: {
    title: "The Axeman’s letter",
    year: 1918,
    place: "Preservation Hall, French Quarter",
    directions: "Go to 726 St. Peter Street in the French Quarter, between Royal and Bourbon. Pat O’Brien’s is a few steps toward Royal. You can work this one from the sidewalk, so you don’t need a ticket.",
    walk: ["0.4 mile", "Down North Rampart, then left on St. Peter, across Bourbon."],
    destination: "Preservation Hall, 726 St. Peter Street, New Orleans, LA",
    spot: [635, 323],
    question: "What would save you?",
    story: "This one’s a cold case. Nobody ever closed it. In 1918 and 1919 someone broke into homes around the city at night and attacked people with an axe. Grocer Joseph Maggio and his wife, Catherine, were killed in their bed. That was Uptown. We’re here about the letter. The Times-Picayune printed it, and whoever wrote it claimed to be the killer. He’d strike again on St. Joseph’s night, but spare any house that had one thing. Find out what.",
    image: "img/axeman-herald-clue.webp",
    alt: "Newspaper article from March 20, 1919, headed “That Ax-Man’s Letter.” It says the letter promised all kinds of things on Tuesday night to those who would not comply with his requirements. What he required is blacked out.",
    caption: "The Herald, New Orleans, March 20, 1919. We blacked out the answer.",
    solvedImage: "img/axeman-herald.webp",
    solvedAlt: "The same article with nothing blacked out. It says the letter required a jazz band to play in the front yard.",
    solvedCaption: "The Herald, New Orleans, March 20, 1919. The whole article.",
    puzzle: {
      kind: "grid",
      ask: "The letter says he’d spare any house with this inside. Near the hall, at Pat O’Brien’s, a plaque tells the story of the building. Get me the year it was built as a home, then the year the bar first opened. Write the two years side by side and split them into pairs. In each pair, the first number is the row and the second is the column.",
      label: "The four letters",
      grid: ["KTMRODJES", "BLGNEUIAC", "FWSHOTPRA", "NEDYLKBUM", "TOCAWGHIN", "RPLEVSODA", "HUBNITCEK", "GSOMFRAYD", "ALWCEUPTN"],
      answer: "JASS",
      onsite: "The plaque says the building went up in 1791 as a private home and later held a Spanish theater. Pat O’Brien opened his bar on December 3, 1933.",
      // hmdb.org/m.asp?m=51376, photographed December 24, 2011. The oldest record here, so check this one first.
      source: "HMDB 51376, December 2011",
    },
    solved: ["Jass. That’s how plenty of people spelled it then.", "Dance halls filled up, bands played in houses all over town, and nobody was killed that night. We still don’t have a name for him. Preservation Hall didn’t open until 1961, but if you believe the letter, he’d have had to pass it by."],
    nudge: ["You need eight digits.", "The first year is in the 1790s and the second is the year Prohibition ended. The first pair is row 1, column 7."],
    evidence: "The Axeman killed Joseph and Catherine Maggio. He was never identified.",
  },
  townsend: {
    title: "The will on Basin Street",
    year: 1883,
    place: "Elk Place at Cleveland Avenue",
    directions: "Go to Elk Place and Cleveland Avenue, just off Canal Street. This stretch was the start of Basin Street then, and the house stood on this block. You want the monument in the median. Use the crosswalk and watch for streetcars.",
    walk: ["0.8 mile", "Down Royal, right on Canal, then left on Elk Place."],
    destination: "Elk Place and Cleveland Avenue, New Orleans, LA",
    spot: [388, 418],
    question: "What ate the fortune?",
    story: "We know who killed her. Kate Townsend ran a brownstone and marble brothel here. In November 1883 her old lover, Troisville Sykes, stabbed her to death. He said it was self-defense and a jury agreed. Then I read the will. She’d left everything to him, and the estate was worth about $82,000. The court fight lasted until 1888, and he ended up with $34. Follow the money.",
    image: "img/townsend.webp",
    alt: "Photograph of tall brick houses with towers and arched windows on Basin Street",
    puzzle: {
      kind: "letters",
      ask: "The house is gone, so work with what’s here. The median has a monument to military women with a dove on top. Walk around all four sides. Each clue is a nickname carved on one of them, and the number says which letter to take.",
      clues: [
        ["Air Force side: the Women’s Air Force, for short", 3],
        ["Navy side: the women’s volunteers, for short", 4],
        ["Navy side: what they called the women of World War I", 2],
        ["Marines and Coast Guard side: the Coast Guard women", 5],
      ],
      answer: "FEES",
      onsite: "Air Force side: Women’s Air Force (WAF). Navy side: Yeomanettes in World War I, then WAVES. Marines and Coast Guard side: SPARS.",
      // hmdb.org/m.asp?m=239616, photographed January 14, 2024. Work on the Elk Place median was planned for 2026.
      source: "HMDB 239616, January 2024",
    },
    solved: ["Fees.", "They ate about $30,000, and the State of Louisiana took most of the rest. The man who killed her inherited thirty-four dollars. Put that in the file."],
    nudge: ["Look in the brackets.", "The nicknames are WAF, WAVES, Yeomanettes and SPARS. Now count the letters."],
    evidence: "Troisville Sykes killed Kate Townsend, walked free and inherited $34.",
  },
  hennessy: {
    title: "The chief on Girod Street",
    year: 1890,
    place: "Union Passenger Terminal, downtown",
    directions: "Walk down Loyola Avenue and stop a minute at Girod Street. That’s where the chief was shot. Loyola was Basin Street then, and he lived on Girod. Then keep going to the train station at 1001 Loyola. The waiting room is listed as open 5 a.m. to 10 p.m. People are catching trains, so stay out of their way.",
    walk: ["0.8 mile", "Down Elk Place, which turns into Loyola Avenue, past Girod to the train station."],
    destination: "Union Passenger Terminal, 1001 Loyola Avenue, New Orleans, LA",
    spot: [267, 699],
    question: "Who stood where?",
    story: "The victim was a cop. October 15, 1890, close to midnight. Police chief David Hennessy was almost home when shotguns fired from across Girod. He shot back, went after the men and collapsed around the corner on Basin. He died the next morning. Nineteen men were charged. Be careful with this file, because charged isn’t the same as proved.",
    image: "img/hennessy.webp",
    alt: "Newspaper drawing of police chief David Hennessy firing his revolver into a dark street",
    puzzle: {
      kind: "room",
      ask: "Witnesses swore to who stood where in the dark. Let’s see how you do in daylight. Four huge murals run along the walls above the waiting room. Stand in the middle and face the one with the Four Horsemen riding over a battlefield, The Age of Struggle. Keep turning to your right and give me the next three in order.",
      start: "The Age of Struggle",
      slots: ["Turn right", "Turn right again", "And again"],
      choices: ["Exploration", "Colonization", "Modern Age"],
      answer: "Modern Age, Exploration, Colonization",
      onsite: "The Age of Struggle is in the northeast corner. The Modern Age is southeast, The Age of Exploration southwest and The Age of Colonization northwest.",
      // michaelminn.net/railroads/stations/new_orleans_union_passenger_terminal, photographed April 2013. Only one source gives the corners.
      source: "Michael Minn, April 2013",
    },
    solved: ["It was never proved.", "A jury cleared six men and couldn’t agree on three. The next morning a mob killed eleven of the prisoners. Nobody was convicted of either crime, so the chief’s murder is still a cold case. In 2019 the mayor apologized for the lynchings."],
    nudge: ["Look at the subjects.", "The Modern Age has scientists. The Age of Exploration has explorers chasing visions of wealth. The one left over is The Age of Colonization."],
    evidence: "Nobody was ever convicted of killing David Hennessy, or the eleven men lynched for it.",
  },
  mabry: {
    title: "The night on Rousseau Street",
    year: 1900,
    place: "Oretha Castle Haley and Martin Luther King Jr. boulevards",
    directions: "Go to Oretha Castle Haley and Martin Luther King Jr. boulevards in Central City. The historical marker is in the median, so use the crosswalk.",
    walk: ["0.5 mile", "Right out of the station onto Loyola, left on Howard, then right on Oretha Castle Haley."],
    destination: "1504 Oretha Castle Haley Blvd, New Orleans, LA",
    spot: [252, 855],
    question: "What does the record say?",
    story: "I’ll keep this one plain. In July 1900 police tried to arrest a Black man named Robert Charles, and he shot back. White mobs then hunted Black people across the city. Hannah Mabry was shot in her bed on Rousseau Street. The mob also destroyed a school. She’s the reason we’re here, so get it down right.",
    image: "img/mabry.svg",
    alt: "Drawing of a small wooden cottage at night with one shutter torn off its window",
    puzzle: {
      kind: "record",
      ask: "Nobody answered for these deaths, so the marker is the record. Read both sides and write down what it says.",
      lines: [
        ["At least", "Black people were killed in New Orleans that week."],
        ["Afterward, Black children here had no public school past fifth grade for nearly", "years."],
        ["Lynchings documented in Louisiana, 1877 to 1950:", ""],
        ["At least", "of them were in Orleans Parish."],
      ],
      answer: "7, 20, 548, 15",
      onsite: "The marker says at least seven Black people were lynched, and that losing the Thomy Lafon School left no public school past fifth grade for nearly 20 years. It counts 548 documented lynchings in Louisiana, at least 15 of them in Orleans Parish.",
      // hmdb.org/m.asp?m=163962, photographed December 28, 2020
      source: "HMDB 163962, December 2020",
    },
    solved: ["The school was the Thomy Lafon School.", "Nobody was convicted of killing Hannah Mabry. The marker went up in 2020, a hundred and twenty years later."],
    nudge: ["Use both sides.", "One side is about 1900. The other is about the whole country, and has the last two numbers. Type words as numbers."],
    evidence: "A white mob killed Hannah Mabry in her bed. Nobody was convicted.",
  },
};
