# The Murder Atlas

City atlases of real murders, solved on foot. New Orleans is the first. Every case is free and open for now. Once `SELLING` is on in `site/js/catalog.js`, each atlas has one free case and a payment opens the rest.

## What's here

- `site/`: everything the browser gets
  - `index.html` the front page, which welcomes the player and tells the time travel story, `cities.html` the map and books that lead into each city, `new-orleans.html` the atlas, `clue.html#key` one case, `store.html` the bookstore, `eras.html` the era library, `how-it-works.html` what players need and how sharing works
  - `chicago.html`, `new-york.html`, `baltimore.html`, `st-louis.html`, `memphis.html`, `natchez.html`: landing pages, with no cases yet
  - Each city keeps to itself: its menu, buttons, footer and books never lead into another city. The way out is "All cities", plus the note in an unfinished city that New Orleans is open. `js/city.js` gives the bookstore and attributions the menu of the city you came from
  - `js/catalog.js`: every atlas, its price, its stops and where their pins go. Anyone can read this file
  - `free/`: the free case. `paid/`: the sealed ones, which the server guards
  - `js/puzzles.js`: how each kind of puzzle works
  - `js/eras.js` and `css/eras.css`: the era library. A stop gets its look from its year
  - `books-data.js`: the bookstore's list
- `server/worker.js`: takes payments through Stripe and guards `site/paid`. `server/group.js`: counts the phones on each code, in a Cloudflare Durable Object (included in the free plan, and set up by the deploy)
- `archive/`: stops taken out of the hunt. `mockups/`: the first home page ideas

[GAMEPLAY.md](GAMEPLAY.md) has the rules, the answers and what to check in person.

## Run it

`npm install`, then put a Stripe test key in a file called `.dev.vars`, as `STRIPE_SECRET_KEY=sk_test_...`, and run `npm run dev`. `npm test` checks the payment and the lock.

## Put it online

It needs Cloudflare Workers, because GitHub Pages can't check a payment. Even while everything is free, **never publish `site/` with GitHub Pages or any plain file host: the stops there couldn't be sealed again once sales start.**

1. In Cloudflare, make a Worker from this repository. Call it `murder-atlas`, to match `wrangler.jsonc`, and set the Git branch to `atlas-store`.
   That's all it takes while everything is free. The rest is for selling.
2. Add the secret `STRIPE_SECRET_KEY` to the Worker, starting with a test key, and set `SELLING` to `true` in `site/js/catalog.js`. That one line brings back the price, the Buy button, the codes, the sealed stops and the wording on `how-it-works.html`.
   Until the key is a live one, the code `KK` also opens everything. It comes from `TRY_CODE` in `wrangler.jsonc`, and the server ignores it once the key is a live one. Delete that line when you go live.
3. Make this repository private before selling. The sealed stops and their answers are in it.
4. In Stripe, turn on emailed receipts for successful payments. The buyer's access code is on the receipt. Fill in a support email under your business details too, because a player whose code has run out of swaps is told to write to the address on the receipt.
5. In Stripe, fill in the head office under Tax settings, and add a registration for each state where you collect. Stripe adds no tax anywhere else. Do this in the sandbox and again in live mode, because neither copies the other.
6. Buy a copy with Stripe's test card, then swap in the live key. While a test key is in place, anyone who has the address can open the atlas with a test card, so don't share it yet.
7. For your own address, open the Worker's Settings, then Domains & Routes, and add a custom domain. Add that address to the Amazon Associates account before the bookstore goes live.

## Change things

- **Free or for sale:** `SELLING` in `site/js/catalog.js`. Wording that depends on it is marked `data-when="free"` or `data-when="selling"` in the pages, and `js/selling.js` picks.
- **Price:** `price` in `site/js/catalog.js`, in cents. The page and the server both use it.
- **Phones per code:** `PHONES` in `site/js/catalog.js`, now 5, and the words on `how-it-works.html`. `MOVES` is how often a full code can swap a phone.
- **New stop:** add it to `catalog.js` with a pin, and its case to `site/paid/<atlas>/stops.json`. The voice is always one investigator talking to another, in the words of the stop's own year, including `talk`, which answers a wrong guess. The investigator knows nothing after that year. Today's signs, streets and later events belong to the time machine: `directions`, each part's `machine`, `nudge` and `onsite`, and `closing.machine`. Rules are in the Director's Notes.
- **New atlas:** add it to `catalog.js` with a map, make its page from `new-orleans.html`, and add its `free` and `paid` files.
- **New era:** a line in `js/eras.js` and a block in `css/eras.css`.
- **New picture, font or source:** credit it in `site/attributions.html`.

The earlier six-stop Hennessy walk is on the [hennessy-walk branch](https://github.com/KevinKolb/mano/tree/hennessy-walk).
