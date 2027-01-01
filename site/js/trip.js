// The trip through time. Choosing an atlas plays the whole thing: step in, the dates fly by, land on the city's old view.
// Opening a stop plays a short one. Every date goes by in the typeface and color of its own era, from ERAS in eras.js.
// People who ask for less motion never see it, and a tap or a key skips it.
// Its sound follows the timing here (js/trip-sound.js). If you change the timing, make the sounds again with sound/trip.py.
import { ERAS, eraFor, loadFonts } from "./eras.js";
import { el } from "./dom.js";
import { readyTripSound, startTripSound, stopTripSound, soundSwitch } from "./trip-sound.js";

const STILL = matchMedia("(prefers-reduced-motion: reduce)");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CREAM = "246,239,220";
const smooth = (t) => t * t * (3 - 2 * t);
const within = (spot, edge) => Math.min(edge, Math.max(0, spot));
const part = (time, from, to) => Math.min(1, Math.max(0, (time - from) / (to - from)));

// The old newspaper page behind every page of the site, turned light so it shows on black.
let print = null;
function loadPrint() {
  if (print) return;
  const image = new Image();
  print = document.createElement("canvas");
  image.onload = () => {
    const size = 900, pen = print.getContext("2d");
    print.width = print.height = size;
    pen.drawImage(image, 0, 0, size, size);
    pen.globalCompositeOperation = "source-in";
    pen.fillStyle = `rgb(${CREAM})`;
    pen.fillRect(0, 0, size, size);
  };
  image.src = "img/newsprint-ink.webp";
}

// Draws the dates, the light and the newsprint rushing toward you.
function tunnel(canvas, phone) {
  const pen = canvas.getContext("2d"), scale = Math.min(2, devicePixelRatio || 1);
  const width = canvas.width = canvas.clientWidth * scale, height = canvas.height = canvas.clientHeight * scale;
  const reach = Math.hypot(width, height) / 2, small = Math.min(width, height);
  const lights = Array.from({ length: phone ? 70 : 130 }, () => ({ angle: Math.random() * 7, far: .1 + Math.random() * .9, off: .15 + Math.random() * .5 }));
  let dates = [], owed = 0, lastAngle = 0, way = 0;
  return (year, speed, seconds) => {
    const era = eraFor(year), move = speed * seconds;
    way += move;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.fillStyle = "#0d0b09";
    pen.fillRect(0, 0, width, height);
    pen.translate(width / 2, height / 2);
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, reach);
    glow.addColorStop(0, `rgba(${era.light},.34)`);
    glow.addColorStop(.6, `rgba(${era.light},.09)`);
    glow.addColorStop(1, `rgba(${era.light},0)`);
    pen.fillStyle = glow;
    pen.fillRect(-width / 2, -height / 2, width, height);
    if (print?.width === 900) for (let i = 0; i < 3; i++) {
      const near = (way * .45 + i / 3) % 1, size = small * .5 * 9 ** near;
      pen.globalAlpha = .2 * Math.sin(near * Math.PI);
      pen.save();
      pen.rotate(i * 2.1 + near * .25);
      pen.drawImage(print, -size / 2, -size / 2, size, size);
      pen.restore();
    }
    pen.lineCap = "round";
    pen.strokeStyle = `rgb(${era.light})`;
    for (const light of lights) {
      light.far -= move * .55;
      if (light.far < .05) { light.far = 1; light.angle = Math.random() * 7; }
      const near = light.off * small * .5 / light.far, tail = light.off * small * .5 / (light.far + .012 + speed * .035);
      pen.globalAlpha = (1 - light.far) * .75;
      pen.lineWidth = scale * (.6 + .12 / light.far);
      pen.beginPath();
      pen.moveTo(Math.cos(light.angle) * tail, Math.sin(light.angle) * tail);
      pen.lineTo(Math.cos(light.angle) * near, Math.sin(light.angle) * near);
      pen.stroke();
    }
    for (owed += move * (phone ? 7 : 11); owed > 1; owed--) {
      lastAngle += 2.4; // the golden angle, so neighbors don't land on each other
      const day = Math.random() < .45 ? `${MONTHS[Math.random() * 12 | 0]} ${1 + (Math.random() * 28 | 0)}, ` : "";
      dates.unshift({ text: day + year, face: era.face, light: era.light, angle: lastAngle + Math.random() * .4, far: 1, size: day ? .032 : .062, off: .3 + Math.random() * .16 });
    }
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (const date of dates) {
      date.far -= move * .5;
      if (date.far < .07) continue;
      const out = date.off * small / date.far;
      pen.font = `${small * date.size / date.far ** .9}px ${date.face}`;
      pen.fillStyle = `rgb(${date.light})`;
      pen.globalAlpha = Math.min(1, (1 - date.far) * 2.4) * Math.min(1, (date.far - .07) * 9);
      pen.fillText(date.text, Math.cos(date.angle) * out, Math.sin(date.angle) * out * .8);
    }
    dates = dates.filter((date) => date.far >= .07);
  };
}

