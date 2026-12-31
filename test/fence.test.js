import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeFence, meters, MARGIN, VAGUE } from "../site/js/fence.js";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const stops = { ...read("../site/free/new-orleans.json"), ...read("../site/paid/new-orleans/stops.json") };
const places = Object.entries(stops).map(([key, stop]) => ({ key, ...stop.arrive }));
const at = (key, north = 0) => [stops[key].arrive.at[0] + north / 111195, stops[key].arrive.at[1]];

// Walks through [position, accuracy, seconds] and lists what happened.
function run(legs, only = places) {
  const fence = makeFence(only), events = [];
  let now = 1000;
  for (const [where, accuracy, seconds] of legs) for (let i = 0; i < seconds; i++, now += 1000) {
    fence.move(where, accuracy);
    const { arrived, left } = fence.check(now);
    if (arrived) events.push(`+${arrived}`);
    if (left) events.push(`-${left}`);
  }
  return events;
}

test("every stop has a sound file and a place, and no two areas can touch", () => {
  assert.equal(places.length, 7);
  for (const [key, { sound }] of Object.entries(stops)) for (const { src } of [sound, sound.solved].filter(Boolean)) assert.ok(readFileSync(new URL(`../site/${src}`, import.meta.url)).length > 1e5, key);
  for (const a of places) for (const b of places) if (a !== b) assert.ok(meters(a.at, b.at) > a.within + b.within + MARGIN, `${a.key} and ${b.key}`);
});
test("arrives once, stays through a jumpy signal, and leaves", () => {
  const edge = stops.lalaurie.arrive.within;
  assert.deepEqual(run([[at("lalaurie", 300), 10, 5], [at("lalaurie"), 10, 5], [at("lalaurie", edge + 10), 20, 30], [at("lalaurie"), 10, 5], [at("lalaurie", 300), 10, 4], [at("lalaurie"), 10, 5], [at("lalaurie", 300), 10, 12]]), ["+lalaurie", "-lalaurie"]);
});
test("one stray reading isn't an arrival", () => assert.deepEqual(run([[at("axeman", 300), 10, 5], [at("axeman"), 10, 2], [at("axeman", 300), 10, 20]]), []));
test("a vague reading is ignored", () => assert.deepEqual(run([[at("axeman"), VAGUE + 1, 20]]), []));
test("goes straight from one stop to the next", () => assert.deepEqual(run([[at("lalaurie"), 10, 5], [at("moity"), 10, 5]]), ["+lalaurie", "+moity"]));
