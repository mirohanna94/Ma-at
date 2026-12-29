// A statue that is pulled down breaks for real, lies still in the end, and breaks the same way again from the same seed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BoxGeometry } from "three";

globalThis.matchMedia ??= () => ({ matches: false });

const { breakOnce } = await import("../src/art/break-once.js");
const { buildLandModels, landKinds } = await import("../src/art/land-models.js");
const { loadModels } = await import("../src/art/shapes.js");

loadModels();
buildLandModels();
const statue = landKinds.seatedPharaoh.shape;
const heapFrom = (seed) => {
  const fall = breakOnce(statue, { seed, foot: 0.08, ledge: [0.2, 0.28] });
  return { fall, heap: fall.still() };
};
const boxOf = (shape) => {
  shape.computeBoundingBox();
  return shape.boundingBox;
};

test("it ends up as one low heap near where it stood", () => {
  const { y: tall } = boxOf(statue).max;
  for (let seed = 1; seed <= 25; seed++) {
    const { fall, heap } = heapFrom(seed);
    const { array } = heap.attributes.position;
    assert.ok(fall.done && fall.landed > 0.5, `seed ${seed} never fell`);
    assert.ok(array.every(Number.isFinite), `seed ${seed} has a broken corner`);
    const { min, max } = boxOf(heap);
    assert.ok(max.y < tall * 0.75, `seed ${seed} is still ${max.y} high`);
    assert.ok(min.y > -tall * 0.1, `seed ${seed} sank into the ground`);
    const far = Math.max(-min.x, max.x, -min.z, max.z);
    assert.ok(far < tall * 2.6, `seed ${seed} rolled ${far} away`);
  }
});

test("the seed decides how it breaks", () => {
  const places = (seed) => heapFrom(seed).heap.attributes.position.array;
  assert.deepEqual(places(4), places(4));
  assert.notDeepEqual(places(4), places(5));
});

test("watching it fall ends in the same heap as skipping to the end", () => {
  const watched = breakOnce(statue, { seed: 7 });
  watched.group(landKinds.seatedPharaoh.look);
  for (let i = 0; i < 2000 && !watched.done; i++) {
    watched.step(1 / 60);
  }
  const skipped = breakOnce(statue, { seed: 7 }).still();
  assert.deepEqual(watched.still().attributes.position.array, skipped.attributes.position.array);
});

test("a house that collapses comes down where it stood", () => {
  const house = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  for (let seed = 1; seed <= 10; seed++) {
    const { min, max } = boxOf(breakOnce(house, { seed, collapses: true }).still());
    assert.ok(max.y < 0.95, `seed ${seed} is still ${max.y} high`);
    assert.ok(Math.max(-min.x, max.x, -min.z, max.z) < 1, `seed ${seed} fell into the street`);
  }
});
