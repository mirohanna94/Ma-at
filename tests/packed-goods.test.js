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
  AT_WORK,
  blocksCutOff,
  blocksOnSledge,
  emptySledgeAt,
  haulAt,
  heavesAt,
  SPLIT,
  teamAt,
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
  assert.ok(SPLIT.done < TIED_FROM && TIED < A_MONTH * 3);
  for (let team = 0; team < TEAMS; team++) {
    let before = [0, 0];
    for (const seconds of everyMoment(A_MONTH * 3)) {
      const now = [blocksCutOff(seconds, team), blocksOnSledge(seconds, team)];
      assert.ok(now[1] <= now[0] && now[0] - now[1] <= 2, `${seconds}`);
      assert.ok(now[0] - before[0] >= 0 && now[0] - before[0] <= 1, `${seconds}`);
      assert.ok(now[1] - before[1] >= 0 && now[1] - before[1] <= 1, `${seconds}`);
      before = now;
    }
    assert.equal(blocksOnSledge(TIED_FROM, team), A_LOAD);
    assert.equal(emptySledgeAt(SPLIT.done, team), 1);
    assert.equal(haulAt(A_MONTH * 3, team).onSledge, A_LOAD);
    const last = haulAt(A_MONTH * 4 - 2, team);
    assert.deepEqual([last.onSledge, last.onRaft], [0, A_LOAD]);
  }
});

test("every man of a team works and rests, and no two teams keep the same time", () => {
  assert.deepEqual([...new Set(AT_WORK.flat())].sort(), [0, 1, 2, 3]);
  let together = 0;
  const moments = everyMoment(80).map((since) => SPLIT.done + 5 + since);
  for (const seconds of moments) {
    const [one, two, three] = [0, 1, 2].map((team) => teamAt(seconds, team).into);
    together += Math.abs(one - two) < 0.3 && Math.abs(two - three) < 0.3 ? 1 : 0;
  }
  assert.ok(together / moments.length < 0.05);
});

test("a sledge moves in pulls, stops twice, and never slides back", () => {
  for (let team = 0; team < TEAMS; team++) {
    let before = 0;
    let rests = 0;
    for (const since of everyMoment(40)) {
      const { way, effort } = heavesAt(since, team);
      assert.ok(way >= before && way - before < 0.02 && effort >= 0 && effort <= 1, `${since}`);
      assert.ok(effort > 0.4 || way - before < 1e-3, `${since}`);
      rests += effort === 0 && way > 0 && way < 1 ? 0.1 : 0;
      before = way;
    }
    assert.equal(before, 1);
    assert.ok(rests > 4, `${rests}`);
  }
});
