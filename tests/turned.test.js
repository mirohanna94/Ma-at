// Checks that a high priest who turns against the king does it in his own way.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { visit } = await import("../src/events/audiences.js");
const { turnedPriestActs, waysToTurn, willPlot } = await import("../src/rules/turned.js");
const { sendAwayOption } = await import("../src/rules/characters.js");
const { kindFrom, lineFor, slidersOf } = await import("../src/rules/sliders.js");
const say = await import("../src/text/turned.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const THIEF = [2, 1, 2, 3, 3];
const PREACHER = [1, 1, 0, 1, 1];
const random = Math.random;

const everySlider = () =>
  Array.from({ length: 1024 }, (_, mix) => [0, 1, 2, 3, 4].map((place) => (mix >> (place * 2)) & 3));

function priestWhoTurned(tr, loyalty = 20) {
  now().pers.priest = { tr, kind: "slimy", honest: 0.5, greed: 0.5, age: 35 };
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

test("a priest turns in the ways that fit his sliders, and there can be more than one", () => {
  const ways = (...tr) => waysToTurn({ tr }).join(" ");
  assert.equal(ways(2, 1, 2, 3, 3), "steals");
  assert.equal(ways(1, 1, 0, 1, 1), "preaches");
  assert.equal(ways(1, 1, 0, 3, 2), "steals preaches plots");
  assert.equal(ways(0, 3, 3, 0, 1), "plots");
  assert.equal(ways(2, 0, 2, 1, 1), "leaves");
  assert.equal(ways(3, 1, 0, 1, 1), "leaves", "too timid to face the crowd");
});

test("only a priest who would plot lets a plot grow", () => {
  for (const tr of everySlider()) {
    if (random() < 0.9) {
      continue;
    }
    newGame();
    now().q = [];
    priestWhoTurned(tr);
    passSeason();
    assert.equal(now().fac.priests.plot > 0, waysToTurn({ tr }).includes("plots"), String(tr));
  }
  assert.ok(willPlot("army"));
});

test("all 1,024 mixes have something to do and something to say", () => {
  for (const tr of everySlider()) {
    const person = { tr };
    assert.ok(waysToTurn(person).length);
    for (const lines of [say.ASKS_TO_GO, say.THIEF_SHAMED, say.SERMONS.first, say.PREACHER_WATCHED]) {
      assert.ok(lineFor(person, lines), String(tr));
    }
    assert.ok(kindFrom(tr));
  }
});

test("the furthest slider picks the words, and nobody else's end is used", () => {
  const lines = { any: "any", devout: "devout", grasping: "grasping", timid: "timid" };
  assert.equal(lineFor({ tr: [1, 1, 1, 3, 1] }, lines), "grasping");
  assert.equal(lineFor({ tr: [1, 1, 0, 2, 1] }, lines), "devout");
  assert.equal(lineFor({ tr: [1, 1, 2, 1, 1] }, lines), "any");
});

test("a priest who has had enough asks to go, and goes in peace", () => {
  priestWhoTurned([2, 0, 2, 1, 1]);
  turnedPriestActs();
  const scene = now().q[0];
  assert.equal(scene.who, "priest");
  const asked = choose(scene, "What have I done");
  assert.ok(asked.opts.some((option) => option.t.includes("Go home")));
  const before = now().pers.priest;
  choose(choose(asked, "Go home"), "I wish you well");
  assert.notEqual(now().pers.priest, before);
  now().q = [];
  priestWhoTurned([2, 0, 2, 1, 1]);
  turnedPriestActs();
  now().fac.priests.L = 20;
  turnedPriestActs();
  assert.equal(now().q.length, 1, "he doesn't ask every season");
});

test("a slimy priest steals once he has turned, and leaves a sign", () => {
  priestWhoTurned(THIEF, 60);
  turnedPriestActs();
  assert.equal(now().gold, 20);
  priestWhoTurned(THIEF);
  const before = now().log.length;
  turnedPriestActs();
  assert.equal(now().gold, 18);
  assert.equal(now().log.length, before + 1);
});

test("a thief never takes more gold than there is", () => {
  priestWhoTurned(THIEF);
  now().gold = 1;
  turnedPriestActs();
  turnedPriestActs();
  assert.equal(now().gold, 0);
  assert.equal(now().pers.priest.taken, 1);
});

test("the spy finds the gold, and the king can take it back", () => {
  priestWhoTurned(THIEF);
  turnedPriestActs();
  turnedPriestActs();
  const found = watchPriests();
  assert.match(found.text, /40 deben of your gold/);
  choose(found, "quietly");
  assert.equal(now().gold, 20);
  turnedPriestActs();
  assert.equal(now().gold, 20, "he lies low for a while");
  now().turn += 4;
  turnedPriestActs();
  assert.equal(now().gold, 18);
});

test("letting him keep the gold wins him back for now", () => {
  priestWhoTurned(THIEF, 30);
  turnedPriestActs();
  choose(watchPriests(), "Let him keep it");
  assert.ok(now().fac.priests.L > 42);
  assert.equal(now().gold, 19);
});

test("putting a caught thief to death isn't a false charge", () => {
  priestWhoTurned(THIEF);
  turnedPriestActs();
  watchPriests();
  choose(choose(choose(sendAwayOption("priest").f(), "done nothing wrong"), "put to death"), "next one");
  assert.ok(!now().deeds.some((deed) => deed.k === "false"));
  assert.ok(!now().pers.priest.caught);
});

test("a devout priest turns the crowd once a year, and the king can answer", () => {
  for (const words of ["Fill the god", "carry the god", "Let him say"]) {
    priestWhoTurned(PREACHER);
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
  assert.match(watchPriests().text, /speech/);
});

test("people in games saved before sliders get some that fit them", () => {
  assert.deepEqual(slidersOf({ kind: "slimy", honest: 0.1, greed: 0.9 }), [1, 1, 1, 3, 3]);
  assert.deepEqual(slidersOf({ honest: 0.95, greed: 0.1 }), [1, 1, 2, 0, 0]);
  now().pers.priest = { honest: 0.5, greed: 0.5 };
  now().fac.priests.L = 20;
  passSeason();
  assert.equal(now().pers.priest.tr.length, 5);
});
