// The stories that begin from ancient writings: every path can be played, fits a phone, and is heard of again.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canTell,
  STORIES,
  storyOnTheRiver,
  tell,
  storyInTheCity,
  TRIALS,
  untoldIn,
  untoldTrials,
} from "../src/events/from-writings.js";
import { matterStore } from "../src/matters/tools.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { ENDS } from "../src/rules/sliders.js";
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

// Somebody in the middle, who says the plain line, and then one at each end of each slider.
const PLAIN = [1, 1, 1, 1, 1];
const CHARACTERS = [
  PLAIN,
  ...ENDS.flatMap((ends, slider) => [0, 3].map((notch) => PLAIN.with(slider, notch))),
];
const makeEverybody = (character) =>
  Object.values(state.later.guests).forEach((guest) => (guest.tr = [...character]));

for (const [id, story] of Object.entries(STORIES)) {
  test(id + ": every question, decision and ending can be played, whatever is true", () => {
    for (const truth of story.truths) {
      for (const character of CHARACTERS) {
        const blame = story.blame || [];
        for (let index = 0; index < story.decide.length + blame.length; index++) {
          begin();
          let scene = check(tell(id, { truth, city: (story.cities || [2]).at(-1) }));
          makeEverybody(character);
          for (let count = 0; count < story.asks.length; count++) {
            scene = check(scene.opts[0].f());
          }
          assert.equal(
            scene.opts.length,
            story.decide.length + (story.leave ? 1 : 0) + (story.blame ? 1 : 0),
          );
          const which = index - story.decide.length;
          if (which >= 0) {
            const whom = check(scene.opts[story.decide.length].f());
            assert.equal(check(whom.opts.at(-1).f()).opts.length, scene.opts.length);
            check(whom.opts[which].f());
          } else {
            check(scene.opts[index].f());
          }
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
            assert.ok(
              [...story.truths, "any", "other", ...ENDS.flat()].includes(key),
              key + " is never true",
            );
            assert.ok(!ENDS.flat().includes(key) || words.any, "no plain line beside " + key);
            wordsFor(inner);
          })
        : null;
    for (const part of [
      ...story.asks,
      ...story.decide,
      ...(story.blame || []),
      ...Object.values(story.later),
    ]) {
      wordsFor(part.text);
      wordsFor(part.mood);
      wordsFor(part.who);
      (part.opts || []).forEach(({ only = [] }) =>
        only.forEach((key) => assert.ok(story.truths.includes(key))),
      );
    }
    assert.deepEqual(
      new Set([...story.decide, ...(story.blame || [])].map((choice) => choice.later)),
      new Set(Object.keys(story.later)),
    );
  });
}

test("the speaker’s own character chooses the words, and anybody else says the plain line", () => {
  const { honest } = STORIES.witnesses.asks[0].text;
  for (const [character, words] of [
    [PLAIN, honest.any],
    [PLAIN.with(4, 3), honest.guarded],
  ]) {
    begin();
    const scene = tell("witnesses", { truth: "honest" });
    makeEverybody(character);
    assert.equal(scene.opts[0].f().text, words);
  }
});

test("the people in a story aren’t all alike", () => {
  begin();
  const texts = new Set();
  for (let count = 0; count < 60; count++) {
    texts.add(tell("witnesses", { truth: "forged" }).opts[0].f().text);
  }
  assert.equal(texts.size, 2);
});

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
});

test("the way home never tells the same story twice, and the cataract only comes after Elephantine", () => {
  const ELEPHANTINE = 8;
  begin();
  for (let count = 0; count < 300; count++) {
    const scene = storyOnTheRiver(1);
    scene && check(scene);
  }
  assert.ok(!state.written.includes("rocks"));
  assert.equal(new Set(state.written).size, state.written.length);
  for (let count = 0; count < 40; count++) {
    storyOnTheRiver(ELEPHANTINE);
  }
  assert.ok(state.written.includes("rocks"));
  assert.equal(storyOnTheRiver(ELEPHANTINE), null);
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

test("a stay hears only what fits the city, and never the same story twice", () => {
  begin();
  const [MEMPHIS, HERAKLEOPOLIS] = [1, 2];
  assert.ok(untoldIn(MEMPHIS).includes("jars") && !untoldIn(MEMPHIS).includes("heart"));
  assert.ok(!untoldIn(HERAKLEOPOLIS).includes("jars") && untoldIn(HERAKLEOPOLIS).includes("heart"));
  for (let count = 0; count < 200; count++) {
    const scene = storyInTheCity(HERAKLEOPOLIS);
    scene && check(scene);
  }
  assert.equal(untoldIn(HERAKLEOPOLIS).length, 0);
  assert.equal(new Set(state.written).size, state.written.length);
});

test("somebody who is only talked about keeps the same name months later", () => {
  begin();
  const scene = tell("registers", { truth: "clerk" });
  const name = scene.text.match(/somebody called (\S+)\./)[1];
  scene.opts.find(({ t }) => t.startsWith("The book decides")).f();
  assert.ok(later().text.includes(name));
});

test("only one of them can be punished, once something has been asked", () => {
  begin();
  const scene = tell("hides", { truth: "ordered" });
  const onlyOne = ({ opts }) => opts.find(({ t }) => t.startsWith("Only one of you"));
  assert.equal(onlyOne(scene), undefined);
  const whom = onlyOne(scene.opts[0].f()).f();
  assert.equal(whom.opts.length, STORIES.hides.blame.length + 1);
  assert.equal(whom.opts[0].f().who, scene.opts[0].f().who);
});
