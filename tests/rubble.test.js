import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { BoxGeometry } from "three";
import { clearRubble, inRubble, layRubble, outlineOf, roundRubble } from "../src/map/rubble.js";

const heap = { x: 3, z: 2, side: { x: 0, z: 1 }, out: { x: 0, z: 1 }, long: 0.7, wide: 0.4, share: 1 };
afterEach(() => clearRubble("statue"));

test("whoever walks through a heap goes round it without a jump, and ends on their own way again", () => {
  layRubble("statue", heap);
  for (let turn = 0; turn < Math.PI * 2; turn += 0.3) {
    for (const aside of [-0.3, -0.05, 0.05, 0.3]) {
      let last = null;
      for (let along = -3; along <= 3; along += 0.02) {
        const x = heap.x + Math.sin(turn) * along + Math.cos(turn) * aside;
        const z = heap.z + Math.cos(turn) * along - Math.sin(turn) * aside;
        const [newX, newZ] = roundRubble(x, z, turn);
        assert.ok(!inRubble(newX, newZ), "in the rubble");
        if (last) {
          assert.ok(Math.hypot(newX - last[0], newZ - last[1]) < 0.06, "jumped");
        }
        last = [newX, newZ];
        if (Math.abs(along) > 2.9) {
          assert.deepEqual([newX, newZ], [x, z]);
        }
      }
    }
  }
});

test("somebody who walks along the front of a city passes on the open side", () => {
  layRubble("statue", heap);
  const [, z] = roundRubble(heap.x, heap.z - 0.2, Math.PI / 2);
  assert.ok(z > heap.z + heap.long);
});

test("nobody is moved where there is no heap", () => {
  assert.deepEqual(roundRubble(3, 2, 1), [3, 2]);
  assert.equal(inRubble(3, 2), false);
});

test("the oval fits the heap", () => {
  const { x, z, long, wide } = outlineOf(new BoxGeometry(1, 1, 2, 9, 9, 9).translate(0, 0.5, 1), {
    x: 0,
    z: 1,
  });
  assert.ok(Math.abs(x) < 1e-6 && Math.abs(z - 1) < 0.01);
  assert.ok(long > 0.9 && long < 1.2 && wide > 0.45 && wide < 0.6);
});
