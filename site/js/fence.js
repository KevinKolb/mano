// Decides which stop the player is standing at. No sound, no page, no phone: just positions in and arrivals out, so it can be tested.
//
// A position is only a guess in these streets, so nothing happens on a single reading:
//   to arrive, the player has to be inside a stop's circle for ARRIVE ms
//   to leave, they have to be well outside it, by MARGIN more meters, for LEAVE ms
//   readings vaguer than VAGUE meters are ignored
export const ARRIVE = 3000, LEAVE = 10000, MARGIN = 30, VAGUE = 65;

export function meters([lat1, lon1], [lat2, lon2]) {
  const rad = Math.PI / 180, x = (lon2 - lon1) * rad * Math.cos((lat1 + lat2) / 2 * rad), y = (lat2 - lat1) * rad;
  return Math.hypot(x, y) * 6371000;
}

// places: [{ key, at: [latitude, longitude], within: meters }]
export function makeFence(places) {
  let fix = null, here = null, maybe = null, since = 0, gone = 0;
  return {
    move: (at, accuracy) => { if (accuracy <= VAGUE) fix = at; return accuracy <= VAGUE; },
    // Call this every second or so. A phone that's standing still may not send another reading.
    check(now) {
      if (!fix || !places.length) return { here, nearest: null, arrived: null, left: null };
      const near = places.map((place) => ({ place, away: meters(fix, place.at) })).sort((a, b) => a.away - b.away);
      const inside = near.find(({ place, away }) => away <= place.within)?.place ?? null;
      const current = here && near.find(({ place }) => place.key === here);
      let arrived = null, left = null;
      if (inside?.key !== maybe) { maybe = inside?.key ?? null; since = now; }
      if (inside && inside.key !== here && now - since >= ARRIVE) { arrived = here = inside.key; gone = 0; }
      else if (here && current.away > current.place.within + MARGIN) {
        gone ||= now;
        if (now - gone >= LEAVE) { left = here; here = null; gone = 0; }
      } else gone = 0;
      return { here, nearest: { key: near[0].place.key, away: near[0].away }, arrived, left };
    },
  };
}
