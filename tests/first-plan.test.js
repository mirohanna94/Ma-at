// The first season of a new game: a finished plan that only has to be accepted or turned down.
import assert from "node:assert/strict";
import { test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { firstPlan, firstPlanIsDue } = await import("../src/rules/first-plan.js");
const { crewsWorking } = await import("../src/rules/city-crews.js");
const { ordersGiven } = await import("../src/rules/changed-orders.js");
const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { spareGrain } = await import("../src/rules/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

// Swears an oath and chooses a building, a different one each time.
function firstMorning(seed) {
  dice = seed * 7919 + 1;
  newGame();
  beginTowns();
  assert.ok(!firstPlanIsDue(), "not before the oath");
  while (now().q.length) {
    let scene = now().q.shift();
    if (scene.kind === "place") {
      scene.pick(scene.list[seed % scene.list.length].id);
      continue;
    }
    while (scene?.opts) {
      scene = scene.opts[seed % scene.opts.length].f();
    }
  }
  assert.ok(firstPlanIsDue());
}

const answer = (scene, pattern) => scene.opts.find(({ t }) => pattern.test(t)).f();
const places = () =>
  crewsWorking()
    .map((crew) => crew.id + crew.place)
    .sort()
    .join();

test("the vizier's plan is sent out with one yes, in every kind of game", () => {
  for (let seed = 0; seed < 120; seed++) {
    firstMorning(seed);
    const scene = firstPlan(() => assert.fail());
    assert.doesNotMatch(scene.text, /undefined|[{}]/);
    assert.match(scene.text, /from \w+/);
    const planned = places();
    assert.ok(planned && spareGrain() >= 0);
    assert.equal(answer(scene, /^Do it/), null);
    assert.ok(ordersGiven());
    assert.equal(places(), planned);
    assert.ok(!firstPlanIsDue());
  }
});

test("a no brings the general, and the vizier's plan can still be taken", () => {
  for (let seed = 0; seed < 40; seed++) {
    firstMorning(seed);
    const scene = firstPlan(() => assert.fail());
    const planned = places();
    const second = answer(scene, /^No/);
    assert.equal(second.who, "general");
    assert.doesNotMatch(second.text, /undefined|[{}]/);
    assert.notEqual(places(), planned);
    if (seed % 2) {
      answer(second, /vizier/);
      assert.equal(places(), planned);
    } else {
      const his = places();
      answer(second, /^Do that/);
      assert.equal(places(), his);
    }
    assert.ok(ordersGiven());
  }
});

test("choosing for yourself opens the stones, and nobody asks again", () => {
  firstMorning(3);
  let opened = 0;
  const scene = firstPlan(() => opened++);
  answer(answer(scene, /^No/), /myself/);
  assert.equal(opened, 1);
  assert.ok(!ordersGiven() && !firstPlanIsDue());
  assert.ok(places());
});
