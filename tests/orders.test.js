// Crews limited by grain, Memphis's children learning a trade.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 7;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const {
  changeCrews,
  crewPlacesNow,
  crewsCarryOn,
  crewsHired,
  estimateText,
  followOrdersFrom,
  placeEveryone,
  seasonsToFinish,
  spareGrain,
} = await import("../src/rules/orders.js");
const { beginTowns, townLevel, townsPassSeason } = await import("../src/rules/towns.js");
const { isSpecialist } = await import("../src/rules/own-trade.js");
const { teachChildren } = await import("../src/rules/teachers.js");
const { crewBonus, crewComesHome } = await import("../src/rules/crews.js");
const { landYield } = await import("../src/rules/farmland.js");
const { foremanAsks } = await import("../src/rules/hungry-crews.js");
const { stoneComing } = await import("../src/rules/stone-boats.js");
const { CREW_GRAIN, handsAt, crewCost, forecastHarvest, grainEaten } = await import("../src/rules/work.js");
const { TOWN_CRAFTS } = await import("../src/text/orders.js");
const { closeVineyards } = await import("../src/rules/king.js");
const { cityCrews, crewsAt, crewsOf, crewsWorking, hungryCrewAt, MARCHING } =
  await import("../src/rules/city-crews.js");
const { workersAtHome } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

// Crews who are neither good nor bad at anything, so that only their number counts.
function ordinaryCrews() {
  now().cityCrews = null;
  cityCrews();
}

// What the children of Memphis were learning when a game was saved before there were guilds.
const choose = (craft) => (now().towns.memphis.learning = { craft, left: 6 });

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
  ordinaryCrews();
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
    ordinaryCrews();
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
    ordinaryCrews();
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
    ordinaryCrews();
    now().season = 1;
    changeCrews("quarry", 1);
    return foremanAsks(crewsOf("quarry")[0]).opts[index].f();
  };
  ask(0);
  assert.equal(now().grain, 54);
  assert.equal(hungryCrewAt("quarry"), false);

  ask(1);
  assert.equal(now().grain, 56);
  const hungry = handsAt("quarry");
  now().turn++;
  assert.ok(hungry < handsAt("quarry") - 0.4);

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
  // Only the people of the guilds are still at work, until somebody asks for them.
  assert.ok(crewsWorking().every(isSpecialist));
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
  assert.ok(crewBonus("site") < 1.5); // the masons are at home
  now().site = { type: "temple", at: "karnak", p: 0, c: 19 };
  changeCrews("site", 1);
  assert.equal(crewsOf("site")[0].city, 1);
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
  const stone = stoneComing(20).comes;
  const delta = landYield("delta");
  learn("boats");
  assert.ok(stoneComing(20).comes > stone);
  assert.equal(landYield("delta"), delta);
  now().season = 0;
  now().q = [];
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
  assert.equal(now().towns, undefined);
  assert.equal(crewBonus("site"), 1);
});

test("the vineyards take a crew only while the vines grow and wine is allowed", () => {
  newGame();
  ordinaryCrews();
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
  ordinaryCrews();
  now().grain = 200;
  now().old = 10;
  changeCrews("old", 1);
  assert.equal(now().at.old, 2);
  now().old = 0;
  crewsCarryOn();
  assert.equal(crewsAt("old"), 0);
});

test("crews who march aren't missing from the farms", () => {
  newGame();
  ordinaryCrews();
  placeEveryone();
  const farmers = workersAtHome();
  changeCrews("barracks", 2);
  const soldiers = now().at.barracks;
  now().away = { n: soldiers, t: 2 };
  crewsOf("barracks").forEach((crew) => (crew.place = MARCHING));
  assert.equal(workersAtHome(), farmers - (soldiers - 4));
});
