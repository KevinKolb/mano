"""The time machine's sound: python3 trip.py city|again|stop <file>. It follows the timing and speed of site/js/trip.js."""
import sys
from kit import *
which, path = sys.argv[1:]
# step in, fly, land, and how long it rings afterward, in seconds. Change these together with trip.js.
step, fly, land, ring = dict(city=(.8, 2.9, 1.1, 0), again=(.35, 1.0, .65, 0), stop=(.15, 1.9, .55, 1.3))[which]
total = step + fly + land; seconds = total + ring; n = int(seconds * SR); t = np.arange(n) / SR
flown = np.clip((t - step) / fly, 0, 1); landed = np.clip((t - step - fly) / land, 0, 1); after = np.clip((t - total) / .5, 0, 1)
speed = (.22 + 2.3 * np.sin(flown * np.pi) + landed * .8) * (1 - after)   # the same speed the dates fly at
pace = np.clip((speed - .22) / 2.3, 0, 1)
mix = np.zeros((n, 2))

def ping(parts, length, noise=0.0, low=900, high=6000):
    """A struck piece of metal or wood: (pitch, loudness, how long it rings)."""
    x = np.arange(int(length * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x / d) for f, a, d in parts)
    y = y * np.clip(x / .0008, 0, 1) + noise * band(rng.normal(size=(len(x), 1)), low, high)[:, 0] * np.exp(-x / .004)
    return fade(np.stack([y, y], 1), 0, min(.02, length / 3))

# The latch, and a hand winding the spring while the machine opens.
put(mix, ping([(74, .7, .09), (148, .6, .05), (410, .35, .03), (1190, .15, .05)], .5, .5, 300, 3000) * .36, 0)
if step > .3:
    for i, at in enumerate(np.arange(.14, step, .052)): put(mix, pan(ping([(1500 + 22 * i, .5, .008), (2700 + 40 * i, .3, .012)], .06, .6) * .1, -.3), at)
# The clockwork. It ticks faster as the years go by faster, from one side to the other.
turns = np.cumsum(speed) / SR * 8.5; beats = np.searchsorted(turns, np.arange(.3, turns[-1], 1)); beats = beats[beats < (total + .25) * SR]
for i, at in enumerate(beats):
    f = 1 + .06 * (i % 2); put(mix, pan(ping([(640 * f, .5, .012), (2150 * f, .5, .014), (3900 * f, .25, .01)], .08, .7) * .15 * (1 - .45 * pace[at]), .55 * (-1) ** i), at / SR)
# The wheels: a hum that climbs and falls with the speed.
phase = 2 * np.pi * np.cumsum(49 * (1 + .62 * pace)) / SR
hum = sum(np.sin(phase * k + k) * a for k, a in ((1, 1), (1.5, .4), (2, .55), (3.01, .3), (4.02, .16), (6, .08))) * (1 - .25 * np.sin(2 * np.pi * turns))
swell = np.clip(t / (step + .2), 0, 1) ** 2 * (.3 + .7 * pace) * (1 - landed) ** .8
mix += np.stack([hum, np.roll(hum, 400)], 1) * swell[:, None] * .06
# The wind of the years: noise whose brightness follows the speed.
centers = np.geomspace(140, 5200, 11); middle = 260 * 11 ** (pace * .9 + landed * .12)
for c in centers: mix += band(rng.normal(size=(n, 2)), c / 1.3, c * 1.3) * (np.exp(-(np.log(c / middle) / .62) ** 2) * (.1 + .9 * pace ** 1.3 + .3 * np.sin(np.pi * landed) ** 1.5))[:, None] * (.11 if which == "city" else .15) * (c / 800) ** -.25

def passing(x, at, side, gain):
    """Music you fly past: it swells, slides down in pitch and crosses to the other side."""
    m = int(1.15 * SR); u = np.arange(m) / m; rate = 2 ** ((2.2 * np.cos(np.pi * u)) / 12); where = np.cumsum(rate)
    y = np.stack([np.interp(where, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    y = level(band(y, 180, 5000), -16) * np.exp(-((u - .5) / .2) ** 2)[:, None] * fade(np.ones((m, 2)), .1, .15)
    put(mix, room(pan(y, side * np.cos(np.pi * u)), .9, .25, 4000) * gain, max(0, at - .57))
def play(program, chords, unit, channel=0, vel=92, hold=.9):
    part = Part(program, channel)
    for i, notes in enumerate(chords):
        for name in notes.split(): part.note(i * unit, midi(name), unit * hold, vel)
    return part.render(1.6)

if which == "city":  # Written for this trip. Each one passes at about its own date, on the way down from today.
    at = lambda share: step + fly * share
    passing(play(5, ["E3 B3 D4 G4", "E3", "A3 C4 E4 G4", "A3 B4", "D3 A4 C5 F#4", "D4"], .22), at(.37), -1, .8)                       # 1970s electric piano
    passing(play(61, ["F4 A4 C5 D5", "G4 B4 D5 E5", "F4 A4 C5 D5", "Ab4 C5 D5 F5", "G4 Bb4 D5 F5", "G4 Bb4"], .17, hold=.55), at(.52), 1, .8)   # 1930s swing brass
    passing(play(3, ["C3 E5", "G4 C5", "G2 E5 C5", "G4 A5", "C3 G5", "E4 E5", "G2 D5", "G4 C5"], .14, vel=104), at(.66), -1, .85)            # 1900s rag
    passing(play(10, ["G5 B5", "D6", "B5 G6", "A5 F#6", "D6", "C6 A6", "G5 B5", "D6"], .15), at(.8), 1, .75)                              # 1880s music box
# Landing: the air opens, the floor comes up, and a clock strikes once.
put(mix, ping([(52, .8, .22), (104, .5, .14), (208, .3, .07)], 1.0, .1, 100, 700) * .3, step + fly + land * .12)
gong = ping([(262, .5, .9), (393, .32, .8), (524, .3, .6), (787, .16, .4), (1249, .08, .2)], 2.4) * .16
put(mix, room(np.pad(gong, ((0, SR), (0, 0))), 2.0, .4, 3200), step + fly + land * .3)
finish(fade(mix, .004, .32 if not ring else 1.0), path, -20, 80)
