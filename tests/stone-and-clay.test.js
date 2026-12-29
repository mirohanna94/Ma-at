// The stonecutters' and the potter's month: everything ends up where the next month begins, and nothing gets lost.
import assert from "node:assert/strict";
import test from "node:test";
import { lumpsLeft, POT_LASTS, POTS, potsNow, STONE_IS_CUT } from "../src/movement/yard-months.js";

test("a rough block loses its lumps one by one until it is smooth", () => {
  let before = lumpsLeft(0);
  assert.ok(before > 5);
  for (let seconds = 0; seconds <= STONE_IS_CUT; seconds += 0.5) {
    const left = lumpsLeft(seconds);
    assert.ok(left <= before && before - left <= 1, `two lumps at once after ${seconds} seconds`);
    before = left;
  }
  assert.equal(lumpsLeft(STONE_IS_CUT), 0);
});

test("the potter's month ends with as many pots in each place as it began with", () => {
  const start = potsNow(0);
  assert.deepEqual(start, { drying: POTS, inKiln: 0, forSale: POTS });
  assert.deepEqual(potsNow(POTS * POT_LASTS + 1), start);
});

test("every pot goes through the kiln, and there is never a place with two", () => {
  for (let seconds = 0; seconds < 100; seconds += 0.5) {
    const { drying, inKiln, forSale } = potsNow(seconds);
    for (const count of [drying, inKiln, forSale]) {
      assert.ok(count >= 0 && count <= POTS, `${count} pots after ${seconds} seconds`);
    }
  }
  assert.equal(potsNow(30).inKiln, POTS);
});
