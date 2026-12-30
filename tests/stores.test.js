// The five things on the scribe's tablet, and what the scrolls say that work is good for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import {
  amountHeld,
  notOnTablet,
  onTablet,
  papyrusRunsOut,
  STORES,
  USUAL,
  writeInstead,
} from "../src/rules/stores.js";
import { TABLET } from "../src/text/tablet.js";
import { cityCrews } from "../src/rules/city-crews.js";
import { goodFor } from "../src/scribe/worth.js";

test("the tablet has the usual five until the pharaoh chooses", () => {
  newGame();
  assert.deepEqual(onTablet(), USUAL);
  writeInstead("wine", "papyrus");
  assert.deepEqual(onTablet(), ["grain", "stone", "gold", "papyrus", "workers"]);
  assert.ok(notOnTablet().includes("wine"));
  assert.deepEqual(JSON.parse(JSON.stringify(state)).tablet, onTablet());
});

test("nothing is written twice, and a broken tablet is written from the start", () => {
  newGame();
  writeInstead("wine", "grain");
  writeInstead("linen", "papyrus");
  assert.deepEqual(onTablet(), USUAL);
  for (const broken of [
    ["grain"],
    [...USUAL.slice(1), "camels"],
    ["grain", "grain", "gold", "wine", "stone"],
  ]) {
    state.tablet = broken;
    assert.deepEqual(onTablet(), USUAL);
  }
});

test("everything has a name and an amount, and copper waits until somebody finds it", () => {
  newGame();
  for (const thing of STORES) {
    assert.ok(TABLET.names[thing], thing);
    assert.ok(Number.isFinite(amountHeld(thing)), thing);
  }
  assert.ok(!notOnTablet().includes("copper"));
  state.metals.found = 1;
  assert.ok(notOnTablet().includes("copper"));
  state.papyrus.n = 0.5;
  assert.ok(papyrusRunsOut());
});

test("the scroll says what papyrus is good for, from the crews who make it", () => {
  newGame();
  assert.equal(goodFor("scrolls"), "Your scribes use it all");
  for (const one of cityCrews()) {
    one.job = "scrolls";
  }
  assert.match(goodFor("scrolls"), /^Scribes use 100, \+\d+ deben$/);
  assert.equal(goodFor("fields"), "");
});
