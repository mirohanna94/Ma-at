// The scribe's room is cut out in the shape of its door, also when a corner of the door is already behind you.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, Vector3 } from "three";
import { inFront, outline } from "../src/ui/door-outline.js";

const lens = new PerspectiveCamera(90, 1, 0.05, 100).projectionMatrix;
const door = (far, aside = 0) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => new Vector3(x + aside, y, -far));

test("straight ahead it is where you'd expect it on the screen", () => {
  const shape = outline(inFront(door(2)), lens).map((place) => place.map(Math.round));
  assert.deepEqual(shape, [
    [25, 75],
    [75, 75],
    [75, 25],
    [25, 25],
  ]);
});

test("beside you or behind you there is nothing to see", () => {
  assert.equal(outline(inFront(door(2, 9)), lens).length, 1);
  assert.equal(outline(inFront(door(-2)), lens).length, 1);
});

test("with one side behind you, only the part in front counts", () => {
  const corners = door(1);
  corners[0].z = corners[3].z = 1;
  const seen = inFront(corners);
  assert.equal(seen.length, 4);
  assert.ok(seen.every(({ z }) => z < 0));
});
