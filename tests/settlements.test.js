// Checks the towns that come up by themselves: when they grow, when they empty, and what their people ask for at court.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DITCHES_MINDED, SETTLEMENT_SPOTS } from "../src/map/settlement-spots.js";
import { newGame } from "../src/rules/new-game.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { landMemory, landPassesSeason, MOST_DITCHES } from "../src/rules/land.js";
import { livingSettlements, MOST_SETTLED, settlements } from "../src/rules/settlements.js";
import { state } from "../src/rules/state.js";
import { matterStore } from "../src/matters/tools.js";
import { chooseVisit, settlementVisit } from "../src/events/settlement-visitors.js";
import { withQuestions } from "../src/rules/questions.js";
import { SETTLEMENT_VISITS, SETTLEMENTS } from "../src/text/settlements.js";

const models = readFileSync(new URL("../src/art/settlement-models.js", import.meta.url), "utf8");

function passSeasons(count, content) {
  for (let i = 0; i < count; i++) {
    state.flood = "fair";
    for (const city of state.cities) {
      city.folk = city.you = content;
    }
    landPassesSeason({ ...state.at, delta: 6, middle: 4, thebes: 5 });
    state.season = (state.season + 1) % 3;
    state.turn++;
  }
}

test("every town has a place on the map with room for its houses, and nobody lives there at first", () => {
  newGame();
  assert.deepEqual(Object.keys(SETTLEMENT_SPOTS).sort(), Object.keys(SETTLEMENTS).sort());
  for (const id in SETTLEMENT_SPOTS) {
    assert.ok(
      SETTLEMENT_SPOTS[id].houses.length >= MOST_SETTLED - 2,
      id + " " + SETTLEMENT_SPOTS[id].houses.length,
    );
  }
  assert.equal(DITCHES_MINDED, MOST_DITCHES);
  assert.equal(livingSettlements().length, 0);
});

test("towns come one at a time while Egypt thrives, and empty when it doesn't", () => {
  newGame();
  let before = 0;
  for (let i = 0; i < 45; i++) {
    passSeasons(1, 72);
    assert.ok(livingSettlements().length <= before + 1, "never two at once");
    before = livingSettlements().length;
  }
  assert.equal(before, 8);
  assert.ok(Object.values(settlements()).every((town) => town.size > 10 && town.landmark));
  passSeasons(25, 25);
  assert.equal(livingSettlements().length, 0);
});

test("nobody settles where the fields lie empty or the people are unhappy", () => {
  newGame();
  passSeasons(30, 45);
  assert.equal(livingSettlements().length, 0);
});

test("a game saved before there were such towns gets them later", () => {
  newGame();
  delete landMemory().settlements;
  passSeasons(12, 70);
  assert.ok(livingSettlements().length > 0);
});

for (const key in SETTLEMENT_VISITS) {
  test(`somebody comes to court about "${key}", and is heard of again`, () => {
    chance.begins = chance.goesOn = 1;
    const visit = SETTLEMENT_VISITS[key];
    const answers = visit.opts ? visit.opts.length : 2;
    for (let answer = 0; answer < answers; answer++) {
      newGame();
      passSeasons(36, 72);
      Object.assign(state, { q: [], gold: 9, grain: 60, wine: 5, stone: 20, aud: 4 });
      const town = visit.town ?? "ombos";
      const scene = withQuestions(settlementVisit(key, town));
      assert.match(findPerson(scene.who).r, new RegExp(SETTLEMENTS[town].n));
      const [question, ...others] = scene.opts;
      assert.ok(question.f().opts.length === scene.opts.length - 1, "asking doesn't end it");
      const people = state.cities.map((city) => city.folk);
      const stores = [state.gold, state.grain, state.wine, state.stone].join();
      const reply = others.slice(visit.asks.length - 1)[answer].f();
      const texts = [scene.text, reply.text];
      const changed = [state.gold, state.grain, state.wine, state.stone].join() !== stores;
      const given = !!visit.give && answer === 0;
      assert.equal(changed, given, "only a gift costs anything");
      assert.equal(
        state.cities.some((city, index) => city.folk > people[index]),
        given,
        "only a gift pleases the common people",
      );
      assert.ok(state.cities.every((city, index) => city.folk >= people[index]));
      if (visit.opts?.[answer].built) {
        assert.equal(settlements()[town].built, visit.opts[answer].built);
        assert.ok(models.includes(`\n  ${settlements()[town].built}: `), "there is a model of it");
      }
      if (visit.opts || given) {
        state.q = [];
        matterStore().month += 12;
        laterPassesMonth(false);
        assert.equal(state.q.length, 1);
        assert.ok(findPerson(state.q[0].who));
        texts.push(state.q[0].text);
      }
      for (const text of texts) {
        assert.ok(text && !/[{}]|\bking\b|camel/i.test(text), text);
      }
    }
  });
}

test("a town only says what fits it, and never the same thing twice", () => {
  newGame();
  passSeasons(40, 72);
  const said = [];
  for (let visit = chooseVisit(); visit; visit = chooseVisit()) {
    const only = SETTLEMENT_VISITS[visit.key].town;
    assert.ok(!only || only === visit.town);
    settlementVisit(visit.key, visit.town);
    said.push(visit.key + visit.town);
  }
  assert.equal(new Set(said).size, said.length);
});
