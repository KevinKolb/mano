# Archived stops

Cases taken out of the hunt but kept so they can come back.

## The duel in the park

City Park, 1840. Taken out on December 30, 2026, because it is too far to walk from the other stops.

To bring it back:

1. Copy the `oaks` entry from `oaks.js` into `clue-data.js`, after `lalaurie`.
2. Move `oaks.webp` back to `img/`.
3. The map now shows only the French Quarter, downtown and Central City. Use `map-whole-city.js` in place of `map.js`, and set every `spot` in `clue-data.js` with the formula at the top of that file.
4. Update the stop numbers and the wording about six stops, and put these credits back in `attributions.html`:
   - Picture: "Avenue under the oaks, old duelling grounds," Detroit Publishing Company, about 1910. [Library of Congress](https://www.loc.gov/item/2016811135/), LC-DIG-det-4a19851.
   - City Park’s outline: New Orleans neighborhoods from [Click That Hood](https://github.com/codeforgermany/click_that_hood).
   - Facts: the duel: [“The Old Duelling Grounds” by John Augustin](https://louisiana-anthology.org/texts/augustin/augustin--old_duelling_ground.html), and [New Orleans Historical](https://neworleanshistorical.org/items/show/109) for the trees.
