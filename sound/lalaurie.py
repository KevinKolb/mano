"""Royal Street, April 10, 1834. A dance upstairs, the fire, then the same tune again, slowly, for the people in the attic."""
import sys
from kit import *
T = 178

# The dance: a contredanse in D minor over a habanera bass.
A = "A4 2, D5 1, F5 1, E5 3, D5 1 | C#5 1, D5 2, E5 1, A4 4 | A4 2, E5 1, G5 1, F5 3, E5 1 | D5 1, E5 2, F5 1, D5 4 | F5 2, A5 1, F5 1, G5 3, F5 1 | E5 1, F5 2, G5 1, Bb4 4 | A4 1, D5 2, F5 1, E5 2, C#5 2 | D5 6, r 2"
B = "C5 2, F5 2, A5 3, G5 1 | F5 1, G5 2, A5 1, C5 4 | Bb4 2, E5 2, G5 3, F5 1 | E5 1, F5 2, G5 1, C5 4 | D5 2, F5 2, Bb5 3, A5 1 | G5 1, A5 2, Bb5 1, D5 4 | A5 1, F5 2, D5 1, E5 2, C#5 2 | D5 6, r 2"
CH = dict(Dm=("D2", "A2", "F3", "A3"), A7=("A1", "E2", "C#3", "G3"), Gm=("G1", "D2", "Bb2", "G3"), F=("F1", "C2", "A2", "F3"), C7=("C2", "G2", "E3", "Bb3"), Bb=("Bb1", "F2", "D3", "Bb3"), DA=("A1", "F2", "D3", "A3"))
AC = "Dm A7 A7 Dm F Gm DA Dm".split(); BC = "F F C7 C7 Bb Gm DA Dm".split()
S = 60 / 82 / 4; BAR = 8 * S
piano = Part(0)
def dance(text, chords, t, bars=8, vel=70):
    notes, _ = line(text, S, t)
    for a, n, l in notes:
        if a - t < bars * BAR - 0.01:
            accent = 9 if abs((a - t) / S % 4) < 0.01 else 0
            piano.note(a, n, l * 0.92, vel + accent, 0.008); piano.note(a + 0.004, n - 12, l * 0.8, vel - 22, 0.008)
    for b, c in enumerate(chords[:bars]):
        root, fifth, third, top = map(midi, CH[c]); at = t + b * BAR
        for k, (n, l) in zip((0, 3, 4, 6), ((root, 3), (fifth, 1), (third, 2), (top, 2))):
            piano.note(at + k * S, n, l * S * 0.95, vel - 14, 0.007)
            if k == 4: piano.note(at + k * S, top, l * S * 0.8, vel - 24, 0.007)
t0 = 13.0
dance(A, AC, t0); dance(B, BC, t0 + 8 * BAR, vel=74); dance(A, AC, t0 + 16 * BAR, vel=76)
dance(B, BC, t0 + 24 * BAR, bars=5, vel=78)      # they stop in the middle of a phrase
stop = t0 + 29 * BAR
p = piano.render(T, 0.7)
p = p * curve([(0, 1), (stop - 0.15, 1), (stop + 0.5, 0.0), (T, 0)], T)
p = bump(band(p, 160, 1500, 1), 520, 0.7)        # heard through a shutter, from the street
p = pan(p, 0.28) * 0.6 + p * 0.4
p = room(level(p, -21), 1.3, 0.38, 1800, 0.012)

# The slow version: solo cello, with low strings under it.
U = 0.47; c0 = 86.0
SLOW = "A3 2, D4 1, F4 1, E4 3, D4 1 | C#4 2, D4 1, E4 1, A3 4 | A3 2, E4 1, G4 1, F4 3, E4 1 | D4 2, E4 1, F4 1, D4 4 | F4 2, A4 2, G4 3, F4 1 | E4 2, F4 1, G4 1, Bb3 4 | A3 2, D4 1, F4 1, E4 2, C#4 2 | D4 8"
cello = Part(42); notes, end = line(SLOW, U, c0)
for a, n, l in notes:
    cello.note(a - 0.05, n, l + 0.07, 62 + (n - 57) * 1.6, 0.012)
    top = 88 + (n - 57) * 1.8
    cello.swell(a, l * 0.45, top - 22, top); cello.swell(a + l * 0.5, l * 0.45, top, top - 20)
    if l > 1: cello.swell(a + 0.35, 0.6, 0, 46, 1); cello.cc(a + l, 1, 0)
v = room(pan(level(band(cello.render(T), 70, 6000), -23), -0.12), 2.6, 0.36, 3200, 0.03)
low = Part(48); HOLD = [("D2", "A2", "F3"), ("A1", "E2", "G3"), ("A1", "E2", "C#3"), ("D2", "A2", "F3"), ("F2", "C3", "A3"), ("G1", "D2", "Bb2"), ("A1", "D2", "F3"), ("D2", "A2", "D3")]
low.swell(56, 12, 20, 70); low.note(56, midi("D2"), 30.5, 58); low.note(62, midi("A2"), 24.5, 50); low.note(68, midi("Eb3"), 9, 40); low.note(76.5, midi("D3"), 10, 42)
for b, chord in enumerate(HOLD):
    for n in chord: low.note(c0 + b * 8 * U, midi(n), 8 * U + 0.25 + (b == 7) * 40, 54)
low.swell(end, 38, 72, 20)
s = room(level(band(low.render(T), 45, 1700), -26), 3.0, 0.4, 2400, 0.03)

# The street. The cathedral's own bells, recorded at Jackson Square.
bell = band(field("aporee_14753_17211", 144.2, 4.6), 330, 3600); bell = fade(bell, 0.02, 2.6)
def strike(t, gain, wet=0.35): put(bells, room(np.pad(bell, ((0, SR * 3), (0, 0))), 3.2, wet, 2400, 0.05) * gain, t)
bells = np.zeros((T * SR, 2)); peak = abs(bell).max()
bell = bell / peak * 0.42
strike(4.5, 0.7, 0.55)
t = 51.0; k = 0
while t < 79: strike(t, min(1.0, 0.35 + k * 0.05) * (1 if t < 70 else (79.5 - t) / 9.5 + 0.12)); t += 1.18 + rng.normal(0, 0.05); k += 1
for i in range(7): strike(end + 1.5 + i * 5.2, 1.0 - i * 0.05, 0.45)   # seven, one for each person brought out

cart = field("aporee_29057_33452", 4.5, 30); cart = band(cart, 130, 5000); n = len(cart)
cart = fade(level(cart, -27) * curve([(0, 0.25), (3, 0.8), (6, 1), (12, 1.5), (30, 2)], 30), 3, 9)
fire = band(loop(field("aporee_27776_32009", 6, 50), 66, 3), 90, 9000)
air = band(field("aporee_34715_39911", 39, 30), 900, 7000)
mix = np.zeros((T * SR, 2))
put(mix, pan(cart, np.linspace(-0.8, 0.7, n)), 1)
put(mix, pan(cart, np.linspace(0.7, -0.6, n)) * 0.55, T - 31)
put(mix, fade(level(fire, -29), 14, 22) * 1.0, 45)
mix += loop(level(air, -46), T, 3)
mix += p * 0.95 + v * 1.0 + s + bells
finish(fade(mix, 1.5, 6), sys.argv[1])
