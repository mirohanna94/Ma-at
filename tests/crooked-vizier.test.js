// Telling the vizier that they're hiding something, and what comes of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { confrontVizier } from "../src/events/crooked-vizier.js";
import { newGame } from "../src/rules/new-game.js";
import { nameOfPost } from "../src/rules/people-names.js";
import { chance, stillToCome } from "../src/rules/later.js";
import { state } from "../src/rules/state.js";
import { kindOfVizier, planNow, vizierWritesPlan, whatVizierDid } from "../src/rules/vizier-plan.js";
import { CHOICES, TRIAL } from "../src/text/crooked-vizier.js";
import { comesBack } from "../src/rules/later.js";

chance.begins = chance.goesOn = 1;
const starts = (nature, check) => () => {
  let dice = 5;
  const usual = Math.random;
  Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
  try {
    newGame();
    state.q = [];
    Object.assign(state.pers.vizier, nature);
    state.grain = 90;
    vizierWritesPlan();
    check();
  } finally {
    Math.random = usual;
  }
};
const CROOKED = { greed: 0.9, honest: 0.2 };
const HONEST = { greed: 0.9, honest: 0.9 };
const press = (scene, words) => {
  const option = scene.opts.find(({ t }) => t === words);
  assert.ok(option, words + " isn't among " + scene.opts.map(({ t }) => t).join(" | "));
  return option.f();
};
// Takes the last answer until nobody has anything more to say.
const toTheEnd = (scene) => {
  for (let i = 0; scene?.opts?.length && i < 20; i++) {
    scene = scene.opts[0].f();
  }
};
const choices = ({ opts }) => opts.map(({ t, sub }) => t + (sub ?? ""));

test("the choices are the same whether it's true or not", () => {
  const seen = [];
  starts(CROOKED, () => seen.push(choices(confrontVizier())))();
  starts(HONEST, () => seen.push(choices(confrontVizier())))();
  assert.deepEqual(seen[0], seen[1]);
});

test(
  "a crooked vizier who is forgiven gives gold back, and behaves for some years",
  starts(CROOKED, () => {
    assert.equal(whatVizierDid(), "gold");
    planNow().kept = 10;
    const { gold } = state;
    press(confrontVizier(), CHOICES.forgive.t);
    assert.equal(state.gold, gold + 6);
    assert.equal(kindOfVizier(), "honest");
    assert.ok(vizierWritesPlan(), "a new plan");
    assert.equal(whatVizierDid(), null);
    state.turn += 9;
    assert.equal(kindOfVizier(), "gold");
  }),
);

test(
  "a trial brings everything back, and then you decide",
  starts(CROOKED, () => {
    planNow().kept = 10;
    const { gold } = state;
    const name = nameOfPost("vizier");
    const found = press(press(confrontVizier(), CHOICES.trial.t), TRIAL.read);
    assert.match(found.text, /10|deben/);
    assert.equal(state.gold, gold + 10);
    toTheEnd(press(press(found, "I’ve heard it."), CHOICES.dismiss.t));
    assert.notEqual(nameOfPost("vizier"), name);
    assert.ok(!stillToCome().some((one) => one.name === "truth-about-the-vizier"));
  }),
);

for (const [nature, words] of [
  [CROOKED, "right"],
  [HONEST, "wrong"],
]) {
  test(
    "without a trial, it comes out later that you were " + words,
    starts(nature, () => {
      const name = nameOfPost("vizier");
      toTheEnd(press(confrontVizier(), CHOICES.execute.t));
      assert.notEqual(nameOfPost("vizier"), name);
      assert.ok(state.deeds.some(({ k }) => k === "kill"));
      assert.equal(
        state.deeds.some(({ k }) => k === "false"),
        words === "wrong",
      );
      assert.ok(comesBack("truth-about-the-vizier"));
      assert.equal(stillToCome().filter((one) => one.name === "truth-about-the-vizier").length, 1);
      assert.ok(vizierWritesPlan(), "whoever comes next writes a plan");
    }),
  );
}
