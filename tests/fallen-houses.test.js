// Every kind of house falls in close to where it stood, so that the streets stay open, and ends lower than it was.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false });
const { breakOnce } = await import("../src/art/break-once.js");
const { hollow } = await import("../src/art/fallen-houses.js");
const { townHouse } = await import("../src/art/city-parts.js");
const { mergeGeometries } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");

const boxOf = (shape) => {
  shape.computeBoundingBox();
  return shape.boundingBox;
};

test("houses fall in where they stand", () => {
  for (let seed = 1; seed <= 24; seed++) {
    const parts = townHouse({
      ...{ x: 0, z: 0, width: 0.36 + (seed % 5) * 0.04, depth: 0.42, storeys: 1 + (seed % 3) },
      ...{ wall: "#f0dfb8", fine: (seed % 4) / 4, luck: (number) => ((seed * 7 + number * 13) % 10) / 10 },
    });
    const house = mergeGeometries(parts.flatMap(hollow));
    const { max: before } = boxOf(house);
    const fall = breakOnce(house, { seed, pieces: 14, collapses: true });
    const { min, max } = boxOf(fall.still());
    assert.ok(max.y < before.y * 0.98, `${seed} is still ${max.y} of ${before.y} high`);
    const far = Math.max(-min.x, max.x, -min.z, max.z);
    assert.ok(far < 0.62, `${seed} reaches ${far}`);
  }
});
