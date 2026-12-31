"""The other five stops: python3 stops.py <stop> <file.mp3>. Nothing here may give away a puzzle's answer."""
import sys
from kit import *

def moity():
    """Ursulines Avenue, October 1927. A blues on a phonograph upstairs. The needle sticks, and then we're on the docks."""
    T = 158; mix = np.zeros((T * SR, 2)); S = 60 / 74 / 3; BAR = 12 * S; t0 = 9.0
    TUNE = """r 3, C5 2, Eb5 1, F5 4, Eb5 2 | C5 6, r 6 | r 3, C5 2, Eb5 1, F5 2, Ab5 1, F5 3 | Eb5 2, C5 1, A4 6, r 3 | r 3, D5 2, F5 1, Ab5 4, F5 2 | D5 6, r 6 |
r 3, C5 2, Eb5 1, F5 2, Ab5 1, F5 3 | Eb5 2, C5 1, A4 6, r 3 | G5 5, E5 1, C5 3, Bb4 3 | Ab4 2, Bb4 1, D5 3, F5 3, Ab5 3 | F5 2, Eb5 1, C5 3, A4 3, C5 3 | F4 6, r 6"""
    CH = "F7 F7 F7 F7 Bb7 Bb7 F7 F7 C7 Bb7 F7 C7".split()
    horn, clar, piano, bass = Part(59), Part(71), Part(0), Part(32)
    for part, turn, v in ((horn, 0, 84), (clar, 1, 80)):
        for a, n, l in line(TUNE, S, t0 + turn * 12 * BAR)[0]:
            if l > 3 * S: part.bend(a - 0.01, -0.9); [part.bend(a + x * 0.16, -0.9 + 0.9 * x) for x in np.linspace(0, 1, 8)]; part.swell(a + 0.4, l - 0.4, 0, 60, 1); part.cc(a + l, 1, 0)
            part.note(a, n, l * 0.93, v, 0.015)
    # Each horn answers in the other's rests.
    for turn, part in ((0, clar), (1, horn)):
        for b, fill in ((1, "A5 1, C6 1, Eb6 1, D6 1, C6 1, A5 1"), (5, "Bb5 1, D6 1, F6 1, D6 1, Ab5 1, F5 1"), (11, "E5 1, G5 1, Bb5 1, C6 1, Bb5 1, G5 1")):
            for a, n, l in line(fill, S, t0 + (turn * 12 + b) * BAR + 6 * S)[0]: part.note(a, n - (12 if turn else 0), l * 0.9, 64, 0.012)
    for b in range(24):
        c = chord(CH[b % 12]); at = t0 + b * BAR; up = near(c[0], 29)
        for beat, n in enumerate((up, near(c[1], up), near(c[2], up), near(c[3], up))): bass.note(at + beat * 3 * S, n, 2.8 * S, 84, 0.01)
        for beat in range(4):
            for n in (near(c[1], 52), near(c[3], 52), near(c[2], 60)):
                piano.note(at + beat * 3 * S, n, 1.6 * S, 58, 0.01); piano.note(at + (beat * 3 + 2) * S, n, 0.8 * S, 46, 0.01)
        if b % 4 == 3: [piano.note(at + (6 + k) * S, near(p, 72), S, 54, 0.01) for k, p in enumerate((c[0], c[1], c[2], c[3], c[2], c[1]))]
    dry = sum(pan(level(p.render(T), v), w) for p, v, w in ((horn, -20, 0), (clar, -22, 0.2), (piano, -25, -0.3), (bass, -23, 0)))
    rec = disc(room(dry, 0.5, 0.2, 3500), 130, 4800, 1.2)
    stick = int((t0 + 19 * BAR + 4 * S) * SR); turn = int(60 / 78.26 * SR); out = rec.copy(); out[stick:] = 0; at = stick   # the needle jumps back a groove
    for k in range(17):
        g = fade(rec[stick - turn: stick], 0.004, 0.004) * min(1, 1.25 - k * 0.045); put(out, g, at / SR); at += turn
    gone = at / SR
    out = pan(out, 0.25) * 0.5 + out * 0.5
    out = room(band(out, 150, 3000), 0.9, 0.3, 2200) * curve([(0, 0.0), (4, 0.75), (gone, 0.8), (gone + 0.05, 0), (T, 0)], T); mix += level(out, -22)
    heat = band(field("aporee_14751_17209", 8, 38), 2300, 8000); mix += loop(level(heat, -40), T, 4) * curve([(0, 1), (gone, 1), (gone + 14, 0.25), (T, 0.2)], T)
    boards = band(field("aporee_14763_17221", 40, 9), 230, 6000); put(mix, room(fade(level(boards, -31), 0.5, 2), 0.5, 0.3), gone + 1.5)
    water = band(field("aporee_14764_17222", 60, 40), 220, 6000); put(mix, fade(loop(level(water, -34), T - gone - 5, 4), 8, 6), gone + 5)
    whistle(gone + 9, mix, 1.3, (98, 147, 196), 5.5); whistle(T - 13, mix, 1.0, (98, 147, 196), 5)
    harp = Part(22); U = S * 1.35; q = gone + 15
    SLOW = "r 3, C5 2, Eb5 1, F5 4, Eb5 2 | C5 8, r 4 | r 3, C5 2, Eb5 1, F5 2, Ab5 1, F5 3 | Eb5 2, C5 1, Ab4 7, r 2 | F5 2, Eb5 1, C5 3, Ab4 3, C5 3 | F4 10, r 2"
    for a, n, l in line(SLOW, U, q)[0]:
        harp.note(a, n, l * 0.96, 74, 0.015)
        if l > 1: harp.bend(a, -0.6); [harp.bend(a + x * 0.2, -0.6 + 0.6 * x) for x in np.linspace(0, 1, 8)]; harp.swell(a + 0.3, l - 0.4, 10, 80, 1); harp.cc(a + l, 1, 0)
    mix += room(pan(level(band(harp.render(T), 250, 3600), -23), -0.3), 2.4, 0.5, 2200, 0.05)
    return mix, -19

