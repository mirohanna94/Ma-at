// Everybody on the carved wall of the court has their picture, and nobody is left off it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { figureFor, figuresNow } from "../src/rules/court-figures.js";
import { newHolder } from "../src/rules/characters.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { boatOfReign, COURT_PICTURES, FIGURES_FOR, LATER_COURT_PICTURES } from "../src/text/court-wall.js";
import { evenRows, mostInARow } from "../src/ui/wall-rows.js";

test("every picture on the court wall is there, and every picture there is used", () => {
  const all = [...COURT_PICTURES, ...LATER_COURT_PICTURES];
  for (const name of all) {
    assert.ok(existsSync(`public/court/${name}.webp`), `no picture for ${name}`);
  }
  assert.deepEqual(readdirSync("public/court").sort(), all.map((name) => name + ".webp").sort());
});

test("somebody new at court has a new figure on the wall, and keeps it", () => {
  newGame();
  for (const post of ["priest", "general", "governor", "vizier", "eyes", "doctor", "scribe"]) {
    const seen = [figureFor(post)];
    for (let time = 0; time < 7; time++) {
      newHolder(post);
      seen.push(figureFor(post));
      assert.equal(figureFor(post), seen.at(-1));
      assert.notEqual(seen.at(-1), seen.at(-2), `${post} looks the same after a change`);
    }
    assert.equal(new Set(seen).size, FIGURES_FOR[post]);
    assert.equal(seen[0], post);
  }
});

test("a new wife or husband has a new figure, and a new reign keeps whoever stayed", () => {
  newGame();
  const before = figuresNow();
  state.consort = "Nesitanebet";
  const after = figuresNow();
  assert.deepEqual(
    before.filter((name) => !after.includes(name)),
    ["queen"],
  );
  assert.ok(after.includes("queen2"));
  state.king.f = 1;
  state.consort = "Pinedjem";
  assert.ok(figuresNow().includes("husband3"));
  assert.equal(figureFor("trader"), "trader");
});

test("a game saved before there were more figures opens with the first ones", () => {
  newGame();
  newHolder("priest");
  delete state.figures;
  assert.equal(figureFor("priest"), "priest");
  newHolder("priest");
  assert.equal(figureFor("priest"), "priest2");
});

test("every new pharaoh has the next boat, and after the last one the first comes back", () => {
  const boats = Array.from({ length: 9 }, (_, index) => boatOfReign(index + 1));
  assert.equal(new Set(boats).size, 4);
  boats.slice(1).forEach((boat, index) => assert.notEqual(boat, boats[index]));
  assert.equal(boats[4], boats[0]);
  for (const boat of boats) {
    assert.ok(LATER_COURT_PICTURES.includes(boat) && LATER_COURT_PICTURES.includes(boat + "-bare"));
  }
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
