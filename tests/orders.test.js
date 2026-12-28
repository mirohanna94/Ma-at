// One big order each season, Memphis's children learning a trade, and amounts in real units.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 7;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { giveOrder, orderFrom, orderResult, ordersNow, planForOrder } = await import("../src/rules/orders.js");
const { beginTowns, townLevel, townsPassSeason, childrenReadyToLearn } =
  await import("../src/rules/towns.js");
const { teachChildren } = await import("../src/rules/teachers.js");
const { crewBonus, crewComesHome } = await import("../src/rules/crews.js");
const { landYield } = await import("../src/rules/farmland.js");
const { stoneFrom, workersAtHome } = await import("../src/rules/work.js");
const { inUnits } = await import("../src/text/amounts.js");
const { TOWN_CRAFTS } = await import("../src/text/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const lesson = () => now().q.findLast((scene) => scene.kind === "learn");

const choose = (craft) =>
  lesson()
    .opts.find((option) => option.t === TOWN_CRAFTS[craft].learn)
    .f();

function learn(craft, seasons = 6) {
  choose(craft);
  for (let season = 0; season < seasons; season++) {
    townsPassSeason();
    now().turn++;
    now().season = (now().season + 1) % 3;
  }
}

test("every order gives everybody something to do, in every season", () => {
  newGame();
  beginTowns();
  now().site = { type: "temple", at: "karnak", p: 0, c: 19 };
  now().planted = { delta: 6, middle: 4, thebes: 4 };
  for (const season of [0, 1, 2]) {
    now().season = season;
    for (const order of ordersNow()) {
      const plan = planForOrder(order);
      const placed = Object.values(plan).reduce((sum, hands) => sum + hands, 0);
      assert.equal(placed, workersAtHome(), order + " in season " + season);
    }
    for (const adviser of ["vizier", "priest", "general", "governor"]) {
      assert.ok(ordersNow().includes(orderFrom(adviser)));
    }
  }
});

test("an order that takes people from the fields costs grain, and looking at it changes nothing", () => {
  newGame();
  beginTowns();
  now().season = 1;
  giveOrder("farm");
  const before = JSON.stringify(now().at);
  assert.ok(orderResult("stone").harvest < orderResult("farm").harvest);
  assert.equal(JSON.stringify(now().at), before);
});

test("Memphis's children grow up in two years, and faster if the pharaoh visits them", () => {
  newGame();
  beginTowns();
  const people = now().people;
  learn("masons", 5);
  assert.equal(townLevel("masons"), 0);
  learnOn(1);
  assert.equal(townLevel("masons"), 1);
  assert.equal(crewBonus("site"), 1.5);
  assert.ok(now().people >= people);

  newGame();
  beginTowns();
  choose("masons");
  teachChildren(1, "trade");
  assert.equal(now().towns.memphis.learning.left, 5);

  function learnOn(seasons) {
    for (let season = 0; season < seasons; season++) {
      townsPassSeason();
    }
  }
});

test("each trade changes something different", () => {
  newGame();
  beginTowns();
  const stone = stoneFrom(8);
  const delta = landYield("delta");
  learn("boats");
  assert.ok(stoneFrom(8) > stone);
  assert.equal(landYield("delta"), delta);
  now().season = 0;
  now().q = [];
  childrenReadyToLearn();
  learn("farmers");
  assert.ok(landYield("delta") > delta);
  assert.equal(townLevel("boats"), 0);
});

test("masons who die in a war leave nobody to teach the next ones", () => {
  newGame();
  beginTowns();
  learn("masons");
  crewComesHome({ place: "site", practice: 3 }, 0.95);
  assert.equal(townLevel("masons"), 1);
  crewComesHome({ place: "site", practice: 3 }, 0.6);
  assert.equal(townLevel("masons"), 0);
});

test("a game without towns, such as an older save, is left alone", () => {
  newGame();
  townsPassSeason();
  childrenReadyToLearn();
  assert.equal(now().towns, undefined);
  assert.equal(crewBonus("site"), 1);
});

test("amounts are shown in sacks, deben, blocks and jars", () => {
  assert.equal(inUnits("Costs 2 gold"), "Costs 20 deben of gold");
  assert.equal(inUnits("Costs 6 grain and 1 wine"), "Costs 2,400 sacks of grain and 50 jars of wine");
  assert.equal(inUnits("The harvest came to 31."), "The harvest came to 12,400 sacks of grain.");
  assert.equal(inUnits("Three seasons, my lord, and no gold."), "Three seasons, my lord, and no gold.");
});
