# Sound for the stops

`lalaurie.py`, `axeman.py` and `stops.py` (the other five) write the music, play it, and mix it with field recordings. `kit.py` holds the tools.

    apt install fluidsynth ffmpeg musescore-general-soundfont-lossless
    pip install numpy scipy mido
    RAW=raw python3 lalaurie.py ../site/free/sound/lalaurie.mp3
    RAW=raw python3 axeman.py night ../site/paid/new-orleans/sound/night.mp3
    RAW=raw python3 axeman.py band ../site/paid/new-orleans/sound/band.mp3
    RAW=raw python3 stops.py moity ../site/paid/new-orleans/sound/moity.mp3

`raw/` isn't in the repo. Each recording goes in `raw/<name>/a.audio`, where the name is its Internet Archive id. They're listed in `site/attributions.html`.

A stop plays what its `sound` entry says, in `site/free/*.json` or `site/paid/*/stops.json`. `sound.solved` takes over once part 1 is solved. Never let the first sound give away an answer.

## The time machine trip

    python3 trip.py city ../site/sound/trip-city.mp3

Also `again` (the same city a second time) and `stop` (before a stop opens). They need no recordings. Their timing and speed copy `site/js/trip.js`, so make all three again if that changes. `site/js/trip-sound.js` plays them.

## Starting when the player arrives

Each stop's `arrive` entry has its place, `at` (latitude, longitude), and how many meters around it count, `within`. `site/js/fence.js` decides when someone has arrived, `site/js/walk.js` asks the phone for its location and starts the sound, and `test/fence.test.js` checks both the rules and that no two areas touch. The places come from historical marker listings, except Hennessy's, which comes from the old map pin and is only good to about a block. Check them all on the street.

To try it away from New Orleans, add `?try` to a page's address, as in `clue.html?try#lalaurie`. You can walk up to a stop, or put the first one where you're standing.

The browser gives no location while the phone is locked or another app is in front. Only an app from the App Store could do that.
