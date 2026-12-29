// Linen: who weaves it, who it's for, and the scenes that follow, months later too.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { metalsMove } = await import("../src/rules/metals.js");
const linen = await import("../src/rules/linen.js");
const { linenPassesSeason } = await import("../src/rules/linen-season.js");
const scenes = await import("../src/events/linen.js");
const { FIRST } = await import("../src/text/linen.js");
const { shopSkill } = await import("../src/rules/workshops.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
const { matterStore } = await import("../src/matters/tools.js");
await import("../src/events/coming-back.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const SAIS = 5;
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start() {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], grain: 100, gold: 6, dust: 0, log: [], linen: 0 });
  now().guilds.list = []; // nobody else needs any
  makeGuildOf(crewFrom(SAIS), "weavers");
}
const months = (count) => Array.from({ length: count }, metalsMove);

test("Sais weaves the best linen, it goes to the palace by felucca, and the weaver asks who it's for", () => {
  start();
  const crew = crewFrom(SAIS);
  assert.equal(shopSkill(crew, "looms"), "best");
  sendCrew(crew, "looms");
  linenPassesSeason();
  const [load] = linen.linenOnTheWay();
  assert.deepEqual([load.to, load.n, load.by], ["palace", 3, "felucca"]);
  months(4);
  assert.equal(now().linen, 3);
  assert.equal(now().q.length, 0);
  linenPassesSeason();
  assert.equal(now().q.length, 1);
  now()
    .q[0].opts.find(({ t }) => t === FIRST.dead)
    .f();
  assert.equal(linen.linenGoesTo(), "dead");
});

test("what isn't kept back goes to whoever it's for", () => {
  start();
  sendCrew(crewFrom(SAIS), "looms");
  now().linen = 5;
  linenPassesSeason();
  assert.equal(now().linen, 5, "the palace has room for it");
  linen.sendLinenTo("abroad");
  linenPassesSeason();
  assert.deepEqual([now().linen, now().gold, now().dust], [2, 7, 0.8]);
  now().linen = 5;
  linen.sendLinenTo("dead");
  linenPassesSeason();
  assert.deepEqual([now().linen, now().weaving.given], [2, 3]);
});

test("barley in the flax fields means half as much linen for a year", () => {
  start();
  const crew = crewFrom(SAIS);
  sendCrew(crew, "looms");
  scenes.barleyOrFlax(SAIS).opts[0].f();
  assert.equal(linen.linenMade(crew), 1.5);
  now().turn += 4;
  assert.equal(linen.linenMade(crew), 3);
});

test("the head weaver is the same woman each time, until somebody else gets her post", () => {
  start();
  const name = (scene) => findPerson(scene.who).n;
  const first = name(scenes.firstCloth(SAIS, linen.sendLinenTo));
  assert.equal(name(scenes.firstCloth(SAIS, linen.sendLinenTo)), first);
  const accused = scenes.wrappedInASail(SAIS, "weaver").opts[1].f();
  assert.equal(name(accused), first);
  accused.opts[1].f();
  assert.equal(now().weaving.head, undefined);
});

test("older saves, and games where nobody weaves, go on as before", () => {
  start();
  delete now().weaving;
  now().season = 0;
  passSeason();
  assert.equal(now().weaving, undefined);
});

const SCENES = {
  first: () => scenes.firstCloth(SAIS, linen.sendLinenTo),
  embalmer: () => scenes.wrappedInASail(SAIS, "embalmer"),
  weaver: () => scenes.wrappedInASail(SAIS, "weaver"),
  son: () => scenes.wrappedInASail(SAIS, "son"),
  honest: () => scenes.shipFromByblos(true),
  cheat: () => scenes.shipFromByblos(false),
  flax: () => scenes.barleyOrFlax(SAIS),
};

// Plays the scene, and whatever comes back from it later.
function follow(begin, path, check, luck) {
  start();
  dice = luck;
  now().linen = 5;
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

test("every way through every scene about linen can be played, months later too", () => {
  const seen = new Set();
  const check = ({ who, text, opts = [] }) => {
    for (const words of [text, ...opts.flatMap(({ t, sub }) => [t, sub || ""])]) {
      assert.doesNotMatch(words, /\{|undefined|NaN/);
      assert.doesNotMatch(inUnits(words), /\d (grain|gold|linen|cedar)/);
    }
    assert.ok(who === "scribe" || findPerson(who), who);
    seen.add(text.slice(0, 60));
  };
  for (const begin of Object.values(SCENES)) {
    for (const luck of [5, 77, 4242]) {
      const paths = [[]];
      while (paths.length) {
        const path = paths.pop();
        const open = follow(begin, path, check, luck);
        if (open && path.length < 6) {
          for (let i = 0; i < open; i++) {
            paths.push([...path, i]);
          }
        }
      }
    }
  }
  assert.ok(seen.size >= 75, String(seen.size));
});
