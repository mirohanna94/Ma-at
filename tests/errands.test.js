// Whatever somebody picks up stays in their hands until they put it down.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
await import("../src/movement/river-life.js"); // the way in to all of it, as in the game
const { errand } = await import("../src/movement/errand-plans.js");
const { supply } = await import("../src/movement/supplies.js");

test("a thing is carried on every step between picking it up and putting it down", () => {
  const { steps, named } = errand(
    [0, 0],
    [
      { to: [1, 0] },
      { does: "stoop", lasts: 1, takes: { thing: "basket", from: [1, 0.3] }, name: "takes" },
      { to: [2, 0] },
      { does: "hoe", lasts: 2, busy: true },
      { to: [3, 0] },
      { does: "stoop", lasts: 1, puts: { thing: "basket", to: [3, 0.3] }, name: "puts" },
      { to: [0, 0] },
    ],
    5,
  );
  assert.equal(steps[0].begins, 5);
  assert.deepEqual(
    steps.map(({ carries }) => carries.length),
    [0, 0, 1, 0, 1, 0, 0],
  );
  assert.ok(named.takes.ends < named.puts.begins);
  steps.slice(1).forEach((step, i) => assert.equal(step.begins, steps[i].ends));
});

test("a pile is moved one by one, and nobody has to be in two places at once", () => {
  const { rounds } = supply({
    ...{ thing: "flaxSheaf", count: 8, every: 7.3, starts: 1.5, waits: [0.1, 1] },
    from: (n) => [-0.5, n * 0.1],
    near: (n) => [-0.5, n * 0.1 + 0.3],
    to: (n) => [n * 0.2, 1.3],
    beside: (n) => [n * 0.2, 1],
  });
  rounds.slice(1).forEach(({ steps }, i) => {
    assert.ok(steps[0].begins >= rounds[i].named.puts.ends);
  });
});
