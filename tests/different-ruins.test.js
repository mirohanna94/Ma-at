// Raiders leave every building and the great Osiris broken in another way, and each ends up as one still shape.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false });

const { osirisLandsAfter, osirisModel } = await import("../src/art/osiris-statue.js");
const { breakingMonument, brokenMonument, RUINED } = await import("../src/art/broken-monuments.js");
const { monumentModel } = await import("../src/art/monuments.js");
const { WAYS_TO_BREAK } = await import("../src/rules/upkeep.js");
const { OSIRIS } = await import("../src/movement/raid-clock.js");

const boxOf = (shape) => {
  shape.computeBoundingBox();
  return shape.boundingBox;
};

test("Osiris comes down towards the ropes in time, however worn he is, and lies in another heap each time", () => {
  const [tight, down] = OSIRIS;
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const worn = seed % 4;
    const lands = osirisLandsAfter(seed, worn);
    assert.ok(lands > 0.4 && lands < down - tight - 0.5, `seed ${seed} lands after ${lands}`);
    const model = osirisModel("down", seed, worn);
    const [heap] = model.children;
    const { min, max } = boxOf(heap.geometry);
    assert.ok(heap.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(max.y < 1.5, `seed ${seed} is still ${max.y} high`);
    assert.ok(min.x < -0.7 && min.x > -4.71 && max.x < 1.5, `seed ${seed} lies from ${min.x} to ${max.x}`);
    seen.add(min.x.toFixed(3));
  }
  assert.ok(seen.size > 10);
});

test("each building breaks in as many ways as the rules can choose", () => {
  for (const type of ["temple", "greaterTemple", "obelisks", "fort", "pyramid"]) {
    const ruins = new Set();
    for (let torn = 1; torn <= WAYS_TO_BREAK; torn++) {
      const [ruin, ...others] = brokenMonument(type, RUINED, torn, monumentModel(type, 1)).children;
      assert.equal(others.length, 0, "one still shape");
      const { array } = ruin.geometry.attributes.position;
      assert.ok(array.every(Number.isFinite));
      ruins.add(array.reduce((sum, value) => sum + Math.abs(value), 0).toFixed(3));
    }
    assert.equal(ruins.size, WAYS_TO_BREAK, type);
  }
});

test("towers that are seen to fall come to rest", () => {
  const breaking = breakingMonument("temple", RUINED, 4, null);
  let seconds = 0;
  while (!breaking.step(0.05) && seconds < 8) {
    seconds += 0.05;
  }
  assert.ok(seconds > 1 && seconds < 7.5, `it took ${seconds}`);
  assert.equal(breakingMonument("temple", RUINED, 1, null), null);
});
