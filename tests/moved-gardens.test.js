// Moving the trees and flower beds of a town by hand (src/map/moved-gardens.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { groundOf, stepsTo, waysThrough, wayRound } from "../src/map/city-ways.js";
import { cityPlans } from "../src/map/growing-cities.js";
import { groundWithout, movableIn, putInPlace, whyNot } from "../src/map/moved-gardens.js";
import { MEMPHIS } from "../src/rules/masons.js";
import { forgetMoves, movedIn, rememberMove } from "../src/rules/moved-gardens.js";
import { freshState, setState, state } from "../src/rules/state.js";

const plan = cityPlans[MEMPHIS];
const SIZE = 0.45;
const bed = movableIn(plan).find(({ kind }) => kind === "bed");

function tryAt(thing, u, v) {
  const { one } = thing;
  const ground = groundWithout(plan, one);
  const { x, z } = one;
  Object.assign(one, plan.toMap(u, v));
  const why = whyNot(plan, thing, SIZE, ground);
  Object.assign(one, { x, z });
  return why;
}

test("a flower bed can't stand in a house, on the god's way or in the river", () => {
  const house = plan.plots.find(({ from, until }) => from < 0.2 && until === Infinity);
  assert.equal(tryAt(bed, ...plan.toPlan(house.x, house.z)), "house");
  assert.equal(tryAt(bed, 0, 2), "temple");
  assert.equal(tryAt(bed, -4, 0.2), "quay");
  assert.equal(tryAt(bed, 60, 5), "outside");
});

test("there is room for it elsewhere, and what stays leaves every way open", () => {
  let good = 0;
  const reached = (ground) => {
    const { x, z } = plan.toMap(0, 0.7);
    return stepsTo(ground, [ground.cellAt(x, z)], Infinity).filter((far) => far < 65535).length;
  };
  const { x, z } = bed.one;
  const before = reached(groundWithout(plan, bed.one));
  for (let u = -8; u < 8; u += 0.5) {
    for (let v = 1; v < 9; v += 0.5) {
      if (!tryAt(bed, u, v)) {
        good++;
        if (good % 8 === 1) {
          Object.assign(bed.one, plan.toMap(u, v));
          assert.ok(before - reached(groundOf(plan)) < 700, "a whole street is shut");
          Object.assign(bed.one, { x, z });
        }
      }
    }
  }
  assert.ok(good > 10, good + " places");
});

test("moves are kept, and everything can go back to where it grew", () => {
  const { one, key } = bed;
  const home = { x: one.x, z: one.z, turn: one.turn };
  setState(freshState());
  assert.equal(putInPlace(plan, movedIn(plan.index)), false, "nothing in older games");
  rememberMove(plan.index, key, [3, 2], 1.5);
  state.movedGardens = JSON.parse(JSON.stringify(state.movedGardens));
  assert.ok(putInPlace(plan, movedIn(plan.index)));
  assert.ok(Math.abs(one.x - plan.toMap(3, 2).x) < 0.001 && one.turn === 1.5);
  forgetMoves(plan.index);
  assert.ok(putInPlace(plan, movedIn(plan.index)));
  assert.deepEqual({ x: one.x, z: one.z, turn: one.turn }, home);
});

test("people go round something that now stands in their way", () => {
  const { ways } = waysThrough(plan);
  const { one } = bed;
  const { x, z } = one;
  const long = ways.filter(({ way }) => way.long > 2 && way.points.length > 2);
  let round = 0;
  for (const { way } of long.slice(0, 40)) {
    const [atX, atZ] = way.points[1];
    Object.assign(one, { x: atX, z: atZ });
    const ground = groundOf(plan);
    const now = wayRound(ground, way);
    if (now !== way) {
      round++;
      assert.ok(now.points.every((point) => ground.isFree(...point)));
    }
  }
  Object.assign(one, { x, z });
  assert.ok(round > 5, round + " of them");
});
