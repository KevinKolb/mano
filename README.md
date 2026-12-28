# mano
## Murder Atlas: New Orleans

A scavenger hunt through real New Orleans murders.

### How to play it

Open `index.html` in a browser and choose "Take the case". The rules, the flow of screens and the numbers you can change are in [GAMEPLAY.md](GAMEPLAY.md).

### Files

- `index.html`: the home page. The cover is the Hennessy case.
- `clue.html`: where a case is played, such as `clue.html#hennessy`
- `clue-data.js`: every stop, question, hint, direction and case file line
- `game.js`: the screens, the clock and the score
- `map.js`: the players' map, traced from an 1845 plan of the city
- `styles.css`: the look of every page

To add a stop, add an entry to `clue-data.js`. The notes at the top of that file say what goes in each line.

### Home page mockups

The site's design comes from the third one.

Open any of these in a browser. They are plain HTML with no build step.

- `mockups/1-red-map.html`: the French Quarter plan is the hero
- `mockups/2-carnival-night.html`: Mardi Gras poster built around the Axeman's letter
- `mockups/3-first-clue.html`: the page opens on a clue you can play

Prices, play times and rules are placeholders. The Quarter plan is a schematic, not to scale.

### Attributions

`attributions.html` credits every picture, typeface and source on the site. Update it whenever you add one.

The mockups also use engravings from *Peculiarities of American Cities* by Willard Glazier ([Project Gutenberg 35575](https://www.gutenberg.org/ebooks/35575)), and League Gothic, Libre Franklin and Alegreya Sans (SIL Open Font License) and Ultra (Apache License 2.0) from Google Fonts.
