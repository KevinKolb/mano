// Puts the atlas map and the list of stops on the home page.
document.getElementById("map").append(drawMap());

const make = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
Object.entries(CASES).forEach(([name, stop], i) => {
  const row = make("article", "case", "");
  const info = make("div", "", "");
  info.append(make("p", "", stop.place));
  if (stop.walk) info.append(make("p", "leg", `${stop.walk[0]} from stop ${i}. ${stop.walk[1]}`));
  const title = make("h3", "", "");
  title.append(Object.assign(make("a", "", `${i + 1}. ${stop.title}`), { href: `clue.html#${name}` }));
  row.append(title, info, make("p", "where", String(stop.year)));
  document.getElementById("stops").append(row);
});

const places = Object.values(CASES).map((stop) => stop.place);
[["Distance", `About ${ROUTE.miles}`], ["Walking time", `About ${ROUTE.time}, plus your time at the stops`], ["Starts at", places[0]], ["Ends at", places.at(-1)]]
  .forEach(([term, text]) => {
    const fact = make("div", "", "");
    fact.append(make("dt", "", term), make("dd", "", text));
    document.getElementById("route").append(fact);
  });