// Runs one trip. `step` is the time to step in, `fly` the time in flight and `land` the time to arrive, in milliseconds.
function ride({ year, step, fly, land, at, name, view, sound, done }) {
  loadPrint();
  const started = performance.now();
  if (sound) startTripSound(sound, started);
  const today = new Date().getFullYear(), total = step + fly + land;
  const canvas = el("canvas"), count = el("b", {}, String(today)), outer = el("i"), inner = el("i");
  const gate = el("div", { className: "gate" }, outer, inner, count);
  const arrival = view && el("div", { className: "arrival" }, el("img", { src: view, alt: "" }), el("p", {}, name, el("b", {}, String(year))));
  const veil = el("div", { className: "travel" }, canvas, name && el("p", { className: "bound" }, "Time machine set for ", el("strong", {}, name)), gate, arrival, el("p", { className: "skip" }, "Tap to skip"));
  for (const piece of veil.children) piece.ariaHidden = "true"; // all but the sound switch
  if (sound) veil.append(soundSwitch(sound, started));
  let over = false, began = 0, last = 0, turned = 0;
  const end = (finished) => {
    if (over) return;
    over = true;
    if (finished !== true) stopTripSound();
    removeEventListener("keydown", key, true);
    done(veil);
  };
  const key = (event) => { if (event.key === "Tab" || event.target.closest?.(".hush")) return; if (!event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); end(); } };
  veil.addEventListener("click", end);
  addEventListener("keydown", key, true);
  if (at) { veil.style.setProperty("--x", `${at.x}px`); veil.style.setProperty("--y", `${at.y}px`); veil.style.animation = `step-in ${step}ms cubic-bezier(.5,0,.2,1) both`; }
  document.body.append(veil);
  const draw = tunnel(canvas, innerWidth < 700);
  const frame = (now) => {
    if (over) return;
    began ||= now;
    const time = now - began, seconds = Math.min(.05, (now - (last || now)) / 1000), flown = part(time, step, step + fly), landed = part(time, step + fly, total);
    last = now;
    const here = Math.round(today + (year - today) * smooth(flown));
    // Slow while you step in, fastest halfway, and slowing as the year comes up.
    const speed = .22 + 2.3 * Math.sin(flown * Math.PI) + landed * .8;
    draw(here, speed, seconds);
    if (count.textContent !== String(here)) count.textContent = here;
    turned += speed * seconds;
    outer.style.rotate = `${turned * -95}deg`;
    inner.style.rotate = `${turned * 150}deg`;
    // The dial opens around you, and you come out on the other side.
    gate.style.scale = 1 + (landed ** 2.2) * 7;
    gate.style.opacity = 1 - part(landed, .35, .9);
    if (arrival) { const seen = smooth(part(landed, .1, .75)); arrival.style.opacity = seen; arrival.firstChild.style.filter = `blur(${(1 - seen) * 18}px)`; arrival.firstChild.style.scale = 1.25 - seen * .25; }
    if (time >= total) return end(true);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setTimeout(() => end(true), total + 1200); // in case the tab was hidden
}

