// Wakes behind the boats, and where side channels leave the river.
import { test } from "node:test";
import assert from "node:assert/strict";
import { wakeLength } from "../src/movement/wake-size.js";
import { withMouth } from "../src/art/river-mouths.js";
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
  for (const { line } of STREAMS) {
    const rows = withMouth(line, 0.106);
    for (const { x, z, height, solid } of rows) {
      const past = Math.abs(z - riverZ(x)) - riverHalfWidth(x);
      assert.ok(past > 0.1 || height < -0.1 || !solid, `${x.toFixed(1)} lies at ${height}`);
    }
    assert.ok(rows[1].wide >= rows.at(-1).wide);
  }
});
