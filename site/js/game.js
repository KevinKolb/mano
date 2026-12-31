// The player's own game, kept on their phone: one for each atlas.
export const PENALTY = { hint: 2, wrong: 5, reveal: 10 }; // minutes

const saveKey = (atlas) => `murder-atlas-game-${atlas}`;
const freshPart = () => ({ wrong: [], hint: false, revealed: false, missing: false, solved: false });

export function loadGame(atlas) {
  let game;
  try { game = JSON.parse(localStorage.getItem(saveKey(atlas))); } catch {}
  return { home: null, log: {}, ...game };
}

// Private browsing can refuse storage. The game still works until the page is closed.
export function saveGame(atlas, game) {
  try { localStorage.setItem(saveKey(atlas), JSON.stringify(game)); } catch {}
}

export function clearGame(atlas) {
  try { localStorage.removeItem(saveKey(atlas)); } catch {}
}

// One case: time spent with it open, and what happened in each part.
export function entryFor(game, key, parts) {
  const entry = game.log[key] ??= { ms: 0, parts: [], closed: false };
  while (entry.parts.length < parts) entry.parts.push(freshPart());
  return entry;
}

const partMinutes = (part) => part.wrong.length * PENALTY.wrong + (part.hint ? PENALTY.hint : 0) + (part.revealed ? PENALTY.reveal : 0);
export const penalties = (entry) => entry.parts.reduce((total, part) => total + partMinutes(part), 0);
export const caseTime = (entry) => entry.ms + penalties(entry) * 60000;
export const isClosed = (game, key) => Boolean(game.log[key]?.closed);
export const isClean = (entry) => entry.closed && entry.parts.every((part) => !part.wrong.length && !part.hint && !part.revealed && !part.missing);

export function clockText(ms) {
  const seconds = Math.floor(ms / 1000);
  const pad = (number) => String(number).padStart(2, "0");
  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}
