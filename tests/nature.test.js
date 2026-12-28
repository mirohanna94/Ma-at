// Checks that what the king does changes who he is.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { recordDeed } = await import("../src/rules/chronicle.js");
const { doDeed } = await import("../src/rules/feelings.js");
const { kingsFaith } = await import("../src/rules/nature.js");
const stateModule = await import("../src/rules/state.js");
const king = () => stateModule.state.king;

beforeEach(() => {
  dice = 7919;
  newGame();
  king().tr = [1, 1, 1, 1, 1];
});

test("a king who keeps showing mercy grows gentle, and one who keeps killing grows harsh", () => {
  recordDeed("mercy", 1);
  assert.equal(king().tr[1], 1);
  recordDeed("mercy", 1);
  assert.equal(king().tr[1], 0);
  for (let count = 0; count < 4; count++) {
    recordDeed("kill");
  }
  assert.equal(king().tr[1], 2);
});

test("robbing the gods wears a king's faith away, and a season in the temple brings some back", () => {
  assert.equal(kingsFaith(), "faithful");
  for (let count = 0; count < 4; count++) {
    doDeed("You took the bread off the gods’ tables", { gods: -3 });
  }
  assert.equal(kingsFaith(), "doubting");
  recordDeed("prayed", 1);
  assert.equal(kingsFaith(), "unsure");
});

test("a king from an older save starts with no lean", () => {
  delete king().lean;
  recordDeed("lie");
  assert.equal(king().lean[4], 1);
});
