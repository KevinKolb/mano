// The Cities page. Choosing a city, on the map or the shelf, takes you there in the time machine.
import { ERAS, loadFonts } from "./eras.js";
import { rideOnChoosing } from "./trip.js";

loadFonts(...ERAS); // the trip shows a date in each of them
rideOnChoosing(document.querySelectorAll(".city, .volume"));
