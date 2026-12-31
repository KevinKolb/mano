// How It Works, the bookstore and the attributions serve every city. A visitor who comes from a city keeps that city's menu:
// store.html#new-orleans, attributions.html#chicago. Without a city, the page keeps the home page's menu.
const CITIES = {
  "new-orleans": "New Orleans", chicago: "Chicago", "new-york": "New York", baltimore: "Baltimore",
  "st-louis": "St. Louis", memphis: "Memphis", natchez: "Natchez",
};
const WITH_BOOKS = ["new-orleans"];

window.cityHere = () => (Object.hasOwn(CITIES, location.hash.slice(1)) ? location.hash.slice(1) : null);
{
  const city = window.cityHere();
  if (city) {
    const here = location.pathname.split("/").pop();
    const link = (href, text) => {
      const node = Object.assign(document.createElement("a"), { href, textContent: text });
      if (here && href.startsWith(`${here}#`)) node.setAttribute("aria-current", "page");
      return node;
    };
    document.querySelector("header nav").replaceChildren(
      link(`${city}.html`, CITIES[city]),
      link(`how-it-works.html#${city}`, "How it works"),
      ...(WITH_BOOKS.includes(city) ? [link(`store.html#${city}`, "Books")] : []),
      link("index.html#atlases", "All cities"));
    document.querySelectorAll('footer a[href="attributions.html"]').forEach((node) => { node.href = `attributions.html#${city}`; });
  }
  // Moving between the city version and the full one only changes the part after #, so draw the page again.
  addEventListener("hashchange", () => { if (window.cityHere() !== city) location.reload(); });
}
