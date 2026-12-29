// Loading the cedar boats: they do it themselves, the pharaoh may change it until they leave, and the harbour master only comes
// about gold on a worn boat.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const metals = await import("../src/rules/metals.js");
const boats = await import("../src/rules/boats.js");
const { feluccas } = await import("../src/rules/feluccas.js");
const loading = await import("../src/rules/loading.js");
const master = await import("../src/rules/harbour-master.js");
const { harbourPassSeason } = await import("../src/rules/harbour-season.js");
const { boatHasSunk } = await import("../src/events/boats.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { GOLD } = await import("../src/text/harbour-master.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const EDFU = 7;
const loads = () => metals.loadsOnTheRiver();
const total = (metal) =>
  Math.round(loads().reduce((sum, load) => sum + (load.metal === metal ? load.n : 0), 0) * 10) / 10;
const on = (boat) => boats.loadsOn(boat).map(({ metal, n }) => [metal, n]);
const scene = () => now().q.find(({ who }) => findPerson(who)?.r === "Harbour master");

beforeEach(() => {
  dice = 11;
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], season: 1, turn: 30, grain: 200, gold: 0, cedar: 1, acacia: 0 });
  Object.assign(boats.fleet(), { calm: 99 });
  boats.fleet().boats[0].built = 0;
  boats.fleet().boats.push({ id: ++boats.fleet().id, n: "New One", built: 29 });
  Object.assign(master.harbourMaster(), { love: 80 });
});

test("goods move from one boat to another until they leave, and nothing is lost on the way", () => {
  metals.sendLoad("gold", 2, EDFU);
  metals.sendLoad("copper", 2, EDFU);
  const [old, sound] = boats.fleet().boats;
  const gold = loads().find(({ metal }) => metal === "gold");
  assert.equal(loading.putOnBoat(gold, sound), 1, "she has room for no more");
  assert.deepEqual(on(old), [["gold", 1]]);
  assert.ok(loading.isFull(sound));
  assert.equal(loading.putOnBoat(gold, sound), 0);
  assert.deepEqual([total("gold"), total("copper")], [2, 2]);
  metals.metalsMove();
  const copper = loads().find(({ metal }) => metal === "copper");
  assert.ok(copper, "it's two months away");
  assert.equal(loading.putOnBoat(copper, old), 0, "she has left");
  assert.equal(loading.takeOffBoat(copper), null);
});

test("what's taken off goes by felucca, and on foot when they're full", () => {
  metals.sendLoad("gold", 2, EDFU);
  const [boat] = loading.boatsLoading();
  assert.deepEqual(loading.takeOffBoat(loads()[0]), { floats: 2, walks: 0 });
  assert.ok(boats.freeBoats().includes(boat));
  assert.equal(boats.monthsAway(boat), 0, "she can fetch stone instead");
  const [floating] = loads();
  const { sent } = feluccas();
  assert.equal(loading.putOnBoat(floating, boat), 2);
  assert.equal(sent.n, 0, "the feluccas have their room back");
  feluccas().n = 0;
  assert.deepEqual(loading.takeOffBoat(loads()[0]), { floats: 0, walks: 2 });
  assert.deepEqual([loads()[0].by, loads()[0].months], ["donkey", 5]);
});

test("a boat takes other goods along when they'd have to walk, but only if they're on her way", () => {
  feluccas().n = 0;
  boats.fleet().boats.pop();
  metals.sendLoad("copper", 1, EDFU, 3);
  metals.sendLoad("gold", 1, EDFU, 3);
  metals.sendLoad("linen", 0.5, "palace", 5);
  assert.deepEqual(
    loads().map(({ metal, by }) => [metal, by]),
    [
      ["copper", "boat"],
      ["gold", "boat"],
      ["linen", "donkey"],
    ],
  );
});

test("everything on board goes down with her, and the news names all of it", () => {
  boats.fleet().boats.pop();
  metals.sendLoad("gold", 1, EDFU);
  metals.sendLoad("linen", 0.5, "palace", 5);
  loading.putOnBoat(
    loads().find(({ metal }) => metal === "linen"),
    boats.fleet().boats[0],
  );
  boats.fleet().calm = 0;
  let left = loads();
  for (let month = 0; month < 2000 && left.length; month++) {
    left = boats.boatsPassMonth(loads());
  }
  const { news } = boats.fleet();
  assert.deepEqual(
    [news.thing, news.lost, news.also],
    ["gold", 1, [{ thing: "linen", n: 0.5, to: "palace" }]],
  );
  assert.equal(left.length, 0);
  assert.match(boatHasSunk(news).text, /0\.5 linen on board as well/);
});

test("the harbour master comes about gold on a worn boat, and only if they like the pharaoh", () => {
  metals.sendLoad("copper", 2, EDFU);
  harbourPassSeason();
  assert.ok(!scene(), "copper isn't worth it");
  metals.removeLoad(loads()[0]);
  metals.sendLoad("gold", 2, EDFU);
  master.harbourMaster().love = 40;
  harbourPassSeason();
  assert.ok(!scene(), "they keep it to themselves");
  master.harbourMaster().love = 80;
  harbourPassSeason();
  assert.ok(scene());
  assert.equal(boats.fleet().boats[0].warnedBy, "harbour");
  now().q = [];
  harbourPassSeason();
  assert.ok(!scene(), "once is enough");
});

test("she can be mended first, or carry only half of it", () => {
  const [old, sound] = boats.fleet().boats;
  metals.sendLoad("gold", 2, EDFU);
  harbourPassSeason();
  const option = (text) => scene().opts.find(({ t }) => t === text);
  assert.ok(!option(GOLD.mend.acacia).ok(), "there's none");
  option(GOLD.split).f();
  assert.deepEqual([on(old), on(sound)], [[["gold", 1]], [["gold", 1]]]);
  assert.ok(boats.isWorn(old));
  option(GOLD.mend.cedar).f();
  assert.ok(!boats.isWorn(old));
  assert.equal(now().cedar, 0.6);
  metals.metalsMove();
  assert.ok(!option(GOLD.split).ok(), "she has left");
});
