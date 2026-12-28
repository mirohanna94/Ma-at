import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { PRIEST_PLEADS } from "../src/text/old-temple.js";

const FOLDER = "src/movement/jobs/";
const code = readdirSync(FOLDER).map((file) => readFileSync(FOLDER + file, "utf8"));
const models = ["src/art/job-models.js", "src/art/river-life-models.js"]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

test("every thing that the jobs put on the map has a model", () => {
  const names = new Set(
    code.flatMap((text) => [...text.matchAll(/\bput(?:Thing)?\(\s*"(\w+)"/g)].map((found) => found[1])),
  );
  assert.ok(names.size > 40);
  for (const name of names) {
    assert.ok(models.includes(`  ${name}: {`) || models.includes(`"${name}"`), name);
  }
});

test("the jobs only show the work and never change the game", () => {
  for (const text of code) {
    assert.doesNotMatch(text, /\bstate\.[\w.[\]]+ (=|\+=|-=|\?\?=) /);
  }
});

test("the old priest has something to say for each month that he stands in the way", () => {
  assert.equal(PRIEST_PLEADS.length, 3);
});
