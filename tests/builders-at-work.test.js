// Walls go up a brick at a time, and the wall and its builders agree on how high it is.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placesInRow, wallSoFar } from "../src/art/wall-rows.js";

const house = { wide: 0.22, deep: 0.2, high: 0.28, size: 0.192 };

test("a wall only gets higher by whole rows, and is finished at the end", () => {
  let before = 0;
  for (let built = 0; built <= 1; built += 0.01) {
    const { row, rows, height, inRow } = wallSoFar(house, built);
    assert.ok(height >= before && row <= rows && inRow >= -1e-6 && inRow <= 1);
    assert.ok(height === house.high || Math.abs(height - (row * house.high) / rows) < 1e-9);
    before = height;
  }
  assert.equal(wallSoFar(house, 0.03).height, 0); // first the bricks are brought
  assert.equal(wallSoFar(house, 1).height, house.high);
});

test("the gangs lay every part of a row between them, and nobody lays a brick beside the wall", () => {
  for (const gangs of [1, 2, 4]) {
    const all = Array.from({ length: gangs }, (_, gang) => placesInRow(house, gang, gangs)).flat();
    for (const { x, z } of all) {
      const edge = Math.min(house.wide / 2 - Math.abs(x), house.deep / 2 - Math.abs(z));
      assert.ok(edge > 0 && edge < 0.03, `${gangs}: ${x}, ${z}`);
    }
    assert.deepEqual([...new Set(all.map(({ side }) => side))].sort(), [0, 1, 2, 3]);
    all.forEach((one, i) =>
      all.slice(i + 1).forEach((other) => assert.ok(Math.hypot(one.x - other.x, one.z - other.z) > 0.012)),
    );
  }
});
