// A growing city is built all through the season, never in the moment when the season turns.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { growCity, newGoal, openCity } = await import("../src/art/city-pace.js");
const { passRiverTime } = await import("../src/movement/river-clock.js");
const { newGame } = await import("../src/rules/new-game.js");
const stateModule = await import("../src/rules/state.js");

const FRAME = 1 / 20;
const watch = (city, seconds) => {
  for (let i = 0; i < seconds / FRAME; i++) {
    passRiverTime(FRAME);
    growCity(city, FRAME);
  }
};
const month = (number) => (stateModule.state.aud = 5 - number);

test("what a season adds is built over its four months, and is all there by the next one", () => {
  newGame();
  const { state } = stateModule;
  Object.assign(state, { season: 1, turn: 8 });
  month(1);
  const city = { plan: { index: 0, middle: { x: 0 } } };
  passRiverTime(0);
  openCity(city, 0.4);
  city.size = city.from = 0.4;
  state.turn = 9;
  newGoal(city, 0.44);
  passRiverTime(FRAME);
  growCity(city, FRAME);
  assert.ok(city.size < 0.401, "it popped up");
  let before = city.size;
  for (const number of [1, 2, 3, 4]) {
    month(number);
    watch(city, 45);
    assert.ok(Math.abs(city.size - (0.4 + 0.01 * number)) < 0.001, `month ${number}: ${city.size}`);
    assert.ok(city.size > before);
    before = city.size;
  }
  // A city that has stopped growing doesn't begin again.
  state.turn = 10;
  month(1);
  newGoal(city, 0.44);
  watch(city, 5);
  assert.equal(city.size, before);
});

test("a season that is over in a moment leaves the rest to be built, a little at a time", () => {
  const city = { plan: { index: 0, middle: { x: 0 } }, goal: 0.4, from: 0.4, size: 0.4, turn: 10 };
  stateModule.state.turn = 11;
  newGoal(city, 0.4065);
  month(4);
  let most = 0;
  for (let i = 0; i < 1200; i++) {
    const before = city.size;
    watch(city, FRAME);
    most = Math.max(most, city.size - before);
  }
  assert.ok(most < 0.0001, `${most} in one picture`);
  assert.ok(Math.abs(city.size - 0.4065) < 0.0001);
});
