// The smiths' and sawyers' timetables: nothing is counted twice, and each month begins where the last one ended.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  A_MONTH,
  BOARDS,
  boardsStacked,
  donkeyAt,
  LOG_TAKES,
  PIECES_A_SEASON,
  piecesMade,
  sawAt,
  worked,
} from "../src/movement/trade-times.js";

const season = Array.from({ length: A_MONTH * 4 * 5 }, (_, i) => i / 5);

test("each month begins where the one before it ended", () => {
  for (const month of [1, 2, 3]) {
    assert.equal(worked({ month, age: 1000 }), worked({ month: month + 1, age: 0 }));
  }
});

test("a smithy finishes its pieces one by one", () => {
  let before = 0;
  for (const seconds of season) {
    const made = piecesMade(seconds);
    assert.ok(made === before || made === before + 1);
    before = made;
  }
  assert.ok(before >= PIECES_A_SEASON - 2 && before < PIECES_A_SEASON);
});

test("the saw only goes down, and frees every board of the log", () => {
  let before = -1;
  for (let into = 0; into < LOG_TAKES; into += 0.1) {
    const { cut, depth } = sawAt(into);
    assert.ok(cut + depth >= before);
    before = cut + depth;
  }
  assert.equal(sawAt(LOG_TAKES - 1).free, BOARDS);
});

test("the stack neither runs out nor grows without end", () => {
  for (const seconds of season) {
    const stacked = boardsStacked(seconds);
    assert.ok(stacked >= 3 && stacked <= 12, `${stacked} boards after ${seconds} seconds`);
  }
});

test("the donkey never carries more than the boards of one log, and doesn't jump", () => {
  let before = donkeyAt(0).far;
  for (const seconds of season) {
    const { far, load } = donkeyAt(seconds);
    assert.ok(load >= 0 && load <= BOARDS);
    assert.ok(Math.abs(far - before) < 0.06, `jumps after ${seconds} seconds`);
    before = far;
  }
});
