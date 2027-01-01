// Checks that boats come in to the bank and leave it bow first, never sideways.
import assert from "node:assert/strict";
import { test } from "node:test";
import { riverZ } from "../src/map/geography.js";
import { beginLanding, bend, land } from "../src/movement/landing.js";

const STEP = 0.02;
// How far a boat went to her side between two places, for every step that she got on.
function slip(one, other) {
  const [x, z] = [other.x - one.x, riverZ(other.x) + other.d - riverZ(one.x) - one.d];
  const turn = (one.turn + other.turn) / 2;
  return Math.abs(x * Math.cos(turn) - z * Math.sin(turn)) / Math.max(1e-6, Math.hypot(x, z));
}

test("a boat goes where her bow points on her way in, from both sides and to both banks", () => {
  for (const way of [1, -1]) {
    for (const side of [1, -1]) {
      const landing = beginLanding({ x: 20 - way * 5, d: side * 1.5 }, { x: 20, d: side * 2.9 }, 3);
      let before = null;
      let now = land(landing, 0);
      for (let i = 0; !now.done; i++) {
        assert.ok(i < 1000, "she arrives");
        before = now;
        now = land(landing, STEP);
        assert.ok(slip(before, now) < 0.05, `she slides: ${slip(before, now)}`);
      }
      assert.ok(Math.abs(now.x - 20) < 1e-9 && Math.abs(now.d - side * 2.9) < 1e-9, "she lies at her berth");
      assert.ok(Math.abs(Math.abs(now.turn) - Math.PI / 2) < 0.4, "along the bank");
    }
  }
});

test("from one place at the bank to another she goes around what lies between", () => {
  const at = bend({ x: 10, d: 2.9 }, { x: 14, d: 2.9 });
  assert.ok(at(0.5).d < 2.2);
  for (let share = 0.01; share < 1; share += 0.01) {
    assert.ok(slip(at(share - 0.01), at(share)) < 0.08);
  }
});
