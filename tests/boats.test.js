// Cargo boats: who carries goods, building with cedar and linen, sinking, and what people say about it afterwards.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews, cityCrewsPassSeason } = await import("../src/rules/city-crews.js");
const metals = await import("../src/rules/metals.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const boats = await import("../src/rules/boats.js");
const feluccas = await import("../src/rules/feluccas.js");
const { boatHasSunk, boatIsMissed } = await import("../src/events/boats.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { visitTrader, caravansReturn } = await import("../src/rules/trade.js");
Object.assign(chance, { begins: 1, goesOn: 1 });
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const EDFU = 7;
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
const dig = (gold) => metals.metalsPassSeason({ gold, copper: 0 });
const months = (count) => Array.from({ length: count }, metals.metalsMove);

beforeEach(() => {
  dice = 11;
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], season: 1, grain: 200, gold: 0, dust: 0 });
  now().cities.forEach((city) => (city.bond = 60));
  boats.fleet().calm = 99;
});

test("a load of metal takes the father's old boat, and she is free again when it has arrived", () => {
  sendCrew(crewFrom(EDFU), "refine");
  assert.equal(boats.freeBoats().length, 1);
  assert.ok(boats.seasonsOld(boats.fleet().boats[0]) >= 12, "she's old");
  dig(3);
  assert.equal(metals.loadsOnTheRiver()[0].by, "boat");
  assert.equal(boats.freeBoats().length, 0);
  months(2);
  assert.equal(boats.freeBoats().length, 1);
});

test("what doesn't fit goes on: cedar boat, feluccas, and then donkeys", () => {
  sendCrew(crewFrom(EDFU), "refine");
  metals.sendLoad("gold", 8, EDFU);
  assert.deepEqual(
    metals.loadsOnTheRiver().map(({ by, n }) => [by, n]),
    [
      ["boat", 3],
      ["felucca", 3],
      ["donkey", 2],
    ],
  );
  assert.equal(feluccas.feluccas().tight, now().turn);
});

test("light things go by felucca first, and one cedar boat holds as much as ten of them", () => {
  assert.deepEqual(boats.carryAway("papyrus", 2, 0, EDFU), { by: "felucca", n: 2, left: 0, months: 2 });
  assert.equal(boats.freeBoats().length, 1);
  assert.equal(boats.carryAway("acacia", 4, 0, EDFU).n, 2, "there's less room now");
  assert.equal(boats.carryAway("acacia", 2, 0, EDFU).by, "boat");
});

test("with no room on any boat donkeys take a season, and nothing is lost", () => {
  boats.fleet().boats = [];
  feluccas.feluccas().n = 10; // enough to fish from
  crewFrom(EDFU).metal = { refine: 4 };
  sendCrew(crewFrom(EDFU), "refine");
  dig(6);
  const [load] = metals.loadsOnTheRiver();
  assert.deepEqual([load.by, load.n, load.months], ["donkey", 6, 5]);
  assert.equal(now().gold, 0, "they carry all of it");
  assert.equal(metals.shopMakes(crewFrom(EDFU)).used, 0, "it isn't promised for this season");
  months(4);
  now().turn++;
  dig(0);
  assert.equal(now().gold, 0, "not worked yet");
  assert.equal(metals.shopMakes(crewFrom(EDFU)).used, 6);
  months(4);
  now().turn++;
  dig(0);
  assert.ok(Math.abs(now().gold + now().dust - 9.6) < 0.01);
  assert.equal(now().log.filter(({ t }) => /donkeys are taking/.test(t)).length, 1);
});

test("a boat costs cedar and linen and is ready when the season ends", () => {
  Object.assign(now(), { cedar: 4, linen: 2 });
  assert.ok(!boats.canBuild(), "nobody knows how");
  makeGuildOf(crewFrom(EDFU), "boatmen");
  crewFrom(EDFU).place = null;
  boats.buildBoat();
  assert.deepEqual([now().cedar, now().linen], [0, 0]);
  Object.assign(now(), { cedar: 4, linen: 2 });
  assert.ok(!boats.canBuild(), "one at a time");
  assert.equal(crewFrom(EDFU).place, "shipyard");
  assert.equal(boats.boatReadyIn(), 2);
  boats.boatsPassSeason();
  assert.equal(boats.fleet().boats.length, 1);
  now().turn++;
  boats.boatsPassSeason();
  assert.equal(crewFrom(EDFU).place, null, "they go home when she's ready");
  assert.equal(boats.fleet().boats.length, 2);
  assert.equal(new Set(boats.fleet().boats.map(({ n }) => n)).size, 2);
});

