// Puts the atlas map and the list of stops on the home page.
document.getElementById("map").append(drawMap());

const make = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
Object.entries(CASES).forEach(([name, stop], i) => {
  const row = make("article", "case", "");
  const title = make("h3", "", "");
  title.append(Object.assign(make("a", "", `${i + 1}. ${stop.title}`), { href: `clue.html#${name}` }));
  row.append(title, make("p", "", stop.place), make("p", "where", String(stop.year)));
  document.getElementById("stops").append(row);
});
