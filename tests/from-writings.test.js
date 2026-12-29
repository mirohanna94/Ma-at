// The stories that begin from ancient writings: every path can be played, fits a phone, and is heard of again.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canTell,
  STORIES,
  storyOnTheRiver,
  tell,
  TRIALS,
  untoldTrials,
} from "../src/events/from-writings.js";
import { matterStore } from "../src/matters/tools.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { state } from "../src/rules/state.js";
import { COURT } from "../src/text/people.js";

chance.begins = chance.goesOn = 1;

function begin() {
  newGame();
  Object.assign(state, { q: [], gold: 20, stone: 20, grain: 60, wine: 9 });
}

function check(scene) {
  assert.ok(COURT[scene.who] || findPerson(scene.who), "nobody is " + scene.who);
  assert.ok(["pleased", "calm", "hurt", "afraid", "angry"].includes(scene.mood), scene.mood);
  for (const text of [scene.text, ...(scene.opts || []).map(({ t }) => t)]) {
    assert.ok(text && !/[{}'"\u2014]|undefined|\bking\b|camel/i.test(text), text);
  }
  assert.ok((scene.opts || []).length <= 7, "too many choices for a phone");
  return scene;
}

function later() {
  state.q = [];
  state.later = JSON.parse(JSON.stringify(state.later));
  matterStore().month += 9;
  laterPassesMonth(false);
  return state.q.shift();
}

for (const [id, story] of Object.entries(STORIES)) {
  test(id + ": every question, decision and ending can be played, whatever is true", () => {
    for (const truth of story.truths) {
      for (let round = 0; round < 4; round++) {
        for (let index = 0; index < story.decide.length; index++) {
          begin();
          let scene = check(tell(id, { truth, city: 1 }));
          for (let count = 0; count < story.asks.length; count++) {
            scene = check(scene.opts[0].f());
          }
          assert.equal(scene.opts.length, story.decide.length + (story.leave ? 1 : 0));
          check(scene.opts[index].f());
          const back = check(later());
          assert.ok(back.opts.length >= 1);
          back.opts.slice(0, -1).forEach((option) => check(option.f()));
        }
      }
    }
  });

  test(id + ": what is written fits a truth and is used", () => {
    const wordsFor = (words) =>
      words && typeof words === "object"
        ? Object.entries(words).forEach(([key, inner]) => {
            assert.ok([...story.truths, "brave", "timid", "other"].includes(key), key + " is never true");
            wordsFor(inner);
          })
        : null;
    for (const part of [...story.asks, ...story.decide, ...Object.values(story.later)]) {
      wordsFor(part.text);
      wordsFor(part.mood);
      wordsFor(part.who);
      (part.opts || []).forEach(({ only = [] }) =>
        only.forEach((key) => assert.ok(story.truths.includes(key))),
      );
    }
    assert.deepEqual(new Set(story.decide.map((choice) => choice.later)), new Set(Object.keys(story.later)));
  });
}

test("somebody who only spoke at the first hearing comes back with the same name", () => {
  begin();
  const scene = tell("stone", { truth: "forged", city: 1 });
  const mason = scene.opts[1].f();
  const { n } = findPerson(mason.who);
  mason.opts.find(({ t }) => t.startsWith("The fields are")).f();
  assert.equal(findPerson(later().who).n, n);
});

test("a story is told once in a game, and a game without the field can still be played", () => {
  begin();
  assert.equal(state.written, undefined);
  assert.ok(canTell("fish"));
  tell("fish");
  assert.equal(canTell("fish"), false);
  assert.equal(storyOnTheRiver(), null);
});

test("a trial that has been heard isn’t drawn again", () => {
  begin();
  state.year = 3;
  const heard = untoldTrials().length;
  for (let count = 0; count < heard; count++) {
    assert.ok(TRIALS[0].ok());
    check(TRIALS[0].run());
  }
  assert.equal(new Set(state.written).size, heard);
  assert.equal(TRIALS[0].ok(), false);
});