test("the weavers at home send linen, and traders fetch cedar, in older saves too", () => {
  delete now().linen;
  delete now().cedar;
  cityCrewsPassSeason();
  cityCrewsPassSeason();
  assert.equal(now().linen, 1);
  now().gold = 5;
  const wants = visitTrader()
    .opts.find(({ t }) => /^Gold/.test(t))
    .f();
  const reply = wants.opts.find(({ t }) => t === "Cedar.").f();
  assert.match(reply.text, /Byblos/);
  now().caravan.t = 1;
  dice = 1000003;
  while (!now().cedar) {
    now().caravan ??= { k: "cedar", n: 4, t: 1 };
    caravansReturn();
  }
  assert.ok(now().cedar >= 4);
  assert.ok(!visitTrader().opts.some(({ t }) => t === "Cedar."), "nobody sells it back");
});

test("a boat that sinks takes its load with it, and somebody comes to say so", () => {
  sendCrew(crewFrom(EDFU), "refine");
  dig(6);
  boats.fleet().calm = 0;
  now().season = 0;
  while (boats.fleet().boats.length === 1) {
    metals.loadsOnTheRiver()[0].months = 2;
    metals.metalsMove();
  }
  assert.equal(metals.loadsOnTheRiver().length, 0);
  assert.equal(boats.wrecksNow().length, 1);
  assert.ok(boats.fleet().calm > now().turn);
  const told = [];
  assert.ok(boatIsMissed((scene) => told.push(scene)));
  assert.match(inUnits(told[0].text), /30 deben of gold/);
  assert.ok(!boatIsMissed(() => assert.fail()));
});

const facts = (cause, thing = "gold") => ({
  boat: "Wild Bull",
  cause,
  thing,
  lost: 5,
  to: thing === "papyrus" ? "palace" : EDFU,
  home: EDFU,
  near: 6,
  dead: 4,
  crew: 12,
});

// Walks through a scene at random, a good many times, and gives back everything that was said.
function talk(scene, heard) {
  while (scene) {
    assert.ok(scene.text && scene.mood && scene.who);
    assert.doesNotMatch(scene.text, /undefined|NaN|\{|—/);
    if (/^(guest|caller)/.test(scene.who)) {
      assert.ok(findPerson(scene.who), "nobody is speaking");
    }
    heard.add(scene.text);
    if (!scene.opts) {
      return;
    }
    scene.opts.forEach(({ t }) => assert.doesNotMatch(t, /undefined|\{/));
    const open = scene.opts.filter(({ ok }) => !ok || ok());
    assert.ok(open.length <= 7, "too many choices for a phone");
    scene = open[Math.floor(Math.random() * open.length)].f();
  }
}

for (const cause of ["river", "old", "night"]) {
  test(`every way that it can go can be followed to its end: ${cause}`, () => {
    const heard = new Set();
    for (let game = 0; game < 400; game++) {
      Object.assign(now(), { q: [], grain: 50, gold: 9 });
      now().later = undefined;
      talk(boatHasSunk(facts(cause, game % 5 ? "gold" : "papyrus")), heard);
      for (let month = 0; month < 12; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        while (now().q.length) {
          JSON.stringify(now().later); // it has to survive being saved
          talk(now().q.shift(), heard);
        }
      }
    }
    const all = [...heard].join("\n");
    assert.match(all, /fishermen have finished/);
    assert.match(all, /mending nets/);
    assert.match(all, /spoiled all of it/);
    if (cause === "night") {
      assert.match(all, /sailing after dark again/);
      assert.match(all, /rather not swear/);
      assert.match(all, /My brother was one of the men/);
      assert.match(all, /sat down on the floor/);
      assert.doesNotMatch(all, /My husband was captain/);
    } else {
      assert.match(all, /My husband was captain/);
      assert.match(all, /it wasn’t his fault/);
    }
    assert.equal(/boatload of poles/.test(all), cause === "river");
  });
}

test("a captain who sails at night is a danger, and old boats are too", () => {
  const [boat] = boats.fleet().boats;
  boat.built = now().turn;
  const safe = boats.chanceOfSinking(boat);
  boat.built = now().turn - 20;
  assert.ok(boats.chanceOfSinking(boat) > safe * 1.9);
  boat.mended = now().turn;
  assert.equal(boats.chanceOfSinking(boat), safe);
  boats.fleet().careless = 1;
  assert.equal(boats.chanceOfSinking(boat), safe * 2);
});
