import assert from "node:assert/strict";
import test from "node:test";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { shareFishing } from "../src/rules/feluccas.js";
import { outAtSea } from "../src/map/shoreline.js";
import { coastAt } from "../src/map/waters.js";
import { riverZ } from "../src/map/geography.js";

test("fishermen are out while they have feluccas, and only looking never starts the count", () => {
  newGame();
  delete state.feluccas;
  assert.equal(shareFishing(), 1);
  assert.equal(state.feluccas, undefined);
  state.turn = 5;
  state.feluccas = { n: 20 };
  assert.equal(shareFishing(), 1);
  state.feluccas.n = 5;
  assert.equal(shareFishing(), 0.5);
  state.feluccas.n = 0;
  assert.equal(shareFishing(), 0);
  Object.assign(state.feluccas, { n: 20, hired: 5 });
  assert.equal(shareFishing(), 0);
});

test("the sea has a shore everywhere but at the mouth of the river", () => {
  for (const z of [-40, -15, 15, 40]) {
    assert.ok(outAtSea(coastAt(z) + 0.2, z) < 0);
    assert.ok(outAtSea(coastAt(z) - 6, z) > 4);
  }
  assert.ok(outAtSea(-25, riverZ(-25)) > 4);
});