def addie():
    """North Rampart, the year after the storm. A generator runs down, and there's the night. A slow song for her."""
    T = 140; mix = np.zeros((T * SR, 2)); S = 60 / 57 / 3; BAR = 12 * S; t0 = 15.0
    x = np.arange(9 * SR) / SR; hz = np.interp(x, [0, 6.2, 9], [58, 58, 9]); ph = 2 * np.pi * np.cumsum(hz) / SR
    motor = sum(np.sin(ph * k + k) / k for k in (1, 2, 3, 4, 6, 8)) * (1 + 0.4 * np.sin(ph / 2)); motor = band(np.stack([motor] * 2, 1), 70, 900) * np.interp(x, [0, 1.5, 6.2, 8.8], [0, 1, 1, 0])[:, None]
    put(mix, room(pan(level(motor, -33), 0.5), 0.8, 0.5, 700), 0)
    bugs = band(field("aporee_60814_69892", 36, 23), 700, 7500); mix += loop(level(bugs, -41), T, 4) * curve([(0, 0.35), (6, 0.5), (10, 1), (T, 1)], T)
    toad = band(field("aporee_60814_69892", 13, 12), 900, 5000); put(mix, room(pan(level(fade(toad, 0.5, 1), -44), -0.6), 1.5, 0.6), 24); put(mix, room(pan(level(fade(toad, 0.5, 1), -46), 0.7), 1.5, 0.7), 104)
    VO = dict(Eb=("Eb2", "Bb3", "D4", "F4", "G4"), Cm=("C2", "Bb3", "D4", "Eb4", "G4"), Ab=("Ab1", "G3", "Bb3", "C4", "Eb4"), Bb=("Bb1", "Ab3", "C4", "Eb4", "F4"), Gm=("G1", "Bb3", "D4", "F4", "Bb4"))
    form = "Eb Cm | Eb Cm Ab Bb Eb Gm Ab Bb | Eb Cm Ab Bb Eb Gm Ab Bb | Ab Bb Ab Ab".replace("|", "").split()
    keys, bass, gtr, pad = Part(4), Part(33), Part(27), Part(48)
    for b, c in enumerate(form):
        v = [midi(n) for n in VO[c]]; at = t0 + b * BAR; soft = 46 + (6 if 2 <= b < 18 else 0) - max(0, b - 18) * 5
        for k, i in enumerate((1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2)):
            if b >= 20 and k % 3: continue
            keys.note(at + k * S, v[i], S * (3.5 if k % 3 == 0 else 2.2), soft + (7 if k % 6 == 0 else 0), 0.014)
        keys.note(at, v[0] + 12, BAR * 0.95, soft, 0.01)
        if 2 <= b < 20: bass.note(at, v[0], 8 * S, 66, 0.01); bass.note(at + 9 * S, v[0], 2.6 * S, 54, 0.01)
        if b >= 10: [pad.note(at, n, BAR * 1.02, 44) for n in v[1:4]]
    A = "G4 3, Bb4 6, F4 3 | Eb4 9, r 3 | C5 3, Bb4 6, G4 3 | F4 9, r 3 | G4 3, Bb4 3, Eb5 6 | D5 3, C5 3, Bb4 6 | C5 3, Bb4 3, G4 3, Eb4 3 | F4 8, r 4"
    B = "G4 3, Bb4 6, F4 3 | Eb4 9, r 3 | C5 3, Eb5 6, C5 3 | Bb4 9, r 3 | G4 3, Bb4 3, Eb5 6 | F5 3, D5 3, Bb4 6 | C5 3, Bb4 3, G4 3, Eb4 3 | F4 8, r 4 | Eb4 12"
    for text, b in ((A, 2), (B, 10)):
        for a, n, l in line(text, S, t0 + b * BAR)[0]: gtr.note(a, n, l * 1.02, 70, 0.02)
    g = gtr.render(T); g = g * (1 - 0.28 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * np.arange(len(g)) / SR)))[:, None]
    for x, v, w, wet in ((keys.render(T), -22, -0.2, 0.28), (bass.render(T), -25, 0, 0.1), (g, -23, 0.25, 0.42), (pad.render(T), -35, 0, 0.5)): mix += room(pan(level(band(x, 45, 5200), v), w) * 0.7 + level(band(x, 45, 5200), v) * 0.3, 2.2, wet, 3000, 0.03)
    whistle(119, mix, 0.7, (131, 165, 196), 5)
    return mix, -20

