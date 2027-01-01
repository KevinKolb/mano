// The era library. Each look is a class in css/eras.css, and a stop gets the one its year falls in.
// `face` and `light` are the type and color of its dates as they fly by on a trip (js/trip.js).
// To add an era: add a line here in date order, and a block with the same name in css/eras.css.
export const ERAS = [
  { from: 0,    name: "era-1830s", title: "Broadside", face: "Ultra, serif", light: "226,190,122", fonts: "Ultra&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1846, name: "era-1850s", title: "Daguerreotype", face: "'Playfair Display SC', serif", light: "201,160,122", fonts: "Playfair+Display+SC:wght@400;900&family=Playfair+Display:ital@0;1" },
  { from: 1870, name: "era-1880s", title: "Banknote", face: "'Diplomata SC', serif", light: "142,190,140", fonts: "Diplomata+SC&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1886, name: "era-1890s", title: "Police gazette", face: "Bevan, serif", light: "240,150,138", fonts: "Bevan&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400" },
  { from: 1900, name: "era-1900s", title: "Pamphlet", face: "'Libre Caslon Display', serif", light: "214,196,160", fonts: "Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400" },
  { from: 1912, name: "era-1910s", title: "Sheet music", face: "Federo, sans-serif", light: "247,172,92", fonts: "Federo&family=Goudy+Bookletter+1911" },
  { from: 1923, name: "era-1920s", title: "Tabloid", face: "Limelight, serif", light: "222,222,214", fonts: "Limelight&family=Libre+Franklin:wght@400;700;900" },
  { from: 1960, name: "era-1970s", title: "Paperback", face: "Caprasimo, serif", light: "244,140,66", fonts: "Caprasimo&family=Jost:wght@400;600;700" },
  { from: 1995, name: "era-2000s", title: "Early web", face: "Verdana, sans-serif", light: "130,184,236", fonts: "" },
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
