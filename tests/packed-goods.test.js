import assert from "node:assert/strict";
import test from "node:test";
import {
  BUNDLE_TAKES,
  BUNDLES,
  bundlesOnBoard,
  bundlesTaken,
  bundlesTied,
  metalPacked,
  POTS_GO,
  potDonkeyAt,
} from "../src/movement/packing-times.js";
import {
  A_LOAD,
  blocksCutOff,
  blocksOnSledge,
  haulAt,
  SPLIT,
  TEAMS,
  TIED,
  TIED_FROM,
} from "../src/movement/quarry-times.js";
import { A_MONTH, PIECES_A_SEASON } from "../src/movement/trade-times.js";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { blockInStack, IN_A_STACK, SMALL_BLOCK } = await import("../src/art/small-blocks.js");

const everyMoment = (until, step = 0.1) => Array.from({ length: until / step }, (_, i) => i * step);

test("no bundle is carried off before it is tied, or on board before it was carried off", () => {
  for (const seconds of everyMoment(120)) {
    assert.ok(bundlesTaken(seconds) <= bundlesTied(seconds), `${seconds}`);
    assert.ok(bundlesOnBoard(seconds) <= bundlesTaken(seconds), `${seconds}`);
  }
  assert.equal(bundlesOnBoard((BUNDLES + 1) * BUNDLE_TAKES), BUNDLES);
});

test("every piece from the smithy is packed one after another", () => {
  let before = 0;
  for (const seconds of everyMoment(A_MONTH * 4)) {
    const { begun, tied } = metalPacked(seconds);
    assert.ok(begun - tied <= 1 && begun - tied >= 0, `${seconds}`);
    assert.ok(tied >= before, `${seconds}`);
    before = tied;
  }
  assert.ok(before >= PIECES_A_SEASON - 1);
});

test("the donkey with the pots is back before the next month", () => {
  assert.equal(potDonkeyAt(POTS_GO.arrives).far, 1);
  assert.equal(potDonkeyAt(POTS_GO.back).far, 0);
  assert.ok(POTS_GO.back < A_MONTH);
});

test("the blocks of a stack fill it without lying in one another", () => {
  const places = Array.from({ length: IN_A_STACK }, (_, i) => blockInStack(i));
  places.forEach((one, i) =>
    places
      .slice(i + 1)
      .forEach((other) =>
        assert.ok(one.some((middle, axis) => Math.abs(middle - other[axis]) >= SMALL_BLOCK[axis] - 1e-9)),
      ),
  );
});

test("every block that the masons square ends on the sledge, and every load on the raft", () => {
  assert.equal(A_LOAD, IN_A_STACK);
  for (const seconds of everyMoment(A_MONTH * 3)) {
    const [cut, stacked] = [blocksCutOff(seconds), blocksOnSledge(seconds)];
    assert.ok(stacked <= cut && cut - stacked <= 2, `${seconds}`);
  }
  assert.ok(SPLIT.done < TIED_FROM);
  assert.equal(blocksOnSledge(TIED_FROM), A_LOAD);
  assert.ok(TIED < A_MONTH * 3);
  for (let sledge = 0; sledge < TEAMS; sledge++) {
    assert.equal(haulAt(A_MONTH * 3, sledge).onSledge, A_LOAD);
    const last = haulAt(A_MONTH * 4 - 2, sledge);
    assert.deepEqual([last.onSledge, last.onRaft], [0, A_LOAD]);
  }
});