def townsend():
    """Basin Street, 1883. A waltz in the parlor with the house full. Then the company goes home and the clock keeps on."""
    T = 152; mix = np.zeros((T * SR, 2)); S = 60 / 140 / 2; BAR = 6 * S; t0 = 8.0
    A = """F#5 3, E5 1, F#5 2 | A5 4, F#5 2 | G5 3, F#5 1, G5 2 | B5 4, G5 2 | E5 3, D#5 1, E5 2 | C#6 4, A5 2 | F#5 2, A5 2, D6 2 | A5 6 |
F#5 3, E5 1, F#5 2 | C6 4, A5 2 | B5 3, A#5 1, B5 2 | D6 4, Bb5 2 | A5 2, F#5 2, D5 2 | C#5 2, E5 2, G5 2 | D5 4, r 2 | D5 2, r 4"""
    B = """B5 2, D6 2, B5 2 | G5 4, D5 2 | A5 2, C6 2, A5 2 | F#5 4, D5 2 | E5 1, F#5 1, G5 1, A5 1, B5 1, C6 1 | E6 3, D6 1, C6 2 | B5 4, G5 2 | D5 6 |
B5 2, D6 2, B5 2 | G#5 4, E5 2 | A5 2, C6 2, E6 2 | Eb6 4, C6 2 | B5 3, A5 1, G5 2 | F#5 2, A5 2, C6 2 | G5 4, r 2 | G5 2, E5 2, C#5 2"""
    CA = "D D A7 A7 A7 A7 D D D D7 G Gm D A7 D D".split(); CB = "G G D7 D7 D7 D7 G G G E7 Am Cm G D7 G A7".split()
    piano, fiddle = Part(1), Part(40)
    def oompah(part, chords, t, bar, v):
        for b, c in enumerate(chords):
            c = chord(c); s = bar / 6; low = near(c[0] if b % 2 == 0 else c[2], 38)
            part.note(t + b * bar, low, 1.9 * s, v, 0.008); part.note(t + b * bar, low - 12, 1.9 * s, v - 8, 0.008)
            for k in (2, 4): [part.note(t + b * bar + k * s, near(p, 54), 1.2 * s, v - 14, 0.008) for p in c[-3:]]
    for k, (text, ch, violin) in enumerate(((A, CA, 0), (B, CB, 1), (A, CA, 1))):
        t = t0 + k * 16 * BAR; oompah(piano, ch, t, BAR, 72)
        for a, n, l in line(text, S, t)[0]:
            piano.note(a, n, l * 0.9, 80, 0.009); piano.note(a, n - 12, l * 0.9, 60, 0.009)
            if violin: fiddle.note(a, n, l * 0.97, 74, 0.01); fiddle.swell(a, l * 0.4, 84, 108); l > 0.5 and (fiddle.swell(a + 0.2, l - 0.25, 0, 50, 1), fiddle.cc(a + l, 1, 0))
    end = t0 + 48 * BAR; party = room(pan(level(band(piano.render(T), 90, 4200), -21), -0.25) + pan(level(band(fiddle.render(T), 220, 5000), -26), 0.35), 0.9, 0.24, 3200)
    mix += party
    talk = band(field("aporee_53593_61252", 60, 45), 170, 2300); mix += room(loop(level(talk, -31), T, 4), 0.9, 0.35, 1800) * curve([(0, 0.2), (5, 0.9), (end - 4, 1), (end + 9, 0.45), (end + 20, 0), (T, 0)], T)
    cart = fade(level(band(field("aporee_29057_33452", 5, 24), 140, 4000), -32), 2, 7); put(mix, pan(cart, np.linspace(-0.6, 0.9, len(cart))), end + 7)
    tick = band(field("aporee_14963_17436", 6, 38), 750, 7000); mix += loop(level(tick, -39), T, 3) * curve([(0, 0.4), (end, 0.5), (end + 16, 1.2), (T, 1.2)], T)
    # The same waltz in the minor, one hand, at the pace of someone alone in the room.
    late = Part(0); M = A
    for x, y in (("F#5", "F5"), ("D#5", "D5"), ("A#5", "A5"), ("B5", "Bb5"), ("C6", "C6")): M = M.replace(x, y)
    q = end + 13; bar = BAR * 1.85; CM = "Dm Dm A7 A7 A7 A7 Dm Dm Dm D7 Gm Gm Dm A7 Dm Dm".split()
    for a, n, l in line(M, bar / 6, q)[0]: late.note(a, n - 12, l * 1.15, 56, 0.025)
    for b, c in enumerate(CM):
        c = chord(c); late.note(q + b * bar, near(c[0], 38), bar * 0.95, 48, 0.02); late.note(q + b * bar + bar / 3, near(c[1], 53), bar * 0.6, 36, 0.02); late.note(q + b * bar + bar * 2 / 3, near(c[2], 53), bar * 0.3, 34, 0.02)
    mix += room(level(band(late.render(T), 60, 2600), -28), 2.0, 0.42, 2200, 0.03)
    return mix, -19

