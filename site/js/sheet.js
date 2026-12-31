// The atlas sheet: the old city plan inside a lettered frame, with the walk and its numbered pins.
import { el, svg } from "./dom.js";
import { gridOf } from "./catalog.js";
import { isClosed } from "./game.js";

// state(stop) gives "open", "closed" or "sealed". `here` is the stop to mark, if any.
export function drawSheet(atlas, { game, owned, here = null, label = "The atlas sheet" }) {
  const { sheet, stops, free } = atlas;
  const at = (x, y) => `left:${x / sheet.width * 100}%;top:${y / sheet.height * 100}%`;
  const plane = el("div", { className: "plane" },
    el("img", { src: sheet.img, alt: sheet.alt, width: sheet.width, height: sheet.height }),
    svg("svg", { viewBox: `0 0 ${sheet.width} ${sheet.height}`, "aria-hidden": "true" }, svg("path", { class: "way-edge", d: sheet.route }), svg("path", { class: "way", d: sheet.route })),
    stops.map((stop, i) => {
      const closed = isClosed(game, stop.key);
      const kind = closed ? "closed" : owned || stop.key === free ? "open" : "sealed";
      return el("a", {
        className: `pin ${kind}${stop.key === here ? " here" : ""}`, href: `clue.html#${stop.key}`, style: at(...stop.spot),
        "aria-label": `Stop ${i + 1}, ${stop.title}, ${stop.year}, ${{ closed: "case closed", open: "open", sealed: "sealed" }[kind]}`,
      }, String(i + 1));
    }));
  const letters = el("div", { className: "ruler across", ariaHidden: "true" }, [..."ABCDEFGHIJ"].slice(0, sheet.columns).map((letter) => el("span", {}, letter)));
  const scroller = el("div", { className: "scroller", tabIndex: 0, role: "region", "aria-label": `${label}. Scrolls sideways on a small screen` },
    el("div", { className: "frame" }, letters,
      el("div", { className: "ruler down", ariaHidden: "true" }, Array.from({ length: sheet.rows }, (_, i) => el("span", {}, String(i + 1)))), plane));
  const node = el("figure", { className: "sheet" }, scroller, el("figcaption", {}, sheet.credit));

  // On a phone the sheet is wider than the screen, so open it on the stop that matters.
  const focus = stops.find((stop) => stop.key === (here || free));
  const center = (x) => { scroller.scrollLeft = x / sheet.width * plane.offsetWidth - scroller.clientWidth / 2; };
  requestAnimationFrame(() => center(focus.spot[0]));

  let me = null;
  // Marks where the player is standing. The position never leaves the phone.
  const locate = () => new Promise((done) => {
    if (!navigator.geolocation) return done("This phone won’t share its location.");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const [x, y] = sheet.place(coords.longitude, coords.latitude);
      if (!(x > 0 && y > 0 && x < sheet.width && y < sheet.height)) return done("You’re off the edge of this sheet.");
      me ??= plane.appendChild(el("span", { className: "me" }, "You"));
      me.style = at(x, y);
      center(x);
      done(`You’re in square ${gridOf(atlas, [x, y])}, give or take a block. It’s an 1845 map.`);
    }, () => done("The time machine couldn’t get your location. Check that this site is allowed to use it."), { timeout: 15000 });
  });
  return { node, locate };
}
