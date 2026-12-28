// Everybody on the carved wall of the court has their picture, and nobody is left off it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { COURT_PICTURES } from "../src/text/court-wall.js";
import { evenRows, mostInARow } from "../src/ui/wall-rows.js";

test("every picture on the court wall is there, and every picture there is used", () => {
  for (const name of COURT_PICTURES) {
    assert.ok(existsSync(`public/court/${name}.webp`), `no picture for ${name}`);
  }
  assert.deepEqual(readdirSync("public/court").sort(), COURT_PICTURES.map((name) => name + ".webp").sort());
});

test("the rows of the wall are even, whatever the size of the family", () => {
  for (const most of [
    mostInARow(390, 844),
    mostInARow(700, 900),
    mostInARow(1280, 800),
    mostInARow(844, 390),
  ]) {
    for (let count = 8; count <= 18; count++) {
      const people = [...Array(count).keys()];
      const rows = evenRows(people, most);
      const sizes = rows.map((row) => row.length);
      assert.deepEqual(rows.flat(), people);
      assert.ok(rows.length >= 2 && Math.max(...sizes) <= most, `${count} people, ${most} in a row`);
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    }
  }
});