def hennessy():
    """Girod Street, October 15, 1890. Rain, two men walking home, the clock at eleven, and a funeral march."""
    T = 156; mix = np.zeros((T * SR, 2))
    rain = band(field("aporee_61325_70532", 20, 80), 240, 9000); mix += loop(level(rain, -35), T, 5) * curve([(0, 1), (90, 0.9), (112, 0.45), (140, 0.6), (T, 0.8)], T)
    steps = fade(level(band(field("aporee_71023_82830", 1.5, 20), 420, 6000), -32), 2, 5); n = len(steps)
    put(mix, pan(steps, np.linspace(-0.8, 0.1, n)), 6); put(mix, pan(steps, np.linspace(-0.7, 0.2, n)) * 0.75, 6.31); put(mix, room(pan(steps, np.linspace(0, 0.9, n)), 1.2, 0.35, 2200) * 0.9, 33)
    bell_strike(mix, [14 + k * 3.6 for k in range(11)], 0.42, 0.65)
    low = Part(48); low.swell(24, 14, 10, 70); low.swell(76, 10, 70, 40)
    for k, chordset in enumerate((("G1", "D2"), ("G1", "D2", "Bb2"), ("Eb2", "Bb2", "G2"), ("D2", "A2", "F#3"), ("G1", "D2", "Bb2"), ("C2", "G2", "Eb3"), ("D2", "A2", "F#3"))): [low.note(24 + k * 8.6, midi(x), 8.9, 52) for x in chordset]
    mix += room(level(band(low.render(T), 45, 1400), -28), 3, 0.42, 2000, 0.03)
    MARCH = "G4 3, G4 1, G4 2, A4 2 | Bb4 4, A4 4 | D5 3, C5 1, Bb4 2, A4 2 | G4 6, r 2 | Bb4 3, Bb4 1, Bb4 2, C5 2 | D5 4, Eb5 4 | D5 3, C5 1, Bb4 2, A4 2 | G4 8"
    CH = "Gm Gm Gm D7 Gm D7 Gm Gm Bb F Bb Cm Gm D7 Gm Gm".split()
    solo, corn, alto, bone, tuba, drum = Part(56), Part(56), Part(60), Part(57), Part(58), Part(0, 9)
    U = 60 / 50 / 2
    for a, x, l in line(" | ".join(MARCH.split("|")[:4]), U * 1.05, 54)[0]:
        solo.note(a, x, l * 0.97, 66, 0.02); solo.swell(a, l * 0.5, 70, 104); l > 1.4 and (solo.swell(a + 0.5, l - 0.6, 0, 55, 1), solo.cc(a + l, 1, 0))
    mix += room(pan(level(band(solo.render(T), 180, 3000), -26), 0.3), 3.2, 0.55, 2000, 0.06)
    M0 = 84.0; end = M0 + 12 * 8 * U
    for off, bars in ((0, range(8)), (8, range(4, 8))):
        text = " | ".join(MARCH.split("|")[bars[0]: bars[-1] + 1]); start = M0 + off * 8 * U
        for a, x, l in line(text, U, start)[0]:
            corn.note(a, x, l * 0.95, 80, 0.015)
            i = int((a - start + 0.01) / (4 * U)) + bars[0] * 2; c = chord(CH[i]); al = max(m for m in range(x - 10, x - 2) if m % 12 in c); te = max(m for m in range(al - 10, al - 2) if m % 12 in c)
            alto.note(a, al, l * 0.95, 68, 0.015); bone.note(a, te, l * 0.95, 74, 0.015)
        for b in bars:
            at = start + (b - bars[0]) * 8 * U
            for h in (0, 1): tuba.note(at + h * 4 * U, near(chord(CH[b * 2 + h])[0], 29), 3.7 * U, 80, 0.012)
            drum.note(at, 35, 0.4, 92, 0.006); drum.note(at + 4 * U, 35, 0.4, 76, 0.006)
            for k in range(12): drum.note(at + 6 * U + k * U / 6, 38, 0.05, 34 + k * 2, 0.004)
            drum.note(at + 2 * U, 38, 0.05, 46, 0.004)
    brass = sum(pan(level(p.render(T), v), w) for p, v, w in ((corn, -22, 0.1), (alto, -26, 0.35), (bone, -24, -0.35), (tuba, -24, 0)))
    brass = room(band(brass, 60, 2600), 2.0, 0.38, 2000, 0.05) + room(band(level(drum.render(T), -27), 45, 1500), 1.4, 0.35, 1300, 0.04)
    mix += brass * curve([(0, 0.3), (M0, 0.3), (M0 + 16, 1), (end - 14, 1), (end, 0.45), (T, 0.4)], T)
    return mix, -20

