// Acacia: woods that are cut, seed themselves and are planted, furnaces that burn the wood, and the scenes that follow.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { metalsMove, metalsPassSeason, receive, shopWillMake } = await import("../src/rules/metals.js");
const acacia = await import("../src/rules/acacia.js");
const { acaciaPassesSeason } = await import("../src/rules/acacia-season.js");
const {
  AT_THE_START,
  BANK_TREES,
  GROVE_TREES,
  WILD_TREES,
  WOOD_CITIES,
  WOODS,
  FARMS_MINDED,
  VALLEY_IDS,
  cityNear,
} = await import("../src/map/wood-spots.js");
const scenes = await import("../src/events/acacia.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
const { matterStore } = await import("../src/matters/tools.js");
await import("../src/events/coming-back.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const [BUBASTIS, MEMPHIS, HERAKLEOPOLIS] = [0, 1, 2];
const EDFU = 7;
const WILD = (AT_THE_START * 3) / 4;
const { MOST_FARMS } = await import("../src/rules/land.js");
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start() {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], grain: 100, gold: 6, dust: 0, log: [], linen: 5, acacia: 0 });
}
const months = (count) => Array.from({ length: count }, metalsMove);

test("each wood has all of its trees, and none of them shares a place", () => {
  for (const city of WOOD_CITIES) {
    assert.equal(WOODS[city].length, WILD_TREES + GROVE_TREES + BANK_TREES, String(city));
    for (const [i, tree] of WOODS[city].entries()) {
      const others = WOODS[city].slice(i + 1);
      assert.ok(others.every((other) => Math.hypot(other.x - tree.x, other.z - tree.z) > 0.5));
    }
  }
});

test("a crew cuts outside its own city, or at the nearest wood", () => {
  start();
  assert.equal(acacia.woodOf(crewFrom(HERAKLEOPOLIS)), HERAKLEOPOLIS);
  assert.equal(acacia.woodOf(crewFrom(MEMPHIS)), BUBASTIS);
});

test("cutting everything leaves stumps, and the logs come to the palace", () => {
  start();
  crewFrom(HERAKLEOPOLIS).metal = { wood: 4 };
  sendCrew(crewFrom(HERAKLEOPOLIS), "wood");
  acaciaPassesSeason();
  assert.equal(acacia.wildGrown(HERAKLEOPOLIS), WILD - 2);
  assert.equal(acacia.grownAt(EDFU), WILD);
  const [load] = acacia.acaciaOnTheWay();
  assert.deepEqual([load.to, load.n, load.by], ["palace", 1.3, "felucca"]);
  months(4);
  assert.equal(now().acacia, 1.3);
});

test("a wood that is only thinned can be cut for ever, and one that is cleared doesn't come back", () => {
  for (const [how, left] of [
    ["few", 1],
    ["all", 0],
  ]) {
    start();
    sendCrew(crewFrom(HERAKLEOPOLIS), "wood");
    acacia.cutTheWoods(how);
    for (let season = 0; season < 60; season++) {
      now().turn++;
      now().q = [];
      acaciaPassesSeason();
      acacia.cutTheWoods(how);
    }
    assert.equal(Math.min(1, acacia.woodWork(crewFrom(HERAKLEOPOLIS)).cut), left, how);
  }
});

test("a planted grove can be cut six years later", () => {
  start();
  Object.assign(acacia.woods(), { goats: 1 });
  acacia.woods().trees[EDFU].fill(0, 0, WILD_TREES);
  acacia.cutTheWoods("plant");
  sendCrew(crewFrom(EDFU), "wood");
  acaciaPassesSeason();
  assert.equal(acacia.youngAt(EDFU), 4);
  sendCrew(crewFrom(EDFU), null);
  for (let season = 0; season < acacia.GROWN - 1; season++) {
    assert.equal(acacia.grownAt(EDFU), 0);
    acaciaPassesSeason();
  }
  assert.equal(acacia.grownAt(EDFU), 4);
});

test("a furnace with acacia gets more out of the same gold, as the wall said it would", () => {
  const goldFrom = (burns) => {
    start();
    now().acacia = 3;
    acacia.feedTheFurnaces(burns);
    const crew = crewFrom(MEMPHIS);
    sendCrew(crew, "refine");
    receive("gold", 4, MEMPHIS);
    const said = shopWillMake("refine");
    const before = now().gold + now().dust;
    metalsPassSeason({ gold: 0, copper: 0 });
    assert.ok(Math.abs(now().gold + now().dust - before - said) < 0.01);
    return said;
  };
  const plain = goldFrom(false);
  assert.equal(now().acacia, 3);
  assert.ok(goldFrom(true) > plain * 1.1);
  assert.equal(now().acacia, 1);
});

test("older saves, and games where nobody cuts, go on as before", () => {
  start();
  delete now().woods;
  delete now().acacia;
  now().season = 0;
  passSeason();
  assert.equal(acacia.grownAt(EDFU), WILD);
  assert.equal(now().acacia || 0, 0);
});

const pass = (seasons) => {
  for (let season = 0; season < seasons; season++) {
    now().turn++;
    now().q = [];
    acaciaPassesSeason();
  }
};

test("a wood that is left alone spreads until its ground is full, and one that is cut bare stays bare", () => {
  start();
  pass(30);
  assert.ok(acacia.wildStanding(EDFU) > WILD + 8);
  pass(120);
  assert.equal(acacia.wildGrown(EDFU), WILD_TREES);
  assert.equal(acacia.groveAt(EDFU), undefined);
  start();
  acacia.woods().trees[EDFU].fill(0, 0, WILD_TREES);
  pass(150);
  assert.equal(acacia.wildStanding(EDFU), 0);
});

