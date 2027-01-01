// The home page: one plate for each era, dressed in its own look. They are samples, not links, so nobody lands in a city by accident.
import { ERAS, eraFor, loadFonts } from "./eras.js";
import { el } from "./dom.js";
import { rideOnChoosing } from "./trip.js";

const years = [1834, 1883, 1890, 1900, 1918, 1927, 2006];
loadFonts(...ERAS); // the trip shows a date in each of them
document.getElementById("years").replaceChildren(...years.map((year) => el("li", { className: `${eraFor(year).name} plate` },
  el("div", {}, el("span", { className: "when" }, String(year)), el("strong", {}, eraFor(year).title)))));

// Choosing a city, on the map or the shelf, takes you there in the time machine.
rideOnChoosing(document.querySelectorAll(".city, .volume"));
