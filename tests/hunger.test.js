// Hunger: what the grain ships charge, and what happens when the missing grain is shared out.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const hunger = await import("../src/rules/hunger.js");
const { loyaltyOf, memoriesOf } = await import("../src/rules/feelings.js");
const { chance } = await import("../src/rules/later.js");
const { headcount } = await import("../src/rules/work.js");
await import("../src/events/later-hunger.js");
const { comesBack } = await import("../src/rules/later.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const { askWhoGoesHungry, BASKETS, basketsMissing, GROUPS, grainShipsPrice } = hunger;

beforeEach(() => {
  dice = 7919;
  chance.begins = 1;
});

function sceneFor(missing, gold) {
  newGame();
  now().q = [];
  now().gold = gold;
  for (const faction in now().fac) {
    now().fac[faction].L = 60;
  }
  askWhoGoesHungry(missing);
  return now().q[0];
}
const ships = (scene) => scene.opts.find((option) => /Buy grain/.test(option.t));

test("grain ships cost more the more food is missing", () => {
  assert.deepEqual([1, 12, 13, 19, 30, 60].map(grainShipsPrice), [4, 4, 5, 7, 10, 20]);
});

test("the price shown is the price paid", () => {
  const scene = sceneFor(19, 10);
  assert.match(ships(scene).sub, /7 gold/);
  assert.equal(scene.price, 7);
  scene.buy();
  assert.equal(now().gold, 3);
});

test("when the ships are too dear, the vizier says so", () => {
  const scene = sceneFor(30, 9);
  assert.equal(ships(scene), undefined);
  assert.ok(!scene.canBuy());
  assert.match(scene.text, /more gold than we have/);
});

test("the wall can always be filled, but never from the palace alone", () => {
  for (let missing = 1; missing < 90; missing++) {
    const short = basketsMissing(missing);
    assert.ok(short <= BASKETS.villages);
    assert.ok(short > BASKETS.palace);
  }
});

test("whoever gives more minds more", () => {
  const { take } = sceneFor(20, 0);
  const lost = (group, faction) => {
    const before = loyaltyOf(faction);
    now().q = [];
    take(group);
    return before - loyaltyOf(faction);
  };
  const little = lost({ gods: 1, villages: 4 }, "priests");
  now().fac.priests.L = 60;
  const all = lost({ gods: 4, villages: 1 }, "priests");
  assert.ok(all > little);
});

test("people die only if the villages give, and more of them the more they give", () => {
  const dead = (taken) => {
    const { take } = sceneFor(20, 0);
    const before = headcount();
    take(taken);
    return before - headcount();
  };
  assert.equal(dead({ gods: 3, soldiers: 2 }), 0);
  assert.ok(dead({ villages: 1, gods: 4 }) < dead({ villages: 5 }));
  assert.equal(dead({ villages: 5 }), 220); // as many as before the wall existed
});

test("going hungry yourself is remembered, and so is keeping your own bread", () => {
  const texts = (taken) => {
    const { take } = sceneFor(12, 0);
    take(taken);
    return memoriesOf("folk").map((memory) => memory.text);
  };
  assert.ok(texts({ palace: 1, soldiers: 2 }).includes("You went hungry with everybody else"));
  assert.equal(now().king.wentHungry, 1);
  const { take } = sceneFor(12, 0);
  take({ villages: 3 });
  assert.ok(!now().king.wentHungry);
});

test("every line the vizier says has its words filled in", () => {
  for (const missing of [1, 8, 20, 60]) {
    const { warn } = sceneFor(missing, 0);
    for (const group of GROUPS) {
      for (let given = 1; given <= BASKETS[group]; given++) {
        assert.doesNotMatch(warn(group, given), /undefined|[{}]|\d/);
      }
    }
  }
});

test("somebody comes back about it, whoever gave the most", async () => {
  assert.ok(comesBack("hungry-year"));
  const { guestPerson } = await import("../src/rules/later.js");
  for (const group of GROUPS) {
    const { take } = sceneFor(12, 20);
    const answer = take({ [group]: BASKETS[group] });
    assert.ok(answer.opts.length > 1);
    const due = now().later.due.find((item) => item.name === "hungry-year");
    assert.equal(due.facts.worst, group);
    assert.ok(due.at);
  }
  assert.equal(typeof guestPerson, "function");
});

test("the wall says how many sacks a basket stands for, and together they come to what is missing", () => {
  for (const missing of [2, 12, 17, 24, 28, 45, 80]) {
    const scene = sceneFor(missing, 0);
    assert.equal(scene.sacks % 100, 0);
    assert.ok(Math.abs(scene.sacks * scene.short - missing * 400) <= 50 * scene.short, String(missing));
  }
});
