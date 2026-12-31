// The era library. Each look is a class in css/eras.css, and a stop gets the one its year falls in.
// To add an era: add a line here in date order, and a block with the same name in css/eras.css.
export const ERAS = [
  { from: 0,    name: "era-1830s", title: "Broadside", fonts: "Ultra&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1846, name: "era-1850s", title: "Daguerreotype", fonts: "Playfair+Display+SC:wght@400;900&family=Playfair+Display:ital@0;1" },
  { from: 1870, name: "era-1880s", title: "Banknote", fonts: "Diplomata+SC&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1886, name: "era-1890s", title: "Police gazette", fonts: "Bevan&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1900, name: "era-1900s", title: "Pamphlet", fonts: "Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400" },
  { from: 1912, name: "era-1910s", title: "Sheet music", fonts: "Federo&family=Goudy+Bookletter+1911" },
  { from: 1923, name: "era-1920s", title: "Tabloid", fonts: "Limelight&family=Libre+Franklin:wght@400;700;900" },
  { from: 1960, name: "era-1970s", title: "Paperback", fonts: "Caprasimo&family=Jost:wght@400;600;700" },
  { from: 1995, name: "era-2000s", title: "Early web", fonts: "" },
];

export const eraFor = (year) => ERAS.findLast((era) => year >= era.from);

// Loads the typefaces for one or more eras.
export function loadFonts(...eras) {
  const families = [...new Set(eras.map((era) => era.fonts).filter(Boolean))];
  if (!families.length) return;
  document.head.append(Object.assign(document.createElement("link"), {
    rel: "stylesheet", href: `https://fonts.googleapis.com/css2?family=${[...new Set(families.join("&family=").split("&family="))].join("&family=")}&display=swap`,
  }));
}

// Winds the year back from today before a stop opens. Once per stop, and never for people who ask for less motion.
export function travel(year) {
  const now = new Date().getFullYear();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try { if (sessionStorage.getItem(`been-${year}`)) return; sessionStorage.setItem(`been-${year}`, 1); } catch { return; }
  const veil = Object.assign(document.createElement("div"), { className: "travel", ariaHidden: "true" });
  veil.append(Object.assign(document.createElement("b"), { textContent: now }));
  document.body.append(veil);
  const began = performance.now(), length = 1100;
  const wind = (time) => {
    const done = Math.min(1, (time - began) / length);
    veil.firstChild.textContent = Math.round(now + (year - now) * (1 - (1 - done) ** 3));
    if (done < 1) return requestAnimationFrame(wind);
    veil.classList.add("gone");
    setTimeout(() => veil.remove(), 500);
  };
  requestAnimationFrame(wind);
  setTimeout(() => veil.remove(), 2500); // in case the tab was hidden
}
