import assert from "node:assert/strict";
import test from "node:test";
import { wayRound } from "../src/movement/way-round.js";

const sledge = { x: 0, z: 0, turn: 0, long: 0.35, wide: 0.22 };

test("somebody goes straight on when nothing is in the way", () => {
  assert.deepEqual(wayRound([-2, 1], [2, 1], [sledge]), [[2, 1]]);
});

test("nobody walks over a sledge", () => {
  for (const turn of [0, 0.4, Math.PI / 2]) {
    const way = [[0, -1], ...wayRound([0, -1], [0.05, 1], [{ ...sledge, turn }])];
    assert.ok(way.length > 2);
    for (let i = 1; i < way.length; i++) {
      for (let share = 0; share <= 1; share += 0.02) {
        const [x, z] = [0, 1].map((axis) => way[i - 1][axis] + (way[i][axis] - way[i - 1][axis]) * share);
        const along = Math.abs(x * Math.cos(turn) - z * Math.sin(turn));
        const across = Math.abs(x * Math.sin(turn) + z * Math.cos(turn));
        assert.ok(along > sledge.long || across > sledge.wide, `at ${x}, ${z}`);
      }
    }
  }
});
