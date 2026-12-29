// Behind the royal barge the camera comes down, looks the way the barge is going, and is up again when the trip is over.
import assert from "node:assert/strict";
import { test } from "node:test";
import { riverZ } from "../src/map/geography.js";
import { endRide, ride, rideBehind, rideOn, riding } from "../src/movement/river-camera.js";

globalThis.window = { __fast: false };
globalThis.matchMedia = () => ({ matches: false });

const STEP = 1 / 30;
const above = { x: 0, z: 0, d: 25, el: 0.72, az: 0 };
const barge = (dir) => ({ st: { x: dir > 0 ? -6 : 60, d: 0.3, dir } });

function trip(dir, seconds, stopAt = seconds) {
  const boat = barge(dir);
  rideBehind(boat, seconds);
  const views = [];
  for (let time = 0; time < stopAt; time += STEP) {
    boat.st.x += dir * 5 * STEP;
    views.push({ boat: boat.st.x, ...rideOn(STEP, { ...above, x: boat.st.x }) });
  }
  return views;
}

for (const dir of [1, -1]) {
  test("the camera looks along the river, the way the barge goes: " + dir, () => {
    const views = trip(dir, 12);
    const { x, z, d, el, az, boat } = views[Math.round(views.length / 2)];
    assert.equal(ride.amount < 0.01, true, "it is up again at the end");
    assert.ok(d < 10 && el < 0.4, "low over the water");
    const flat = Math.cos(el) * d;
    // The stage is the other way round, so what is added there is taken away here.
    const camera = { x: x - Math.sin(az) * flat, z: riverZ(x) * 0.6 + z + Math.cos(az) * flat };
    assert.ok((boat - camera.x) * dir > 3, "behind the barge");
    assert.ok(Math.abs(camera.z - riverZ(camera.x)) < 3.6, "over the water or its edge");
    assert.ok(Math.abs(Math.sin(az)) > 0.8, "along the river, not across it");
    endRide();
    rideOn(1, above);
  });
}

test("the camera never jumps, and rises smoothly after a skipped trip", () => {
  const views = trip(1, 12, 6);
  const last = views.at(-1);
  endRide();
  assert.ok(riding());
  const next = rideOn(0.001, { ...above, x: last.boat });
  for (const key of ["x", "z", "d", "el", "az"]) {
    assert.ok(Math.abs(next[key] - last[key]) < 0.2, key);
  }
  for (let i = 0; i < 40; i++) {
    rideOn(STEP, above);
  }
  assert.equal(riding(), false);
  assert.deepEqual(rideOn(STEP, above), above);
});