// Before a stop opens: once per stop.
// quiet: a stop's own music is already playing and stays on, so the trip makes no sound.
export function travel(year, quiet = false) {
  if (STILL.matches) return;
  try { if (sessionStorage.getItem(`been-${year}`)) return; sessionStorage.setItem(`been-${year}`, 1); } catch { return; }
  loadFonts(...ERAS);
  ride({ year, step: 150, fly: 1900, land: 550, sound: !quiet && "stop", done: (veil) => { veil.classList.add("gone"); setTimeout(() => veil.remove(), 500); } });
}

// From the Cities page into a city's atlas. The second time you choose the same city, it's quicker.
export function rideOnChoosing(links) {
  let going = null;
  if (!STILL.matches) readyTripSound("city", "again");
  for (const link of links) link.addEventListener("click", (event) => {
    if (going === link) return; // the trip is over, so let the link work
    if (going) return event.preventDefault();
    if (STILL.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const book = [...links].find((other) => other.dataset.year && other.pathname === link.pathname);
    let again = false;
    try { again = sessionStorage.getItem(`into-${book.pathname}`); sessionStorage.setItem(`into-${book.pathname}`, 1); } catch { /* the long trip, then */ }
    document.head.append(el("link", { rel: "prefetch", href: link.href }));
    const box = link.getBoundingClientRect();
    going = true;
    ride({ year: Number(book.dataset.year), name: book.dataset.name, view: book.dataset.view, at: { x: within(event.clientX || box.x + box.width / 2, innerWidth), y: within(event.clientY || box.y + box.height / 2, innerHeight) },
      ...(again ? { step: 350, fly: 1000, land: 650, sound: "again" } : { step: 800, fly: 2900, land: 1100, sound: "city" }),
      done: () => { going = link; link.click(); } });
  });
  // Coming back with the Back button shows the page as it was left, so clear the trip away.
  addEventListener("pageshow", () => { going = null; stopTripSound(); document.querySelector(".travel")?.remove(); });
}

// The machine idling behind the welcome on the front page: dates drift by while the dial visits each year and rests there.
// It waits while it's off screen. The button stops it, and it starts out stopped for people who ask for less motion.
export function drift(canvas, dial, button, years) {
  loadPrint();
  const count = dial.querySelector("b"), [outer, inner] = dial.querySelectorAll("i");
  const MOVE = 2.6, REST = 2.4;
  let draw, wide = 0, clock = 0, turned = 0, last = 0, running = false, seen = true, stopped = STILL.matches;
  const fit = () => { if (wide === canvas.clientWidth) return; wide = canvas.clientWidth; draw = tunnel(canvas, innerWidth < 700); if (!running) for (let i = 0; i < 90; i++) show(.05); };
  function show(seconds) {
    clock += seconds;
    const leg = Math.floor(clock / (MOVE + REST)), from = leg ? years[(leg - 1) % years.length] : new Date().getFullYear(), to = years[leg % years.length];
    const moved = part(clock % (MOVE + REST), 0, MOVE), here = Math.round(from + (to - from) * smooth(moved));
    const speed = .13 + .5 * Math.sin(moved * Math.PI);
    draw(here, speed, seconds);
    if (count.textContent !== String(here)) count.textContent = here;
    turned += speed * seconds;
    outer.style.rotate = `${turned * -60}deg`;
    inner.style.rotate = `${turned * 95}deg`;
  }
  const frame = (now) => {
    running = seen && !stopped;
    if (!running) return;
    show(Math.min(.05, (now - (last || now)) / 1000));
    last = now;
    requestAnimationFrame(frame);
  };
  const go = () => { if (running || stopped || !seen) return; running = true; last = 0; requestAnimationFrame(frame); };
  const label = () => { button.textContent = stopped ? "Start the dates" : "Stop the dates"; };
  button.addEventListener("click", () => { stopped = !stopped; label(); go(); });
  button.hidden = false;
  label();
  fit();
  addEventListener("resize", fit);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; go(); }).observe(canvas);
  go();
}
