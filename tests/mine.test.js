// The gold mine: the desert is the only limit.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 77;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { mineCost, mineDeaths, mineGold, mineGrain, desertTakesItsShare } =
  await import("../src/rules/mine.js");
const { grainShipsPrice } = await import("../src/rules/hunger.js");
const { planFrom } = await import("../src/rules/advisers.js");
const { grainEaten } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

test("the first two hundred cost what they always did", () => {
  assert.deepEqual([0, 1, 2].map(mineGrain), [0, 1, 2]);
  assert.deepEqual([0, 1, 2].map(mineDeaths), [0, 0, 0]);
  assert.deepEqual([0, 1, 2].map(mineGold), [0, 1, 2]);
  assert.equal(mineCost(2), "");
});

test("each hundred after that eats more than the last, and more people die", () => {
  assert.deepEqual([3, 4, 5, 6].map(mineGrain), [4, 7, 11, 16]);
  assert.deepEqual([3, 4, 5, 6].map(mineDeaths), [10, 30, 60, 100]);
});

test("a gold rush pays more than the food it eats", () => {
  assert.deepEqual([3, 4, 5, 6].map(mineGold), [4, 6, 8, 10]);
  for (const hands of [3, 4, 5, 6]) {
    assert.ok(mineGold(hands) - grainShipsPrice(mineGrain(hands)) >= mineGold(2) - 2, hands + " hundred");
  }
});

test("the food is really eaten", () => {
  newGame();
  now().season = 1;
  now().at = { ...now().at, delta: 6, middle: 4, thebes: 4, canals: 0, ovens: 0, mine: 0 };
  const before = grainEaten();
  now().at.delta = 0;
  now().at.mine = 6;
  assert.equal(grainEaten() - before, 16);
});

test("the dead add up until a hundred are gone, and home hears about it once a reign", () => {
  newGame();
  now().q = [];
  const people = now().people;
  const contentment = now().cities[0].you;
  for (let season = 0; season < 4; season++) {
    now().at = { ...now().at, delta: 5, middle: 4, thebes: 0, canals: 0, ovens: 1, mine: 4 };
    desertTakesItsShare(4);
  }
  assert.equal(now().people, people - 1);
  assert.equal(now().thirst, 20);
  assert.equal(now().q.length, 1);
  assert.ok(now().cities[0].you < contentment);
  assert.ok(now().deeds.some((deed) => deed.k === "thirst"));
  for (const option of now().q[0].opts) {
    assert.ok(option.f().text);
  }
});

test("bringing them back is always offered, and last time's plan won't send them out again", () => {
  newGame();
  now().q = [];
  now().last[1].mine = 6;
  desertTakesItsShare(6);
  now().at.mine = 0; // everyone is home by the time the scene plays
  const back = now().q[0].opts[0];
  assert.ok(!back.ok || back.ok());
  back.f();
  assert.equal(now().last[1].mine, 2);
});

test("no adviser sends people to die", () => {
  for (const season of [0, 1, 2]) {
    newGame();
    now().season = season;
    for (const who of ["vizier", "priest", "general", "governor"]) {
      const plan = planFrom(who).at;
      assert.ok(plan.mine <= 2, who);
    }
  }
});
