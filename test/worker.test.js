// Runs the shop's server against a pretend Stripe. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker, { Group } from "../server/worker.js";
import { PHONES, MOVES } from "../site/js/catalog.js";

const SITE = "https://atlas.test";
let payments = [], last = null;
globalThis.fetch = async (url, init) => {
  const { pathname, searchParams } = new URL(url);
  if (pathname === "/v1/checkout/sessions") {
    last = Object.fromEntries(init.body);
    return Response.json({ id: "cs_test_1234567890", url: "https://checkout.stripe.com/pay" });
  }
  if (pathname === "/v1/checkout/sessions/cs_test_1234567890") return Response.json({ payment_status: payments.length ? "paid" : "unpaid", payment_intent: payments[0] });
  if (pathname === "/v1/payment_intents/search") return Response.json({ data: payments.filter((payment) => searchParams.get("query").includes(payment.metadata.access_code)) });
  return Response.json({ error: { message: "no" } }, { status: 404 });
};
// Pretend Cloudflare storage, one Group for each code.
const groups = new Map();
const GROUPS = {
  idFromName: (name) => name,
  get: (name) => {
    if (!groups.has(name)) { const kept = new Map(); groups.set(name, new Group({ storage: { get: async (k) => structuredClone(kept.get(k)), put: async (k, v) => { kept.set(k, structuredClone(v)); } } })); }
    // The real ones also finish one request before they start the next.
    const group = groups.get(name);
    return { fetch: (url, init) => (group.turn = (group.turn || Promise.resolve()).then(() => group.fetch(new Request(url, init)))) };
  },
};
// The payment tests run with sales on, whatever catalog.js says today.
const env = { SELLING: true, GROUPS, STRIPE_SECRET_KEY: "sk_test_x", ASSETS: { fetch: async (request) => new Response(`file ${new URL(request.url).pathname}`) } };
const post = (path, body, headers = {}) => worker.fetch(new Request(SITE + path, { method: "POST", body: JSON.stringify(body), headers }), env);
const get = (path, cookie) => worker.fetch(new Request(SITE + path, { headers: cookie ? { Cookie: cookie } : {} }), env);
const cookies = (answer) => answer.headers.getSetCookie().map((line) => line.split(";")[0]).join("; ");
const PAID = "/paid/new-orleans/stops.json";
const atlas = "new-orleans";

async function buy(extra = {}) {
  payments = [];
  await post("/api/checkout", { atlas });
  payments = [{ status: "succeeded", latest_charge: { refunded: false }, metadata: { product: "murder-atlas", atlas, access_code: last["payment_intent_data[metadata][access_code]"] }, ...extra }];
  return payments[0].metadata.access_code;
}

test("free files need no pass, sealed ones do", async () => {
  assert.equal((await get("/free/new-orleans.json")).status, 200);
  for (const path of [PAID, "/%70aid/new-orleans/stops.json", "//paid/new-orleans/stops.json", "/PAID/new-orleans/stops.json", "/x/../paid/new-orleans/stops.json"]) assert.equal((await get(path)).status, 403, path);
});

test("checkout charges the catalog price and ignores one sent by the page", async () => {
  const answer = await post("/api/checkout", { atlas, price: 1 });
  assert.equal((await answer.json()).url, "https://checkout.stripe.com/pay");
  assert.equal(last["line_items[0][price_data][unit_amount]"], "1900");
  assert.equal(last["automatic_tax[enabled]"], "true");
  assert.equal(last["line_items[0][price_data][tax_behavior]"], "exclusive");
  assert.match(last["line_items[0][price_data][product_data][tax_code]"], /^txcd_\d{8}$/);
  assert.match(last["payment_intent_data[description]"], /MA-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}\. It opens on up to 5 phones/);
  assert.equal((await post("/api/checkout", { atlas: "constructor" })).status, 400);
  assert.equal((await post("/api/checkout", { atlas }, { Origin: "https://elsewhere.test" })).status, 403);
});

test("a finished payment opens the stops, and so does its code on another phone", async () => {
  const code = await buy();
  for (const proof of [{ session: "cs_test_1234567890", open: true }, { code }, { code: code.toLowerCase().replaceAll("-", " ") }]) {
    const answer = await post("/api/unlock", { atlas, ...proof });
    assert.equal(answer.status, 200);
    assert.equal((await answer.json()).code, code);
    for (const line of answer.headers.getSetCookie()) { assert.match(line, /Secure/); if (!line.startsWith("code_")) assert.match(line, /HttpOnly/); }
    assert.equal((await get(PAID, cookies(answer))).status, 200);
  }
});

test("unpaid, refunded, wrong and made-up proofs are refused", async () => {
  payments = [];
  assert.equal((await post("/api/unlock", { atlas, session: "cs_test_1234567890" })).status, 402);
  assert.equal((await post("/api/unlock", { atlas, session: "../customers" })).status, 400);
  assert.equal((await post("/api/unlock", { atlas, code: "MA-2222-2222-22" })).status, 404);
  assert.equal((await post("/api/unlock", { atlas, code: '" OR status:"succeeded' })).status, 400);
  assert.equal((await post("/api/unlock", { atlas })).status, 400);
  const code = await buy({ latest_charge: { refunded: true } });
  assert.equal((await post("/api/unlock", { atlas, code })).status, 402);
  const other = await buy(); payments[0].metadata.product = "parlay-cards";
  assert.equal((await post("/api/unlock", { atlas, code: other })).status, 404);
});

