// The master masons of Memphis: lent by a friendly city, faster work, and a walk-off when Memphis turns.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { visitCity } from "../src/events/city-visits.js";
import { masonsAtWork, masonsPassSeason, MEMPHIS } from "../src/rules/masons.js";
import { goTo } from "./stay-helper.js";
import { newGame } from "../src/rules/new-game.js";
import { passSeason } from "../src/rules/season.js";
import { state } from "../src/rules/state.js";
import { workRate } from "../src/rules/work.js";

const memphis = () => state.cities[MEMPHIS];
const askFor = (city = MEMPHIS) => {
  Object.assign(state, { barge: 1, aud: 4 });
  state.cities[city].seen = null;
  const house = goTo(visitCity(city), "leader’s house");
  return house.opts.find((option) => option.t.includes("master masons"));
};
const choose = (words) =>
  state.q
    .at(-1)
    .opts.find((option) => option.t.includes(words))
    .f();

beforeEach(() => {
  newGame();
  state.q = [];
  state.site = { type: "temple", p: 0, c: 100, at: "qtan" };
  Object.assign(memphis(), { bond: 60, folk: 60, you: 60, stage: 0 });
});

test("a friendly Men-nefer lends its masons, and the building rises half as fast again", () => {
  const before = workRate("site");
  askFor().f();
  assert.ok(masonsAtWork());
  assert.ok(Math.abs(workRate("site") / before - 1.5) < 1e-9);
  assert.equal(askFor(), undefined);
});

test("only Men-nefer has them, and only while something is being built", () => {
  assert.equal(askFor(2), undefined);
  state.site = null;
  assert.equal(askFor(), undefined);
});

test("an unhappy Men-nefer says no", () => {
  memphis().bond = 30;
  assert.equal(askFor().f().mood, "hurt");
  assert.ok(!masonsAtWork());
});

test("when Men-nefer turns, the masons want to go home", () => {
  state.site.masons = 1;
  masonsPassSeason();
  assert.equal(state.q.length, 0);
  memphis().you = 10;
  masonsPassSeason();
  choose("Let them go");
  assert.ok(!masonsAtWork());
});

test("masons who are kept by force don't ask again", () => {
  state.site.masons = 1;
  memphis().you = 10;
  masonsPassSeason();
  choose("Nobody leaves");
  state.q = [];
  masonsPassSeason();
  assert.equal(state.q.length, 0);
  assert.ok(masonsAtWork());
});

test("they go home when the building is finished", () => {
  Object.assign(state.site, { masons: 1, p: 99.5 });
  state.stone = 20;
  state.at.site = 3;
  passSeason();
  assert.equal(state.built.at(-1).type, "temple");
  assert.ok(state.log.some((entry) => entry.t.includes("went home to Men-nefer")));
});

test("masons kept by force leave a message on the finished building", () => {
  Object.assign(state.site, { masons: 1, forced: 1, p: 99.5 });
  state.stone = 20;
  state.at.site = 3;
  passSeason();
  assert.equal(state.built.at(-1).grudge, 1);
});
