// Growing up as the pharaoh's son: nothing leaks into the reign or the saved game except who he became.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { CHILDHOOD_COURT, firstVisit } = await import("../src/events/as-a-child.js");
const { visit } = await import("../src/events/audiences.js");
const { beginChildhood, childhoodPerson, grownUp, growTo } = await import("../src/rules/childhood.js");
const { LAST_LESSON_AT, newGame, YEARS_TO_WAIT } = await import("../src/rules/new-game.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { savedGame } = await import("../src/rules/saving.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { passSeason } = await import("../src/rules/season.js");
const { canSailTo } = await import("../src/rules/time.js");
const { talkWithChild } = await import("../src/rules/heirs.js");
const { createCoach } = await import("../src/senet/coach.js");
const { crewPlacesNow, sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { newBattle, winner } = await import("../src/senet/rules.js");
const { accession, OVER_HIS_SHOULDER, SENET_LESSONS, yearsGoBy } = await import("../src/text/childhood.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

beforeEach(() => {
  dice = 7919;
  beginChildhood();
});

// Goes down every path of a scene.
function everyAnswer(scene, check, depth = 0) {
  check(scene);
  assert.ok(depth < 12, "goes on for ever: " + scene.text);
  for (const option of scene.opts || []) {
    const next = option.f();
    if (next) {
      everyAnswer({ who: scene.who, ...next }, check, depth + 1);
    }
  }
}

const saidWell = (scene) => {
  assert.ok(["pleased", "calm", "hurt", "afraid", "angry"].includes(scene.mood), scene.text);
  assert.doesNotMatch(scene.text, /undefined|\{|\bking\b/);
};

test("he can't be saved, and no visitors come while he learns", () => {
  for (let year = 0; year < 3; year++) {
    for (let season = 0; season < 3; season++) {
      followAdvice("vizier");
      passSeason();
      assert.equal(now().q.length, 0);
      assert.equal(savedGame(), null);
    }
  }
  assert.ok(now().log.every((entry) => /harvest/.test(entry.t)));
});

test("a year with any adviser never empties the store", () => {
  for (const who of ["vizier", "priest", "general", "governor"]) {
    for (let game = 0; game < 40; game++) {
      beginChildhood();
      followAdvice(who);
      passSeason();
      followAdvice("vizier");
      passSeason();
      followAdvice("vizier");
      passSeason();
      assert.ok(now().grain > 20, who + " left " + now().grain);
      assert.ok(!now().hungryYear);
    }
  }
});

test("a boy who sends every crew to one place still gets through the year, and his father has words for it", () => {
  for (const place of crewPlacesNow()) {
    beginChildhood();
    cityCrews().forEach((crew) => sendCrew(crew, place));
    for (let season = 0; season < 3; season++) {
      passSeason();
      assert.equal(now().q.length, 0);
    }
    assert.ok(now().grain > 0, place + " left nothing");
    assert.ok(!now().hungryYear);
  }
  for (const words of Object.values(OVER_HIS_SHOULDER)) {
    assert.doesNotMatch(words, /undefined|\{/);
  }
});

test("his father's game is won by the first piece home, and a battle still needs both", () => {
  const lesson = newBattle({ from: 17, needed: 1 });
  assert.deepEqual(lesson.at, [
    [18, 20],
    [17, 19],
  ]);
  lesson.off[0] = 1;
  assert.equal(winner(lesson), 0);
  const battle = newBattle({});
  battle.off[0] = 1;
  assert.equal(winner(battle), -1);
});

test("everybody at court has something to say to him", () => {
  for (const who of CHILDHOOD_COURT) {
    now().aud = 1;
    now().seen = {};
    const scene = visit(who);
    assert.equal(scene.who, who);
    everyAnswer(scene, saidWell);
    assert.equal(now().q.length, 0, "no matters wait for a child");
  }
});

test("he can sail to Memphis only, and every way through it ends at home", () => {
  Object.assign(now(), { aud: 1, barge: 1 });
  assert.deepEqual(
    now().cities.map((city, index) => canSailTo(index)),
    now().cities.map((city, index) => index === 1),
  );
  everyAnswer(firstVisit(), (scene) => {
    saidWell(scene);
    assert.ok(/^noble1$/.test(scene.who) || childhoodPerson(scene.who) || findPerson(scene.who), scene.who);
  });
  assert.equal(now().childhood.knows.mem, 1);
});

test("the reign begins with his name and his nature", () => {
  const { n: name } = now().childhood;
  now().childhood.lean = [-3, 0, 0, 0, 2];
  now().childhood.knows = { mem: 1 };
  growTo(17);
  const grown = grownUp();
  newGame(null, grown);
  const { king, childhood, year } = now();
  assert.equal(king.n, name);
  assert.equal(year, 1);
  assert.equal(childhood, undefined);
  assert.deepEqual(king.tr, grown.traits);
  assert.equal(now().q.length, 0, "nobody asks for anything on the first morning");
});

test("his father lives on for a different number of years each game, and the children fit his age", () => {
  const waited = new Set();
  for (let game = 0; game < 300; game++) {
    newGame();
    const { king, kids } = now();
    const years = king.age - LAST_LESSON_AT;
    waited.add(years);
    assert.equal(king.age - kids[0].age, 16);
    assert.ok(kids[1].age >= 0 && kids[1].age <= kids[0].age - 2);
    assert.ok(king.left >= 13, "he rules for " + king.left);
    for (const grewUp of [true, false]) {
      const { title, text } = accession(now(), grewUp);
      [title, ...text].forEach((line) => assert.doesNotMatch(line, /undefined|\d(?!\d* BC|\d)/));
    }
    assert.doesNotMatch(Object.values(yearsGoBy(years)).join(), /undefined/);
  }
  const [fewest, most] = YEARS_TO_WAIT;
  assert.deepEqual(
    [...waited].sort((a, b) => a - b),
    Array.from({ length: most - fewest + 1 }, (unused, index) => fewest + index),
  );
});

test("visits to a small child don't repeat until the rest has been heard", () => {
  newGame();
  for (const age of [0, 1, 2, 3, 4]) {
    now().kids[0].age = age;
    now().TK = {};
    const count = { 0: 1, 1: 2, 2: 2, 3: 4, 4: 4 }[age];
    const heard = new Set();
    for (let index = 0; index < count; index++) {
      const scene = talkWithChild(0);
      heard.add(scene.text);
      everyAnswer(scene, saidWell);
    }
    assert.equal(heard.size, count);
  }
});

test("each rule of senet is taught once", () => {
  const coach = createCoach(SENET_LESSONS);
  const heard = [];
  for (let turn = 0; turn < 40; turn++) {
    heard.push(coach.throwing({ at: [[[14, 16], [22, 26], [28], [29]][turn % 4], []] }));
    heard.push(coach.choosing([{ a: 14, to: 15, swap: turn % 2 === 1 }], (turn % 5) + 1));
  }
  const said = heard.filter(Boolean);
  assert.equal(said[0], SENET_LESSONS.throw);
  assert.equal(said[1], SENET_LESSONS.choose);
  assert.deepEqual([...said].sort(), Object.values(SENET_LESSONS).sort());
});
