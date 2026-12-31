// Wakes behind the boats, and where side channels leave the river.
import { test } from "node:test";
import assert from "node:assert/strict";
import { wakeLength } from "../src/movement/wake-size.js";
import { AT_RIVER, leavesRiver, opensTo, withoutMouth } from "../src/map/mouth-lines.js";
import { STREAMS } from "../src/map/waters.js";
import { riverZ } from "../src/map/geography.js";
import { riverHalfWidth } from "../src/map/river-shape.js";

test("a bigger boat leaves a longer wake, a faster one too, and one that lies still leaves none", () => {
  const [felucca, cedar, barge] = [0.35, 1.1, 1.7];
  assert.ok(wakeLength(cedar, 0.5) > 2 * wakeLength(felucca, 0.5));
  assert.ok(wakeLength(barge, 0.5) > wakeLength(cedar, 0.5));
  assert.ok(wakeLength(cedar, 0.5) > wakeLength(cedar, 0.2));
  assert.equal(wakeLength(barge, 0), 0);
  assert.ok(wakeLength(barge, 9) < 20, "it doesn't fill the whole river");
});

test("the channels open out at the bank and never lie on top of the river", () => {
  for (const { line, half } of STREAMS.filter((stream) => leavesRiver(stream.line))) {
    for (const [x, z] of withoutMouth(line)) {
      assert.ok(Math.abs(z - riverZ(x)) - riverHalfWidth(x) > 1, `${x.toFixed(1)} lies on the river`);
    }
    assert.ok(opensTo(0, half, AT_RIVER) > half * 1.8);
    assert.equal(opensTo(AT_RIVER.join, half, AT_RIVER), half);
  }
});
