// Copper that doesn't become weapons: who shares the bars, what the goods do, and the scenes that follow, months later too.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const metals = await import("../src/rules/metals.js");
const goods = await import("../src/rules/copper-goods.js");
const { copperGoodsPassSeason } = await import("../src/rules/copper-goods-season.js");
const scenes = await import("../src/events/copper-goods.js");
const { isWarriorTown, whyLines } = await import("../src/rules/city-moods.js");
const { workRate } = await import("../src/rules/work.js");
const { shopSkill } = await import("../src/rules/workshops.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
await import("../src/events/coming-back.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const MEMPHIS = 1;
const EDFU = 7;
const NOTHING_DUG = { gold: 0, copper: 0 };
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
const feelings = () => now().cities.reduce((sum, city) => sum + city.you, 0);
function start() {
  dice = 5;
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], grain: 100, gold: 6, log: [] });
  delete now().metals; // nothing is left of his father's weapons
  makeGuildOf(crewFrom(EDFU), "smiths");
}
// Edfu works this much copper into `what` for a season.
function make(what, copper = 4) {
  start();
  goods.makeFromCopper(what);
  sendCrew(crewFrom(EDFU), "crafts");
  metals.receive("copper", copper, EDFU);
  metals.metalsPassSeason(NOTHING_DUG);
}

test("Edfu makes the best copper goods, and they make people happier", () => {
  start();
  assert.equal(shopSkill(crewFrom(EDFU), "crafts"), "best");
  const before = feelings();
  make("homes");
  assert.equal(goods.goodsOut("homes"), 4);
  assert.equal(metals.metalIn(EDFU, "copper"), 0);
  assert.equal(metals.weapons().men, 0);
  assert.ok(feelings() > before);
});

test("weapon makers and other coppersmiths share the copper", () => {
  start();
  metals.receive("copper", 0, EDFU);
  sendCrew(crewFrom(EDFU), "smithy");
  sendCrew(crewFrom(MEMPHIS), "crafts");
  metals.metalsPassSeason({ gold: 0, copper: 4 });
  const to = (city) =>
    metals
      .loadsOnTheRiver()
      .filter((load) => load.to === city)
      .reduce((sum, load) => sum + load.n, 0);
  assert.equal(to(EDFU), 2);
  assert.equal(to(MEMPHIS), 2);
});

test("tools help the builders until they wear out", () => {
  start();
  const before = workRate("site");
  const vines = workRate("vines");
  make("tools");
  assert.ok(workRate("site") > before);
  assert.equal(workRate("vines"), vines);
  const helped = goods.toolsAddNow();
  assert.ok(helped > 0);
  for (let season = 0; season < 12; season++) {
    copperGoodsPassSeason();
  }
  assert.ok(goods.toolsAddNow() < helped / 2);
});

test("doors for the temples please the priests", () => {
  start();
  const before = now().fac.priests.L;
  make("temples");
  assert.ok(now().fac.priests.L > before);
});

test("bowls become spears when they’re needed, and spears become bowls again", () => {
  make("homes");
  const before = feelings();
  scenes.bowlsForSpears().opts[0].f();
  assert.equal(goods.goodsOut("homes"), 0);
  assert.equal(metals.weapons().men, 3.4);
  assert.ok(feelings() < before);
  scenes.spearsForBowls(EDFU).opts[1].f();
  assert.equal(metals.weapons().men, 0);
  assert.ok(goods.goodsOut("homes") > 2);
  assert.ok(goods.goodsOut("homes") < 3.4, "some is lost each time");
});

test("warrior towns respect the pharaoh for taking the copper, and the others hate it", () => {
  make("homes");
  now().cities.forEach((city) => Object.assign(city, { you: 60, folk: 60 }));
  const scene = scenes.bowlsForSpears();
  scene.opts[0].f();
  const THEBES = 4;
  now().cities.forEach((city, index) => {
    const warriors = index === EDFU || index === THEBES;
    assert.equal(isWarriorTown(index), warriors);
    assert.equal(city.you > 60, warriors, String(index));
    assert.match(whyLines(city)[0], warriors ? /respect/ : /plates/);
  });
  assert.deepEqual(
    scene.look.towns.map(({ city }) => isWarriorTown(city)),
    [false, true],
  );
  now().turn += 10;
  assert.deepEqual(whyLines(now().cities[MEMPHIS]), [], "in the end it's forgotten");
});

test("the commander asks for bowls only while an enemy is near", () => {
  make("homes");
  goods.copperGoods().mirror = 1;
  goods.copperGoods().quiet = Infinity;
  copperGoodsPassSeason();
  assert.equal(now().q.length, 0);
  now().cities[MEMPHIS].held = 1;
  copperGoodsPassSeason();
  assert.equal(now().q[0].who, "general");
  now().turn++;
  copperGoodsPassSeason();
  assert.equal(now().q.length, 1, "and not again the season after");
});

// Plays every way through a scene, with what comes back months later. Returns how many scenes were seen.
function play(open) {
  let seen = 0;
  const follow = (path) => {
    let scene = open();
    for (const step of path) {
      if (step === "later") {
        now().q = [];
        for (let month = 0; month < 16 && !now().q.length; month++) {
          matterStore().month++;
          laterPassesMonth(false);
        }
        scene = now().q[0];
      } else {
        scene = scene.opts[step].f();
      }
    }
    return scene;
  };
  const walk = (path) => {
    const scene = follow(path);
    if (!scene) {
      return;
    }
    seen++;
    const lines = [scene.text, ...(scene.asks || []).flatMap(({ t, text }) => [t, text])];
    lines.push(...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""]));
    for (const line of lines) {
      assert.doesNotMatch(inUnits(line), /undefined|NaN|\{|\bking\b|—|camel/i, line);
    }
    if (scene.who && scene.who !== "general" && !scene.who.startsWith("kid")) {
      assert.ok(findPerson(scene.who), scene.who);
    }
    if (scene.opts) {
      scene.opts.forEach((_, i) => walk([...path, i]));
    } else if (now().later?.due.some(({ name }) => name.startsWith("copper-")) && path.length < 6) {
      walk([...path, "later"]);
    }
  };
  walk([]);
  return seen;
}

test("every scene can be played to its end, and most are heard of again", () => {
  const ready = (open) => () => {
    make("homes");
    metals.addWeapons(5, 0.7);
    now().kids[0].age = 8;
    return open(EDFU);
  };
  const HEARD_AGAIN = 3; // a scene and its two answers
  const seen = (stories) => 1 + 3 + stories * HEARD_AGAIN;
  assert.equal(play(ready(scenes.firstMirror)), seen(3));
  assert.equal(play(ready(scenes.lighterChisels)), seen(3));
  assert.equal(play(ready(scenes.cheapCopper)), seen(2));
  assert.equal(play(ready(scenes.bowlsForSpears)), seen(2));
  assert.equal(play(ready(scenes.spearsForBowls)), seen(2));
  assert.equal(play(ready(scenes.smithsSon)), seen(2));
});

test("older saves have no copper goods, and the seasons still pass", () => {
  start();
  delete now().goods;
  passSeason();
  assert.equal(now().goods, undefined);
});
