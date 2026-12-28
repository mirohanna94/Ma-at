// Checks that a high priest who turns against the king does it in his own way.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { visit } = await import("../src/events/audiences.js");
const { turnedPriestActs, wayOfTurning } = await import("../src/rules/turned.js");
const { sendAwayOption } = await import("../src/rules/characters.js");
const { CHARACTERS } = await import("../src/text/characters.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function priestWhoTurned(kind, loyalty = 20) {
  Object.assign(now().pers.priest, { kind, age: 35 });
  Object.assign(now().fac.priests, { L: loyalty, plot: 0 });
}

beforeEach(() => {
  dice = 7919;
  newGame();
  Object.assign(now(), { q: [], gold: 20, grain: 60, aud: 3 });
  now().pers.eyes.honest = 1;
});

const choose = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no option with: " + words);
  return option.f();
};
const watchPriests = () => {
  now().seen = {};
  now().aud = 3;
  return choose(visit("eyes"), "Watch the priests");
};

test("only a priest who neither steals nor preaches plots", () => {
  for (const kind of Object.keys(CHARACTERS)) {
    newGame();
    now().q = [];
    priestWhoTurned(kind);
    const plots = wayOfTurning("priests") === "plots";
    passSeason();
    assert.equal(now().fac.priests.plot > 0, plots, kind);
  }
  assert.equal(wayOfTurning("army"), "plots");
});

test("a slimy priest steals once he has turned, and leaves a sign", () => {
  priestWhoTurned("slimy", 60);
  turnedPriestActs();
  assert.equal(now().gold, 20);
  priestWhoTurned("slimy");
  const before = now().log.length;
  turnedPriestActs();
  assert.equal(now().gold, 18);
  assert.equal(now().log.length, before + 1);
});

test("a thief never takes more gold than there is", () => {
  priestWhoTurned("slimy");
  now().gold = 1;
  turnedPriestActs();
  turnedPriestActs();
  assert.equal(now().gold, 0);
  assert.equal(now().pers.priest.taken, 1);
});

test("the spy finds the gold, and the king can take it back", () => {
  priestWhoTurned("slimy");
  turnedPriestActs();
  turnedPriestActs();
  const found = watchPriests();
  assert.match(found.text, /4 gold/);
  choose(found, "quietly");
  assert.equal(now().gold, 20);
  turnedPriestActs();
  assert.equal(now().gold, 20, "he lies low for a while");
  now().turn += 4;
  turnedPriestActs();
  assert.equal(now().gold, 18);
});

test("letting him keep the gold wins him back for now", () => {
  priestWhoTurned("slimy", 30);
  turnedPriestActs();
  choose(watchPriests(), "Let him keep it");
  assert.ok(now().fac.priests.L > 42);
  assert.equal(now().gold, 19);
});

test("putting a caught thief to death isn't a false charge", () => {
  priestWhoTurned("slimy");
  turnedPriestActs();
  watchPriests();
  choose(choose(sendAwayOption("priest").f(), "end it"), "next one");
  assert.ok(!now().deeds.some((deed) => deed.k === "false"));
  assert.ok(!now().pers.priest.caught);
});

test("a devout priest turns the crowd once a year, and the king can answer", () => {
  for (const words of ["Fill the god", "carry the boat", "Let him talk"]) {
    priestWhoTurned("believer");
    now().q = [];
    const before = now().cities.map((city) => city.you);
    now().season = 1;
    turnedPriestActs();
    assert.equal(now().q.length, 0);
    now().season = 0;
    turnedPriestActs();
    assert.ok(now().cities.every((city, index) => city.you < before[index] || city.you === 0));
    assert.equal(now().q.length, 1);
    assert.ok(choose(now().q[0], words).text);
  }
  assert.match(watchPriests().text, /geese/);
});

test("games saved before characters existed still plot", () => {
  priestWhoTurned(undefined);
  passSeason();
  assert.ok(now().fac.priests.plot > 0);
});
