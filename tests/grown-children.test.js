// A child the pharaoh shared bread with comes back years later as a trader.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { breadWithAChild, grownChildrenPassSeason } from "../src/rules/grown-children.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { inTheirNames } from "../src/rules/people-names.js";
import { state } from "../src/rules/state.js";

const pickOption = (scene, words) => scene.opts.find((option) => option.t.includes(words)).f();
const share = (city) => pickOption(breadWithAChild(city), "Share your bread");

function yearsLater(years) {
  state.year += years;
  state.turn += years * 3;
  state.q = [];
  grownChildrenPassSeason();
  return state.q[0];
}

beforeEach(() => {
  newGame();
  state.q = [];
});

test("a child you ate with comes back with tribute, and only once", () => {
  share(6);
  assert.equal(yearsLater(3), undefined);
  const scene = yearsLater(12);
  assert.match(scene.text, /^Great Pharaoh, you visited my town .* return home to Abydos\.$/);
  assert.equal(findPerson(scene.who).r, "Trader, from Abydos");
  assert.match(pickOption(scene, "remember").text, /larger piece/);
  const before = state.gold + state.wine;
  pickOption(scene, "accept it gladly");
  assert.ok(state.gold + state.wine > before);
  assert.equal(yearsLater(20), undefined);
});

test("a child you sent home doesn’t", () => {
  pickOption(breadWithAChild(6), "went home");
  assert.equal(yearsLater(15), undefined);
});

test("the next pharaoh hears who it was, even when a woman rules", () => {
  const visitor = state.king.n;
  pickOption(pickOption(breadWithAChild(6), "going to be"), "Share your bread");
  state.reign = 2;
  state.king.from = "heir";
  state.king.f = true;
  const scene = yearsLater(12);
  assert.match(inTheirNames(scene.text), /Pharaoh, your father before you visited/);
  assert.match(pickOption(scene, "remember").text, /He didn’t laugh/);
  share(2);
  state.reign = 4;
  assert.ok(yearsLater(15).text.includes("the pharaoh " + visitor + " visited my town"));
});
