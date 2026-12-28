// Checks that orders can be changed, that nobody minds once, and that doing it again and again costs the pharaoh.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { loyaltyOf, memoriesOf } = await import("../src/rules/feelings.js");
const orders = await import("../src/rules/changed-orders.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const court = () => ["priests", "army", "gov", "folk"].map(loyaltyOf);

function moveSomebody() {
  const [from] = Object.entries(now().at).find(([, hands]) => hands);
  const to = Object.keys(now().at).find((place) => place !== from);
  now().at[from]--;
  now().at[to]++;
}

function change() {
  orders.startChanging();
  moveSomebody();
  orders.giveOrders();
}

beforeEach(() => {
  dice = 7919;
  newGame();
  now().site = null;
  for (const faction in now().fac) {
    now().fac[faction].L = 60;
  }
  orders.giveOrders();
});

test("orders are carved once they are given", () => {
  assert.ok(orders.ordersGiven());
  orders.startChanging();
  assert.ok(!orders.ordersGiven());
  now().turn++;
  orders.letOrdersStand();
  assert.ok(!orders.ordersGiven());
});

test("the first change is free, and each one after it costs more", () => {
  const before = court();
  change();
  assert.deepEqual(court(), before);
  change();
  const second = court();
  second.forEach((loyalty, index) => assert.ok(loyalty < before[index]));
  assert.equal(memoriesOf("army")[0].why, "wavering");
  change();
  const third = court();
  assert.ok(second[1] - third[1] > before[1] - second[1]);
});

test("letting the old orders stand puts everything back and costs nothing", () => {
  change();
  const before = { at: { ...now().at }, advice: now().advice, court: court() };
  orders.startChanging();
  followAdvice("general");
  moveSomebody();
  now().called = 2;
  orders.letOrdersStand();
  assert.deepEqual({ at: { ...now().at }, advice: now().advice, court: court() }, before);
  assert.equal(now().called, 0);
  assert.ok(orders.ordersGiven());
});

test("giving the same orders again isn't a change", () => {
  change();
  orders.startChanging();
  orders.giveOrders();
  assert.equal(orders.patienceLost(), 1);
});

test("a new building is a good reason to change them", () => {
  change();
  now().site = { type: "shrine", at: "somewhere", p: 0, c: 10 };
  const before = court();
  change();
  assert.deepEqual(court(), before);
  assert.ok(!orders.goodReason());
});

test("people forget it after some steady seasons, but not if it happens every season", () => {
  change();
  for (let season = 0; season < 3; season++) {
    orders.ordersPassSeason();
    now().turn++;
  }
  assert.equal(orders.patienceLost(), 0);
  for (let season = 0; season < 3; season++) {
    change();
    orders.ordersPassSeason();
    now().turn++;
  }
  assert.equal(orders.patienceLost(), 3);
});

test("older saves have no record of it, and an heir starts afresh", () => {
  delete now().orders;
  assert.equal(orders.patienceLost(), 0);
  assert.ok(!orders.goodReason());
  change();
  change();
  orders.forgetChangedOrders();
  assert.equal(orders.patienceLost(), 0);
});
