// Checks the gods people really pray to: every side is written, nobody's secret is said outright, and every scene can be
// played to every end.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { chance, laterPassesMonth, comeBackSurely } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { banOptions, cityQuarrels, heirSings } = await import("../src/gods/belief-scenes.js");
const beliefs = await import("../src/gods/beliefs.js");
const store = await import("../src/gods/belief-store.js");
const followings = await import("../src/gods/followings.js");
const { faithOf } = await import("../src/gods/faith.js");
const { callBattle } = await import("../src/rules/battle.js");
const { passSeason } = await import("../src/rules/season.js");
const { godOf } = await import("../src/rules/temples.js");
const { ENDS } = await import("../src/rules/sliders.js");
const { CITIES } = await import("../src/text/cities.js");
const { CITY_GODS } = await import("../src/text/gods.js");
const { GOD_FACETS, GOD_OF_HOME, GODS } = await import("../src/text/god-facets.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });

beforeEach(() => {
  dice = 7919;
  newGame();
  Object.assign(now(), { q: [], grain: 90, gold: 40, turn: 9 });
});

function check(scene) {
  assert.ok(["pleased", "calm", "hurt", "afraid", "angry"].includes(scene.mood), "no mood: " + scene.text);
  assert.doesNotMatch(scene.text, /undefined|NaN|[{}]|—|'/);
  for (const { t, sub } of scene.opts || []) {
    assert.doesNotMatch(t + (sub || ""), /undefined|[{}]|—|'/);
  }
  assert.ok((scene.opts || []).length <= 7, "too many answers for a phone: " + scene.text);
}

// Plays every way through a scene. `begin` makes it afresh each time.
function everyWay(begin, seen = () => {}) {
  const left = [[]];
  let ends = 0;
  while (left.length) {
    const path = left.pop();
    dice = 7919;
    let scene = begin();
    for (const step of path) {
      scene = scene.opts[step].f();
    }
    if (!scene) {
      ends++;
      continue;
    }
    check(scene);
    seen(scene);
    if (!scene.opts?.length) {
      ends++;
      continue;
    }
    assert.ok(path.length < 9, "never ends: " + scene.text);
    scene.opts.forEach((_, index) => left.push([...path, index]));
  }
  return ends;
}

const believes = (key, god, side = 0) => Object.assign(beliefs.beliefOf(key), { god, side });

test("every god has three sides of their own, and the hints never name one", () => {
  assert.equal(GODS.length, 11);
  for (const god of GODS) {
    const { sides } = GOD_FACETS[god];
    assert.equal(sides.length, 3);
    assert.equal(new Set(sides.map((side) => side.id)).size, 3);
    for (const { hint, people, leans } of sides) {
      assert.ok(ENDS.flat().includes(leans), leans);
      assert.doesNotMatch(hint + people, /—|'/);
      GODS.forEach((other) => assert.ok(!hint.includes(GOD_FACETS[other].g), hint));
    }
  }
  CITIES.forEach(({ id }, home) => assert.equal(GOD_FACETS[GOD_OF_HOME[home]].g, CITY_GODS[id].g));
});

test("the god says nothing about what kind of person somebody is", () => {
  const brave = {};
  for (let i = 0; i < 3000; i++) {
    const person = { tr: [i % 4, 1, 1, 1, 1] };
    const god = GODS[i % GODS.length];
    const side = store.sideFor(person, god);
    (brave[god + side] ||= []).push(person.tr[0] <= 1);
  }
  for (const [side, list] of Object.entries(brave)) {
    const share = list.filter(Boolean).length / list.length;
    assert.ok(share > 0.2 && share < 0.85, side + " gives it away: " + share);
  }
});

test("a guarded person claims the usual god, an open one says so, and swearing gives it away", () => {
  believes("general", "anubis");
  now().pers.general.tr = [1, 1, 1, 1, 3];
  const claims = beliefs.beliefOptions("general")[0].f();
  assert.match(claims.text, /I pray to Amun/);
  assert.doesNotMatch(claims.text, /Anubis/);
  assert.equal(beliefs.beliefOptions("general").length, 0);
  assert.match(beliefs.swears("general"), /As Anubis endures/);
  assert.match(beliefs.beliefOptions("general")[0].t, /You swore by Anubis/);
  believes("governor", "hathor");
  now().pers.governor.tr = [1, 1, 1, 1, 0];
  assert.match(beliefs.beliefOptions("governor")[0].f().text, /It’s Hathor/);
});

test("every talk about somebody's god can be played to its end", () => {
  for (const key of ["priest", "general", "governor", "vizier", "eyes", "queen", "city5"]) {
    for (const heard of [0, 1]) {
      for (const tr of [
        [0, 0, 0, 0, 0],
        [3, 3, 3, 3, 3],
      ]) {
        const begin = () => {
          newGame();
          Object.assign(now(), { q: [], grain: 90, gold: 40, turn: 9 });
          const person = key === "city5" ? now().cities[5].noble : now().pers[key];
          person.tr = [...tr];
          believes(key, "osiris");
          beliefs.beliefOf(key).heard = heard;
          return beliefs.beliefOptions(key)[0].f();
        };
        assert.ok(everyWay(begin) > 0);
      }
    }
  }
});

test("a commander whose god was wronged gives the order late, and it is heard of afterwards", () => {
  believes("general", "osiris");
  store.wrongGod("osiris", 60);
  const start = (self) => {
    now().q = [];
    callBattle({ me: 3, foe: 3, companies: [], place: "Kush", self, text: "Go.", done: () => {} });
    return now().q.pop();
  };
  assert.equal(start(true).cfg.lead - start(false).cfg.lead, 1); // he follows when the pharaoh is there
  const battle = start(false);
  assert.doesNotMatch(battle.text, /Osiris|hesitat/);
  battle.done(true);
  for (let month = 0; month < 3 && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  assert.match(now().q[0].text, /sixty.*Osiris/);
  beliefs.beliefOf("general").peace = 1;
  assert.equal(beliefs.commanderHesitates(), false);
});

test("everything that comes back can be played to every end", () => {
  const facts = {
    "belief-hesitated": [{ won: 1 }, { won: 0 }],
    "belief-kept": [{ key: "general" }, { key: "city5" }],
    "belief-held": [{ key: "general" }],
    "belief-heir": [{ how: "let" }, { how: "stop" }],
    "belief-quarrel": ["days", "medjay", "own"].map((how) => ({
      city: 5,
      how,
      own: "Neith",
      other: "Hathor",
    })),
    "belief-lamps": [{ god: "hathor" }, { god: "osiris" }],
  };
  for (const name in facts) {
    for (const more of facts[name]) {
      const begin = () => {
        newGame();
        Object.assign(now(), { q: [], grain: 90, gold: 40, turn: 9 });
        believes("general", "osiris");
        followings.banGod("osiris");
        const child = now().kids[1];
        Object.assign(child, { god: "osiris", age: 8, at: "home" });
        const key = more.key || "general";
        comeBackSurely(name, 1, { ...more, n: beliefs.nameOf(key), child: child.id });
        now().q = [];
        matterStore().month++;
        laterPassesMonth(false);
        return now().q.pop();
      };
      assert.ok(everyWay(begin) > 0, name);
    }
  }
});

test("the heir sings, and the great wife explains herself", () => {
  const begin = () => {
    newGame();
    Object.assign(now(), { q: [], grain: 90, gold: 40, turn: 9 });
    believes("queen", "hathor");
    const child = now().kids[1];
    child.age = 7;
    return heirSings(child);
  };
  let queen = 0;
  everyWay(
    begin,
    (scene) => (queen += scene.who === "queen" && /I was brought up with Hathor/.test(scene.text)),
  );
  assert.ok(queen);
  assert.equal(now().kids[1].god, "hathor");
});

test("two gods quarrel in one city, and the city never splits", () => {
  const begin = () => {
    newGame();
    Object.assign(now(), { q: [], grain: 90, gold: 40, turn: 9 });
    followings.shiftFollowers("hathor", 6, 60);
    store.cityBelief(6).quarrel = 65;
    return cityQuarrels(6);
  };
  assert.match(begin().text, /Osiris and Hathor/);
  assert.ok(everyWay(begin) > 0);
  assert.equal(now().cities.length, 9);
});

test("a quarrel grows while two gods are crowded, and calms when they aren't", () => {
  followings.shiftFollowers("hathor", 6, 70);
  for (let season = 0; season < 12; season++) {
    followings.shiftFollowers("hathor", 6, 5);
    followings.followingsPassSeason();
  }
  const { quarrel } = store.cityBelief(6);
  assert.ok(quarrel > 20, String(quarrel));
  followings.shiftFollowers("hathor", 6, -100);
  store.cityBelief(6).also = { hathor: 0, anubis: 0 };
  followings.followingsPassSeason();
  assert.ok(store.cityBelief(6).quarrel < quarrel);
});

test("a banned god loses the temple and not the people, and Amun can't be banned", () => {
  const before = followings.followersOf("horus", 7);
  followings.banGod("horus");
  assert.equal(godOf(7).g, "Amun");
  assert.ok(followings.isBanned("horus"));
  assert.ok(followings.followersOf("horus", 7) > before * 0.5);
  followings.banGod("amun");
  assert.ok(!followings.isBanned("amun"));
  followings.allowGod("horus");
  assert.ok(!followings.isBanned("horus"));
  assert.ok(
    everyWay(() => {
      newGame();
      now().q = [];
      return banOptions()[0].f();
    }) > 0,
  );
});

test("an older game gets all of this, and it can be saved", () => {
  delete now().belief;
  faithOf(5);
  for (let season = 0; season < 6; season++) {
    now().q = [];
    passSeason();
  }
  const { belief } = now();
  assert.deepEqual(JSON.parse(JSON.stringify(belief)), belief);
  assert.equal(followings.quarrelStep(5) <= 3, true);
  assert.ok(followings.whatTheyLove(5).length > 40);
});
