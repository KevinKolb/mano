// Starts a stop's sound when the player gets there. The phone works out where it is, and that never leaves the phone.
//
// What a web page can't do, on any iPhone: see its location with the screen locked or another app in front. So the walk
// keeps the screen on, and the play button always works as well.
import { el, button } from "./dom.js";
import { makeFence } from "./fence.js";
import { allowSound, arrive, leave, playing, tell, whenStopped } from "./sound.js";

const PREVIEW = Boolean(document.querySelector('meta[name="preview"]')); // the private preview, where pages can't use location
const TESTING = PREVIEW || new URLSearchParams(location.search).has("try"); // adds the pretend walk
const KEY = "murder-atlas-walk";
const HUSH = "murder-atlas-hush"; // the stop where the player turned the sound off, so another page doesn't start it again
const FAR = 50000; // meters

// stops: the opened stops' files. covers: the atlas's list, in walking order. solved: whether a stop's first part is done.
export function makeWalk({ stops, covers, solved, onscreen = () => null, city }) {
  const places = covers.filter(({ key }) => stops[key]?.arrive && stops[key].sound).map(({ key, title }) => ({ key, title, at: [...stops[key].arrive.at], within: stops[key].arrive.within }));
  let fence = null, watch = null, timer = null, lock = null, trouble = "", pretend = null, last = null;
  const nodes = new Set();
  const on = () => fence !== null;
  const titleOf = (key) => places.find((place) => place.key === key).title;

  const hush = (key) => { try { key ? sessionStorage.setItem(HUSH, key) : sessionStorage.removeItem(HUSH); } catch {} };
  const hushed = () => { try { return sessionStorage.getItem(HUSH); } catch { return null; } };
  let at = null;
  whenStopped(() => { if (at) hush(at); });

  function look() {
    if (pretend) fence.move(pretend, 10);
    const { here, nearest, arrived, left } = fence.check(Date.now());
    at = here;
    if (left || (arrived && hushed() !== arrived)) hush(null);
    if (arrived && hushed() !== arrived) arrive(stops[arrived].sound, solved(arrived));
    if (left && !here) leave();
    if (here) return tell([`You’re at ${titleOf(here)}. `, onscreen() === here ? playing() && "Keep it low enough to hear traffic." : el("a", { href: `clue.html#${here}` }, "Open the case")].filter(Boolean));
    if (trouble) return tell([trouble]);
    if (!nearest) return tell([PREVIEW ? "Pick a stop to walk up to." : "Finding you…"]);
    if (nearest.away > FAR) return tell([`You’re a long way from ${city}. The play button works anywhere.`]);
    const feet = nearest.away * 3.281;
    tell([`Nearest stop: ${titleOf(nearest.key)}, ${feet < 1000 ? `${Math.max(50, Math.round(feet / 50) * 50)} feet` : `${(feet / 5280).toFixed(1)} miles`}`]);
  }

  function follow() {
    if (PREVIEW) return;
    if (!navigator.geolocation) { trouble = "This phone won’t share its location."; return; }
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = navigator.geolocation.watchPosition(({ coords }) => {
      last = [coords.latitude, coords.longitude];
      const good = pretend || fence?.move(last, coords.accuracy);
      trouble = good ? "" : coords.accuracy > 1000 ? "Your location is only rough. Turn on Precise Location for this browser." : "Your location is vague here. Try the middle of the block.";
    }, (error) => {
      if (error.code === error.PERMISSION_DENIED) { end(); note.forEach((p) => { p.textContent = "Location is off for this site, so the time machine can’t tell when you arrive. You can allow it in your phone’s settings. The play button still works."; }); }
      else trouble = "The time machine lost your location. It’s still looking.";
    }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  }
  async function stayAwake() { try { lock = await navigator.wakeLock?.request("screen"); } catch { lock = null; } }

  const note = [];
  function begin() {
    if (on()) return;
    allowSound();
    fence = makeFence(places);
    note.forEach((p) => { p.textContent = ""; });
    try { localStorage.setItem(KEY, "on"); } catch {}
    follow();
    stayAwake();
    timer = setInterval(look, 1000);
    look();
    paint();
  }
  function end() {
    if (!on()) return;
    clearInterval(timer);
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    lock?.release().catch(() => {});
    fence = watch = lock = pretend = at = null;
    hush(null);
    trouble = "";
    try { localStorage.removeItem(KEY); } catch {}
    leave();
    tell(null);
    paint();
  }
  const paint = () => nodes.forEach((draw) => draw());

  // The phone drops both when the page is out of sight. Pick them up again when it's back.
  document.addEventListener("visibilitychange", () => { if (on() && !document.hidden) { follow(); stayAwake(); } });
  // After a page change the sound needs a tap again. Any tap will do.
  document.addEventListener("click", (event) => { if (on()) allowSound(event); }, true);
  // Carry on from the last page, but never bring up the location question without a tap.
  let asked = null;
  try { asked = localStorage.getItem(KEY); } catch {}
  if (asked && places.length) {
    if (PREVIEW) { try { pretend = JSON.parse(sessionStorage.getItem(KEY)); } catch {} begin(); }
    else navigator.permissions?.query({ name: "geolocation" }).then(({ state }) => { if (state === "granted") begin(); }, () => {});
  }

  function tester() {
    const said = el("p", { role: "status" });
    const go = (words, at) => { begin(); pretend = at; if (PREVIEW) try { sessionStorage.setItem(KEY, JSON.stringify(at)); } catch {} look(); said.textContent = words; paint(); };
    return el("details", { className: "pretend", open: PREVIEW }, el("summary", {}, "Pretend to walk"),
      el("p", {}, PREVIEW ? "This preview can’t use your real location, so pick a stop to walk up to. It takes three seconds to be sure you’ve arrived, the same as on the street." : "Pick a stop to walk up to, or bring one to you and walk away from it and back."),
      el("div", { className: "actions" },
        ...places.map((place) => button(place.title, () => go(`Walking up to ${place.title}…`, [...place.at]), true)),
        button("Walk away", () => go("Walking away. The sound plays to its end and stops.", [places[0].at[0] + 0.01, places[0].at[1]]), true),
        !PREVIEW && button("Put the first stop where I’m standing", () => {
          begin();
          if (!last) { said.textContent = "There’s no location yet. Try again in a few seconds."; return; }
          pretend = null; places[0].at = [...last]; fence = makeFence(places);
          said.textContent = `${places[0].title} is here now. Walk about 300 feet away, wait, and come back.`;
        }, true)), said);
  }

  // The switch, with what it needs from the player.
  function box() {
    if (!places.length) return "";
    const toggle = button("", () => (on() ? end() : begin()));
    const problem = el("p", { className: "problem", role: "alert" });
    note.push(problem);
    const draw = () => { toggle.textContent = on() ? "Turn off arrival sound" : "Play the sound when I arrive"; toggle.classList.toggle("quiet", on()); };
    nodes.add(draw);
    draw();
    return el("div", { className: "walk" }, el("h3", {}, "Listen as you arrive"),
      el("p", {}, "The time machine can pick up the sound of a stop when you reach it. Your phone will ask for your location, which never leaves it. Keep this page open and the screen on, because a locked phone can’t tell where you are."),
      toggle, problem, TESTING && tester());
  }
  return { box, on };
}
