// What the family says on the way home fits what the boat passes and who they are.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const { newGame } = await import("../src/rules/new-game.js");
const { newChild } = await import("../src/rules/family.js");
const { remarksOnTheWay, viewFrom } = await import("../src/rules/on-the-water.js");
const text = await import("../src/text/on-the-water.js");
const stateModule = await import("../src/rules/state.js");
const game = () => stateModule.state;

const sights = { cityX: [10, 20, 30, 40, 50, 60, 70, 80, 90], sphinxX: 15, newHousesX: [32] };

beforeEach(() => {
  newGame();
  game().kids = [newChild(null, 7, true)];
  game().kids[0].love = 60;
  game().fac.family.L = 70;
  game().cities.forEach((city) => Object.assign(city, { bond: 60, you: 60, folk: 60, stage: 0 }));
});

test("only what the boat goes past is talked about", () => {
  game().cities[2].you = 5;
  const near = viewFrom(35, 25, sights);
  assert.ok(near.hostile && near.newHouses && !near.sphinx && !near.welcoming);
  const far = viewFrom(55, 38, sights);
  assert.ok(!far.hostile && !far.newHouses && far.welcoming);
});

test("a child and the partner both speak on a long trip, and every name is filled in", () => {
  game().cities[2].you = 5;
  game().cities[4].dead = 1;
  for (game().turn = 1; game().turn < 60; game().turn++) {
    const said = remarksOnTheWay([viewFrom(60, 35, sights), viewFrom(35, 8, sights)]);
    assert.deepEqual(said.map(({ who }) => who).sort(), ["kid0", "queen"]);
    said.forEach((line) => assert.doesNotMatch(line.text, /[{}]|undefined/));
  }
});

test("with no children the partner speaks once", () => {
  game().kids = [];
  const said = remarksOnTheWay([viewFrom(60, 35, sights), viewFrom(35, 8, sights)]);
  assert.deepEqual(
    said.map(({ who }) => who),
    ["queen"],
  );
});

test("a child who can't stand you doesn't admire the view", () => {
  game().kids[0].love = 5;
  game().turn = 2;
  const [{ who, text: line }] = remarksOnTheWay([viewFrom(60, 35, sights)]);
  assert.equal(who, "kid0");
  assert.ok(text.COLD_CHILD_SAYS.some((cold) => cold.text === line));
});

test("only the child who came along speaks", () => {
  game().kids.push(newChild(null, 12, false));
  game().aboard = game().kids[1].id;
  for (game().turn = 1; game().turn < 12; game().turn++) {
    const said = remarksOnTheWay([viewFrom(60, 35, sights), viewFrom(35, 8, sights)]);
    assert.ok(said.every(({ who }) => who !== "kid0"));
  }
});
