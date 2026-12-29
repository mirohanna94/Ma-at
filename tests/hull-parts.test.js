// The boat that is built piece by piece: every piece has a place, both sides match, and a year or a season finishes it.
import assert from "node:assert/strict";
import test from "node:test";
import { HULL } from "../src/art/hull-parts.js";

test("there are as many pieces as twelve months and four months can share", () => {
  assert.equal(HULL.length % 12, 0);
});

test("every plank on one side has its twin on the other", () => {
  const side = (which) => HULL.filter((piece) => piece.side === which);
  assert.equal(side(1).length, side(-1).length);
  side(1).forEach(({ at: [x, y, z] }, i) => {
    const twin = side(-1)[i].at;
    assert.ok(Math.hypot(x - twin[0], y - twin[1], z + twin[2]) < 1e-9);
  });
});

test("the hull is laid from the bottom up, with nothing hanging in the air", () => {
  const planks = HULL.filter((piece) => piece.side);
  for (const [i, piece] of planks.entries()) {
    const under = HULL.slice(0, HULL.indexOf(piece)).some(
      (other) =>
        Math.abs(other.at[0] - piece.at[0]) < (other.size[0] + piece.size[0]) / 2 &&
        Math.abs(other.at[1] - piece.at[1]) < 0.17,
    );
    assert.ok(under, `plank ${i} rests on nothing`);
  }
  for (const { at, tilt, turn, lean, size } of HULL) {
    assert.ok([...at, tilt, turn, lean, ...size].every(Number.isFinite));
  }
});
