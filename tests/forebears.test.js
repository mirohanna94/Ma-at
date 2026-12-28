// What can be done with a forebear's building, what it brings and what it costs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame } from "../src/rules/new-game.js";
import { askAboutForebear, isForebears, restoringCost } from "../src/rules/forebears.js";
import { state } from "../src/rules/state.js";
import { buildingWall } from "../src/text/walls.js";

function gameWithTemple(reign, more) {
  newGame();
  state.built = [{ type: "temple", at: "qtan", king: "Neferkhau", r: 1, cut: 0, ...more }];
  state.reign = reign;
  state.gold = 10;
  state.stone = 0;
  state.deeds = [];
  state.fac.family.L = 50;
  return state.built[0];
}

const offered = (building) => askAboutForebear(building).opts.filter((option) => !option.ok || option.ok());
const choose = (building, words) =>
  offered(building)
    .find((option) => option.t.includes(words))
    .f();
const isOffered = (building, words) => offered(building).some((option) => option.t.includes(words));
const deeds = (key) => state.deeds.filter((deed) => deed.k === key).length;

test("restoring costs more the longer a wall has faded", () => {
  const temple = gameWithTemple(1);
  const costs = [1, 2, 3, 4, 5].map((reign) => {
    state.reign = reign;
    return restoringCost(temple);
  });
  assert.deepEqual(costs, [0, 2, 3, 4, 4]);
});

test("a restored wall is bright, pleases the family, and fades again with the next heir", () => {
  const temple = gameWithTemple(3);
  assert.equal(choose(temple, "Restore").wall, "amun-boat-fresh");
  assert.equal(state.gold, 7);
  assert.ok(state.fac.family.L > 50);
  assert.equal(deeds("restored"), 1);
  assert.ok(!isOffered(temple, "Restore"));
  state.reign = 4;
  assert.equal(buildingWall(temple, state.reign), "amun-boat-worn1");
});

test("restoring isn't offered without the gold", () => {
  const temple = gameWithTemple(3);
  state.gold = 2;
  assert.ok(!isOffered(temple, "Restore"));
});

test("taking the name makes the building yours, at a price", () => {
  const temple = gameWithTemple(2);
  state.king.oath = "builder";
  state.king.done = 0;
  choose(temple, "carve mine");
  assert.equal(temple.king, state.king.n);
  assert.ok(!isForebears(temple));
  assert.equal(state.king.done, 1);
  assert.equal(deeds("name"), 1);
  assert.ok(state.fac.family.L < 50);
});

test("hacking a wall out brings gold once, and a later king can carve it again", () => {
  const temple = gameWithTemple(2);
  assert.equal(choose(temple, "Hack out").wall, "amun-boat-hacked");
  assert.equal(state.gold, 12);
  assert.ok(!isOffered(temple, "Hack out"));
  assert.ok(!isOffered(temple, "carve mine"), "there is no name left to cut out");
  assert.equal(deeds("name"), 1);
  state.reign = 3;
  assert.equal(choose(temple, "Carve it again").wall, "amun-boat-fresh");
  assert.equal(state.gold, 7);
  assert.equal(temple.king, "Neferkhau");
});

test("pulling it down brings the stone it says", () => {
  const temple = gameWithTemple(2);
  const option = offered(temple).find((item) => item.t.includes("Pull it down"));
  option.f();
  assert.equal(option.sub, "Brings " + state.stone + " stone");
  assert.equal(state.built.length, 0);
  assert.equal(deeds("strip"), 1);
});
