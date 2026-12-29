// The pharaoh's horses: they eat, breed and learn, their riders see enemies early, and everything that's said can be said.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setOut } from "../src/invasion/enemies.js";
import { chanceOfMarch } from "../src/invasion/march.js";
import { warnPharaoh } from "../src/invasion/warning.js";
import {
  addHorses,
  horsesPassSeason,
  ridersReady,
  scoutsSee,
  stable,
  stableStore,
} from "../src/horses/horses.js";
import {
  horsesOffered,
  horsesOrPeople,
  ridersAreReady,
  stableOption,
  stablePassesSeason,
  youngOnes,
} from "../src/horses/scenes.js";
import { watchOver } from "../src/rules/animal-attacks.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { matterStore } from "../src/matters/tools.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { passSeason } from "../src/rules/season.js";
import { caravansReturn } from "../src/rules/trade.js";
import { state } from "../src/rules/state.js";

Object.assign(chance, { begins: 1, goesOn: 1 });

function begin(more = {}) {
  newGame();
  Object.assign(state, { q: [], turn: 12, grain: 100, gold: 20, away: 0, training: 0.5 });
  state.kids = [{ id: 1, n: "Meryt", f: 1, age: 9, tr: [1, 1, 1, 1, 1], love: 50, fav: 50 }];
  Object.assign(state.at, { barracks: 2, border: 0 });
  Object.assign(stableStore(), { herd: 6, riders: 6, ...more });
}

function walk(scene, depth = 0) {
  assert.ok(findPerson(scene.who), "nobody is " + scene.who);
  for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub ?? "-"])]) {
    assert.ok(text && !/[{}]|undefined|\bking\b|camel/i.test(text), text);
  }
  if (depth < 4) {
    for (const option of scene.opts || []) {
      const before = JSON.stringify(state);
      const next = option.f();
      if (next?.text) {
        walk(next.who ? next : { ...next, who: scene.who }, depth + 1);
      }
      Object.assign(state, JSON.parse(before));
    }
  }
}

test("every scene about horses can be played to the end, and months later too", () => {
  for (const scene of [
    horsesOffered,
    horsesOrPeople,
    ridersAreReady,
    youngOnes,
    () => stableOption()[0].f(),
  ]) {
    begin({ young: 3, born: 8 });
    walk(scene());
  }
  for (const choice of [0, 1, 2]) {
    begin({ young: 3, born: 8 });
    youngOnes().opts[choice].f();
    state.later = JSON.parse(JSON.stringify(state.later));
    matterStore().month += 9;
    state.q = [];
    assert.ok(laterPassesMonth(false));
    walk(state.q.shift());
  }
});

test("only a fed stable grows, and hungry people come first or last, as the pharaoh says", () => {
  begin({ young: 0 });
  state.season = 2;
  horsesPassSeason(false);
  assert.equal(stable().young, 2);
  assert.equal(state.grain, 98);
  assert.equal(horsesPassSeason(true), "hunger");
  const [feed, share, eat] = horsesOrPeople().opts;
  share.f();
  assert.equal(stable().herd, 3);
  feed.f();
  assert.equal(stable().herd, 3);
  eat.f();
  assert.equal(stable().herd, 0);
  assert.deepEqual(stableOption(), []);
});

test("soldiers learn to ride, faster in a well trained army, and nobody does without soldiers", () => {
  begin({ riders: 0 });
  horsesPassSeason(false);
  const trained = stable().riders;
  begin({ riders: 0 });
  state.training = 0;
  horsesPassSeason(false);
  assert.ok(trained > stable().riders && stable().riders > 0);
  begin({ riders: 0 });
  Object.assign(state, { armies: undefined });
  state.at.barracks = 0;
  horsesPassSeason(false);
  assert.equal(ridersReady(), 0);
});

test("scouts see an enemy two seasons ahead, even when the spy lies", () => {
  let seen = 0;
  for (let i = 0; i < 30; i++) {
    begin({ herd: 9, riders: 9, duty: "scout" });
    state.pers.eyes = { ...state.pers.eyes, honest: 0 };
    state.towers = 0;
    const march = setOut();
    if (march?.seenBy === "riders") {
      seen++;
      assert.equal(march.at, state.turn + 2);
      warnPharaoh();
      walk(state.q.shift(), 3);
    }
  }
  assert.ok(seen > 20, String(seen));
  stableStore().duty = "border";
  assert.equal(scoutsSee(), false);
});

test("riders on the border keep enemies away, and riders at home keep lions away", () => {
  begin();
  Object.assign(state, { turn: 40, lastMarch: 0, sick: null });
  const before = chanceOfMarch();
  stableStore().duty = "border";
  assert.ok(chanceOfMarch() < before);
  state.at.barracks = 0;
  stableStore().duty = null;
  const alone = watchOver(0, 0);
  stableStore().duty = "home";
  assert.ok(watchOver(0, 0) > alone);
});

test("a caravan can bring horses, and the stable never holds more than there is room for", () => {
  begin({ herd: 0, riders: 0 });
  // Now and then a caravan is robbed, or brings more than was asked for.
  for (let i = 0; i < 60 && !stable().herd; i++) {
    state.caravan = { k: "horses", n: 4, t: 1, from: "gold" };
    caravansReturn();
  }
  assert.ok([4, 7].includes(stable().herd));
  addHorses(100);
  assert.equal(stable().herd, 24);
});

test("games without horses, and games saved before there were any, go on", () => {
  begin();
  delete state.horses;
  assert.equal(stable().herd, 0);
  stablePassesSeason(false);
  passSeason();
  assert.ok(state.horses);
});
