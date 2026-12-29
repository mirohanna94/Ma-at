// Talking a judgement over with your wife or husband, on the night before it.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { adviceFrom, mattersFor, openMatter } from "../src/matters/matters.js";
import { evenings } from "../src/evening/hosting.js";
import { withNight } from "../src/evening/night.js";
import { loyaltyOf } from "../src/rules/feelings.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { ASK } from "../src/text/evening-talk.js";

const take = (scene, words) => scene.opts.find((option) => option.t.includes(words)).f();
const evening = (matter) => take(atHome(matter), "Talk to");
const atHome = (matter) => take(way(withNight(matter, openMatter(matter)), "night"), "Return to your homes");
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
  evenings().taught = 1;
});

test("taking the advice is noticed, and so is going against it", () => {
  for (const [follows, sign] of [
    [true, 1],
    [false, -1],
  ]) {
    newGame();
    evenings().taught = 1;
    state.fac.family.L = 50;
    state.pers.queen.kind = "soldier";
    state.pers.queen.honest = 1;
    state.pers.queen.tr = [1, 2, 2, 2, 2];
    const matter = theft();
    const advised = adviceFrom(matter, "queen").way;
    assert.equal(advised, "sack");
    let scene = take(evening(matter), ASK.polite);
    scene = take(take(take(scene, "not sure"), "think about it"), "Put out the lamp");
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
  const talk = evening(matter);
  assert.equal(talk.mood, "hurt");
  assert.ok(take(talk, ASK.cold).text);
});
