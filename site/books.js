// Draws the books. The list is in books-data.js, the look in books.css.
//
// showBooks("axeman")  fills <section id="books"> on a stop page. showBooks() empties and hides it.
// showStore()          fills <div id="store"> on store.html with every atlas and stop.
{
  const make = (tag, className, ...children) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  };
  const link = (href, className, ...children) => Object.assign(make("a", className, ...children), { href });

  function amazon(asin) {
    return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`;
  }

  // Amazon wants its links labeled, and this sentence word for word.
  const disclosure = () => make("p", "bk-disclosure", "As an Amazon Associate I earn from qualifying purchases.");

  function card([id, note], level, connection) {
    const book = BOOKS[id];
    const title = make(level, "bk-title", book.title);
    const author = make("p", "bk-author", book.author);
    const plate = make("div", `bk-plate bk-${book.plate}`);
    const words = make("div", "bk-words");
    if (book.cover) {
      plate.classList.add("bk-cover");
      plate.append(Object.assign(make("img"), { src: book.cover, alt: "", loading: "lazy" }));
      words.append(title, author);
    } else plate.append(title, author);

    const buy = link(amazon(book.asin), "bk-buy", "Buy on Amazon", make("small", "", " (paid link)"));
    Object.assign(buy, { target: "_blank", rel: "sponsored noopener", ariaLabel: `Buy ${book.title} on Amazon (paid link)` });
    words.append(make("p", "bk-year", `First published ${book.year}`), make("p", "bk-note", note));
    if (connection) words.append(connection);
    words.append(buy);
    return make("li", "bk-book", plate, words);
  }

  const list = (books, level, connection) => make("ul", "bk-list", ...books.map((book) => card(book, level, connection?.())));

  window.showBooks = (key) => {
    const section = document.getElementById("books");
    if (!section) return;
    const shelf = SHELVES.find(({ stops }) => stops.some((stop) => stop.key === key));
    section.hidden = !shelf;
    if (!shelf) return section.replaceChildren();
    section.classList.add("bk");
    section.replaceChildren(
      make("h2", "", "Read up on this case"),
      list(shelf.stops.find((stop) => stop.key === key).books, "h3"),
      make("p", "bk-more", link("store.html", "", "See every book in the store")),
      disclosure());
  };

  window.showStore = () => {
    document.getElementById("store").replaceChildren(...SHELVES.map((shelf) => {
      const name = `Murder Atlas: ${shelf.atlas}`;
      const connected = (text, href) => () => make("p", "bk-from", link(href, "", name), `, ${text.replace(" ", "\u00a0")}`);
      const rows = shelf.stops.map((stop, index) => make("section", "bk-row",
        make("header", "bk-label",
          make("p", "bk-stop", make("b", "", `Stop ${index + 1}`), make("span", "", String(stop.year))),
          make("h3", "", stop.title),
          make("p", "bk-go", link(`clue.html#${stop.key}`, "", "Go to this stop"))),
        list(stop.books, "h4", connected(`stop ${index + 1}`, shelf.home))));
      const general = make("section", "bk-row",
        make("header", "bk-label", make("p", "bk-stop", make("b", "", "Every stop")), make("h3", "", "For the whole atlas")),
        list(shelf.general, "h4", connected("the whole atlas", shelf.home)));
      return make("section", "bk-atlas", make("h2", "", name), ...rows, general);
    }), disclosure());
  };
}
