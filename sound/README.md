# Sound for the stops

`lalaurie.py` and `axeman.py` write the music, play it, and mix it with field recordings. `kit.py` holds the tools.

    apt install fluidsynth ffmpeg musescore-general-soundfont-lossless
    pip install numpy scipy mido
    RAW=raw python3 lalaurie.py ../site/free/sound/lalaurie.mp3
    RAW=raw python3 axeman.py night ../site/paid/new-orleans/sound/night.mp3
    RAW=raw python3 axeman.py band ../site/paid/new-orleans/sound/band.mp3

`raw/` isn't in the repo. Each recording goes in `raw/<name>/a.audio`, where the name is its Internet Archive id. They're listed in `site/attributions.html`.

A stop plays what its `sound` entry says, in `site/free/*.json` or `site/paid/*/stops.json`. `sound.solved` takes over once part 1 is solved. Never let the first sound give away an answer.
