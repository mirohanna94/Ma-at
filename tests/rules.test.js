// Plays the rules without a screen, to catch crashes and numbers that go out of range.
import { test } from "node:test";
import assert from "node:assert/strict";

// Seeded dice, set before the rules load, so a failure can be repeated.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { savedGame } = await import("../src/rules/saving.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

// Does what the screens do with the scenes that wait their turn, choosing at random.
function answerEverything() {
  for (let count = 0; now().q.length; count++) {
    assert.ok(count < 400, "scenes never run out");
    let scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
      continue;
    }
    if (scene.kind === "place") {
      const sites = scene.list.filter((site) => !site.ok || site.ok());
      if (sites.length) {
        scene.pick(sites[Math.floor(Math.random() * sites.length)].id);
      }
      continue;
    }
    if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      if (now().over) {
        return;
      }
      succession();
      continue;
    }
    while (scene && scene.opts) {
      const options = scene.opts.filter((option) => !option.ok || option.ok());
      assert.ok(options.length, "a scene with no answer: " + scene.text);
      scene = options[Math.floor(Math.random() * options.length)].f();
    }
  }
}

function checkNumbers() {
  const game = now();
  for (const key of ["grain", "stone", "gold", "wine", "people"]) {
    assert.ok(Number.isFinite(game[key]) && game[key] >= 0, `${key} is ${game[key]}`);
  }
  for (const city of game.cities) {
    for (const key of ["bond", "folk", "you", "god"]) {
      assert.ok(city[key] >= 0 && city[key] <= 100, `${city.id} ${key} is ${city[key]}`);
    }
  }
}

for (let seed = 1; seed <= 25; seed++) {
  test(`game ${seed} plays to the end`, () => {
    dice = seed * 7919;
    newGame();
    followAdvice("vizier");
    let seasons = 0;
    while (!now().over && seasons < 600) {
      answerEverything();
      if (now().over) {
        break;
      }
      passSeason();
      followAdvice(["vizier", "priest", "general", "governor"][seasons % 4]);
      checkNumbers();
      seasons++;
    }
    assert.ok(now().over, "the game never ended");
  });
}

test("a saved game loads back the same", () => {
  dice = 4242;
  newGame();
  for (let i = 0; i < 8; i++) {
    answerEverything();
    passSeason();
  }
  answerEverything();
  const saved = savedGame();
  assert.ok(saved);
  newGame(JSON.parse(saved));
  assert.deepEqual(JSON.parse(savedGame()), JSON.parse(saved));
});
