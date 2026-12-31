// The gold mine: the desert is the only limit.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 3;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { mineCost, mineDeaths, mineGold, mineGrain, desertTakesItsShare } =
  await import("../src/rules/mine.js");
const { grainShipsPrice } = await import("../src/rules/hunger.js");
const { planFrom } = await import("../src/rules/advisers.js");
const { grainEaten, handsAt, headcount, workResult } = await import("../src/rules/work.js");
const { passSeason } = await import("../src/rules/season.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

test("the first two hundred cost little, and without a road they bring half of what they could", () => {
  assert.deepEqual([0, 1, 2].map(mineGrain), [0, 1, 2]);
  assert.deepEqual([0, 1, 2].map(mineDeaths), [0, 0, 0]);
  assert.deepEqual([0, 1, 2].map(mineGold), [0, 0.5, 1]);
  assert.equal(mineCost(2), "");
});

test("each hundred after that eats more than the last, and more people die", () => {
  assert.deepEqual([3, 4, 5, 6].map(mineGrain), [4, 7, 11, 16]);
  assert.deepEqual([3, 4, 5, 6].map(mineDeaths), [10, 30, 60, 100]);
});

test("a gold rush pays more than the food it eats", () => {
  assert.deepEqual([3, 4, 5, 6].map(mineGold), [3, 5, 7, 9]);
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

test("every death makes a hundred do less until it is gone, and home hears about it once a reign", () => {
  newGame();
  now().q = [];
  const people = now().people;
  const contentment = now().cities[0].you;
  const counts = [];
  for (let season = 0; season < 4; season++) {
    now().at = { ...now().at, delta: 4, middle: 4, thebes: 0, canals: 0, ovens: 0, mine: 4 };
    desertTakesItsShare(4);
    counts.push([people - now().people, people * 100 - headcount()]);
  }
  assert.deepEqual(counts, [
    [0, 30],
    [0, 60],
    [0, 90],
    [1, 120],
  ]);
  assert.equal(now().q.length, 1);
  assert.ok(now().cities[0].you < contentment);
  assert.ok(now().deeds.some((deed) => deed.k === "thirst"));
  for (const option of now().q[0].opts) {
    assert.ok(option.f().text);
  }
});

test("ten dead in a hundred means ten percent less work from it", () => {
  newGame();
  now().season = 0;
  now().at = { ...now().at, delta: 7, middle: 4, thebes: 0, canals: 0, ovens: 0, quarry: 1, mine: 2 };
  now().short = 10;
  now().shortAt = "mine";
  assert.equal(handsAt("mine"), 1.9);
  assert.equal(workResult("mine").v, 1);
  assert.equal(handsAt("delta"), 7);
  now().at.mine = 0;
  assert.equal(handsAt("delta"), 6.9);
});

test("part of a gold is never lost", () => {
  newGame();
  now().q = [];
  now().short = 50;
  now().shortAt = "mine";
  const before = now().gold;
  for (let season = 0; season < 2; season++) {
    now().at = { ...now().at, delta: 5, middle: 4, thebes: 3, canals: 0, ovens: 0, quarry: 0, mine: 2 };
    now().season = 0;
    now().short = 50;
    passSeason();
  }
  assert.equal(now().gold + now().dust - before, 1.5);
});

test("the country never drops below six hundred", () => {
  newGame();
  now().people = 7;
  now().short = 40;
  desertTakesItsShare(5);
  assert.equal(headcount(), 600);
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
