// Crews limited by grain, Memphis's children learning a trade.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 7;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const {
  changeCrews,
  crewPlacesNow,
  crewsAt,
  crewsCarryOn,
  crewsHired,
  estimateText,
  followOrdersFrom,
  placeEveryone,
  seasonsToFinish,
  spareGrain,
} = await import("../src/rules/orders.js");
const { beginTowns, townLevel, townsPassSeason, childrenReadyToLearn } =
  await import("../src/rules/towns.js");
const { teachChildren } = await import("../src/rules/teachers.js");
const { crewBonus, crewComesHome } = await import("../src/rules/crews.js");
const { landYield } = await import("../src/rules/farmland.js");
const { foremanAsks } = await import("../src/rules/hungry-crews.js");
const { CREW_GRAIN, handsAt, hungryCrewAt, crewCost, forecastHarvest, grainEaten, stoneFrom } =
  await import("../src/rules/work.js");
const { TOWN_CRAFTS } = await import("../src/text/orders.js");
const { closeVineyards } = await import("../src/rules/king.js");
const { crewsLeave, workersAtHome } = await import("../src/rules/work.js");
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

test("harder work costs more, and each crew at the gold mine costs more than the last", () => {
  newGame();
  beginTowns();
  now().hire = {};
  placeEveryone();
  const costs = ["canals", "barracks", "quarry", "site", "mine"].map(crewCost);
  assert.deepEqual(costs, [2, 3, 4, 5, 6]);
  const eaten = grainEaten();
  changeCrews("mine", 1);
  assert.equal(grainEaten(), eaten + 6);
  assert.ok(crewCost("mine") > 6);
});

test("a normal flood feeds a building and a smaller job all year, and a great one feeds four jobs", () => {
  const left = {};
  for (const flood of ["low", "fair", "good"]) {
    newGame();
    beginTowns();
    now().flood = flood;
    now().hire = {};
    let eaten = 0;
    for (const season of [0, 1, 2]) {
      now().season = season;
      placeEveryone();
      eaten += grainEaten();
      if (season === 1) {
        now().planted = { delta: now().at.delta, middle: now().at.middle, thebes: now().at.thebes };
      }
    }
    left[flood] = (forecastHarvest() - eaten) / 3;
  }
  const { canals, barracks, quarry, site } = CREW_GRAIN;
  assert.ok(left.low < canals);
  assert.ok(left.fair >= site + barracks && left.fair < site + quarry + canals);
  assert.ok(left.good >= site + quarry + barracks + canals);
});

test("a crew costs grain, and leaves the farmers where they were", () => {
  newGame();
  beginTowns();
  for (const season of [0, 1, 2]) {
    now().season = season;
    now().hire = {};
    placeEveryone();
    const { at } = now();
    const before = { ...at };
    const eaten = grainEaten();
    for (const place of ["quarry", "barracks"]) {
      changeCrews(place, 1);
    }
    assert.equal(grainEaten(), eaten + CREW_GRAIN.quarry + CREW_GRAIN.barracks);
    assert.equal(now().at.quarry, before.quarry + 2);
    assert.equal(now().at.delta, before.delta);
  }
});

test("a crew that runs out of food can be fed, left hungry or sent home", () => {
  const ask = (index) => {
    newGame();
    beginTowns();
    now().hire = {};
    now().season = 1;
    changeCrews("quarry", 1);
    return foremanAsks("quarry").opts[index].f();
  };
  ask(0);
  assert.equal(now().grain, 50);
  assert.equal(hungryCrewAt("quarry"), false);

  ask(1);
  assert.equal(now().grain, 52);
  assert.equal(handsAt("quarry"), now().at.quarry - 0.5);
  now().turn++;
  assert.equal(handsAt("quarry"), now().at.quarry);

  ask(2);
  assert.equal(crewsAt("quarry"), 0);
});

test("crews go home when there isn't grain for them, and advisers never ask for too many", () => {
  newGame();
  beginTowns();
  now().season = 0;
  now().grain = 60;
  for (const adviser of ["vizier", "priest", "general", "governor"]) {
    followOrdersFrom(adviser);
    assert.ok(crewsHired() > 0, adviser);
    assert.ok(spareGrain() >= 0, adviser);
  }
  now().grain = 10;
  crewsCarryOn();
  assert.equal(crewsHired(), 0);
});

test("two crews finish a building sooner than one, and nobody is told a number", () => {
  newGame();
  beginTowns();
  now().site = { type: "temple", at: "karnak", p: 0, c: 19 };
  assert.equal(seasonsToFinish(), null);
  changeCrews("site", 1);
  const alone = seasonsToFinish();
  changeCrews("site", 1);
  assert.ok(seasonsToFinish() < alone);
  assert.doesNotMatch(estimateText(), /\d/);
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

test("the vineyards take a crew only while the vines grow and wine is allowed", () => {
  newGame();
  now().hire = {};
  now().season = 0;
  assert.ok(!crewPlacesNow().includes("vines"));
  now().season = 1;
  changeCrews("vines", 1);
  assert.equal(now().at.vines, 2);
  closeVineyards(true);
  assert.equal(crewsAt("vines"), 0);
  assert.ok(!crewPlacesNow().includes("vines"));
});

test("a crew leaves the old temple once there is no stone left in it", () => {
  newGame();
  now().hire = {};
  now().grain = 200;
  now().old = 10;
  changeCrews("old", 1);
  assert.equal(now().at.old, 2);
  now().old = 0;
  crewsCarryOn();
  assert.equal(crewsAt("old"), 0);
});

test("hired soldiers who march aren't missing from the farms", () => {
  newGame();
  now().hire = {};
  placeEveryone();
  const farmers = workersAtHome();
  changeCrews("barracks", 2);
  const soldiers = now().at.barracks;
  now().away = { n: soldiers, crews: 2, t: 2 };
  crewsLeave("barracks");
  assert.equal(workersAtHome(), farmers - (soldiers - 4));
});
