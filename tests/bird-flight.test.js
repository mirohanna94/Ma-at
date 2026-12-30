// Birds go up and come down without a jump, whenever they change their minds.
import assert from "node:assert/strict";
import { test } from "node:test";

// The movement asks the browser how big the screen is.
globalThis.matchMedia ??= () => ({ matches: false });
const { circleAround, flies } = await import("../src/movement/bird-flight.js");
const { startSteps } = await import("../src/movement/wild-steps.js");

const SECONDS = 1 / 30;
const home = { x: 3, y: 0.1, z: -2, turn: 1 };
const circle = circleAround([3, -2], 0.1, 4);

function watch(name, wants, long) {
  const seen = [];
  let last = null;
  for (let i = 0; i < long / SECONDS; i++) {
    startSteps(SECONDS);
    const { act, place, turn } = flies(name, home, wants(i * SECONDS), circle, 50 + i * SECONDS);
    if (last) {
      const moved = Math.hypot(...place.map((value, k) => value - last.place[k]));
      const turned = Math.abs(Math.atan2(Math.sin(turn - last.turn), Math.cos(turn - last.turn)));
      assert.ok(moved < 0.14, `it jumps ${moved} at ${i * SECONDS} s, when it ${act}`);
      assert.ok(turned < 0.2, `it turns ${turned} at once, when it ${act}`);
      assert.ok(place[1] >= home.y, "it is under the ground");
    }
    last = { place, turn };
    seen.push(act);
  }
  return { seen, last };
}

test("a bird takes off, circles, glides down and folds its wings, without a jump", () => {
  const { seen, last } = watch("one", (at) => at > 1 && at < 12, 25);
  assert.deepEqual([...new Set(seen)], ["stands", "leaps", "climbs", "circles", "lands", "folds"]);
  assert.equal(seen.at(-1), "stands");
  assert.deepEqual(last.place, [home.x, home.y, home.z]);
  assert.ok(seen.filter((act) => act === "lands").length * SECONDS >= 2.9, "it comes down too fast");
});

test("a bird that changes its mind on the way does not jump either", () => {
  for (const every of [1, 2, 3.3, 4.6, 7]) {
    watch("nervous" + every, (at) => Math.floor(at / every) % 2 === 1, 40);
  }
});
