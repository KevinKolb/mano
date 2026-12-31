"""St. Peter Street, a quarter past midnight, St. Joseph's night, March 1919.
night.mp3 plays until the first puzzle is solved and holds back what the letter asked for. band.mp3 comes after."""
import sys
from kit import *
which, out = sys.argv[1:]
S = 60 / 196 / 2   # an eighth note

def street(T):
    frogs = band(loop(field("aporee_45956_52199", 10, 70), T, 4), 350, 4200)
    return room(level(frogs, -45), 1.2, 0.5, 2500)
def whistle(t, mix, gain):
    """A steamboat on the river: three pipes, breath and all, a long way off."""
    n = int(4.6 * SR); x = np.arange(n) / SR; env = np.clip(x / 0.5, 0, 1) * np.clip((4.4 - x) / 0.7, 0, 1); y = np.zeros(n)
    for f, a in ((233, 1), (293, 0.8), (349, 0.6)):
        drift = 1 - 0.05 * np.exp(-x * 5) - 0.03 * np.clip(x - 3.8, 0, 1); ph = 2 * np.pi * np.cumsum(f * drift + rng.normal(0, 2, n)) / SR
        y += a * (np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph))
    y = y + band(rng.normal(0, 1, (n, 1)), 200, 1400)[:, 0]
    y = np.stack([y * env] * 2, 1); y = np.pad(y, ((0, SR * 5), (0, 0)))
    put(mix, room(band(level(y, -39), 150, 700), 4.5, 0.85, 900, 0.1) * gain, t)

# The creeping figure both halves share.
CREEP = "D2 2, r 1, D2 1, F2 2, E2 2 | Eb2 2, r 1, Eb2 1, D2 2, C#2 2 | D2 2, r 1, D2 1, F2 2, G2 2 | G#2 2, r 1, G#2 1, A2 4"

def night():
    T = 132; mix = street(T); U = 0.3
    bass, t = Part(32), 16.0
    for turn in range(6):
        if turn == 3: t += 6
        notes, t2 = line(CREEP, U, t)
        for a, n, l in notes: bass.note(a, n, l * 1.5, 66 + turn * 2, 0.012)
        t = t2 + (2.4 if turn % 2 else 0)
    b = room(level(band(bass.render(T), 40, 1500), -22), 1.8, 0.28, 1800)
    keys = Part(0)
    for a, n in ((26, "A2"), (27.2, "Bb2"), (35.6, "C#4"), (36.2, "D4"), (45.5, "G#3"), (46.7, "A3"), (68, "F4"), (69.2, "E4"), (70.4, "Eb4"), (71.6, "D4"), (87.8, "Bb2"), (89, "A2"), (97.5, "C#4"), (98.1, "D4"), (108, "D2")):
        keys.note(a, midi(n), 3.5, 44, 0.01); keys.note(a + 0.01, midi(n) - 12, 3.5, 36, 0.01)
    k = room(level(band(keys.render(T), 60, 1600), -31), 3.2, 0.55, 1800, 0.04)
    low = Part(48); low.swell(30, 14, 10, 64); low.swell(46, 8, 64, 20); low.swell(62, 24, 20, 78); low.swell(90, 26, 78, 5)
    for n, a, l in (("D2", 30, 86), ("A2", 34, 20), ("Bb2", 54, 9), ("A2", 63, 14), ("Eb3", 70, 9), ("D3", 79, 34), ("G#2", 77, 10), ("A2", 87, 26)): low.note(a, midi(n), l, 50)
    s = room(level(band(low.render(T), 45, 1200), -30), 3, 0.45, 1800)
    steps = band(field("aporee_71023_82830", 1.5, 20), 420, 6000); steps = fade(level(steps, -34), 3, 4)
    put(mix, pan(steps, np.linspace(-0.9, 0.8, len(steps))) * 1.3, 5); put(mix, pan(steps[: 13 * SR], 0.7 - np.linspace(0, 1, 13 * SR)) * 0.8, 104)
    boards = band(field("aporee_14763_17221", 9, 26), 230, 6000)
    boards = fade(level(boards, -32), 1, 4) * (0.5 + 0.5 * np.sin(np.linspace(0, 9 * np.pi, len(boards))) ** 2)[:, None]
    put(mix, room(pan(boards, -0.35), 0.5, 0.25, 2500), 50)
    # The cathedral clock marks the quarter.
    chime = fade(band(field("aporee_14753_17211", 129.8, 14.2), 430, 4000), 0.3, 1.5)
    put(mix, room(np.pad(chime / abs(chime).max() * 0.16, ((0, SR * 4), (0, 0))), 3.5, 0.6, 2200, 0.08), 80)
    whistle(1.5, mix, 0.9); whistle(43, mix, 0.7); whistle(117, mix, 0.8)
    finish(fade(mix + b + k + s, 1.5, 6), out, -21)

