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
const { boatNeedsMending } = await import("../src/events/boat-mending.js");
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
  assert.ok(Math.abs(now().gold + now().dust - 8) < 0.01);
  assert.equal(now().log.filter(({ t }) => /donkeys are taking/.test(t)).length, 1);
});

test("a boat costs cedar and linen and is ready when the season ends", () => {
  Object.assign(now(), { cedar: 4, linen: 2 });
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

test("with a woodcutters' guild, the boatmen can build one from acacia when there's no cedar", () => {
  Object.assign(now(), { cedar: 0, linen: 2, acacia: 8 });
  makeGuildOf(crewFrom(EDFU), "boatmen");
  crewFrom(EDFU).place = null;
  assert.ok(!boats.canBuild("acacia"), "nobody can cut the timbers");
  makeGuildOf(crewFrom(0), "woodcutters");
  assert.ok(!boats.canBuild());
  boats.buildBoat("acacia");
  assert.deepEqual([now().acacia, now().linen], [0, 0]);
  assert.equal(boats.boatReadyIn(), 2);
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
  assert.ok(boats.chanceOfSinking(boat) > safe * 2.5);
  boat.mended = now().turn;
  assert.equal(boats.chanceOfSinking(boat), safe);
  boats.fleet().careless = 1;
  assert.equal(boats.chanceOfSinking(boat), safe * 2);
});

const boatmen = (since) => {
  const guild = makeGuildOf(crewFrom(EDFU), "boatmen");
  crewFrom(EDFU).place = null;
  guild.since = now().turn - since;
  return guild;
};

test("without boatmen a boat takes more wood and time, holds less and sinks more often", () => {
  Object.assign(now(), { cedar: 4, linen: 2 });
  assert.ok(!boats.canBuild(), "they waste it");
  now().cedar = 6;
  boats.buildBoat();
  assert.deepEqual([now().cedar, now().linen], [0, 0]);
  assert.equal(boats.boatReadyIn(), 3);
  for (let season = 0; season < 3; season++) {
    assert.equal(boats.fleet().boats.length, 1);
    now().turn++;
    boats.boatsPassSeason();
  }
  const [old, plain] = boats.fleet().boats;
  assert.equal(plain.plain, 1);
  const risk = boats.chanceOfSinking(plain);
  delete plain.plain;
  assert.ok(risk > boats.chanceOfSinking(plain) * 1.4);
  plain.plain = 1;
  assert.equal(boats.carryAway("gold", 9, 0, EDFU).boat, old.id, "the bigger one goes first");
  now().metals = { ...now().metals, loads: [{ id: 1, boat: old.id }] };
  assert.equal(boats.carryAway("gold", 9, 0, EDFU).n, 1.8);
});

const pick = (scene, words) => scene.opts.find(({ t }) => words.test(t));
const wornBoat = () => {
  const [boat] = boats.fleet().boats;
  const told = [];
  boat.sailed = 1;
  return { boat, told, come: () => boatNeedsMending((scene) => told.push(scene)) };
};

test("boatmen say when a boat is worn, and with woodcutters either wood mends her as well", () => {
  const { boat, told, come } = wornBoat();
  assert.ok(!come(), "nobody sees it");
  boatmen(0);
  makeGuildOf(crewFrom(0), "woodcutters");
  const worn = boats.chanceOfSinking(boat);
  assert.ok(come());
  assert.ok(!come(), "it's said once");
  Object.assign(now(), { cedar: 0, acacia: 0 });
  assert.ok(!pick(told[0], /with cedar/).ok() && !pick(told[0], /with acacia/).ok());
  pick(told[0], /as she is/).f();
  assert.equal(boats.chanceOfSinking(boat), worn);
  now().turn += 3;
  assert.ok(come(), "they ask again");
  assert.match(told[1].text, /again/);
  const after = ["cedar", "acacia"].map((wood) => {
    Object.assign(now(), { cedar: 1, acacia: 3 });
    boat.mended = -30;
    pick(told[1], new RegExp("with " + wood)).f();
    return [now().cedar, now().acacia, boats.chanceOfSinking(boat)];
  });
  assert.deepEqual(after[0].slice(0, 2), [0.6, 3]);
  assert.deepEqual(after[1].slice(0, 2), [1, 1]);
  assert.equal(after[0][2], after[1][2]);
  assert.ok(!come());
});

test("without a woodcutters' guild the same damage takes cedar, however much acacia there is", () => {
  const { boat, told, come } = wornBoat();
  boatmen(0);
  Object.assign(now(), { cedar: 1, acacia: 30 });
  come();
  const acacia = pick(told[0], /with acacia/);
  assert.ok(!acacia.ok());
  boats.mendBoat(boat, "acacia");
  assert.ok(boats.isWorn(boat));
  makeGuildOf(crewFrom(0), "woodcutters").school = 1;
  assert.ok(!acacia.ok(), "a school isn't enough");
  makeGuildOf(crewFrom(0), "woodcutters");
  assert.ok(acacia.ok());
  assert.ok(pick(told[0], /with cedar/).ok(), "cedar needs nobody");
});

test("a guild's papyrus buys the cedar, and she stays at home until it comes", () => {
  const { boat, told, come } = wornBoat();
  boatmen(0);
  Object.assign(now(), {
    cedar: 0,
    acacia: 9,
    gold: 0,
    papyrus: { n: 9, short: 0, gone: { grain: 0, gold: 0 } },
  });
  come();
  const how = () => pick(told[0], /don’t have the wood/).f();
  assert.match(how().text, /acacia lying in your store/);
  assert.ok(!pick(how(), /papyrus/).ok(), "nobody abroad wants it");
  assert.ok(!pick(how(), /gold/).ok());
  makeGuildOf(crewFrom(3), "papyrusmakers");
  assert.ok(pick(how(), /papyrus/).ok());
  pick(pick(how(), /papyrus/).f(), /Keep her at home/).f();
  assert.equal(now().papyrus.n, 4, "the scribes still have some");
  assert.deepEqual([now().caravan.k, now().caravan.from], ["cedar", "papyrus"]);
  assert.match(how().text, /on its way/);
  assert.equal(boats.carryAway("gold", 2, 0, EDFU).by, "felucca", "she carries nothing");
  now().turn++;
  assert.ok(!come(), "there's still no wood");
  now().cedar = 5;
  assert.ok(come());
  assert.match(told[1].text, /There’s wood for the/);
  pick(told[1], /with cedar/).f();
  assert.ok(!boat.waits && !boats.isWorn(boat));
  assert.equal(boats.carryAway("gold", 2, 0, EDFU).by, "boat");
});

test("the scribes' last rolls aren't sold for cedar", () => {
  makeGuildOf(crewFrom(3), "papyrusmakers");
  now().papyrus = { n: 5.5, short: 0, gone: { grain: 0, gold: 0 } };
  const option = visitTrader().opts.find(({ t }) => /papyrus/.test(t));
  assert.ok(!option.ok());
  now().papyrus.n = 6;
  assert.ok(option.ok());
  option.f();
  assert.equal(now().papyrus.n, 1);
});

test("a torn sail makes her slower but no weaker, and weavers need half the linen for a new one", () => {
  const [boat] = boats.fleet().boats;
  const months = boats.monthsByBoat(0, EDFU, boat);
  boat.built = now().turn;
  const risk = boats.chanceOfSinking(boat);
  boat.sail = now().turn - 9;
  assert.equal(boats.boatWithTornSail(), boat);
  assert.equal(boats.monthsByBoat(0, EDFU, boat), months + 1);
  assert.equal(boats.chanceOfSinking(boat), risk);
  now().linen = 0.3;
  boats.newSail(boat);
  assert.ok(boats.sailIsTorn(boat), "it takes 0.4");
  makeGuildOf(crewFrom(5), "weavers");
  boats.newSail(boat);
  assert.ok(!boats.sailIsTorn(boat));
  assert.equal(now().linen, 0.1);
  assert.equal(boats.carryAway("gold", 2, 0, EDFU).months, 1, "and whole sails are faster");
  assert.ok(months > 1);
});

test("in an older save every sail is new", () => {
  const [boat] = boats.fleet().boats;
  delete boat.sail;
  assert.ok(!boats.sailIsTorn(boat));
  boats.boatsPassSeason();
  assert.equal(boat.sail, now().turn);
});

function loseOne(thing, amount) {
  now().metals.loads = [];
  Object.assign(boats.fleet(), { calm: 0, boats: [{ id: 50, n: "Falcon", built: now().turn }] });
  const load = {
    id: 900,
    metal: thing,
    n: amount,
    to: EDFU,
    from: 0,
    months: 2,
    of: 2,
    by: "boat",
    boat: 50,
  };
  for (let left = [load]; ; left = boats.boatsPassMonth([load])) {
    if (left[0] !== load) {
      return { left, news: boats.fleet().news };
    }
  }
}

test("boatmen swim to the bank with linen, papyrus and some gold, and more of it the older their guild is", () => {
  dig(1);
  assert.deepEqual(loseOne("linen", 2).left, [], "without them it's all lost");
  const guild = boatmen(0);
  const young = loseOne("linen", 2);
  assert.equal(young.left[0].n, 0.4);
  assert.equal(young.left[0].by, "donkey");
  assert.equal(young.news.lost, 1.6);
  guild.since = now().turn - 60;
  const old = loseOne("papyrus", 2);
  assert.equal(old.left[0].n, 1.6);
  const gold = loseOne("gold", 3);
  assert.deepEqual([gold.left[0].n, gold.news.lost], [1.2, 1.8]);
  assert.deepEqual(loseOne("copper", 3).left, [], "it's too heavy to swim with");
  for (const news of [old.news, gold.news]) {
    assert.match(boatHasSunk(news).text, /Her boatmen could feel/);
    assert.doesNotMatch(inUnits(boatHasSunk(news).text), /undefined|\{/);
  }
});
