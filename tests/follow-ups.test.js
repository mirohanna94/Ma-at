// Checks that every talk that goes on after the first answer can be followed to its end.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { goOn } = await import("../src/rules/follow-ups.js");
const { FOLLOW_UPS } = await import("../src/text/follow-ups.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const names = Object.keys(FOLLOW_UPS);

beforeEach(() => {
  dice = 7919;
  newGame();
});

// Every answer, all the way down. Gives back how many there were.
function followAll(options) {
  assert.ok(options.length >= 2 && options.length <= 3);
  return options.reduce((count, option) => {
    const scene = option.f();
    if (!scene) {
      return count;
    }
    assert.ok(scene.text && scene.mood);
    assert.doesNotMatch(option.t + scene.text, /undefined|—/);
    return count + 1 + (scene.opts ? followAll(scene.opts) : 0);
  }, 0);
}

test("every talk can be followed to its end, whatever the pharaoh believes", () => {
  for (const faith of [0, 2, 3]) {
    now().king.tr[2] = faith;
    for (const name of names) {
      assert.ok(followAll(goOn(now().kids[0], name)) >= 1, name);
    }
  }
});

test("every talk is used somewhere", () => {
  const files = ["text/child-talk.js", "text/cat.js", "text/follow-ups.js", "events/child-scenes.js"];
  const source = files
    .map((file) => readFileSync(new URL("../src/" + file, import.meta.url), "utf8"))
    .join("");
  assert.deepEqual(
    names.filter((name) => !source.includes('"' + name + '"')),
    [],
  );
});

test("only a pharaoh who doubts tells a child that they don't know if the god is listening", () => {
  const saidWith = (faith) => {
    now().king.tr[2] = faith;
    return goOn(now().kids[0], "noAnswer")
      .map((option) => option.t)
      .join(" ");
  };
  assert.doesNotMatch(saidWith(0), /I don’t know either/);
  assert.match(saidWith(3), /I don’t know either/);
});
