// Hunger: what the grain ships charge.
import { test } from "node:test";
import assert from "node:assert/strict";

const { newGame } = await import("../src/rules/new-game.js");
const { askWhoGoesHungry, grainShipsPrice } = await import("../src/rules/hunger.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function sceneFor(missing, gold) {
  newGame();
  now().q = [];
  now().gold = gold;
  askWhoGoesHungry(missing);
  return now().q[0];
}
const ships = (scene) => scene.opts.find((option) => /Buy grain/.test(option.t));

test("grain ships cost more the more food is missing", () => {
  assert.deepEqual([1, 12, 13, 19, 30, 60].map(grainShipsPrice), [4, 4, 5, 7, 10, 20]);
});

test("the price shown is the price paid", () => {
  const option = ships(sceneFor(19, 10));
  assert.match(option.sub, /7 gold/);
  option.f();
  assert.equal(now().gold, 3);
});

test("when the ships are too dear, the vizier says so", () => {
  const scene = sceneFor(30, 9);
  assert.equal(ships(scene), undefined);
  assert.match(scene.text, /want 10 gold/);
});
