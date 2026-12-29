// Everything that is drawn by its name has a model of that name. A bird that had moved to the wild animals stopped the whole map.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const files = readdirSync("src", { recursive: true })
  .filter((name) => name.endsWith(".js") && !name.startsWith("assets"))
  .map((name) => ({ name, text: readFileSync("src/" + name, "utf8") }));
const textOf = (names) => names.map((name) => readFileSync("src/art/" + name, "utf8")).join("\n");
const wild = textOf(["wild-models.js", "bird-models.js", "beast-models.js"]);
const things = files
  .filter(({ name }) => /^(art|daily-life)\//.test(name) && !/(wild|bird|beast)-models/.test(name))
  .map(({ text }) => text)
  .join("\n");
const missing = (put, models) =>
  files.flatMap(({ name, text }) =>
    [...text.matchAll(new RegExp(`\\b(?:${put})\\(\\s*"(\\w+)",`, "g"))]
      .map(([, kind]) => kind)
      .filter((kind) => !new RegExp(`\\b${kind}"?(:|\\()|"${kind}"[,\\]]\\s`).test(models))
      .map((kind) => name + ": " + kind),
  );

test("things are only drawn if they have a model", () => {
  assert.deepEqual(missing("putThing|putInPlace|putWalking", things), []);
});
test("wild animals are only drawn if they have a model", () => {
  assert.deepEqual(missing("putWild|putOnTheLand", wild), []);
});
