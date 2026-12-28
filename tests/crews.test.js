// Crews that get better at their work, the dead, and the children who replace them.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { crewBonus, crewLevel, crewsPassSeason, crewWorthTaking } = await import("../src/rules/crews.js");
const { childrenGrowUp, peopleDie } = await import("../src/rules/deaths.js");
const { planWar } = await import("../src/rules/war.js");
const { headcount } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function practise(place, hands, seasons) {
  for (let season = 0; season < seasons; season++) {
    crewsPassSeason({ [place]: hands });
    now().turn++;
  }
}

test("a crew that keeps working gets better, and stops at elite", () => {
  newGame();
  assert.equal(crewBonus("quarry"), 1);
  practise("quarry", 3, 2);
  assert.equal(crewBonus("quarry"), 1.15);
  practise("quarry", 3, 5);
  assert.equal(crewBonus("quarry"), 1.5);
  practise("quarry", 3, 20);
  assert.equal(crewBonus("quarry"), 1.5);
  assert.equal(crewBonus("mine"), 1);
});

test("newcomers bring a crew down, and a long time away makes it forget", () => {
  newGame();
  practise("quarry", 2, 7);
  practise("quarry", 6, 1);
  assert.ok(crewLevel("quarry") < 3);
  practise("quarry", 6, 9);
  practise("quarry", 0, 3);
  assert.equal(crewLevel("quarry"), 3);
  practise("quarry", 0, 12);
  assert.equal(crewLevel("quarry"), 0);
});

test("when part of a crew dies, that part of the skill is gone, even after children fill the gap", () => {
  newGame();
  practise("quarry", 2, 9);
  now().at = { ...now().at, delta: 5, middle: 4, thebes: 2, canals: 0, ovens: 1, quarry: 2 };
  const people = headcount();
  assert.equal(peopleDie(90, "quarry"), 90);
  assert.equal(headcount(), people - 90);
  assert.equal(crewLevel("quarry"), 2);
  childrenGrowUp(false);
  assert.equal(now().short, 90, "not in a season when people died");
  now().turn++;
  childrenGrowUp(true);
  assert.equal(now().short, 90, "not in a hungry season");
  childrenGrowUp(false);
  assert.equal(now().short, 80);
  assert.equal(crewLevel("quarry"), 2);
});

test("the masters of Men-nefer make a building crew elite, and nothing breaks with no building", () => {
  newGame();
  now().site = null;
  assert.equal(crewBonus("site"), 1);
  now().site = { type: "temple", masons: 1, p: 0, c: 9 };
  assert.equal(crewBonus("site"), 1.5);
});

test("the commander asks for a skilled crew, and the pharaoh can keep it home", () => {
  for (const take of [false, true]) {
    newGame();
    now().at = {
      ...now().at,
      delta: 4,
      middle: 3,
      thebes: 1,
      canals: 0,
      ovens: 0,
      quarry: 2,
      barracks: 3,
      mine: 0,
    };
    assert.equal(crewWorthTaking(), null);
    practise("quarry", 2, 7);
    const practice = now().crews.quarry.practice;
    const ask = planWar();
    const council = ask.opts[take ? 1 : 0].f();
    council.opts.find((option) => option.t.startsWith("You do")).f();
    assert.equal(now().away.n, take ? 4 : 3);
    assert.equal(now().crews.quarry.practice < practice, take);
    assert.equal(!!now().away.levy, take);
    assert.equal(now().levy, null);
  }
});