def mabry():
    """Rousseau Street, a July night in 1900. A plain hymn, through to morning. No mob in it."""
    T = 150; mix = np.zeros((T * SR, 2)); U = 60 / 58 / 2; BAR = 8 * U
    night = band(field("aporee_60814_69892", 36, 23), 700, 7500); mix += loop(level(night, -40), T, 4) * curve([(0, 1), (95, 0.9), (125, 0.25), (T, 0.15)], T)
    HYMN = "F4 2, A4 2, C5 3, A4 1 | G4 2, F4 2, F4 4 | D4 2, F4 2, A4 3, G4 1 | G4 8 | F4 2, A4 2, C5 3, D5 1 | C5 2, A4 2, F4 4 | G4 2, A4 2, G4 2, E4 2 | F4 8"
    CH = "F F C7 F Dm Dm C C F F F Bb C7 C7 F F".split()
    organ, cello, bass = Part(20), Part(42), Part(43); starts = [11.0, 11.0 + 8 * BAR + 2.5, 11.0 + 16 * BAR + 5]
    for verse, t in enumerate(starts):
        for a, x, l in line(HYMN, U, t)[0]:
            i = int((a - t + 0.01) / (4 * U)); c = chord(CH[i])
            if verse != 1: organ.note(a, x, l * 0.97, 74, 0.012)
            else:
                cello.note(a, x - 12, l * 0.98, 72, 0.02); cello.swell(a, l * 0.45, 74, 104); cello.swell(a + l * 0.5, l * 0.45, 104, 80)
                if l > 1.2: cello.swell(a + 0.4, 0.6, 0, 48, 1); cello.cc(a + l, 1, 0)
        for h in range(16):
            c = chord(CH[h]); at = t + h * 4 * U; hold = 4 * U * 0.98
            if h % 2 and CH[h] == CH[h - 1]: continue
            if h % 2 == 0 and CH[h] == CH[h + 1]: hold *= 2
            if verse: organ.note(at, near(c[0], 41), hold, 62, 0.01); organ.note(at, near(c[1], 50), hold, 56, 0.01); organ.note(at, near(c[2], 50), hold, 56, 0.01)
            else: organ.note(at, near(c[0], 41), hold, 58, 0.01)     # the first time, only tune and bass
            if verse == 2: bass.note(at, near(c[0], 29), hold, 60)
    mix += room(level(band(organ.render(T), 80, 2600), -23), 1.6, 0.3, 2400, 0.02) + room(pan(level(band(cello.render(T), 70, 5000), -23), -0.15), 2.2, 0.35, 3000, 0.03) + room(level(band(bass.render(T), 40, 900), -31), 2, 0.3)
    end = starts[2] + 8 * BAR
    bird = band(field("aporee_67840_78527", 13, 53), 1500, 7800); put(mix, room(pan(fade(level(bird, -40), 10, 8), 0.4), 1.0, 0.25, 5000) * 1.0, end - 22)
    bell_strike(mix, [end + 3], 0.5, 0.7)
    return mix, -21

name, out = sys.argv[1:]
mix, loud = globals()[name](); finish(fade(mix, 1.5, 6), out, loud)
