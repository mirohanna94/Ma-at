// Wild animals that attack people: who is safe from them, what everybody says, and what each answer does.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addCompany } from "../src/army/companies.js";
import {
  animalsCome,
  animalsPassSeason,
  beastsNow,
  beastStore,
  watchOver,
} from "../src/rules/animal-attacks.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { state } from "../src/rules/state.js";
import { CITY_SPOTS } from "../src/map/geography.js";
import { COURT } from "../src/text/people.js";

const ATTACKS = [
  { kind: "crocodile", place: "delta" },
  { kind: "hippo", place: "middle" },
  { kind: "hyena", place: "thebes" },
  { kind: "mine", place: "mine" },
  { kind: "walls", place: "city", city: 3 },
];

function begin(soldiers = 0) {
  newGame();
  Object.assign(state, { q: [], turn: 12, gold: 20, away: 0 });
  Object.assign(state.at, { barracks: soldiers, border: 0, mine: 1 });
  state.news = [];
}

function check(scene) {
  assert.ok(
    COURT[scene.who] || findPerson(scene.who) || /^noble[0-8]$/.test(scene.who),
    "nobody is " + scene.who,
  );
  for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub ?? "-"])]) {
    assert.ok(text && !/[{}]|undefined|\bking\b|camel/i.test(text), text);
  }
  return scene;
}

test("without soldiers people die, and the city's leader comes with every kind of attack", () => {
  for (const attack of ATTACKS) {
    for (const again of [0, 1]) {
      begin();
      if (again) {
        beastStore().came[attack.kind] = 1;
      }
      animalsCome(attack);
      assert.ok(beastsNow().alone && !beastsNow().met);
      const scene = check(state.q.shift());
      const asked = check(scene.opts[0].f());
      assert.equal(asked.opts.length, 4);
      for (const answer of [...asked.opts]) {
        if (!answer.ok || answer.ok()) {
          check(answer.f());
        }
      }
    }
  }
});

test("three hundred men in the barracks keep all of Egypt safe, but not while they are abroad", () => {
  begin(4);
  for (const attack of ATTACKS) {
    animalsCome(attack);
    assert.ok(beastsNow().met);
  }
  assert.equal(state.q.length, 0);
  state.away = 1;
  assert.equal(watchOver(0, 0), 0);
});

test("one company makes its own city safe, and the next city a little safer", () => {
  begin();
  addCompany("spear", 3);
  assert.equal(watchOver(CITY_SPOTS[3].x, 3), 1);
  const next = watchOver(CITY_SPOTS[2].x, 2);
  assert.ok(next > 0 && next < 1);
  assert.equal(watchOver(CITY_SPOTS[5].x, 5), 0);
});

test("they get bolder in every season without soldiers, and shyer with them", () => {
  begin();
  state.turn = 1;
  animalsPassSeason();
  const alone = beastStore().bold;
  assert.ok(alone > 0);
  state.at.barracks = 4;
  animalsPassSeason();
  assert.ok(beastStore().bold < alone);
});

test("soldiers can only be sent if there are any, and they drive the animals off at once", () => {
  begin();
  animalsCome(ATTACKS[4]);
  const send = state.q[0].opts.find(({ t }) => t.includes("send soldiers"));
  assert.equal(send.ok(), false);
  state.at.barracks = 1;
  assert.equal(send.ok(), true);
  send.f();
  assert.equal(beastsNow().met, 1);
});

test("a game saved before the animals came goes on", () => {
  begin();
  delete state.beasts;
  assert.equal(beastsNow(), null);
  animalsPassSeason();
  assert.equal(beastsNow()?.kind ?? null, state.beasts.now?.kind ?? null);
});