test("a big flood brings up trees on the river banks, and an ordinary one doesn't", () => {
  for (const [flood, came] of [
    ["fair", 0],
    ["low", 0],
    ["good", 2],
    ["over", 5],
  ]) {
    start();
    Object.assign(now(), { flood, season: 0 });
    acaciaPassesSeason();
    const banks = acacia.treesAt(EDFU).slice(WILD_TREES + GROVE_TREES);
    assert.equal(banks.filter((age) => age > 0).length, came, flood);
  }
});

test("over the years trees come up in dry valleys, even when every other wood is gone", () => {
  start();
  now().flood = "low";
  for (const city of WOOD_CITIES) {
    acacia.woods().trees[city].fill(0);
  }
  pass(90);
  const found = Object.keys(acacia.woods().valleys);
  assert.ok(found.length >= 2, String(found.length));
  assert.ok(found.some((id) => acacia.wildGrown(id) >= 6));
  assert.ok(VALLEY_IDS.every((id) => cityNear(id) >= 0));
});

test("each pharaoh is asked about a valley, and trees that are cut there don't come back", () => {
  start();
  valleyOfTrees();
  const [id] = VALLEY_IDS;
  const first = scenes.treesInValley(id);
  first.opts[1].f();
  assert.equal(now().acacia, 12);
  assert.equal(acacia.wildStanding(id), 0);
  pass(60);
  assert.equal(acacia.wildStanding(id), 0);
  valleyOfTrees({ by: "Amenemope", reign: now().reign - 1, asked: 1 });
  assert.match(scenes.treesInValley(id).text, /Amenemope/);
});

test("the farms that the woods make room for are the ones that can be opened", () => {
  assert.deepEqual(FARMS_MINDED, MOST_FARMS);
});

test("a grove is left alone until somebody tells the next pharaoh, who can take half and plant it again", () => {
  start();
  oldGrove();
  assert.equal(acacia.groveIsKnown(EDFU), false);
  assert.equal(acacia.grownAt(EDFU), WILD);
  const scene = scenes.plantedBefore(EDFU);
  assert.equal(acacia.groveIsKnown(EDFU), true);
  scene.opts[0].f();
  assert.equal(now().acacia, GROVE_TREES / 2);
  assert.equal(acacia.groveGrown(EDFU), GROVE_TREES / 2);
  assert.equal(acacia.youngAt(EDFU), GROVE_TREES / 2);
  assert.equal(acacia.groveAt(EDFU).by, "Amenemope");
});

const planted = () => {
  acacia.woods().trees[EDFU].fill(0, 0, 9);
  acacia.woods().trees[EDFU].fill(4, 0, 6);
};
const valleyOfTrees = (more) => {
  acacia.woods().trees[VALLEY_IDS[0]] = Array(12).fill(acacia.GROWN);
  acacia.woods().valleys[VALLEY_IDS[0]] = { since: 1, ...more };
};
const oldGrove = () => {
  acacia.woods().trees[EDFU].fill(acacia.GROWN, WILD_TREES, WILD_TREES + GROVE_TREES);
  acacia.woods().groves[EDFU] = { by: "Amenemope", f: 0, reign: now().reign - 1 };
};
const SCENES = {
  first: () => scenes.firstLogs(EDFU, acacia.cutTheWoods),
  furnace: () => scenes.furnaceMaster(MEMPHIS),
  tree: () => scenes.treeOfOfferings(EDFU),
  last: () => scenes.lastTrees(EDFU),
  goats: () => (planted(), scenes.goatsInTheGrove(EDFU)),
  valley: () => (valleyOfTrees(), scenes.treesInValley(VALLEY_IDS[0])),
  valleyAgain: () => (valleyOfTrees({ by: "Amenemope", reign: 0 }), scenes.treesInValley(VALLEY_IDS[0])),
  heir: () => (oldGrove(), scenes.plantedBefore(EDFU)),
};

// Plays the scene, and whatever comes back from it later.
function follow(begin, path, check) {
  start();
  dice = 77;
  now().acacia = 5;
  let steps = 0;
  let scene = begin();
  let open = null;
  const visit = () => {
    check(scene);
    scene.asks?.forEach((ask) => check({ who: scene.who, ...ask }));
    while (scene?.opts) {
      if (steps === path.length) {
        open = scene.opts.length;
        return;
      }
      scene = scene.opts[path[steps++]].f();
      if (scene) {
        check(scene);
      }
    }
  };
  visit();
  for (let month = 0; month < 12 && open === null; month++) {
    now().q = [];
    matterStore().month++;
    laterPassesMonth(false);
    if (now().q.length) {
      scene = now().q[0];
      visit();
    }
  }
  return open;
}

test("every way through every scene about acacia can be played, months later too", () => {
  const seen = new Set();
  const check = ({ who, text, opts = [] }) => {
    for (const words of [text, ...opts.flatMap(({ t, sub }) => [t, sub || ""])]) {
      assert.doesNotMatch(words, /\{|undefined|NaN/);
      assert.doesNotMatch(inUnits(words), /\d (grain|gold|linen|acacia)/);
    }
    assert.ok(who === "scribe" || who === "vizier" || findPerson(who), who);
    seen.add(text.slice(0, 60));
  };
  for (const begin of Object.values(SCENES)) {
    const paths = [[]];
    while (paths.length) {
      const path = paths.pop();
      const open = follow(begin, path, check);
      if (open && path.length < 6) {
        for (let i = 0; i < open; i++) {
          paths.push([...path, i]);
        }
      }
    }
  }
  assert.ok(seen.size >= 60, String(seen.size));
});
