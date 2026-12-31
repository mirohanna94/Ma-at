// Checks that what the king does changes who he is.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { recordDeed } = await import("../src/rules/chronicle.js");
const { doDeed } = await import("../src/rules/feelings.js");
const { deedsFade, kingsFaith, whileOthersDecide } = await import("../src/rules/nature.js");
const { changeIsNoticed, closestNotices } = await import("../src/rules/noticed.js");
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

test("what a deed is like changes the king, whatever it was called", () => {
  king().tr = [2, 2, 2, 2, 2];
  for (let count = 0; count < 4; count++) {
    doDeed("You were good to somebody", { mercy: 2, bread: 2, truth: 3, soldiers: 2, gods: 2 });
  }
  assert.deepEqual(king().tr, [1, 1, 1, 1, 1]);
});

test("a lie makes him guarded, even if those who believe it are pleased", () => {
  king().tr[4] = 1;
  for (let count = 0; count < 3; count++) {
    doDeed(
      "You told them a story",
      { truth: 2 },
      { lie: { witnesses: ["priests"], tags: { truth: -3 }, found: "" } },
    );
  }
  assert.equal(king().tr[4], 2);
});

test("what somebody else decides in his name doesn't change him", () => {
  whileOthersDecide(() => {
    recordDeed("kill");
    doDeed("Somebody was put to death", { mercy: -3 });
  });
  assert.deepEqual(king().lean || [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]);
  recordDeed("kill");
  assert.equal(king().lean[1], 1);
});

test("deeds from long ago fade", () => {
  recordDeed("kill");
  for (let season = 0; season < 10; season++) {
    deedsFade();
  }
  recordDeed("kill");
  assert.equal(king().tr[1], 1);
});

test("people talk once when he has become somebody else, and his wife says so once", () => {
  const { state } = stateModule;
  king().became = null;
  recordDeed("kill");
  recordDeed("kill");
  assert.deepEqual(king().became, { trait: 1, end: 1 });
  const talk = () => state.log.filter(({ t }) => t.startsWith("They’re saying at the palace gate")).length;
  changeIsNoticed();
  changeIsNoticed();
  assert.equal(talk(), 1);
  assert.match(closestNotices().text, /sandals/);
  assert.equal(closestNotices(), null);
});

test("nobody says anything if he is himself again before they noticed", () => {
  king().became = null;
  recordDeed("kill");
  recordDeed("kill");
  recordDeed("mercy", 1);
  recordDeed("mercy", 1);
  assert.equal(king().became, null);
});
