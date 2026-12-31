// The shop's server, for Cloudflare Workers. It does three things:
//   POST /api/checkout  starts a Stripe payment and gives back the page to send the buyer to
//   POST /api/unlock    checks a finished payment, or an access code, with Stripe, and hands the phone a pass
//   GET  /paid/...      serves the sealed stops, only to a phone with a pass
// Everything else comes straight from site/. There's no database: Stripe keeps the access code with the payment.
//
// It needs one secret, STRIPE_SECRET_KEY. Use a test key (sk_test_ or rk_test_) until you're ready to take money.
import { ATLASES } from "../site/js/catalog.js";

const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0, 1, I or O, which look alike. 32 of them, so every byte maps evenly
const PASS_DAYS = 90;
const encoder = new TextEncoder();

class Refusal extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/checkout") return await checkout(await bodyOf(request, url), url, env);
      if (url.pathname === "/api/unlock") return await unlock(await bodyOf(request, url), url, env);
      if (url.pathname.startsWith("/api/")) throw new Refusal(404, "There’s nothing here.");
      // Anything that decodes to /paid needs a pass, however it was typed.
      const [, folder, atlas] = decodeURIComponent(url.pathname).replace(/\/+/g, "/").split("/");
      if (folder.toLowerCase() === "paid") return await sealed(request, atlas, env);
      return env.ASSETS.fetch(request);
    } catch (error) {
      if (error instanceof Refusal) return json({ error: error.message }, error.status);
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
    "line_items[0][price_data][product_data][description]": `All ${stops.length} cases, for your whole group`,
    "metadata[product]": "murder-atlas",
    "metadata[atlas]": atlas,
    "payment_intent_data[metadata][product]": "murder-atlas",
    "payment_intent_data[metadata][atlas]": atlas,
    "payment_intent_data[metadata][access_code]": code,
    // Stripe prints this on the receipt, so buyers keep their code.
    "payment_intent_data[description]": `The Murder Atlas: ${name}. Your access code: ${code}`,
  });
  return json({ url: session.url });
}

/* ---------- Unlocking ---------- */

async function unlock({ atlas, session, code }, url, env) {
  const payment = session ? await paymentOfSession(String(session), env) : await paymentOfCode(String(code || ""), env);
  const { product, atlas: bought, access_code: owned } = payment?.metadata || {};
  if (product !== "murder-atlas" || bought !== atlas || !owned) throw new Refusal(404, session ? "I can’t find that payment." : "That code doesn’t open this atlas. Check each letter.");
  if (payment.status !== "succeeded") throw new Refusal(402, "That payment hasn’t gone through.");
  const charge = payment.latest_charge;
  if (charge?.refunded || charge?.disputed) throw new Refusal(402, "That payment was returned, so its code doesn’t work anymore.");

  const until = Date.now() + PASS_DAYS * 86400000;
  const pass = `${until}.${await sign(`${atlas}.${until}`, env)}`;
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return json({ code: owned }, 200, { "Set-Cookie": `pass_${atlas}=${pass}; Path=/paid/${atlas}; Max-Age=${PASS_DAYS * 86400}; HttpOnly; SameSite=Lax${secure}` });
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
  if (!env.STRIPE_SECRET_KEY) throw new Refusal(503, "The shop isn’t open yet.");
  return crypto.subtle.importKey("raw", encoder.encode(`murder-atlas pass ${env.STRIPE_SECRET_KEY}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function sign(text, env) {
  const mark = await crypto.subtle.sign("HMAC", await key(env), encoder.encode(text));
  return [...new Uint8Array(mark)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sealed(request, atlas, env) {
  if (!Object.hasOwn(ATLASES, atlas || "")) throw new Refusal(404, "There’s nothing here.");
  const pass = request.headers.get("Cookie")?.match(new RegExp(`(?:^|;\\s*)pass_${atlas}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`));
  const mark = pass && Uint8Array.from(pass[2].match(/../g), (pair) => parseInt(pair, 16));
  const good = pass && Number(pass[1]) > Date.now() && await crypto.subtle.verify("HMAC", await key(env), mark, encoder.encode(`${atlas}.${pass[1]}`));
  if (!good) throw new Refusal(403, "This stop is sealed.");
  const answer = await env.ASSETS.fetch(request);
  const open = new Response(answer.body, answer);
  open.headers.set("Cache-Control", "private, no-store");
  return open;
}
