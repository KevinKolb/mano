// The sound of a stop: one button that stays on screen, so players can stop it from anywhere on the page.
// A stop's own text file says what to play: sound { src, label, title }, and sound.solved for after part 1.
import { el } from "./dom.js";

// A twentieth of a second of silence, as a WAV file.
const SILENCE = `data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA${"gICA".repeat(132)}gICA`;
const audio = Object.assign(new Audio(), { loop: true, preload: "none" });
const files = new Map(); // src to a blob address, so a second play doesn't download again
let track = null, wanted = false, turn = 0;

const text = el("span", {});
const control = el("button", { type: "button", onclick: () => (wanted ? stop() : play(true)) }, el("i", { ariaHidden: "true" }), text);
const note = el("p", { ariaLive: "polite" });
const bar = el("div", { className: "sound" }, control, note);

function draw(state) {
  bar.dataset.state = state;
  text.textContent = state === "on" ? "Stop the sound" : state === "loading" ? "Loading. Tap to stop" : track.label;
  note.textContent = state === "on" ? "Keep it low enough to hear traffic." : state === "failed" ? "The sound didn’t load. Try again." : "";
}

async function play(tapped) {
  const mine = ++turn, { src, title } = track;
  wanted = true;
  draw("loading");
  // Phones only allow sound that starts with a tap, and the download outlasts the tap. A silent clip played now keeps the permission.
  if (tapped) { audio.src = SILENCE; audio.play().catch(() => {}); }
  try {
    if (!files.has(src)) {
      const answer = await fetch(src, { credentials: "same-origin" });
      if (!answer.ok) throw new Error(answer.status);
      files.set(src, URL.createObjectURL(new Blob([await answer.arrayBuffer()], { type: "audio/mpeg" })));
    }
    if (mine !== turn) return;
    audio.src = files.get(src);
    await audio.play();
    if (mine !== turn) return;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "The Murder Atlas" });
    draw("on");
  } catch {
    if (mine === turn) { wanted = false; audio.pause(); draw("failed"); }
  }
}

function stop() {
  turn++;
  wanted = false;
  audio.pause();
  draw("off");
}

// Headphones pulled out, a phone call or the lock screen can stop and start it too.
audio.addEventListener("pause", () => { if (bar.dataset.state === "on" && !audio.ended) { wanted = false; draw("off"); } });
audio.addEventListener("play", () => { if (bar.dataset.state === "off") { wanted = true; draw("on"); } });

// Called when a stop opens and again when its first part is solved. Nothing plays until somebody taps.
export function soundFor(sound, solved) {
  const next = sound && ((solved && sound.solved) || sound);
  if (!next) { if (track) stop(); track = null; return bar.remove(); }
  if (!bar.isConnected) document.body.append(bar);
  if (track?.src === next.src) return;
  const sameStop = track && track.stop === sound.src;
  track = { ...next, stop: sound.src };
  if (wanted && sameStop) play(); else stop();
}
