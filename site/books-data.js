// The books in the store, and on each stop page. store.html and clue.html both read this file.
//
// Everyone can read this file, paid or not, so never put a puzzle answer in a note.
// Leave subtitles off the titles.
//
// AMAZON_TAG  the Game Bureau's Amazon Associates code. Every link on the site gets it from here.
const AMAZON_TAG = "thegamebureau-20";

// asin    the 10-digit ISBN of the edition we link to (Amazon uses it as the product number)
// year    when the book first came out
// plate   the color of its title plate: paper, ink or accent
// cover   its cover picture, in img/covers. Without one, the title is set in type on the plate.
//         Don't save covers from Amazon: its rules forbid that. Ours came from publishers, book shops and the Internet Archive.
//         Read the small print on a cover first, so it doesn't help with the puzzle at that stop.
const BOOKS = {
  long:       { title: "Madame Lalaurie, Mistress of the Haunted House", author: "Carolyn Morrow Long", year: 2012, asin: "0813061830", plate: "ink", cover: "img/covers/long.webp" },
  madmadame:  { title: "Mad Madame LaLaurie", author: "Victoria Cosner Love and Lorelei Shannon", year: 2011, asin: "1609491998", plate: "paper", cover: "img/covers/madmadame.webp" },
  gumbo:      { title: "Gumbo Ya-Ya", author: "Lyle Saxon, Edward Dreyer and Robert Tallant", year: 1945, asin: "1455627275", plate: "accent", cover: "img/covers/gumbo.webp" },
  adler:      { title: "Murder in New Orleans", author: "Jeffrey S. Adler", year: 2019, asin: "022664331X", plate: "paper" },
  shake:      { title: "Shake the Devil Off", author: "Ethan Brown", year: 2009, asin: "1250035228", plate: "ink", cover: "img/covers/shake.webp" },
  axeman:     { title: "The Axeman of New Orleans", author: "Miriam C. Davis", year: 2017, asin: "0912777710", plate: "accent", cover: "img/covers/axeman.webp" },
  empire:     { title: "Empire of Sin", author: "Gary Krist", year: 2014, asin: "0770437087", plate: "ink", cover: "img/covers/empire.webp" },
  tallant:    { title: "Ready to Hang", author: "Robert Tallant", year: 1952, asin: "1455616664", plate: "paper", cover: "img/covers/tallant.webp" },
  darkbayou:  { title: "Dark Bayou", author: "Alan G. Gauthreaux and D. G. Hippensteel", year: 2016, asin: "1476662959", plate: "ink", cover: "img/covers/darkbayou.webp" },
  storyville: { title: "Storyville, New Orleans", author: "Al Rose", year: 1974, asin: "0817344039", plate: "accent", cover: "img/covers/storyville.webp" },
  crescent:   { title: "The Crescent City Lynchings", author: "Tom Smith", year: 2007, asin: "1592289010", plate: "paper", cover: "img/covers/crescent.webp" },
  vendetta:   { title: "Vendetta", author: "Richard Gambino", year: 1977, asin: "1550711032", plate: "accent", cover: "img/covers/vendetta.webp" },
  ballad:     { title: "The Ballad of Robert Charles", author: "K. Stephen Prince", year: 2021, asin: "1469661829", plate: "ink", cover: "img/covers/ballad.webp" },
  carnival:   { title: "Carnival of Fury", author: "William Ivy Hair", year: 1976, asin: "0807133345", plate: "paper", cover: "img/covers/carnival.webp" },
};

// One entry for each atlas we sell. To add an atlas, copy the whole block.
// stops   in walking order, with the same keys as clue-data.js. Each needs at least one book.
// books   [book, what the investigator says about it]
const SHELVES = [
  {
    atlas: "New Orleans",
    key: "new-orleans",
    home: "new-orleans.html",
    stops: [
      { key: "lalaurie", title: "The house on Royal Street", year: 1834, books: [
        ["long", "A historian goes back to the records and sorts what happened in that house from what got added later. Read this one first."],
        ["madmadame", "The short one, at 144 pages. It asks who she was and how much of the legend holds up."],
      ] },
      { key: "moity", title: "The trunks on Ursulines", year: 1927, books: [
        ["gumbo", "Louisiana folklore, collected by the state’s Writers’ Program. It has a ghost story that’s been tied to this case. Folklore isn’t evidence, but you should know what people say."],
        ["adler", "A study of killing and policing in this city from 1920 to 1945. I can’t promise it covers our case. It covers the city it happened in."],
      ] },
      { key: "addie", title: "The apartment on Rampart", year: 2006, books: [
        ["shake", "A reporter’s account of Addie Hall, Zackery Bowen, the war he came home from and the year after Katrina."],
      ] },
      { key: "axeman", title: "The Axeman’s letter", year: 1918, books: [
        ["axeman", "Follows the attacks on the city’s grocers, and what happened to the people accused of them. Start with this one."],
        ["tallant", "Seven New Orleans cases, written up in 1952. The Axeman is one of them."],
      ] },
      { key: "townsend", title: "The will on Basin Street", year: 1883, books: [
        ["tallant", "Seven New Orleans cases, written up in 1952. Kate Townsend’s is one of them."],
        ["darkbayou", "Louisiana homicides, one chapter at a time. Turn to “The Madam’s Last Will.”"],
        ["storyville", "An illustrated account of the red-light district the city set up here in 1897, fourteen years after her death."],
        ["empire", "What the district turned into: the man who ran Storyville, and the fight to shut it down."],
      ] },
      { key: "hennessy", title: "The chief on Girod Street", year: 1890, books: [
        ["crescent", "The chief’s murder, the trials and the mob, built from the newspapers of the day. It leaves the judging to you."],
        ["vendetta", "The same file from the other side: what was done to the Italian immigrants who got the blame."],
      ] },
      { key: "mabry", title: "The night on Rousseau Street", year: 1900, books: [
        ["ballad", "That week in July 1900, how it was written down, and who was left out of the record."],
        ["carnival", "The life of Robert Charles, from a sharecropper’s cabin in Mississippi to the week the mobs came out."],
      ] },
    ],
  },
];
