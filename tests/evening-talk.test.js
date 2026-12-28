// Putting off a judgment and talking it over at home.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { adviceFrom, mattersFor, openMatter } from "../src/matters/matters.js";
import { withEvening } from "../src/rules/evening-talk.js";
import { loyaltyOf } from "../src/rules/feelings.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { ASK } from "../src/text/evening-talk.js";

const take = (scene, words) => scene.opts.find((option) => option.t.includes(words)).f();
const way = (scene, name) => scene.opts.find((option) => option.way === name).f();

function theft() {
  for (let count = 0; count < 400; count++) {
    const matter = mattersFor("court", 1)[0];
    if (matter && matter.kind === "thief") {
      return matter;
    }
  }
  throw new Error("No theft turned up");
}

beforeEach(() => {
  newGame();
  state.q = [];
});

test("the evening comes once, in private, and the hearing goes on in the morning", () => {
  const matter = theft();
  const evening = take(withEvening(matter, openMatter(matter)), "decide in the morning");
  assert.equal(evening.who, "queen");
  const morning = take(evening, "not talk about it");
  assert.equal(morning.who, "vizier");
  assert.ok(!morning.opts.some((option) => option.t.includes("decide in the morning")));
  assert.ok(way(morning, "count").text);
});

test("taking the advice is noticed, and so is going against it", () => {
  for (const [follows, sign] of [
    [true, 1],
    [false, -1],
  ]) {
    newGame();
    state.fac.family.L = 50;
    state.pers.queen.kind = "soldier";
    state.pers.queen.honest = 1;
    state.pers.queen.tr = [1, 2, 2, 2, 2];
    const matter = theft();
    const advised = adviceFrom(matter, "queen").way;
    assert.equal(advised, "sack");
    let scene = take(take(withEvening(matter, openMatter(matter)), "decide in the morning"), ASK.polite);
    scene = take(take(scene, "not sure"), "sleep on it");
    const before = loyaltyOf("family");
    scene = way(way(scene, "judge"), follows ? "sack" : "leave");
    if (scene.opts) {
      scene = way(scene, "sack");
    }
    assert.equal(Math.sign(loyaltyOf("family") - before), sign);
  }
});

test("a cold partner has to be asked twice", () => {
  state.fac.family.L = 5;
  state.pers.queen.honest = 1;
  const matter = theft();
  const evening = take(withEvening(matter, openMatter(matter)), "decide in the morning");
  assert.equal(evening.mood, "hurt");
  assert.ok(take(evening, ASK.cold).text);
});
