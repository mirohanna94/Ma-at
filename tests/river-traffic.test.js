import assert from "node:assert/strict";
import { test } from "node:test";
import { CITY_SPOTS } from "../src/map/geography.js";
import { berth, clearWater, passes, sail, startTraffic } from "../src/movement/river-traffic.js";

const STEP = 0.05;
const BOAT = { long: 0.65, wide: 0.17, seconds: STEP };
const touching = (one, other, slack = 0.01) =>
  Math.abs(one.x - other.x) < one.long + other.long - slack &&
  Math.abs(one.d - other.d) < one.wide + other.wide - slack;

test("no two boats get the same place at the bank, nor the royal barge's", () => {
  startTraffic();
  const places = [];
  for (let i = 0; i < 12; i++) {
    const x = berth("test " + i, { x: 30, side: 1, half: 0.6, wide: 0.17, far: 12 });
    if (x !== null) {
      places.push(x);
    }
  }
  assert.ok(places.length > 5);
  places.sort((one, other) => one - other);
  places.slice(1).forEach((x, i) => assert.ok(x - places[i] >= 1.2));
  for (const { x: dock, s: side } of CITY_SPOTS) {
    if (side === 1) {
      places.forEach((x) => assert.ok(Math.abs(x - dock) > 1.8));
    }
  }
});

test("a place at the bank is kept for as long as it's asked for, and given up after that", () => {
  const ask = (name) => berth(name, { x: 90, side: -1, half: 0.6, wide: 0.17 });
  startTraffic();
  const first = ask("keeps");
  startTraffic();
  assert.equal(ask("keeps"), first);
  assert.notEqual(ask("comes later"), first);
  for (let i = 0; i < 3; i++) {
    startTraffic();
  }
  assert.equal(ask("comes last"), first);
});

test("boats that meet, overtake or find something in the way never touch, and all get past", () => {
  const speeds = { up: 0.9, down: -1.1, fast: 1.8, slow: 0.4 };
  const from = { up: 20, down: 40, fast: 14, slow: 26 };
  let ships = {};
  for (let i = 0; i < 900; i++) {
    startTraffic();
    // Somebody lies right in the lane.
    const wreck = { x: 31, d: 0.98, long: 0.8, wide: 0.3 };
    passes("in the way", wreck.x, wreck.d, wreck.long, wreck.wide, STEP);
    ships = Object.fromEntries(
      Object.entries(speeds).map(([name, speed]) => [name, sail(name, { x: from[name], speed, ...BOAT })]),
    );
    const all = [...Object.values(ships), wreck];
    all.forEach((one, a) =>
      all.slice(a + 1).forEach((other) => assert.ok(!touching(one, other), `touched at ${i * STEP} s`)),
    );
  }
  assert.ok(ships.up.x > 40);
  assert.ok(ships.fast.x > 60);
  assert.ok(ships.slow.x > 34);
  assert.ok(ships.down.x < 10);
  assert.equal(clearWater("new", ships.up.x, ships.up.d, 0.6, 0.2), false);
});
