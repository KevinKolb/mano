// Every atlas for sale. The site and the server both read this file, so the price is set in one place.

// Off: every case is open to anyone, and nothing on the site asks for money or a code. Turn it on once Stripe is set up,
// and each atlas goes back to one free case with the rest sealed. The server reads it too. See "Going live" in README.md.
export const SELLING = false;

// How many phones one purchase opens, the buyer's included. how-it-works.html says it in words, and npm test checks that they agree.
export const PHONES = 5;
// How many times a full group can swap one phone for another.
export const MOVES = 5;

//
// price     in US cents, for one group of up to PHONES phones, before sales tax
// taxCode   what Stripe Tax treats it as: hosted software for personal use. Confirm it with an accountant.
//           The full list is at https://docs.stripe.com/tax/tax-codes
// spot      where a stop's pin goes on the sheet, in the sheet's own pixels
// area      all a sealed stop shows. Never put an answer or the exact place here: anyone can read this file
// free      the stop anyone can play while the others are for sale, and the only one that can be tried from home
export const ATLASES = {
  "new-orleans": {
    name: "New Orleans",
    price: 1900,
    taxCode: "txcd_10103000",
    free: "lalaurie",
    page: "new-orleans.html",
    miles: "3 miles",
    walk: "65 minutes",
    span: "1834 to 2006",
    ranks: [[7, "Chief"], [5, "Captain"], [3, "Detective"], [0, "Patrol officer"]],
    sheet: {
      img: "img/atlas/sheet-aged.webp", width: 2004, height: 972, columns: 8, rows: 4,
      alt: "Hand-colored 1845 street plan of New Orleans, from Central City on the left to the French Quarter on the right, with the Mississippi below",
      credit: "Norman’s Plan of New Orleans & Environs, 1845. Library of Congress",
      // The walk, drawn along the 1845 streets.
      route: "M1748 486H1691V246H1441V486H1085V196H1025L965 205L600 352L508 372V503L151 529",
      // Turns a phone's longitude and latitude into a place on the sheet. Good to about a block.
      place: (longitude, latitude) => {
        const x = (longitude + 90.0885) * 27027, y = (29.9685 - latitude) * 31200;
        return [(1.2777 * x - 3.1183 * y + 2624.3) * 0.6, (2.7198 * x + 2.198 * y - 1672.5) * 0.6];
      },
    },
    stops: [
      { key: "lalaurie", title: "The house on Royal Street", year: 1834, area: "French Quarter", spot: [1748, 486], hook: "A fire brought the neighbors in. What they found above stairs brought the mob." },
      { key: "moity", title: "The trunks on Ursulines", year: 1927, area: "French Quarter", spot: [1691, 428], hook: "Two trunks, two women, and a husband on the lam under a phony name." },
      { key: "addie", title: "The apartment on Rampart", year: 2006, area: "French Quarter", spot: [1576, 246], hook: "Everybody’s going to tell you what he did. I want something of hers in the file." },
      { key: "axeman", title: "The Axeman’s letter", year: 1918, area: "French Quarter", spot: [1441, 456], hook: "He told the whole city how to live through one night. The trail has gone cold." },
      { key: "townsend", title: "The will on Basin Street", year: 1883, area: "Off Canal Street", spot: [1025, 196], hook: "We know who killed her. Then I had occasion to read the will." },
      { key: "hennessy", title: "The chief on Girod Street", year: 1890, area: "Downtown", spot: [508, 372], hook: "They have shot the chief. Nineteen men stand charged, and charged is not the same as proved." },
      { key: "mabry", title: "The night on Rousseau Street", year: 1900, area: "Central City", spot: [151, 529], hook: "Her name was Hannah Mabry. We must get it down right." },
    ],
  },
};

export const dollars = (cents) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

// The square of the sheet a stop is in, such as G2.
export function gridOf({ sheet }, [x, y]) {
  return "ABCDEFGHIJ"[Math.floor(x / (sheet.width / sheet.columns))] + (Math.floor(y / (sheet.height / sheet.rows)) + 1);
}
