// The sound of a trip through time: a latch, clockwork, the wind of the years, music going by, and one strike of a clock.
// It's an extra. If the phone doesn't allow it or it loads too late, the trip goes on without it.
// sound/trip.py makes the files, in site/sound. A stop's own music is separate, in sound.js.
import { el } from "./dom.js";

const KEY = "murder-atlas-trip-sound";
const player = new Audio();
const files = new Map(); // name to a promise of a blob address, so a trip starts without waiting
let turn = 0;

const wanted = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
const fetched = (name) => {
  if (!files.has(name)) files.set(name, fetch(`sound/trip-${name}.mp3`).then(async (answer) => {
    if (!answer.ok) throw new Error(answer.status);
    return URL.createObjectURL(new Blob([await answer.arrayBuffer()], { type: "audio/mpeg" }));
  }).then((address) => { files.get(name).address = address; return address; }));
  files.get(name).catch(() => files.delete(name));
  return files.get(name);
};

export function readyTripSound(...names) { if (wanted()) names.forEach(fetched); }

// started: when the trip began, so a late sound joins in at the right place.
export function startTripSound(name, started) {
  if (!wanted()) return;
  const mine = ++turn;
  const go = (address) => {
    if (mine !== turn) return;
    const late = (performance.now() - started) / 1000;
    if (late > 1.5) return;
    player.src = address;
    if (late > .12) player.addEventListener("loadedmetadata", () => { if (mine === turn) player.currentTime = late; }, { once: true });
    player.play().catch(() => {});
  };
  const ready = fetched(name);
  // Phones want the sound to start inside the tap itself, so don't wait when it's already here.
  if (ready.address) go(ready.address); else ready.then(go, () => {});
}

export function stopTripSound() { turn++; player.pause(); }

// The switch in the corner of a trip. The choice is remembered. It doesn't touch the sound of the stops.
export function soundSwitch(name, started) {
  const label = () => (wanted() ? "Turn trip sound off" : "Turn trip sound on");
  const button = el("button", { type: "button", className: "hush" }, label());
  button.addEventListener("click", (event) => {
    event.stopPropagation(); // a tap anywhere else skips the trip
    const off = wanted();
    try { localStorage.setItem(KEY, off ? "off" : "on"); } catch { /* it lasts for this trip only */ }
    if (off) stopTripSound(); else startTripSound(name, started);
    button.textContent = label();
  });
  return button;
}
