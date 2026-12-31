// The men at the oars of the royal barge: their hands have to be on the oars, and the blades in the water when they pull.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { bodies } = await import("../src/art/people-bodies.js");
const { loadRecordings } = await import("../src/movement/recordings.js");
const { BODY_SCALE, places, poseBody, turns } = await import("../src/movement/body-poses.js");
const { BONES, turnVector } = await import("../src/movement/bones.js");
const { ALONGSIDE, makeCrew, RELEASE, speedAt, surge, whatToDo } = await import("../src/movement/rowing.js");
const { HANDS, onTheOar, oarWay, OUTBOARD, rowerPose, THOLE } = await import("../src/movement/barge-crew.js");

const file = (name) => readFileSync(new URL(`../src/assets/people/${name}`, import.meta.url));
Object.assign(bodies, JSON.parse(file("shapes.json")).bodies);
loadRecordings({ moves: new Uint8Array(file("moves.bin")), movesList: JSON.parse(file("moves.json")) });

const WATER = -0.12;
const FRAME = 1 / 30;
function dice(seed) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}
const goFor = (crew, seconds, mode, each) => {
  for (let at = 0; at < seconds; at += FRAME) {
    crew.goOn(FRAME, mode);
    each?.(at);
  }
};
const grip = [0, 0, 0];
// How far the middle of each fist is from its place on the oar, in the size of a pose.
function handsOff(man, at) {
  poseBody(rowerPose(man, at), "man");
  const outer = man.side > 0 ? 1 : 0;
  return [
    [outer, HANDS.outer],
    [1 - outer, HANDS.inner],
  ].map(([which, along]) => {
    const bone = which ? BONES.leftHand : BONES.rightHand;
    const { grip: hold } = bodies.man;
    const rest = bodies.man.joints[bone];
    const inHand = hold[which ? "atL" : "atR"].map((number, i) => number - rest[i]);
    turnVector(grip, 0, turns, bone * 4, ...inHand);
    const fist = new Vector3(...grip.map((number, i) => (number + places[bone * 3 + i]) * BODY_SCALE));
    return fist.distanceTo(onTheOar(man, along, new Vector3()));
  });
}

test("their hands stay on the oars, however they row", () => {
  let worst = 0;
  for (const seed of [3, 71, 901]) {
    const crew = makeCrew(dice(seed));
    goFor(crew, 25, "row", (at) => {
      if (at > 3) {
        crew.men.forEach((man) => (worst = Math.max(worst, ...handsOff(man, at))));
      }
    });
  }
  assert.ok(worst < 0.03, `a hand is ${worst} from its oar`);
});

test("the blades are in the water while they pull, and out of it on the way back", () => {
  const crew = makeCrew(dice(5));
  const way = new Vector3();
  goFor(crew, 7, "row", (at) => {
    for (const man of crew.men) {
      if (at < 4 || man.missed !== null) {
        continue;
      }
      const deep = THOLE.y + oarWay(man, way).y * OUTBOARD;
      if (man.phase > 0.08 && man.phase < RELEASE - 0.04) {
        assert.ok(deep < WATER, `at ${man.phase} the blade is at ${deep}`);
      }
      if (man.phase > 0.54 && man.phase < 0.9) {
        assert.ok(deep > WATER, `at ${man.phase} the blade is at ${deep}`);
      }
    }
  });
});

test("nobody rows exactly like anybody else, and no stroke is like the last", () => {
  const crew = makeCrew(dice(9));
  goFor(crew, 6, "row");
  assert.equal(new Set(crew.men.map(({ now }) => now.bend.toFixed(4))).size, crew.men.length);
});

test("nothing jumps when they start, stop, rest or miss the water", () => {
  const crew = makeCrew(dice(12));
  const last = crew.men.map(() => null);
  let most = 0;
  const watch = () =>
    crew.men.forEach(({ now }, i) => {
      const { hip, bend, swing, outer, inner } = now;
      const here = [...hip, bend * 0.4, swing * 0.3, ...outer, ...inner];
      if (last[i]) {
        most = Math.max(most, ...here.map((number, j) => Math.abs(number - last[i][j])));
      }
      last[i] = here;
    });
  goFor(crew, 30, "quay", watch);
  for (let round = 0; round < 6; round++) {
    goFor(crew, 4, "row", watch);
    crew.missNext();
    goFor(crew, 9, "row", watch);
    goFor(crew, 14 + round, "sail", watch);
    goFor(crew, 5, "quay", watch);
  }
  assert.ok(most < 0.075, `something moves ${most} in one picture`);
});

test("the oars lie along the side before she is at the quay, so that they don't go through it", () => {
  const crew = makeCrew(dice(4));
  goFor(crew, 12, "row");
  goFor(crew, 1.35, "quay");
  for (const { now } of crew.men) {
    assert.ok(now.swing > ALONGSIDE - 0.05, String(now.swing));
  }
});

test("with the wind behind them they row out, rest under sail, and row in again", () => {
  const trip = { moving: true, sails: true, lasts: 14 };
  const does = (since) => whatToDo({ ...trip, since });
  assert.deepEqual([1, 6, 11, 13].map(does), ["row", "sail", "row", "quay"]);
  assert.equal(whatToDo({ ...trip, sails: false, since: 6 }), "row");
  assert.equal(whatToDo({ moving: false }), "quay");
});

test("the barge gathers speed while the blades are in the water, and loses it while they are out", () => {
  assert.ok(speedAt(RELEASE - 0.05) > 2.5 * speedAt(0.05));
  for (let phase = 0.1; phase < 0.4; phase += 0.02) {
    assert.ok(speedAt(phase + 0.02) > speedAt(phase), `at ${phase}`);
  }
  for (let phase = 0.5; phase < 0.98; phase += 0.02) {
    assert.ok(speedAt(phase + 0.02) < speedAt(phase), `at ${phase}`);
  }
  for (let phase = 0; phase < 1; phase += 0.01) {
    assert.ok(speedAt(phase) > 0.3, "she never stops between two strokes");
  }
  assert.ok(Math.abs(surge(3.9999) - surge(4)) < 0.001, "and one stroke runs into the next");
});
