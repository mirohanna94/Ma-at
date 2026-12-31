import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { voicesNow } from "../src/rules/map-voices.js";
import { newGame } from "../src/rules/new-game.js";
import * as store from "../src/rules/state.js";
import { MAP_VOICES } from "../src/text/map-voices.js";
import { PRIEST_PLEADS } from "../src/text/old-temple.js";

const FOLDER = "src/movement/jobs/";
const code = readdirSync(FOLDER).map((file) => readFileSync(FOLDER + file, "utf8"));
// These people come by themselves.
const visitors = ["worship", "mourners"].map((name) => readFileSync(`src/movement/${name}.js`, "utf8"));
const models = ["job", "river-life", "yard", "packed", "carving"]
  .map((name) => `src/art/${name}-models.js`)
  .concat("src/art/small-blocks.js", "src/art/craft-models.js")
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

test("every thing that the jobs put on the map has a model", () => {
  const names = new Set(
    code.flatMap((text) => [...text.matchAll(/\bput(?:Thing)?\(\s*"(\w+)"/g)].map((found) => found[1])),
  );
  assert.ok(names.size > 40);
  for (const name of names) {
    assert.ok(models.includes(`  ${name}: `) || models.includes(`"${name}"`), name);
  }
});

test("the jobs only show the work and never change the game", () => {
  for (const text of code) {
    assert.doesNotMatch(text, /\bstate\.[\w.[\]]+ (=|\+=|-=|\?\?=) /);
  }
});

const VOICES = Object.entries(MAP_VOICES).flatMap(([place, lines]) =>
  lines.map((line) => ({ place, ...line })),
);

test("everybody who calls out from the map is really drawn there", () => {
  for (const { place } of [...VOICES, { place: "old" }]) {
    assert.ok(
      [...code, ...visitors].some((text) => text.includes(`speaksFrom("${place}"`)),
      place,
    );
  }
});

test("besides the priest one person at most calls out, and somebody in trouble goes first", () => {
  newGame();
  const { state } = store;
  Object.assign(state, { quarrel: null, grain: 60, diedAt: undefined, aud: 1, season: 1 });
  state.at = { old: 2, mine: 2, quarry: 2, ovens: 1 };
  assert.deepEqual(
    voicesNow().map(({ place }) => place === "old"),
    [false], // in the last month there's nothing left for the priest to stand in front of
  );
  state.aud = 2;
  assert.equal(voicesNow()[0].place, "old");
  state.at.site = 1;
  Object.assign(state, { shortAt: "site", diedAt: state.turn - 1 });
  assert.deepEqual(
    voicesNow().map(({ place }) => place),
    ["old", "site"],
  );
});

test("nobody on the map says king", () => {
  for (const { t } of VOICES) {
    assert.doesNotMatch(t, /\bking\b/i);
  }
});

test("the old priest has something to say for each month that he stands in the way", () => {
  assert.equal(PRIEST_PLEADS.length, 3);
});
