"""Shared tools: write a score, play it with a soundfont, shape it, and mix it with field recordings."""
import subprocess, os, tempfile
import numpy as np, mido
from scipy.signal import butter, sosfiltfilt, fftconvolve
SR = 48000
FONT = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
RAW = os.environ.get("RAW", "raw")
rng = np.random.default_rng(1834)
NAMES = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)

def midi(name):
    n = NAMES[name[0]]; i = 1
    while name[i] in "#b": n += 1 if name[i] == "#" else -1; i += 1
    return n + 12 * (int(name[i:]) + 1)

def line(text, unit, start=0.0):
    """'A4 2, D5 1, r 1 | ...' to (time, note, length). unit = seconds in one step."""
    out, t = [], start
    for token in text.replace("|", ",").split(","):
        token = token.strip()
        if not token: continue
        name, steps = token.split(); steps = float(steps)
        if name != "r": out.append((t, midi(name), steps * unit))
        t += steps * unit
    return out, t

class Part:
    """One instrument. Notes in seconds, velocities 1 to 127, controllers and bends as (time, value)."""
    def __init__(self, program, channel=0): self.program, self.channel, self.events = program, channel, []
    def note(self, t, n, length, vel, loose=0.0):
        t = max(0, t + rng.normal(0, loose)); vel = int(np.clip(vel + rng.normal(0, 4 if loose else 0), 1, 127))
        self.events += [(t, 2, "note_on", dict(note=n, velocity=vel)), (t + length, 0, "note_off", dict(note=n, velocity=0))]
    def cc(self, t, control, value): self.events.append((t, 1, "control_change", dict(control=control, value=int(np.clip(value, 0, 127)))))
    def swell(self, t, length, a, b, control=11):
        for x in np.linspace(0, 1, max(2, int(length * 20))): self.cc(t + x * length, control, a + (b - a) * (0.5 - 0.5 * np.cos(np.pi * x)))
    def bend(self, t, semis): self.events.append((t, 1, "pitchwheel", dict(pitch=int(np.clip(semis / 2 * 8191, -8192, 8191)))))
    def render(self, seconds, gain=0.6):
        mid = mido.MidiFile(ticks_per_beat=1000); track = mido.MidiTrack(); mid.tracks.append(track)
        track.append(mido.MetaMessage("set_tempo", tempo=1_000_000))
        track.append(mido.Message("program_change", program=self.program, channel=self.channel))
        now = 0
        for t, _, kind, data in sorted(self.events, key=lambda e: (e[0], e[1])):
            tick = int(t * 1000); track.append(mido.Message(kind, channel=self.channel, time=max(0, tick - now), **data)); now = max(now, tick)
        with tempfile.TemporaryDirectory() as d:
            mid.save(f"{d}/a.mid")
            subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", str(gain), "-r", str(SR), "-O", "float", "-T", "wav", "-F", f"{d}/a.wav", FONT, f"{d}/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return fit(load(f"{d}/a.wav"), seconds)

def load(path, start=0, length=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), *(["-t", str(length)] if length else []), "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype(float)

def field(name, start, length): return load(f"{RAW}/{name}/a.audio", start, length)
def fit(x, seconds):
    n = int(seconds * SR); return x[:n] if len(x) >= n else np.pad(x, ((0, n - len(x)), (0, 0)))
def band(x, low=None, high=None, order=2):
    if low: x = sosfiltfilt(butter(order, low, "high", fs=SR, output="sos"), x, axis=0)
    if high: x = sosfiltfilt(butter(order, high, "low", fs=SR, output="sos"), x, axis=0)
    return x
def bump(x, freq, amount, width=0.5):
    return x + amount * sosfiltfilt(butter(1, [freq * (1 - width / 2), freq * (1 + width / 2)], "band", fs=SR, output="sos"), x, axis=0)
def db(v): return 10 ** (v / 20)
def level(x, target):
    """Set loudness from the loudest quarter of the sound, so silence doesn't count."""
    m = np.sqrt((x ** 2).mean(axis=1)); w = SR // 5; r = np.sqrt((m[: len(m) // w * w].reshape(-1, w) ** 2).mean(1))
    return x * db(target) / (np.quantile(r, 0.85) + 1e-9)
def fade(x, a=0.0, b=0.0):
    x = x.copy(); i, o = int(a * SR), int(b * SR)
    if i: x[:i] *= (np.sin(np.linspace(0, np.pi / 2, i)) ** 2)[:, None]
    if o: x[-o:] *= (np.cos(np.linspace(0, np.pi / 2, o)) ** 2)[:, None]
    return x
def curve(points, seconds):
    t, v = zip(*points); return np.interp(np.arange(int(seconds * SR)) / SR, t, v)[:, None]
def pan(x, p):
    """p from -1 left to 1 right, a number or one value per sample."""
    m = x.mean(1); a = (np.asarray(p) + 1) * np.pi / 4; return np.stack([m * np.cos(a), m * np.sin(a)], 1) * 1.2
def room(x, seconds, wet, dark=3000, pre=0.02, seed=5):
    """A room or a street: noise that dies away, darker as it goes."""
    r = np.random.default_rng(seed); n = int(seconds * 1.6 * SR); t = np.arange(n) / SR
    ir = band(r.normal(size=(n, 2)) * np.exp(-6.9 * t / seconds)[:, None], 120, dark); late = band(ir, None, dark / 3)
    mixr = np.clip(t / seconds * 2, 0, 1)[:, None]; ir = ir * (1 - mixr) + late * mixr * 1.6
    ir = np.concatenate([np.zeros((int(pre * SR), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0))
    return x * (1 - wet) + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
def loop(x, seconds, join=2.0):
    """Repeat a field recording with long joins."""
    n, j = int(seconds * SR), int(join * SR); y = fade(x, join, join); out = np.zeros((n + len(x), 2)); at = 0
    while at < n: out[at: at + len(y)] += y; at += len(y) - j
    return out[:n]
def put(mix, x, t):
    i = int(t * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i: i + n] += x[:n]
def finish(mix, path, loud=-18, kbps=96):
    """Even out, limit, and write the MP3."""
    mix = band(mix, 35); r = np.sqrt((mix ** 2).mean()); mix = np.tanh(mix * db(loud) / r * 0.9) / 0.95
    print(path, "peak %.2f" % abs(mix).max(), "%.0f s" % (len(mix) / SR))
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-map_metadata", "-1", "-ar", "44100", "-b:a", f"{kbps}k", path], stdin=subprocess.PIPE)
    p.communicate((mix * 0.89).astype("f4").tobytes())
