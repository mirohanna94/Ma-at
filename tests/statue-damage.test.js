// A city that throws out its leader and hates the pharaoh takes the head off the god the pharaoh gave it.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { cityRevolts } from "../src/rules/cities.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { canBeGivenStatue } from "../src/rules/statue-damage.js";

const THEBES = 4;

beforeEach(() => {
  newGame();
  state.q = [];
  Object.assign(state.cities[THEBES], { statue: { k: "Smendes", r: 1, cut: 0 }, you: 50, spoil: 0, god: 60 });
});

const revolt = () => state.q.find((scene) => scene.kind === "revolt");

test("a crowd that hates the pharaoh breaks the statue, and can be asked why", () => {
  const city = state.cities[THEBES];
  city.you = 10;
  cityRevolts(THEBES);
  assert.equal(city.statue.cut, 1);
  assert.ok(city.god < 60);
  const answer = revolt()
    .opts.find((option) => option.t === "What happened to Amun?")
    .f();
  assert.match(answer.text, /his|His/);
  assert.ok(answer.opts.some((option) => option.t === "I hear you."));
  assert.ok(canBeGivenStatue(city), "the pharaoh can give the god a new head");
});

test("a crowd that only hated its leader leaves the statue alone", () => {
  cityRevolts(THEBES);
  assert.equal(state.cities[THEBES].statue.cut, 0);
  assert.equal(revolt().opts.length, 2);
  assert.ok(!canBeGivenStatue(state.cities[THEBES]));
});
