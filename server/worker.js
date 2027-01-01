// The shop's server, for Cloudflare Workers. It does three things:
//   POST /api/checkout  starts a Stripe payment and gives back the page to send the buyer to
//   POST /api/unlock    checks a finished payment, or an access code, with Stripe, and hands the phone a pass
//   GET  /paid/...      serves the sealed stops, only to a phone with a pass. While SELLING is off in catalog.js, to anyone
// Everything else comes straight from site/. Stripe keeps the access code with the payment, and group.js counts the
// phones each code has opened.
//
// It needs one secret, STRIPE_SECRET_KEY. Use a test key (sk_test_ or rk_test_) until you're ready to take money.
import { ATLASES, PHONES, SELLING } from "../site/js/catalog.js";
export { Group } from "./group.js";

const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0, 1, I or O, which look alike. 32 of them, so every byte maps evenly
const PASS_DAYS = 90;   // then the page asks for a new pass by itself, and the payment is checked again
const PHONE_DAYS = 400; // as long as browsers allow
// env.SELLING is only for the tests, which check both settings.
const selling = (env) => env.SELLING ?? SELLING;
const encoder = new TextEncoder();

class Refusal extends Error {
  constructor(status, message, data) { super(message); this.status = status; this.data = data; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/checkout") return await checkout(await bodyOf(request, url), url, env);
      if (url.pathname === "/api/unlock") return await unlock(await bodyOf(request, url), url, request, env);
      if (url.pathname.startsWith("/api/")) throw new Refusal(404, "There’s nothing here.");
      // Anything that decodes to /paid needs a pass, however it was typed.
      const [, folder, atlas, ...rest] = decodeURIComponent(url.pathname).replace(/\/+/g, "/").split("/");
      if (folder.toLowerCase() === "paid") return await sealed(request, atlas, rest, env);
      return env.ASSETS.fetch(request);
    } catch (error) {
      if (error instanceof Refusal) return json({ error: error.message, ...error.data }, error.status);
      if (error instanceof URIError) return json({ error: "That address doesn’t work." }, 400);
      console.error(error);
      return json({ error: "Something went wrong on our side. Try again in a minute." }, 500);
    }
  },
};

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

async function bodyOf(request, url) {
  if (request.method !== "POST") throw new Refusal(405, "Use the button on the page.");
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) throw new Refusal(403, "Use the button on the page.");
  const body = await request.json().catch(() => null);
  if (!body || !Object.hasOwn(ATLASES, body.atlas)) throw new Refusal(400, "I don’t know that atlas.");
  return body;
}

async function stripe(env, path, params) {
  if (!env.STRIPE_SECRET_KEY) throw new Refusal(503, "The shop isn’t open yet.");
  const answer = await fetch(`${env.STRIPE_API || "https://api.stripe.com"}/v1/${path}`, {
    method: params ? "POST" : "GET",
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, ...(params && { "Content-Type": "application/x-www-form-urlencoded" }) },
    body: params && new URLSearchParams(params),
  });
  const data = await answer.json().catch(() => ({}));
  if (answer.ok) return data;
  if (answer.status === 404) throw new Refusal(404, "I can’t find that payment.");
  console.error("Stripe", answer.status, data.error?.type, data.error?.message);
  throw new Refusal(502, "Stripe isn’t answering. Try again in a minute.");
}

/* ---------- Buying ---------- */

function newCode() {
  const letters = [...crypto.getRandomValues(new Uint8Array(10))].map((byte) => LETTERS[byte % 32]).join("");
  return `MA-${letters.slice(0, 4)}-${letters.slice(4, 8)}-${letters.slice(8)}`;
}

