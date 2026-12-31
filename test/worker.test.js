// Runs the shop's server against a pretend Stripe. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../server/worker.js";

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
const env = { STRIPE_SECRET_KEY: "sk_test_x", ASSETS: { fetch: async (request) => new Response(`file ${new URL(request.url).pathname}`) } };
const post = (path, body, headers = {}) => worker.fetch(new Request(SITE + path, { method: "POST", body: JSON.stringify(body), headers }), env);
const get = (path, cookie) => worker.fetch(new Request(SITE + path, { headers: cookie ? { Cookie: cookie } : {} }), env);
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
  assert.match(last["payment_intent_data[description]"], /MA-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}$/);
  assert.equal((await post("/api/checkout", { atlas: "constructor" })).status, 400);
  assert.equal((await post("/api/checkout", { atlas }, { Origin: "https://elsewhere.test" })).status, 403);
});

test("a finished payment opens the stops, and so does its code on another phone", async () => {
  const code = await buy();
  for (const proof of [{ session: "cs_test_1234567890" }, { code }, { code: code.toLowerCase().replaceAll("-", " ") }]) {
    const answer = await post("/api/unlock", { atlas, ...proof });
    assert.equal(answer.status, 200);
    assert.equal((await answer.json()).code, code);
    const cookie = answer.headers.get("Set-Cookie");
    assert.match(cookie, /HttpOnly/); assert.match(cookie, /Secure/);
    assert.equal((await get(PAID, cookie.split(";")[0])).status, 200);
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
  const cookie = (await post("/api/unlock", { atlas, session: "cs_test_1234567890" })).headers.get("Set-Cookie").split(";")[0];
  assert.equal((await get(PAID, cookie.replace(/=\d+/, `=${Date.now() + 9e9}`))).status, 403);
});

test("without a Stripe key the shop is closed and the stops stay sealed", async () => {
  const closed = { ...env, STRIPE_SECRET_KEY: undefined };
  const ask = (path, init) => worker.fetch(new Request(SITE + path, init), closed);
  assert.equal((await ask("/api/checkout", { method: "POST", body: JSON.stringify({ atlas }) })).status, 503);
  assert.equal((await ask(PAID)).status, 403);
});
