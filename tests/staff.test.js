// Checks that the palace staff follow the mood of the cities their families live in.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const staff = await import("../src/rules/staff.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { STAFF } = await import("../src/text/staff.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const jobs = Object.keys(STAFF);

function seasonsWithCitiesAt(feeling, seasons = 12) {
  for (let season = 0; season < seasons; season++) {
    now().cities.forEach((city) => Object.assign(city, { folk: feeling, you: feeling }));
    now().turn++;
    staff.staffPassSeason();
  }
}

beforeEach(() => {
  dice = 7919;
  newGame();
  now().q = [];
  now().grain = 50;
});

test("each servant has a name, a picture and a different home", () => {
  staff.staffPassSeason();
  const homes = jobs.map((job) => {
    const person = findPerson("staff" + job);
    assert.ok(person.n && person.r && person.look);
    return now().staff[job].home;
  });
  assert.equal(new Set(homes).size, jobs.length);
});

test("angry cities turn the staff cold, and content ones warm them", () => {
  seasonsWithCitiesAt(10);
  assert.ok(jobs.every(staff.isCold));
  seasonsWithCitiesAt(90);
  assert.ok(jobs.every(staff.isWarm));
});

test("only the servant whose city is angry turns cold", () => {
  seasonsWithCitiesAt(50, 1);
  const { home } = now().staff.cook;
  for (let season = 0; season < 12; season++) {
    now().cities.forEach((city, index) => (city.folk = city.you = index === home ? 10 : 55));
    staff.staffPassSeason();
  }
  assert.deepEqual(jobs.filter(staff.isCold), ["cook"]);
});

test("servants worry aloud when home is in trouble, and bread helps", () => {
  seasonsWithCitiesAt(10);
  const scene = now().q.find((item) => item.who.startsWith("staff"));
  assert.doesNotMatch(scene.text, /\{/);
  const servant = now().staff[scene.who.slice(5)];
  const before = servant.L;
  assert.doesNotMatch(scene.opts[1].f().text, /\{/);
  assert.ok(servant.L > before);
  assert.equal(now().grain, 40);
});

test("warm servants give a plot away, and cold ones let it grow", () => {
  now().fac.priests.plot = 70;
  seasonsWithCitiesAt(90);
  assert.equal(now().fac.priests.exposed, 1);
  seasonsWithCitiesAt(10); // long enough for all of them to turn cold
  now().fac.priests.exposed = 0;
  now().fac.priests.plot = 70;
  seasonsWithCitiesAt(10);
  assert.equal(now().fac.priests.exposed, 0);
  assert.ok(now().fac.priests.plot > 70);
});

test("killing the kitchen brings a new cook and frightens the rest", () => {
  seasonsWithCitiesAt(60);
  const { cook, door } = structuredClone(now().staff);
  staff.kitchenKilled();
  assert.notEqual(now().staff.cook.n, cook.n);
  assert.ok(now().staff.door.L < door.L);
});
