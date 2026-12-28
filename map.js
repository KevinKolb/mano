// The players' map. Streets are traced from Norman's Plan of New Orleans, 1845 (Library of Congress),
// so their angles and spacing are real. Names are today's. The river is at the bottom.
const STREETS = {
  loyola: [[180, 697], [320, 638], [470, 580], [680, 480], [820, 440], [1030, 350], [1205, 280], [1250, 250], [1600, 250]],
  rampart: [[195, 855], [375, 765], [520, 690], [690, 622], [870, 550], [1065, 470], [1225, 400], [1265, 380], [1600, 373]],
  okeefe: [[180, 972], [440, 858], [575, 800], [745, 725], [905, 655], [1095, 570], [1240, 515]],
  baronne: [[180, 1106], [300, 1050], [510, 965], [640, 915], [785, 850], [945, 785], [1130, 705], [1280, 648], [1600, 665]],
  carondelet: [[180, 1297], [365, 1220], [580, 1135], [700, 1072], [855, 1010], [1000, 950], [1190, 860], [1330, 820], [1600, 830]],
  stCharles: [[180, 1500], [430, 1395], [640, 1300], [765, 1240], [925, 1180], [1080, 1115], [1225, 1045], [1345, 1000], [1600, 985]],
  camp: [[380, 1580], [490, 1535], [700, 1440], [795, 1395], [1010, 1325], [1150, 1270], [1290, 1250], [1385, 1250], [1600, 1240]],
  common: [[1185, 150], [1205, 280], [1225, 400], [1240, 515], [1280, 648], [1330, 820], [1345, 1000], [1385, 1250], [1420, 1400]],
  gravier: [[985, 230], [1030, 350], [1065, 470], [1095, 570], [1130, 705], [1190, 860], [1225, 1045], [1290, 1250], [1330, 1400]],
  perdido: [[780, 320], [820, 440], [870, 550], [905, 655], [945, 785], [1000, 950], [1080, 1115]],
  poydras: [[640, 360], [680, 480], [690, 622], [745, 725], [785, 850], [855, 1010], [925, 1180], [1010, 1325], [1080, 1480]],
  lafayette: [[415, 460], [470, 580], [520, 690], [575, 800], [640, 915], [700, 1072], [765, 1240]],
  girod: [[260, 510], [320, 638], [375, 765], [440, 858], [510, 965], [580, 1135], [640, 1300], [700, 1440], [745, 1560]],
};
const CANAL = [[1500, 150], [1500, 1560]];
const SQUARE = [[778, 1262], [880, 1222], [925, 1335], [818, 1376]];

// Text, x, y, angle.
const LABELS = [
  ["Loyola", 905, 392, -23], ["S. Rampart", 950, 492, -23], ["St. Charles", 440, 1378, -24],
  ["Tulane / Common", 1290, 690, 73], ["Poydras", 815, 925, 66], ["Girod", 478, 1078, 67], ["Canal", 1500, 760, 90],
];

const line = (points) => "M" + points.map((point) => point.join(" ")).join("L");

function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

// Draws the stops up to and including `current` (counted from 1), and the walk between them.
// The leg that leads to the current stop is dashed until `arrived`.
function drawMap(stops, current, arrived) {
  const shown = stops.slice(0, current);
  const map = svg("svg", {
    class: "map", viewBox: "220 170 1360 1370", role: "img",
    "aria-label": "Map of downtown New Orleans with these stops: " + shown.map((stop, i) => `${i + 1}, ${stop.place}`).join("; "),
  });

  const streets = Object.values(STREETS).map(line).join("");
  map.append(
    svg("path", { class: "street-edge", d: streets }), svg("path", { class: "street-edge wide", d: line(CANAL) }),
    svg("path", { class: "street", d: streets }), svg("path", { class: "street wide", d: line(CANAL) }),
    svg("path", { class: "square", d: line(SQUARE) + "Z" }));

  shown.forEach((stop, i) => {
    if (i) map.append(svg("path", { class: i === current - 1 && !arrived ? "walk next" : "walk", d: line(stop.walk) }));
  });
  for (const [text, x, y, angle] of LABELS) {
    map.append(svg("text", { class: "street-name", x, y, transform: `rotate(${angle} ${x} ${y})` }, text));
  }
  map.append(svg("text", { class: "street-name", x: 1180, y: 1500 }, "River this way ↓"));

  shown.forEach((stop, i) => {
    const [x, y] = stop.pin ?? stop.walk.at(-1);
    map.append(svg("g", { class: i === current - 1 ? "pin here" : "pin" },
      svg("circle", { cx: x, cy: y, r: i === current - 1 ? 46 : 36 }),
      svg("text", { x, y: y + 17 }, String(i + 1))));
  });
  return map;
}
