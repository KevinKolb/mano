// The sound of a stop, and the bar that controls it. In the story, the time machine is listening to another year.
// The bar stays on screen, so players can stop the sound from anywhere.
// A stop's own text file says what to play: sound { src, label, title }, and sound.solved for after part 1.
// There's one player for one ambient track. A spoken track, if we add one, should get a second player of its own.
import { el } from "./dom.js";

// A twentieth of a second of silence, as a WAV file.
const SILENCE = `data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA${"gICA".repeat(132)}gICA`;
const audio = Object.assign(new Audio(), { loop: true, preload: "none" });
const files = new Map(); // src to a blob address, so a second play doesn't download again
let onStop = () => {}; // runs when the player stops the sound themselves
let page = null, now = null; // the track of the stop on screen, and the one that's playing
let wanted = false, turn = 0, allowed = false, message = null;

const text = el("span", {});
const control = el("button", { type: "button", onclick: () => { if (!wanted) return play(page || now, true); stop(); onStop(); } }, el("i", { ariaHidden: "true" }), text);
const note = el("div", { className: "note", ariaLive: "polite" });
const bar = el("div", { className: "sound" }, control, note);

function draw(state = bar.dataset.state || "off") {
  bar.dataset.state = state;
  const track = page || now;
  control.hidden = !track && !wanted;
  text.textContent = state === "on" ? "Stop the sound" : state === "loading" ? "Tuning in. Tap to stop" : state === "blocked" ? "Tap to listen" : track?.label ?? "";
  const words = state === "failed" ? ["The time machine couldn’t pick up the sound. Try again."] : message || (state === "on" ? ["Keep it low enough to hear traffic."] : []);
  // Only change it when the words change, or screen readers would repeat it.
  if (note.textContent !== words.map((word) => word.textContent ?? word).join("")) note.replaceChildren(...words);
  if (!control.hidden || words.length) { if (!bar.isConnected) document.body.append(bar); } else bar.remove();
}

// Phones only allow sound that starts with a tap. Playing a silent clip during one keeps the permission for later:
// for after a download, and for when the player walks up to a stop with the phone in their hand.
export function allowSound(event) {
  // It should be playing already, and was only waiting for a tap.
  if (bar.dataset.state === "blocked" && !control.contains(event?.target)) return play(now, true);
  if (allowed || wanted) return;
  audio.loop = false;
  audio.src = SILENCE;
  audio.play().then(() => { allowed = true; }, () => {});
}

async function play(track, tapped) {
  if (!track) return;
  const mine = ++turn;
  if (tapped) { allowed = false; wanted = false; allowSound(); }
  now = track;
  wanted = true;
  draw("loading");
  try {
    if (!files.has(track.src)) {
      const answer = await fetch(track.src, { credentials: "same-origin" });
      if (!answer.ok) throw new Error(answer.status);
      files.set(track.src, URL.createObjectURL(new Blob([await answer.arrayBuffer()], { type: "audio/mpeg" })));
    }
    if (mine !== turn) return;
    audio.loop = true;
    audio.src = files.get(track.src);
    await audio.play();
    if (mine !== turn) return;
    allowed = true;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: "The Murder Atlas" });
    draw("on");
  } catch (error) {
    if (mine !== turn) return;
    wanted = false;
    audio.pause();
    draw(error.name === "NotAllowedError" ? "blocked" : "failed");
  }
}

export function stop() {
  turn++;
  wanted = false;
  audio.pause();
  draw("off");
}

// Headphones pulled out, a phone call or the lock screen can stop and start it too.
audio.addEventListener("pause", () => { if (bar.dataset.state === "on" && !audio.ended) { wanted = false; draw("off"); } });
audio.addEventListener("play", () => { if (bar.dataset.state === "off" && audio.src.startsWith("blob:")) { wanted = true; draw("on"); } });
audio.addEventListener("ended", () => { if (wanted && !audio.loop) { wanted = false; draw("off"); } });

const trackOf = (sound, solved) => sound && { ...((solved && sound.solved) || sound), stop: sound.src };

// Called when a stop opens on screen and again when its first part is solved. This never starts a sound by itself.
export function soundFor(sound, solved, keep = false) {
  const next = trackOf(sound, solved);
  const same = next && now?.stop === next.stop;
  page = next || null;
  if (wanted && same && now.src !== next.src) return play(next); // solved: the sound changes with the case
  if (wanted && !same && !keep) return stop();
  draw(wanted || same ? undefined : "off");
}

// The player walked up to a stop.
export function arrive(sound, solved) {
  const next = trackOf(sound, solved);
  if (!next) return;
  if (wanted && now?.src === next.src) { audio.loop = true; return draw(); }
  play(next);
}

export const playing = () => wanted;
export function whenStopped(run) { onStop = run; }

// The player walked off. The piece plays to its end, where it fades, and doesn't start again.
export function leave() { if (wanted) audio.loop = false; }

// What the bar says beside the button: an array of text and elements, or null for its usual words.
export function tell(words) { message = words; draw(); }
