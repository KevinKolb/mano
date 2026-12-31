// The phones one access code has opened. Cloudflare keeps one of these for each code that's been used (a Durable Object),
// and it answers one request at a time, so two phones can't take the last place together.
//
// A phone is a random number in its own cookie. Kept with it: what kind of phone it is, and the days it was added and last used.
import { PHONES, MOVES } from "../site/js/catalog.js";

const today = () => new Date().toISOString().slice(0, 10);

export class Group {
  constructor(state) { this.storage = state.storage; }

  async fetch(request) {
    const { action, phone, kind, drop } = await request.json();
    const group = (await this.storage.get("group")) || { phones: [], moves: 0, next: 1 };
    const mine = group.phones.find(({ id }) => id === phone);
    // What a page may see. The phone's own number stays here.
    const list = () => ({
      used: group.phones.length, moves: MOVES - group.moves,
      phones: group.phones.map(({ id, ...rest }) => ({ ...rest, here: id === phone })),
    });
    const keep = () => this.storage.put("group", group);

    if (mine) {
      if (mine.seen !== today()) { mine.seen = today(); await keep(); }
      return Response.json({ open: true, ...list() });
    }
    if (action !== "join") return Response.json({ open: false, ...list() });

    if (group.phones.length >= PHONES) {
      const place = group.phones.findIndex(({ number }) => number === drop);
      if (place < 0 || group.moves >= MOVES) return Response.json({ open: false, ...list() });
      group.phones.splice(place, 1);
      group.moves += 1;
    }
    group.phones.push({ id: phone, number: group.next, kind, added: today(), seen: today() });
    group.next += 1;
    await keep();
    return Response.json({ open: true, ...list() });
  }
}