async function checkout({ atlas }, url, env) {
  if (!selling(env)) throw new Refusal(503, "Nothing is for sale yet. Every case is open.");
  const { name, price, taxCode, stops, page } = ATLASES[atlas];
  const code = newCode();
  const session = await stripe(env, "checkout/sessions", {
    mode: "payment",
    success_url: `${url.origin}/${page}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${url.origin}/${page}`,
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": price,
    // Stripe works out sales tax from the buyer's address and adds it to the price. It only does so
    // in states you've added under Tax > Registrations in Stripe.
    "automatic_tax[enabled]": true,
    "line_items[0][price_data][tax_behavior]": "exclusive",
    "line_items[0][price_data][product_data][tax_code]": taxCode,
    "line_items[0][price_data][product_data][name]": `The Murder Atlas: ${name}`,
    "line_items[0][price_data][product_data][description]": `All ${stops.length} cases, on up to ${PHONES} phones`,
    "metadata[product]": "murder-atlas",
    "metadata[atlas]": atlas,
    "payment_intent_data[metadata][product]": "murder-atlas",
    "payment_intent_data[metadata][atlas]": atlas,
    "payment_intent_data[metadata][access_code]": code,
    // Stripe prints this on the receipt, so buyers keep their code.
    "payment_intent_data[description]": `The Murder Atlas: ${name}. Your access code: ${code}. It opens on up to ${PHONES} phones, yours included.`,
  });
  return json({ url: session.url });
}

/* ---------- Unlocking ---------- */

// TRY_CODE in wrangler.jsonc opens the atlas without a payment until there's a live Stripe key. Anyone can read it in the
// repository, so its passes are for trying the site only. They're signed with the key, so changing the key ends them too.
const trying = (env) => Boolean(env.TRY_CODE) && (!env.STRIPE_SECRET_KEY || /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY));
const TRIAL = "TRY";

// A payment (session) by itself only gives back the code, so buying on a laptop doesn't use up a phone.
// With open: true, or with a code, this phone joins the group. drop is the number of a phone to swap out when it's full.
async function unlock({ atlas, session, code, open, drop }, url, request, env) {
  if (!session && trying(env) && String(code || "").trim().toUpperCase() === env.TRY_CODE) return handPass(atlas, TRIAL, phoneOf(request) || newPhone(), { code: env.TRY_CODE }, url, env);

  const payment = session ? await paymentOfSession(String(session), env) : await paymentOfCode(String(code || ""), env);
  const { product, atlas: bought, access_code: owned } = payment?.metadata || {};
  if (product !== "murder-atlas" || bought !== atlas || !owned) throw new Refusal(404, session ? "I can’t find that payment." : "That code doesn’t open this edition. Check each letter. If you bought it just now, give it a minute.");
  if (payment.status !== "succeeded") throw new Refusal(402, "That payment hasn’t gone through.");
  const charge = payment.latest_charge;
  if (charge?.refunded || charge?.disputed) throw new Refusal(402, "That payment was returned, so its code doesn’t work anymore.");

  if (session && !open) return json({ code: owned });

  const phone = phoneOf(request) || newPhone();
  const group = await ask(env, owned, { action: "join", phone, kind: kindOf(request), drop });
  if (!group.open) throw new Refusal(409, `This code is already on ${PHONES} phones.`, { phones: group.phones, moves: group.moves });
  return handPass(atlas, owned, phone, { code: owned, used: group.used }, url, env);
}

async function handPass(atlas, owned, phone, data, url, env) {
  const until = Date.now() + PASS_DAYS * 86400000;
  const mark = await sign(`${atlas}.${until}.${owned}.${phone}`, env);
  const rest = `SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`;
  const answer = json(data);
  answer.headers.append("Set-Cookie", `phone=${phone}; Path=/; Max-Age=${PHONE_DAYS * 86400}; HttpOnly; ${rest}`);
  answer.headers.append("Set-Cookie", `pass_${atlas}=${until}.${owned}.${mark}; Path=/paid/${atlas}; Max-Age=${PASS_DAYS * 86400}; HttpOnly; ${rest}`);
  // The page reads this one. Safari clears what a page saves by itself after a week away, but not a cookie from the server.
  answer.headers.append("Set-Cookie", `code_${atlas}=${data.code}; Path=/; Max-Age=${PHONE_DAYS * 86400}; ${rest}`);
  return answer;
}

