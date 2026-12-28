// Checks that a child can bring a cat home, that it gets into things, and that it is buried.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { growChildren } from "./older-children.js";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { catPassesSeason } = await import("../src/rules/cat.js");
const { chance } = await import("../src/rules/later.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function untilAScene() {
  now().q = [];
  for (let season = 0; season < 100 && !now().q.length; season++) {
    catPassesSeason();
  }
  return now().q[0];
}

beforeEach(() => {
  dice = 7919;
  newGame();
  growChildren(now());
  now().gold = 10;
});

test("a cat comes home, lives there, and is buried like a prince", () => {
  untilAScene().opts[0].f();
  const { n: name, kid } = now().cat;
  const child = now().kids.find((item) => item.id === kid);
  const scene = untilAScene();
  assert.ok(now().log.filter((entry) => entry.t.includes(name)).length > 2);
  assert.ok(!now().log.some((entry) => /\{/.test(entry.t)));
  assert.equal(now().cat, null);
  const books = child.book.length;
  const { love } = child;
  let next = scene.opts[0].f();
  while (next.opts) {
    next.opts.forEach((option) => assert.doesNotMatch(option.t, /\{/));
    next = next.opts[0].f();
    assert.doesNotMatch(next.text, /\{/);
  }
  assert.equal(now().gold, 8);
  assert.notEqual(child.love, love);
  assert.equal(child.book.length, books + 1);
});

test("a cat buried by the wall is called by its name, and the child speaks of it months later", () => {
  untilAScene().opts[0].f();
  const { n: name } = now().cat;
  let next = untilAScene().opts[0].f();
  while (next.opts.length < 3) {
    next = next.opts[0].f();
  }
  const { text } = next.opts[1].f();
  assert.ok(text.includes(name));
  assert.deepEqual(now().later.due[0].facts.cat, name);
});

test("a child who is told no doesn't ask again this reign", () => {
  untilAScene().opts[2].f().opts[1].f();
  assert.ok(!now().cat);
  assert.equal(untilAScene(), undefined);
});

test("two children who are unlike each other take the death differently, and are changed by the answer", () => {
  untilAScene().opts[0].f();
  const [timid, doubting] = now().kids;
  timid.tr = [2, 0, 1, 1, 1];
  doubting.tr = [1, 0, 2, 1, 1];
  timid.age = doubting.age = 8;
  now().king.tr[1] = 3;
  untilAScene();
  const scenes = now().q;
  assert.equal(scenes.length, 2);
  assert.notEqual(scenes[0].text, scenes[1].text);
  const { opts } = scenes.find((scene) => scene.who === "kid0");
  assert.doesNotMatch(opts[2].f().text, /\{/);
  assert.equal(timid.tr[0], 3);
});

test("only a pharaoh who has lost his faith says that nobody knows what comes after", () => {
  untilAScene().opts[0].f();
  const cat = now().cat;
  const answersWithDoubtAt = (doubt) => {
    now().cat = { ...cat, age: cat.last };
    now().q = [];
    now().king.tr[2] = doubt;
    catPassesSeason();
    return now()
      .q[0].opts.map((option) => option.t)
      .join(" ");
  };
  assert.match(answersWithDoubtAt(3), /nobody knows.*The high priests would tell you/);
  assert.doesNotMatch(answersWithDoubtAt(0), /nobody knows/);
  assert.match(answersWithDoubtAt(0), /Osiris/);
});
