import assert from "node:assert/strict";
import { test } from "node:test";
import { ditchesOf, passDitches } from "../src/canals/side-ditches.js";
import { besideDitch, DITCH_LINES, nearDitch } from "../src/map/ditch-lines.js";

test("a canal from an older game has no ditches", () => {
  assert.deepEqual(ditchesOf({ id: "edfu", done: 1, sand: 0 }), []);
  assert.deepEqual(ditchesOf(undefined), []);
  passDitches({ id: "edfu", done: 1, sand: 0 }, true);
});

test("a ditch is dug first, then the land turns green, and it dries when nobody clears the mud", () => {
  const road = { id: "edfu", done: 1, sand: 0, ditches: [{ done: 0, green: 0 }] };
  const [ditch] = road.ditches;
  passDitches(road, true);
  passDitches(road, true);
  assert.deepEqual(ditch, { done: 1, green: 0 });
  for (let i = 0; i < 6; i++) {
    passDitches(road, true);
  }
  assert.equal(ditch.green, 1);
  passDitches(road, false);
  assert.ok(ditch.green < 1);
  for (let i = 0; i < 9; i++) {
    passDitches(road, false);
  }
  assert.deepEqual(ditch, { done: 1, green: 0 });
});

test("a place beside a ditch lies as far from it as was asked", () => {
  DITCH_LINES.forEach((_, index) => {
    for (const off of [-0.6, 0.6]) {
      const { x, z } = besideDitch(index, 0.5, off);
      assert.ok(Math.abs(nearDitch(index, x, z).far - 0.6) < 0.08);
    }
  });
});
