// Buying an atlas, opening it with an access code, and fetching its stops.
// The server in server/worker.js checks every payment with Stripe. Nothing here can open a paid stop by itself.
import { ATLASES, PHONES, SELLING, dollars } from "./catalog.js";
import { el, button } from "./dom.js";

// Set only in the private preview, which has no server and takes no money.
const PREVIEW = Boolean(document.querySelector('meta[name="preview"]'));
const codeKey = (atlas) => `murder-atlas-code-${atlas}`;
const remember = (atlas, code) => { try { localStorage.setItem(codeKey(atlas), code); } catch {} };
const cookieCode = (atlas) => document.cookie.match(new RegExp(`(?:^|; )code_${atlas}=([A-Z0-9-]+)`))?.[1] || null;
export const savedCode = (atlas) => { try { return localStorage.getItem(codeKey(atlas)) || cookieCode(atlas); } catch { return null; } };
let lapsed = ""; // why a code this phone had doesn't open the atlas anymore

async function post(path, body) {
  const answer = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await answer.json().catch(() => ({}));
  if (!answer.ok) throw Object.assign(new Error(data.error || "Something went wrong. Try again in a minute."), data);
  return data;
}

// The free stop, plus the paid ones if this phone has opened them or nothing is for sale yet.
export async function loadStops(atlas) {
  const free = await fetch(`free/${atlas}.json`).then((answer) => answer.json());
  const paid = await loadPaid(atlas);
  return { stops: { ...free, ...paid }, owned: Boolean(paid) };
}

async function loadPaid(atlas) {
  if (!SELLING) return fetch(`paid/${atlas}/stops.json`).then((answer) => answer.json());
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
  try { await post("/api/unlock", { atlas, code }); } catch (error) { lapsed = error.message; return null; }
  return get();
}

export async function unlock(atlas, proof) {
  if (PREVIEW) {
    const typed = proof?.code?.trim().toUpperCase();
    if (typed && typed !== "KK" && typed !== "MA-PREV-IEW0-00") throw new Error("That code doesn’t open this edition. Check each letter.");
    remember(atlas, typed || "MA-PREV-IEW0-00");
    return savedCode(atlas);
  }
  const { code } = await post("/api/unlock", { atlas, ...proof });
  remember(atlas, code);
  return code;
}

// Stripe sends buyers back with ?session_id=. Swap it for the pass, then clean the address.
export async function finishPurchase(atlas) {
  const session = new URLSearchParams(location.search).get("session_id");
  if (!session) return null;
  try { return { session, code: (await post("/api/unlock", { atlas, session })).code }; }
  catch (error) { return { error: error.message }; }
}

// A code that came with a purchase. The other kind is only for trying the site before sales start.
export const isBought = (code) => /^MA-/.test(code || "");

// How many phones the code is on, for a phone that's in the group. Null if the server doesn't say.
export async function groupOf(atlas) {
  if (PREVIEW) return { used: 1 };
  try {
    const answer = await fetch(`paid/${atlas}/phones`);
    return answer.ok ? await answer.json() : null;
  } catch { return null; }
}

export function shareButton(atlas, code) {
  const { name, page } = ATLASES[atlas];
  const text = `We’re playing The Murder Atlas: ${name}. Open ${new URL(page, location.href)}, tap “I already have a code” and type ${code}`;
  const share = button("Send the code to your group", async () => {
    if (navigator.share) return navigator.share({ text }).catch(() => {});
    try { await navigator.clipboard.writeText(text); share.textContent = "Copied. Paste it in a message"; } catch { share.textContent = "Couldn’t copy. Write the code down"; }
  });
  return share;
}

// Opens the atlas on this phone. If the group is full, box offers to swap out one of its phones.
export async function joinGroup(atlas, proof, box) {
  try {
    await unlock(atlas, { ...proof, open: true });
    location.replace(location.pathname + location.hash);
    if (!location.search) location.reload();
  } catch (error) {
    const day = (date) => new Date(`${date}T12:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    box.replaceChildren(el("p", { className: "problem", role: "alert" }, error.message));
    if (!error.phones) return;
    if (!error.moves) return box.append(el("p", {}, "It has been moved as many times as it can be. Write to the address on the Stripe receipt."));
    box.append(el("p", {}, "Take one off to make room for this phone. It stops working there, and that phone’s game stays behind."),
      el("ul", { className: "phones" }, error.phones.map(({ number, kind, added, seen }) => el("li", {},
        el("span", {}, el("b", {}, kind), ` Added ${day(added)}, last opened ${day(seen)}`),
        button("Swap it", () => joinGroup(atlas, { ...proof, drop: number }, box), true)))));
  }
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
  const wrong = el("div", { className: "joining" }, lapsed && el("p", { className: "problem" }, lapsed));
  const form = el("form", { className: "code console", noValidate: true, onsubmit: async (event) => {
    event.preventDefault();
    if (!code.value.trim()) return;
    wrong.replaceChildren();
    await joinGroup(atlas, { code: code.value.trim() }, wrong);
  } }, el("label", { htmlFor: "access-code" }, "Type your code and the time machine opens every case"), code, el("button", { type: "submit", className: "button quiet" }, "Open it"), wrong);
  return el("div", { className: "buy" },
    el("p", { className: "price" }, dollars(price)),
    el("p", { className: "tax" }, "Plus sales tax where it applies"),
    el("p", {}, `One payment opens the other ${stops.length - 1} cases on up to ${PHONES} phones, yours included. Everyone plays their own game.`),
    el("p", {}, el("a", { href: `how-it-works.html#${atlas}` }, "What you need, and how sharing works")),
    buy, note,
    el("details", { open: Boolean(lapsed) }, el("summary", {}, "I already have a code"), form));
}
