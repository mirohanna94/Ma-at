// Raiders who come to a canal that is being dug or to a mine, and the Medjay who stand guard there.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { makeGuildOf } from "../src/guilds/guilds.js";
import { armThem, desertRaidsPassSeason, whereToStand } from "../src/medjay/desert-raids.js";
import { guardsAt, haveSpears, medjayEat, sendGuards } from "../src/medjay/escorts.js";
import { talkWithChief } from "../src/medjay/scenes.js";
import { cityCrews } from "../src/rules/city-crews.js";
import { newChief } from "../src/rules/medjay.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { grainEaten, headcount } from "../src/rules/work.js";
import { roadBeingLaid } from "../src/roads/roads.js";

beforeEach(() => {
  newGame();
  newChief();
  const crew = cityCrews().find(({ city }) => city === 1);
  makeGuildOf(crew, "builders");
  crew.place = "works";
  state.roads = {
    list: [{ id: "edfu", done: 0.5, sand: 0, fields: 0, begun: 1, reign: 1, king: "Ramses" }],
    now: "edfu",
    led: 1,
  };
  Object.assign(state, { q: [], turn: 12, grain: 200, stone: 50, gold: 9 });
});

const everybody = () => headcount() + cityCrews().reduce((sum, { men }) => sum + men, 0);
const nobody = { works: 0, mine: 0, copper: 0 };
const pass = () => {
  state.turn++;
  state.q = [];
  desertRaidsPassSeason(nobody, false);
};
function untilSeen() {
  for (let i = 0; i < 200 && !state.medjay.threat; i++) {
    pass();
  }
  assert.equal(state.medjay.threat.place, "works");
  return state.q[0];
}

test("somebody sees them a season before, and an unguarded canal loses people and work", () => {
  const scene = untilSeen();
  assert.match(scene.text, /the canal behind Edfu/);
  const [people, done] = [everybody(), roadBeingLaid().done];
  pass();
  assert.ok(everybody() < people);
  assert.ok(roadBeingLaid().done < done);
  assert.match(state.q[0].text, /carry the water/);
});

test("Medjay who are sent there keep them away, and stay until they're called back", () => {
  const eaten = grainEaten();
  const scene = untilSeen();
  scene.opts.find(({ t }) => /Send Medjay/.test(t)).f();
  assert.ok(guardsAt("works"));
  assert.equal(grainEaten(), eaten + 1);
  assert.equal(medjayEat(), 2);
  // With bronze spears nobody at the canal ever dies.
  state.medjay.spears = 1e6;
  const people = everybody();
  for (let i = 0; i < 300; i++) {
    pass();
  }
  assert.equal(everybody(), people);
  whereToStand()[0]
    .f()
    .opts.find(({ t }) => /Bring your men back/.test(t))
    .f();
  assert.equal(guardsAt("works"), false);
});

test("far fewer Medjay die with spears from a smiths' guild", () => {
  const lost = (spears) => {
    let count = 0;
    for (let i = 0; i < 4000; i++) {
      Object.assign(state.medjay, { spears, L: 50, raided: -99, visits: {}, crime: 0 });
      sendGuards("works");
      pass();
      count += state.q.length;
      state.people = 20;
      state.short = 0;
    }
    return count;
  };
  const [plain, armed] = [lost(0), lost(4)];
  assert.ok(armed * 2.5 < plain, `${armed} ${plain}`);
});

test("only a guild of smiths can arm them, and it costs copper", () => {
  assert.equal(armThem().length, 0);
  makeGuildOf(
    cityCrews().find(({ guild }) => !guild),
    "smiths",
  );
  state.metals = { id: 0, loads: [], store: {}, heap: 0, arms: { men: 0, q: 0 } };
  assert.equal(armThem()[0].ok(), false);
  state.metals.arms.men = 2;
  assert.match(armThem()[0].sub, /lie ready/);
  state.metals = { id: 0, loads: [], store: {}, heap: 5, arms: { men: 0, q: 0 } };
  const [option] = armThem();
  assert.ok(option.ok());
  option.f();
  assert.equal(state.metals.heap, 3);
  assert.ok(haveSpears());
  assert.equal(armThem().length, 0);
});

test("everybody goes home when they are brought home, or when there's no grain", () => {
  const scene = untilSeen();
  scene.opts.find(({ t }) => /Bring everybody home/.test(t)).f();
  const people = everybody();
  pass();
  assert.equal(everybody(), people);
  sendGuards("mine");
  desertRaidsPassSeason(nobody, true);
  assert.equal(guardsAt("mine"), false);
  assert.ok(talkWithChief().opts.length <= 9);
});
