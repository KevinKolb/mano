# mano
## Murder Atlas: New Orleans

A scavenger hunt through real New Orleans murders.

One map with seven stops. Each stop is a different case with one puzzle that needs something at the stop.

### How to play it

Open `index.html` in a browser. The rules, the flow of screens and the numbers you can change are in [GAMEPLAY.md](GAMEPLAY.md).

### Files

- `index.html` and `cover.js`: the home page, with the map on the cover
- `clue.html`: where the hunt is played. `clue.html#hennessy` leads to that stop
- `clue-data.js`: every stop, puzzle, hint and direction
- `puzzles.js`: how each kind of puzzle works
- `game.js`: the screens, the clock and the score
- `map.js`: the city map and its pins
- `styles.css`: the look of every page
- `store.html`, `books-data.js`, `books.js` and `books.css`: the Amazon bookstore, and the books on each stop page. Add a book, or change the Amazon Associates code, in `books-data.js`
- `archive/`: stops taken out of the hunt, and how to bring them back

To add a stop, add an entry to `clue-data.js`. It gets a pin and a number by itself. Numbers follow the order in that file, which is the walking order.

### When you change a script or the styles

Raise the number after `?v=` in `index.html`, `clue.html` and `attributions.html`. Without that, phones can keep the old file for about ten minutes.

### The six-stop Hennessy walk

An earlier version followed Hennessy's last walk through six stops downtown. It is kept whole on the [hennessy-walk branch](https://github.com/KevinKolb/mano/tree/hennessy-walk).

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
