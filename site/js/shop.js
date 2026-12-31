// Buying an atlas, opening it with an access code, and fetching its stops.
// The server in server/worker.js checks every payment with Stripe. Nothing here can open a paid stop by itself.
import { ATLASES, dollars } from "./catalog.js";
import { el, button } from "./dom.js";

// Set only in the private preview, which has no server and takes no money.
const PREVIEW = Boolean(document.querySelector('meta[name="preview"]'));
const codeKey = (atlas) => `murder-atlas-code-${atlas}`;
const remember = (atlas, code) => { try { localStorage.setItem(codeKey(atlas), code); } catch {} };
export const savedCode = (atlas) => { try { return localStorage.getItem(codeKey(atlas)); } catch { return null; } };

async function post(path, body) {
  const answer = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await answer.json().catch(() => ({}));
  if (!answer.ok) throw new Error(data.error || "Something went wrong. Try again in a minute.");
  return data;
}

// The free stop, plus the paid ones if this phone has opened them.
export async function loadStops(atlas) {
  const free = await fetch(`free/${atlas}.json`).then((answer) => answer.json());
  const paid = await loadPaid(atlas);
  return { stops: { ...free, ...paid }, owned: Boolean(paid) };
}

async function loadPaid(atlas) {
  const code = savedCode(atlas);
  if (!code) return null;
  const get = async () => {
    try {
      const answer = await fetch(`paid/${atlas}/stops.json`, { credentials: "same-origin" });
      return answer.ok ? await answer.json() : null;
    } catch { return null; }
  };
  const stops = await get();
  if (stops || PREVIEW) return stops;
  // The pass runs out after a while. The code gets a new one.
  try { await post("/api/unlock", { atlas, code }); } catch { return null; }
  return get();
}

export async function unlock(atlas, proof) {
  if (PREVIEW) { remember(atlas, "MA-PREV-IEW0-00"); return "MA-PREV-IEW0-00"; }
  const { code } = await post("/api/unlock", { atlas, ...proof });
  remember(atlas, code);
  return code;
}

// Stripe sends buyers back with ?session_id=. Swap it for the pass, then clean the address.
export async function finishPurchase(atlas) {
  const session = new URLSearchParams(location.search).get("session_id");
  if (!session) return null;
  try { return { code: await unlock(atlas, { session }) }; }
  catch (error) { return { error: error.message }; }
  finally { history.replaceState(null, "", location.pathname + location.hash); }
}

function previewCheckout(atlas) {
  const box = el("dialog", { className: "slip" },
    el("h2", {}, "Stripe’s payment page opens here"),
    el("p", {}, `On the real site, buyers pay ${dollars(ATLASES[atlas].price)} on Stripe and come straight back with the atlas open. This private preview takes no money.`),
    el("div", { className: "actions" },
      button("Carry on as if I paid", async () => { await unlock(atlas); location.reload(); }),
      button("Go back", () => box.close(), true)));
  document.body.append(box);
  box.showModal();
}

export function buyBox(atlas) {
  const { name, price, stops } = ATLASES[atlas];
  const note = el("p", { className: "problem", role: "alert" });
  const buy = button(`Buy the ${name} edition`, async () => {
    if (PREVIEW) return previewCheckout(atlas);
    buy.disabled = true; note.textContent = "";
    try { location.href = (await post("/api/checkout", { atlas })).url; }
    catch (error) { note.textContent = error.message; buy.disabled = false; }
  });
  const code = el("input", { id: "access-code", type: "text", autocomplete: "off", spellcheck: false, maxLength: 20, placeholder: "MA-XXXX-XXXX-XX" });
  const wrong = el("p", { className: "problem", role: "alert" });
  const form = el("form", { className: "code", noValidate: true, onsubmit: async (event) => {
    event.preventDefault();
    if (!code.value.trim()) return;
    wrong.textContent = "";
    try { await unlock(atlas, { code: code.value.trim() }); location.reload(); }
    catch (error) { wrong.textContent = error.message; }
  } }, el("label", { htmlFor: "access-code" }, "Your access code"), code, el("button", { type: "submit", className: "button quiet" }, "Open it"), wrong);
  return el("div", { className: "buy" },
    el("p", { className: "price" }, dollars(price)),
    el("p", { className: "tax" }, "Plus sales tax where it applies"),
    el("p", {}, `One payment opens the other ${stops.length - 1} cases for your whole group. No account, no app, no set day.`),
    buy, note,
    el("details", {}, el("summary", {}, "I already have a code"), form));
}
