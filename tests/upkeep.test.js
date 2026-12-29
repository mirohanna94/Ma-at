// Things that wear away: how fast, what it costs to stop it, and what an enemy does to them.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { landMemory } = await import("../src/rules/land.js");
const upkeep = await import("../src/rules/upkeep.js");
const { itCrumbles, piecesOfOsiris } = await import("../src/events/upkeep.js");
const { setOut, march } = await import("../src/invasion/enemies.js");
const { cityFalls } = await import("../src/invasion/lost-city.js");
const { CARE } = await import("../src/text/upkeep.js");
const { SITE_SPOTS } = await import("../src/map/geography.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const { ABYDOS, howWorn, osiris, osirisLooks, mend, mendingCost, monumentsPassSeason, enemiesWreck } = upkeep;

const TYPES = ["pyramid", "temple", "obelisks", "fort", "quay"];
const siteFor = (type) => Object.keys(SITE_SPOTS).find((id) => SITE_SPOTS[id].k.includes(type));
const build = (type) => {
  const building = { type, at: siteFor(type), r: 1, king: "Neferkhau" };
  now().built.push(building);
  return building;
};
const pass = (seasons) => {
  for (let i = 0; i < seasons; i++) {
    now().season = (now().season + 1) % 3;
    now().flood = "fair";
    monumentsPassSeason();
  }
};
const readable = (scene) => {
  for (const text of [scene.text, ...scene.opts.flatMap((option) => [option.t, option.sub || ""])]) {
    assert.ok(text !== undefined && !/undefined|NaN|\[object|[{}]|—|hack/i.test(text), text);
  }
};

beforeEach(() => {
  dice = 7919;
  newGame();
  Object.assign(now(), { q: [], stone: 60, turn: 10 });
});

test("everything goes through all four looks, and ends as a ruin", () => {
  for (const type of [...TYPES, "osiris"]) {
    now().built = [];
    const thing = type === "osiris" ? osiris() : build(type);
    thing.wear = 0;
    const looks = new Set();
    for (let i = 0; i < 45; i++) {
      looks.add(howWorn(thing));
      pass(1);
    }
    assert.deepEqual([...looks], [0, 1, 2, 3], type);
    assert.equal(CARE.looks[type].length, 4);
  }
});

test("people who live beside a building hold it as it is, for stone once a year", () => {
  const temple = build("temple");
  temple.wear = 0.3;
  upkeep.keepPeopleAt(temple);
  pass(9);
  assert.equal(temple.wear, 0.3);
  assert.equal(now().stone, 57);
  now().stone = 0;
  pass(3);
  assert.ok(temple.wear > 0.3, "it held although nobody was paid");
  now().stone = 5;
  pass(3);
  assert.equal(temple.unpaid, undefined);
});

test("mending costs more the longer it's left, and makes it whole", () => {
  const temple = build("temple");
  temple.wear = 0.3;
  const early = mendingCost(temple);
  temple.wear = 1;
  assert.ok(mendingCost(temple) > early);
  now().stone = 0;
  assert.equal(mend(temple), false);
  now().stone = 60;
  assert.equal(mend(temple), true);
  assert.equal(howWorn(temple), 0);
});

test("a ruined fort or quay is no use any more", () => {
  const quay = build("quay");
  assert.ok(upkeep.stillServes(quay));
  quay.wear = 1;
  assert.ok(!upkeep.stillServes(quay));
});

test("a contented city looks after its statues, and an unhappy one doesn't", () => {
  landMemory();
  const [happy, sad] = [0, 1].map((index) => {
    now().cities[index].folk = index ? 20 : 80;
    now().land.cities[index].works = [{ kind: "sphinx", list: "statues", place: 0, wear: 0.4 }];
    return now().land.cities[index].works[0];
  });
  upkeep.cityStatuesPassSeason();
  assert.ok(happy.wear < 0.4 && sad.wear > 0.4);
});

test("a game saved before things wore away goes on", () => {
  build("temple");
  delete now().osiris;
  assert.equal(osirisLooks(), 0);
  passSeason();
  assert.ok(now().osiris.wear > 0 && now().built[0].wear > 0);
});

test("whoever takes Abydos pulls Osiris down, and he can be put back once they've gone", () => {
  setOut();
  Object.assign(march(), { foe: "libya", why: "gold", city: ABYDOS });
  now().q = [];
  cityFalls(100, "They came in at night.");
  assert.equal(osirisLooks(), "down");
  assert.equal(now().cities[ABYDOS].wrecked, 1);
  const told = now().q.find((scene) => scene.look);
  assert.equal(told.look.raid, ABYDOS);
  assert.ok(told.opts.some((option) => /ropes round his neck/.test(option.f()?.text)));
  assert.equal(mend(osiris()), false, "mended while the enemy was there");
  delete now().cities[ABYDOS].held;
  now().q = [];
  piecesOfOsiris();
  readable(now().q[0]);
  now()
    .q[0].opts.find((option) => /Isis/.test(option.t))
    .f();
  assert.equal(osirisLooks(), 0);
});

test("raiders break what stands near the city, and the city is built up again", () => {
  for (let index = 0; index < now().cities.length; index++) {
    enemiesWreck(index, "the Libyans");
    assert.equal(now().cities[index].wrecked, 1);
  }
  const at = Object.keys(SITE_SPOTS).find((id) =>
    now().cities.some((city, i) => upkeep.isNearCity({ at: id }, i)),
  );
  const near = { type: "temple", at, r: 1, king: "Neferkhau" };
  now().built.push(near);
  const index = now().cities.findIndex((city, i) => upkeep.isNearCity(near, i));
  enemiesWreck(index, "the Libyans");
  assert.ok(near.torn && howWorn(near) >= 2);
  landMemory();
  for (let i = 0; i < 10; i++) {
    upkeep.cityStatuesPassSeason();
  }
  assert.equal(now().cities[index].wrecked, 0);
});

test("whoever comes about it can be read, and every answer works", () => {
  for (const thing of [...TYPES.map(build), osiris()]) {
    thing.wear = 0.6;
    const scene = itCrumbles(thing);
    readable(scene);
    scene.opts.forEach((option) => assert.ok(option.f().text));
    assert.equal(thing.kept, 1);
  }
});
