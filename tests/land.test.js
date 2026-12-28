// Checks what the land remembers: farms spread and fall apart, and there is a place on the map for everything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame } from "../src/rules/new-game.js";
import { landMemory, landPassesSeason, MOST_DITCHES, MOST_FARMS } from "../src/rules/land.js";
import { state } from "../src/rules/state.js";
import { DITCH_SPOTS, FARM_SPOTS } from "../src/map/land-spots.js";

const nobody = (extra) => ({
  ...Object.fromEntries(Object.keys(state.at).map((place) => [place, 0])),
  ...extra,
});

function passSeasons(count, where) {
  for (let i = 0; i < count; i++) {
    state.flood = "fair";
    landPassesSeason(nobody(where));
    state.season = (state.season + 1) % 3;
  }
}

test("there is room on the map for every farm and ditch", () => {
  for (const field in MOST_FARMS) {
    assert.ok(FARM_SPOTS[field].length >= MOST_FARMS[field], `${field} has ${FARM_SPOTS[field].length}`);
  }
  assert.ok(DITCH_SPOTS.length >= MOST_DITCHES);
});

test("farms spread where people work and fall in where they stop", () => {
  newGame();
  passSeasons(30, { delta: 6 });
  const { delta, thebes } = landMemory().farms;
  assert.equal(delta.age.length, MOST_FARMS.delta);
  assert.equal(thebes.age.length, 0);
  assert.ok(delta.age[0] >= 9, "the first farm is a village within five years");
  passSeasons(12, {});
  assert.ok(delta.idle.every((idle) => idle >= 6));
  assert.ok(landMemory().news.every((news) => news.t && news.at));
});

test("fewer hands leave the farthest farms empty first", () => {
  newGame();
  passSeasons(30, { delta: 6 });
  passSeasons(3, { delta: 3 });
  const { idle } = landMemory().farms.delta;
  assert.equal(idle[0], 0);
  assert.ok(idle[MOST_FARMS.delta - 1] > 0);
});

test("a game saved before the land remembered anything gets its land", () => {
  newGame();
  state.turn = 20;
  assert.equal(state.land, undefined);
  assert.ok(landMemory().farms.delta.age.length > 10);
});
