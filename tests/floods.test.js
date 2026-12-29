// A player has to see from the map whether a flood was good or dangerous, and the obelisks must never cross.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3 } from "three";
import { fieldEdge, floodEdge, riverHalfWidth } from "../src/map/river-shape.js";

globalThis.matchMedia ??= () => ({ matches: false });
const { monumentModel } = await import("../src/art/monuments.js");

test("each flood reaches further than the one below it, and only a flood that is too high goes far past the fields", () => {
  for (let x = -20; x < 100; x += 5) {
    const [low, fair, good, over] = ["low", "fair", "good", "over"].map((flood) => floodEdge(x, flood));
    assert.ok(riverHalfWidth(x) < low && low < fair && fair < good && good + 1 < over, `at ${x}`);
    assert.ok(good < fieldEdge(x) + 1, `at ${x}`);
  }
});

test("the obelisks stay apart all the while they are being raised", () => {
  for (const progress of [0.02, 0.15, 0.3, 0.5, 0.7, 0.85, 0.97, 1]) {
    const tall = monumentModel("obelisks", progress).children.filter(({ geometry }) => {
      geometry.computeBoundingBox();
      return geometry.boundingBox.max.y > 1.9;
    });
    assert.equal(tall.length, 2, `at ${progress}`);
    const [left, right] = tall.map((mesh) => new Box3().setFromObject(mesh, true));
    assert.ok(left.max.x < right.min.x, `at ${progress}`);
  }
});
