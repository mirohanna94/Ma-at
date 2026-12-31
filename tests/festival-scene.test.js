// The festival of drunkenness on the map: nobody jumps, walks backwards, or stands in somebody else.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { SCENES } = await import("../src/center-stage/festival-script.js");
const { whereAt } = await import("../src/center-stage/way-of-a-guest.js");

const STEP = 1 / 30;

function everybodyAt(scene, second) {
  const people = scene.people.map(({ name, way }) => ({ name, ...whereAt(way, second, {}) }));
  return scene.goose ? [...people, { name: "goose", ...whereAt(scene.goose, second, {}) }] : people;
}

for (const [part, scene] of Object.entries(SCENES)) {
  test(`nobody jumps or walks backwards at ${part}`, () => {
    let last = everybodyAt(scene, 0);
    for (let second = STEP; second <= scene.takes; second += STEP) {
      const now = everybodyAt(scene, second);
      now.forEach((one, i) => {
        const moved = Math.hypot(one.x - last[i].x, one.z - last[i].z);
        const when = `${one.name} at ${second.toFixed(1)} s`;
        assert.ok(moved < 0.06, `${when} jumps ${moved.toFixed(2)}`);
        assert.ok(Math.abs(one.turn - last[i].turn) < 0.35, `${when} spins`);
        assert.ok(one.walked >= last[i].walked - 1e-6, `${when} walks backwards`);
      });
      last = now;
    }
  });

  test(`nobody stands in anybody else at ${part}`, () => {
    for (let second = 0; second <= scene.takes; second += 0.1) {
      const now = everybodyAt(scene, second);
      now.forEach((one, i) => {
        for (const other of now.slice(i + 1)) {
          const apart = Math.hypot(one.x - other.x, one.z - other.z);
          assert.ok(apart > 0.2, `${one.name} and ${other.name} are ${apart.toFixed(2)} apart at ${second}`);
        }
      });
    }
  });
}
