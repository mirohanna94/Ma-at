// The map goes quiet while the camera flies, little by little, and wakes up again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { calm, calmDown } from "../src/movement/calm.js";
import { ARMS, byFayumLake, farFromStreams, inFayumLake, STREAMS } from "../src/map/waters.js";

const FRAME = 1 / 60;
function run(seconds, quiet, slow) {
  const paces = [];
  for (let i = 0; i < seconds * 60; i++) {
    paces.push(calmDown(FRAME, quiet, slow));
  }
  return paces;
}
const steepest = (paces) => Math.max(...paces.slice(1).map((pace, i) => Math.abs(pace - paces[i])));

test("Nobody is stopped or started from one frame to the next", () => {
  assert.equal(calmDown(FRAME, false, false), 1);
  const down = run(1, true, true);
  assert.equal(calm.value, 1);
  assert.ok(down.at(-1) > 0.1 && down.at(-1) < 0.4, "slow, but still alive");
  const up = run(2, false, false);
  assert.equal(calm.value, 0);
  assert.equal(up.at(-1), 1);
  assert.ok(steepest([1, ...down]) < 0.05 && steepest([...down.slice(-1), ...up]) < 0.05);
});

test("On a quick way across the map people slow down and nothing fades", () => {
  assert.ok(run(1, false, true).at(-1) < 0.4);
  assert.equal(calm.value, 0);
  run(2, false, false);
});

test("Behind the barge small things fade and the world goes on", () => {
  assert.ok(run(1, true, false).every((pace) => pace === 1));
  assert.equal(calm.value, 1);
  run(2, false, false);
});

test("The quick way to ask for the nearest water gives the same answer as measuring all of it", () => {
  for (let x = -40; x < 60; x += 3.1) {
    for (let z = -40; z < 30; z += 2.7) {
      const all = Math.min(...STREAMS.map((stream) => farFromStreams(x, z, [stream])));
      assert.equal(farFromStreams(x, z), all);
      assert.equal(farFromStreams(x, z, STREAMS, 1), Math.min(1, all));
      assert.ok(farFromStreams(x, z, ARMS) >= all);
      assert.equal(byFayumLake(x, z, 1.3), inFayumLake(x, z) < 1.3);
    }
  }
});