const newPhone = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const phoneOf = (request) => request.headers.get("Cookie")?.match(/(?:^|;\s*)phone=([0-9a-f]{32})(?:;|$)/)?.[1];

function kindOf(request) {
  const agent = request.headers.get("User-Agent") || "";
  if (/iPhone/.test(agent)) return "iPhone";
  if (/Android/.test(agent)) return "Android phone";
  return "Computer or tablet";
}

async function ask(env, code, message) {
  const answer = await env.GROUPS.get(env.GROUPS.idFromName(code)).fetch("https://group/", { method: "POST", body: JSON.stringify(message) });
  return answer.json();
}

async function paymentOfSession(id, env) {
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) throw new Refusal(400, "I can’t find that payment.");
  const session = await stripe(env, `checkout/sessions/${id}?expand[]=payment_intent.latest_charge`);
  if (session.payment_status !== "paid") throw new Refusal(402, "That payment hasn’t gone through.");
  return session.payment_intent;
}

async function paymentOfCode(typed, env) {
  const letters = typed.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^MA(?=.{10}$)/, "");
  if (![...letters].every((letter) => LETTERS.includes(letter)) || letters.length !== 10) throw new Refusal(400, "That isn’t a whole code. It looks like MA-XXXX-XXXX-XX.");
  const code = `MA-${letters.slice(0, 4)}-${letters.slice(4, 8)}-${letters.slice(8)}`;
  const query = new URLSearchParams({ query: `metadata["access_code"]:"${code}"`, "expand[]": "data.latest_charge" });
  const { data } = await stripe(env, `payment_intents/search?${query}`);
  return data.find((payment) => payment.status === "succeeded") || data[0];
}

/* ---------- The lock ---------- */

async function key(env) {
  if (!env.STRIPE_SECRET_KEY && !trying(env)) throw new Refusal(503, "The shop isn’t open yet.");
  return crypto.subtle.importKey("raw", encoder.encode(`murder-atlas pass ${env.STRIPE_SECRET_KEY || "before the shop opens"}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function sign(text, env) {
  const mark = await crypto.subtle.sign("HMAC", await key(env), encoder.encode(text));
  return hex(new Uint8Array(mark));
}

const hex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function sealed(request, atlas, rest, env) {
  if (!Object.hasOwn(ATLASES, atlas || "")) throw new Refusal(404, "There’s nothing here.");
  if (!selling(env)) return unsaved(await env.ASSETS.fetch(request));
  const phone = phoneOf(request);
  const pass = request.headers.get("Cookie")?.match(new RegExp(`(?:^|;\\s*)pass_${atlas}=(\\d+)\\.(MA-[A-Z0-9-]{12}|${TRIAL})\\.([0-9a-f]{64})(?:;|$)`));
  const mark = pass && Uint8Array.from(pass[3].match(/../g), (pair) => parseInt(pair, 16));
  const good = phone && pass && Number(pass[1]) > Date.now() && await crypto.subtle.verify("HMAC", await key(env), mark, encoder.encode(`${atlas}.${pass[1]}.${pass[2]}.${phone}`));
  // A phone that was swapped out still holds its pass, so check that it's still in the group.
  const group = good && (pass[2] === TRIAL ? { open: trying(env) } : await ask(env, pass[2], { action: "look", phone }));
  if (!group?.open) throw new Refusal(403, "This stop is sealed.");
  if (rest.join("/") === "phones") return json({ used: group.used, moves: group.moves, phones: group.phones });
  return unsaved(await env.ASSETS.fetch(request));
}

// Nothing keeps a copy, so a stop that's open today can be sealed tomorrow.
function unsaved(answer) {
  const open = new Response(answer.body, answer);
  open.headers.set("Cache-Control", "private, no-store");
  return open;
}