test("a forged or stale pass doesn't open anything", async () => {
  assert.equal((await get(PAID, `pass_new-orleans=${Date.now() + 1e9}.${"0".repeat(64)}`)).status, 403);
  await buy();
  const cookie = cookies(await post("/api/unlock", { atlas, session: "cs_test_1234567890", open: true }));
  assert.equal((await get(PAID, cookie)).status, 200);
  assert.equal((await get(PAID, cookie.replace(/(pass_new-orleans=)\d+/, `$1${Date.now() + 9e9}`))).status, 403);
  assert.equal((await get(PAID, cookie.replace(/phone=./, (start) => start.slice(0, -1) + (start.endsWith("0") ? "1" : "0")))).status, 403);
});

test("without a Stripe key the shop is closed and the stops stay sealed", async () => {
  const closed = { ...env, STRIPE_SECRET_KEY: undefined };
  const ask = (path, init) => worker.fetch(new Request(SITE + path, init), closed);
  assert.equal((await ask("/api/checkout", { method: "POST", body: JSON.stringify({ atlas }) })).status, 503);
  assert.equal((await ask(PAID)).status, 403);
});

test("a code opens five phones, and buying doesn't use one up", async () => {
  const code = await buy();
  const bought = await post("/api/unlock", { atlas, session: "cs_test_1234567890" });
  assert.deepEqual(await bought.json(), { code });
  assert.equal(bought.headers.getSetCookie().length, 0);

  const answers = await Promise.all(Array.from({ length: PHONES }, () => post("/api/unlock", { atlas, code })));
  assert.ok(answers.every(({ status }) => status === 200));
  const phones = answers.map(cookies);
  const full = await post("/api/unlock", { atlas, code });
  assert.equal(full.status, 409);
  assert.equal(full.headers.getSetCookie().length, 0);
  const { phones: list, moves } = await full.json();
  assert.equal(list.length, PHONES); assert.equal(moves, MOVES);
  assert.ok(list.every((phone) => !("id" in phone)));
  // A phone that's already in can use the code again.
  assert.equal((await post("/api/unlock", { atlas, code }, { Cookie: phones[0] })).status, 200);
  assert.equal((await (await get("/paid/new-orleans/phones", phones[0])).json()).used, PHONES);

  // Swapping one out shuts that phone and no other.
  const swapped = await post("/api/unlock", { atlas, code, drop: list[1].number });
  assert.equal(swapped.status, 200);
  assert.equal((await get(PAID, cookies(swapped))).status, 200);
  assert.equal((await get(PAID, phones[1])).status, 403);
  assert.equal((await get(PAID, phones[2])).status, 200);
  assert.equal((await post("/api/unlock", { atlas, code, drop: list[1].number })).status, 409);

  // Swaps run out.
  for (let swap = 1; swap < MOVES; swap += 1) {
    const { phones: now } = await (await post("/api/unlock", { atlas, code })).json();
    assert.equal((await post("/api/unlock", { atlas, code, drop: now[0].number })).status, 200);
  }
  const { phones: last5 } = await (await post("/api/unlock", { atlas, code })).json();
  assert.equal((await post("/api/unlock", { atlas, code, drop: last5[0].number })).status, 409);
});

test("before sales start every stop is open and nothing can be bought", async () => {
  for (const key of [undefined, "sk_test_x", "sk_live_x"]) {
    const ask = (path, init) => worker.fetch(new Request(SITE + path, init), { ...env, SELLING: false, STRIPE_SECRET_KEY: key });
    const open = await ask(PAID);
    assert.equal(open.status, 200);
    assert.match(open.headers.get("Cache-Control"), /no-store/);
    last = null;
    assert.equal((await ask("/api/checkout", { method: "POST", body: JSON.stringify({ atlas }) })).status, 503);
    assert.equal(last, null);
    assert.equal((await ask("/paid/nowhere/stops.json")).status, 404);
  }
});

test("the How It Works page gives the same number of phones", async () => {
  const page = await readFile(new URL("../site/how-it-works.html", import.meta.url), "utf8");
  const word = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"][PHONES];
  assert.match(page, new RegExp(`up to ${word} phones`));
});

test("the test code opens everything until there's a live Stripe key", async () => {
  const at = (extra) => ({ ...env, TRY_CODE: "KK", ...extra });
  const use = (setup, path, init) => worker.fetch(new Request(SITE + path, init), setup);
  const type = (setup, code) => use(setup, "/api/unlock", { method: "POST", body: JSON.stringify({ atlas, code }) });
  for (const setup of [at({ STRIPE_SECRET_KEY: undefined }), at()]) {
    const answer = await type(setup, " kk ");
    assert.equal(answer.status, 200);
    const Cookie = cookies(answer);
    assert.equal((await use(setup, PAID, { headers: { Cookie } })).status, 200);
    // It isn't held to five phones.
    for (let phone = 0; phone < PHONES + 1; phone += 1) assert.equal((await type(setup, "KK")).status, 200);
    // Going live shuts both the code and the passes it gave out.
    for (const live of ["sk_live_x", "rk_live_x"]) {
      assert.equal((await type(at({ STRIPE_SECRET_KEY: live }), "KK")).status, 400);
      assert.equal((await use(at({ STRIPE_SECRET_KEY: live }), PAID, { headers: { Cookie } })).status, 403);
    }
  }
  assert.equal((await type(env, "KK")).status, 400);
  assert.notEqual((await type(at({ STRIPE_SECRET_KEY: undefined }), "")).status, 200);
});
