// Wine: each harvest keeps its label, ages and goes to whoever it's for, and the scenes that follow, months later too.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const wine = await import("../src/rules/wine.js");
const { winePassesSeason } = await import("../src/rules/wine-season.js");
const scenes = await import("../src/events/wine.js");
const { nameOfLot } = await import("../src/text/wine.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
const { matterStore } = await import("../src/matters/tools.js");
await import("../src/events/coming-back.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

function start(amount = 0) {
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], grain: 100, gold: 6, dust: 0, log: [], wine: amount, year: 5, season: 1 });
}
const total = () => wine.countCellar().reduce((sum, { left }) => sum + left, 0);

test("the jars always add up to the wine in the store, whatever else takes or brings some", () => {
  start(2);
  assert.equal(nameOfLot(wine.countCellar()[0]), "no label");
  const lot = wine.pressWine(4);
  assert.match(nameOfLot(lot), /^Year 5 of /);
  assert.equal(now().wine, 6);
  now().wine -= 3;
  assert.equal(total(), 3);
  now().wine += 0.5;
  assert.equal(total(), 3.5);
  now().wine = 0;
  assert.equal(total(), 0);
});

test("the plainest wine is drunk first, and only good wine lasts", () => {
  start();
  Object.assign(wine.pressWine(2), { q: 3, said: 3 });
  Object.assign(wine.pressWine(2), { q: 1, said: 1 });
  now().wine -= 1;
  wine.countCellar();
  assert.deepEqual(
    wine.cellar().lots.map(({ q, left }) => [q, left]),
    [
      [3, 2],
      [1, 1],
    ],
  );
  now().year += 5;
  assert.equal(wine.wineTurns().length, 1);
  assert.equal(now().wine, 2);
  now().year += 40;
  assert.equal(wine.wineTurns().length, 0);
});

test("wine goes to whoever it's for, and the palace always keeps some", () => {
  for (const goal of wine.WHO_DRINKS) {
    start();
    Object.assign(wine.pressWine(6), { q: 2, said: 2 });
    Object.assign(wine.cellar(), { goes: goal, quiet: 999, labelled: 1 });
    const gold = now().gold + now().dust;
    for (let season = 0; season < 6; season++) {
      winePassesSeason();
    }
    assert.equal(now().wine, goal === "cellar" ? 6 : 3, goal);
    assert.equal(now().gold + now().dust > gold, goal === "abroad", goal);
  }
});

test("a label that promises more sells for more, and so does old wine", () => {
  start();
  const lot = Object.assign(wine.pressWine(1), { q: 1, said: 1 });
  const honest = wine.goldFor(lot);
  assert.ok(wine.goldFor({ ...lot, said: 3 }) > honest);
  now().year += 10;
  assert.ok(wine.goldFor(lot) > honest);
});

test("after a harvest the vintner asks what to write", () => {
  start();
  Object.assign(now(), { season: 2 });
  now().at.vines = now().planted.vines = 2;
  passSeason();
  assert.equal(now().season, 0);
  assert.ok(now().q.some(({ text }) => /scribe standing in my yard/.test(text)));
  assert.ok(now().log.some(({ t }) => /The vineyards gave \d+ jars of/.test(t)));
});

const lotOf = (q, more) => Object.assign(wine.pressWine(5), { q, said: q }, more).id;
const child = () => now().kids[0];
const SCENES = {
  thin: () => scenes.whatToWrite(lotOf(1)),
  good: () => scenes.whatToWrite(lotOf(2)),
  best: () => scenes.whatToWrite(lotOf(3)),
  birth: () => scenes.jarFromYourBirth(lotOf(2), child()),
  before: () => scenes.jarsFromBefore(lotOf(3, { by: "Amenemope", reign: 0 })),
  air: () => scenes.airInTheVatRoom(lotOf(2)),
};

// Plays the scene, and whatever comes back from it later.
function follow(begin, path, check) {
  start(1);
  dice = 77;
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

test("every way through every scene about wine can be played, months later too", () => {
  const seen = new Set();
  const check = ({ who, text, opts = [] }) => {
    for (const words of [text, ...opts.flatMap(({ t, sub }) => [t, sub || ""])]) {
      assert.doesNotMatch(words, /\{|undefined|NaN/);
      assert.doesNotMatch(inUnits(words), /\d (grain|gold|wine)/);
    }
    assert.ok(["queen"].includes(who) || who.startsWith("kid") || findPerson(who), who);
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
  assert.ok(seen.size >= 45, String(seen.size));
});

test("saves from before the jars were labelled go on", () => {
  start(7);
  delete now().cellar;
  now().season = 0;
  passSeason();
  assert.equal(total(), now().wine);
});
