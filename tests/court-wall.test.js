// Everybody on the carved wall of the court has their picture, and nobody is left off it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { COURT_PICTURES } from "../src/text/court-wall.js";

test("every picture on the court wall is there, and every picture there is used", () => {
  for (const name of COURT_PICTURES) {
    assert.ok(existsSync(`public/court/${name}.webp`), `no picture for ${name}`);
  }
  assert.deepEqual(readdirSync("public/court").sort(), COURT_PICTURES.map((name) => name + ".webp").sort());
});