A = """D5 2, r 1, A4 1, D5 1, E5 1, F5 2 | r 1, F5 1, E5 1, D5 1, A4 4 | C#5 2, r 1, A4 1, C#5 1, E5 1, G5 2 | r 1, G5 1, F5 1, E5 1, C#5 4 |
D5 2, r 1, A4 1, D5 1, E5 1, F5 2 | r 1, F5 1, G5 1, G#5 1, A5 4 | G#5 2, E5 1, D5 1, B4 2, G#4 2 | A4 1, B4 1, C#5 1, E5 1, A5 2, r 2 |
A5 2, r 1, F5 1, A5 1, F5 1, D5 2 | C5 1, D5 1, F#5 1, A5 1, C6 4 | Bb5 3, G5 1, D5 2, Bb4 2 | G4 1, Bb4 1, D5 1, G5 1, Bb5 2, r 2 |
A5 2, F5 1, D5 1, A4 2, D5 2 | C#5 1, E5 1, G5 1, Bb5 1, A5 2, G5 2 | D5 2, A4 1, F4 1, D4 2, r 2 | r 4, C5 1, D5 1, E5 1, G5 1"""
B = """A5 3, F5 1, C5 2, F5 2 | A5 1, G#5 1, A5 1, C6 1, A5 4 | F#5 3, D5 1, A4 2, D5 2 | F#5 1, F5 1, F#5 1, A5 1, F#5 4 |
F5 3, D5 1, B4 2, D5 2 | G5 1, F#5 1, G5 1, B5 1, G5 4 | E5 2, G5 1, Bb5 1, A5 2, G5 2 | E5 1, D5 1, C5 1, Bb4 1, C5 2, r 2 |
A5 3, F5 1, C5 2, F5 2 | A5 1, C6 1, A5 1, F5 1, Eb5 4 | D5 1, F5 1, Bb5 2, D6 2, Bb5 2 | B5 1, D6 1, B5 1, Ab5 1, F5 4 |
C6 3, A5 1, F5 2, A5 2 | F#5 2, A5 1, C6 1, A5 2, F#5 2 | G5 1, A5 1, B5 1, D6 1, C6 2, E5 2 | F5 4, r 4"""
CA = "Dm Dm A7 A7 Dm Dm E7 A7 Dm D7 Gm Gm Dm A7 Dm C7".split()
CB = "F F D7 D7 G7 G7 C7 C7 F F7 Bb Bd F D7 G7C7 F".split()
TONES = dict(Dm=(2, 5, 9), A7=(9, 1, 4, 7), E7=(4, 8, 11, 2), D7=(2, 6, 9, 0), Gm=(7, 10, 2), C7=(0, 4, 7, 10), F=(5, 9, 0), G7=(7, 11, 2, 5), F7=(5, 9, 0, 3), Bb=(10, 2, 5), Bd=(11, 2, 5, 8))

