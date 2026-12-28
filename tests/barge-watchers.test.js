// Who notices the royal barge, and which way they turn.
import { test } from "node:test";
import assert from "node:assert/strict";

const { noticesBarge, stillToCome, turnBetween } = await import("../src/movement/noticing.js");
const barge = (x, dir, moving = true) => ({ moving, st: { x, d: 0, dir } });

test("people notice the barge as it comes and for a while after it passes", () => {
  assert.equal(stillToCome(barge(10, 1), 15), 5);
  assert.equal(stillToCome(barge(10, -1), 15), -5);
  assert.ok(noticesBarge(barge(10, 1), 15, 0));
  assert.ok(noticesBarge(barge(10, 1), 5, 0));
  assert.equal(noticesBarge(barge(10, 1), 40, 0), false);
  assert.equal(noticesBarge(barge(40, 1), 10, 0), false);
});

test("nobody stares at a barge in its dock, or from far out in the desert", () => {
  assert.equal(noticesBarge(barge(10, 1, false), 11, 0), false);
  assert.equal(noticesBarge(barge(10, 1), 11, 30), false);
});

test("people turn the short way round", () => {
  const halfway = turnBetween(3, -3, 0.5);
  assert.ok(Math.abs(Math.abs(halfway) - Math.PI) < 0.01);
});
