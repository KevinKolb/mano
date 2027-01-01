// The front page: the time machine idling behind the welcome, and one plate for each era with what its investigator says.
// The plates are samples, not links, and the cities have their own page, so nobody lands in a city by accident.
import { ERAS, eraFor, loadFonts } from "./eras.js";
import { el } from "./dom.js";
import { drift } from "./trip.js";

// Each line is from that year's stop.
const SAID = [
  [1834, "I am obliged to you for coming."],
  [1883, "Then I had occasion to read the will."],
  [1890, "They have shot the chief."],
  [1900, "We must get it down right."],
  [1918, "This one has us stumped."],
  [1927, "Here’s the dope."],
  [2006, "I want something of hers in the file."],
];
loadFonts(...ERAS);
document.getElementById("years").replaceChildren(...SAID.map(([year, line]) => el("li", { className: `${eraFor(year).name} plate` },
  el("div", {}, el("span", { className: "when" }, String(year)), el("strong", {}, `“${line}”`)))));

drift(document.getElementById("drift"), document.getElementById("dial"), document.getElementById("still"), SAID.map(([year]) => year));
