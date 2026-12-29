// Whoever walks on a road stands on it, and animals put their feet down where the ground is.
import assert from "node:assert/strict";
import { test } from "node:test";
import { donkeyShape } from "../src/art/animal-models.js";
import { layOnGround, putRoad, roadRise, takeRoad } from "../src/art/road-tops.js";

const hill = (x) => x * 0.1;

test("people are lifted onto a road, also on a slope, and no more than that", () => {
  const mark = { kind: "roadLaid", x: 5, z: 5, turn: 0.6, size: 1, lift: 0.07 };
  const piece = { ...mark, ...layOnGround(mark, hill), grown: 1 };
  putRoad(piece);
  const at = (along, out) => [
    5 + Math.cos(0.6) * along + Math.sin(0.6) * out,
    5 - Math.sin(0.6) * along + Math.cos(0.6) * out,
  ];
  for (const along of [-0.5, 0, 0.5]) {
    for (const out of [-0.15, 0, 0.15]) {
      assert.ok(Math.abs(roadRise(...at(along, out), hill) - 0.11) < 0.02, along + ", " + out);
    }
  }
  assert.equal(roadRise(...at(0, 0.5), hill), 0);
  takeRoad(piece);
  assert.equal(roadRise(5, 5, hill), 0);
});

test("a walking donkey moves its legs, and always has feet on the ground", () => {
  const places = (step) => [...donkeyShape(step).getAttribute("position").array];
  const still = places();
  for (let step = 0; step < 1; step += 0.1) {
    const now = places(step);
    assert.ok(now.some((place, i) => Math.abs(place - still[i]) > 0.03));
    const lowest = Math.min(...now.filter((_, i) => i % 3 === 1));
    assert.ok(Math.abs(lowest) < 0.005, step + ": " + lowest);
  }
});