def band_():
    bars = ["in"] * 4 + ["A"] * 16 + ["B"] * 16 + ["A2"] * 16 + ["B"] * 16 + ["OUT"] * 16
    chords = ["Dm"] * 4 + CA + CB + CA + CB + CB
    lead_in, BAR = 9.0, 8 * S; END = lead_in + len(bars) * BAR; T = int(END + 13)
    swing = lambda k: S * 0.14 if k % 2 else 0       # offbeats a little late
    at = lambda b, k: lead_in + b * BAR + int(k) * S + (k - int(k)) * S + swing(int(k))
    half = lambda b, k: (("G7", "C7")[k >= 4] if chords[b] == "G7C7" else chords[b])
    cornet, clar, bone, tuba, banjo, piano, kit = Part(56), Part(71), Part(57), Part(58), Part(105), Part(0), Part(0, 9)

    def sing(part, text, first, up=0, vel=92, short=0.88, bars_=16):
        t = 0
        for token in text.replace("|", ",").replace("\n", " ").split(","):
            name, steps = token.split(); steps = int(steps); b, k = divmod(t, 8)
            if name != "r" and b < bars_:
                a = at(first + b, k); accent = 8 if k in (0, 3, 4) and steps > 1 else 0
                n = midi(name) + up; l = steps * S * short - (0.03 if steps == 1 else 0)
                part.note(a, n, l, vel + accent, 0.009)
                if steps >= 4: part.swell(a + 0.3, l - 0.35, 0, 70, 1); part.cc(a + l, 1, 0)
            t += steps
    sing(cornet, A, 4); sing(cornet, B, 20, vel=97)
    sing(clar, A, 36, vel=88); sing(cornet, B, 52, vel=100); sing(cornet, B, 68, vel=108)

    # The clarinet weaves around the tune: chord notes in running eighths, turning at the edges, sliding in by half steps.
    r = np.random.default_rng(1919); pos, way = midi("A5"), 1
    for b in list(range(4, 36)) + list(range(52, 84)):
        low, high = (midi("E5"), midi("F6")) if b >= 20 else (midi("A4"), midi("C6"))
        rest = r.random() < 0.22
        for k in range(8):
            if rest and k < 3 or (b % 8 == 7 and k > 5): continue
            tones = TONES[half(b, k)]; steps = [n for n in range(low - 2, high + 3) if n % 12 in tones]
            ahead = [n for n in steps if (n - pos) * way > 0]
            if not ahead or not low <= ahead[0 if way > 0 else -1] <= high: way = -way; ahead = [n for n in steps if (n - pos) * way > 0]
            pos = ahead[0] if way > 0 else ahead[-1]
            if r.random() < 0.13: way = -way
            n = pos - 1 if k % 2 and r.random() < 0.22 else pos
            clar.note(at(b, k), n, S * 0.86, 74 + 8 * (k % 4 == 0) + (6 if b >= 68 else 0), 0.008)

    # The trombone slides up into the bar, then holds or answers.
    for b in range(4, 84):
        solo = 36 <= b < 52; root = min((n for n in range(midi("Bb2"), midi("B3")) if n % 12 == TONES[half(b, 0)][0]), key=lambda n: abs(n - 53))
        third = next(n for n in range(root, root + 6) if n % 12 == TONES[half(b, 0)][1]); a = at(b, 0)
        v = 72 if solo else 84 + (8 if b >= 68 else 0)
        if b % 2 == 0 and not solo:
            s0 = at(b - 1, 6)
            for x in np.linspace(0, 1, 16): bone.bend(s0 + x * (a - s0), -2 + 2 * x)
            bone.note(s0, root, a - s0 + 3.4 * S, v, 0.004); bone.note(at(b, 4), third, 3 * S, v - 6, 0.008)
        else:
            bone.note(a, root, 2 * S, v - 4, 0.008); bone.note(at(b, 3), third, S, v - 8, 0.008); bone.note(at(b, 4), root, 1.7 * S, v - 4, 0.008)
    # Rhythm section.
    for b in range(4, 84):
        for k in (0, 4):
            ch = TONES[half(b, k)]; pc = ch[0] if k == 0 or chords[b] == "G7C7" else ch[2 if len(ch) > 2 else 0]
            tuba.note(at(b, k), next(n for n in range(29, 41) if n % 12 == pc), 1.6 * S, 88, 0.006)
            if b >= 68 and k == 4 and b % 4 == 3: tuba.note(at(b, 6), next(n for n in range(29, 41) if n % 12 == ch[1]), S * 1.4, 84, 0.006)
        for k in (0, 2, 4, 6):
            for i, n in enumerate(sorted(next(m for m in range(55, 67) if m % 12 == p) for p in TONES[half(b, k)])): banjo.note(at(b, k) + i * 0.006, n, S * 0.9, 74 + 12 * (k in (2, 6)), 0.004)
        for k in (2, 6):
            for p in TONES[half(b, k)]: piano.note(at(b, k), next(m for m in range(57, 69) if m % 12 == p), S * 0.8, 66, 0.008)
        for k in (0, 4): piano.note(at(b, k), next(m for m in range(33, 45) if m % 12 == TONES[half(b, k)][0]), S * 1.2, 70, 0.006); kit.note(at(b, k), 35, 0.1, 74, 0.004)
        if 36 <= b < 52:
            for k, v in enumerate((82, 0, 64, 72, 82, 0, 74, 60)):   # woodblock under the clarinet
                if v: kit.note(at(b, k), 77 if k % 4 else 76, 0.1, v, 0.004)
        else:
            for k in range(8): kit.note(at(b, k), 38, 0.08, 66 if k % 4 == 2 else 34 + 10 * (k % 2), 0.005)
            if b % 4 == 3: [kit.note(at(b, 6) + i * S / 3, 38, 0.05, 46 + i * 5) for i in range(6)]
        if b in (4, 20, 52, 68): kit.note(at(b, 0), 49, 1.2, 82)
        if b >= 68 and b % 2: kit.note(at(b, 6), 49, 0.18, 70)
    notes, _ = line(CREEP, S, lead_in)          # the same creeping figure, now the introduction
    for a, n, l in notes: tuba.note(a, n + 12, l * 0.9, 84, 0.004); piano.note(a, n + 12, l * 0.9, 78, 0.004); bone.note(a, n + 12, l * 0.85, 70, 0.006)
    for n, part in (("F5", cornet), ("A5", clar), ("F3", bone), ("F2", tuba)): part.note(END, midi(n), S * 1.2, 105)
    for n in (53, 57, 60, 65): piano.note(END, n, S * 1.2, 92); banjo.note(END, n, S, 90)
    kit.note(END, 49, 0.14, 95); kit.note(END, 35, 0.1, 95)

    dry = np.zeros((T * SR, 2))
    for part, loud, where in ((cornet, -20, 0.05), (clar, -22.5, 0.4), (bone, -23.5, -0.4), (tuba, -24, -0.15), (banjo, -29, 0.55), (piano, -27, -0.5), (kit, -27, 0.1)):
        dry += pan(level(part.render(T), loud), where)
    # One horn, one wax disc: everybody plays into the same narrow funnel.
    mono = dry.mean(1, keepdims=True).repeat(2, 1); x = room(0.8 * mono + 0.2 * dry, 0.55, 0.22, 3200, 0.008)
    x = band(x, 190, 3800, 3); x = bump(bump(x, 850, 0.55), 1900, 0.5); x = level(x, -17); x = np.tanh(x * 1.7) / 1.7
    n = len(x); time = np.arange(n) / SR; turn = 60 / 78.26
    drift = time + 0.00028 * np.sin(2 * np.pi * time / turn) + 0.0005 * np.sin(2 * np.pi * time * 0.31)
    x = np.stack([np.interp(drift, time, x[:, c]) for c in (0, 1)], 1)
    # It starts down the block with a door shut, then somebody opens it.
    far = room(band(x, 120, 600), 1.6, 0.5, 900) * 0.8; opened = curve([(0, 0), (lead_in + 3.2 * BAR, 0), (lead_in + 4 * BAR, 1), (T, 1)], T)
    hiss = band(rng.normal(size=(n, 1)), 700, 5000) * 0.0016 * (1 + 0.35 * np.sin(2 * np.pi * time / turn))[:, None]
    ticks = np.zeros((n, 1)); ticks[rng.integers(0, n, T * 7), 0] = rng.exponential(0.05, T * 7) * rng.choice((-1, 1), T * 7); hiss = hiss + band(ticks, 900, 6000)
    mix = far * (1 - opened) + (x + hiss) * opened * curve([(0, 1), (END + 0.6, 1), (END + 3, 0), (T, 0)], T)
    mix += street(T) * (1 - 0.75 * opened * curve([(0, 1), (END, 1), (END + 3, 0), (T, 0)], T))
    whistle(1, mix, 0.8); whistle(END + 4, mix, 0.7)
    finish(fade(mix, 1.5, 4), out, -18)

night() if which == "night" else band_()
