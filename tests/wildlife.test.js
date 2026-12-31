import assert from "node:assert/strict";
import test from "node:test";
import { FARM_SPOTS } from "../src/map/land-spots.js";
import { HIPPO_POOL, inHippoPool, isDry } from "../src/map/waters.js";
import { SETTLEMENT_SPOTS } from "../src/map/settlement-spots.js";
import { DESERT_PLACES } from "../src/map/desert-spots.js";
import { CAMPS, PASTURES, PLOTS, YARDS } from "../src/map/river-life-spots.js";
import { fieldEdge } from "../src/map/river-shape.js";
import { riverZ } from "../src/map/geography.js";
import { WOODS } from "../src/map/wood-spots.js";
import {
  BANK_ANIMALS,
  FOXES,
  GAZELLES,
  HARES,
  HERD_GROUNDS,
  HIPPO_HERD,
  hippoPlace,
  HYENAS,
  IBEXES,
  JACKALS,
  LIONS,
  OSTRICHES,
} from "../src/map/wild-spots.js";

import { setState, state } from "../src/rules/state.js";

// The movement asks the browser how big the screen is.
globalThis.matchMedia ??= () => ({ matches: false });
const { bySeason, follow, startSteps } = await import("../src/movement/wild-steps.js");

const away = (one, other) => Math.hypot(one.x - other.x, one.z - other.z);
const herds = { GAZELLES, IBEXES, JACKALS, LIONS, OSTRICHES, HYENAS, FOXES, HARES };

test("every herd has found a place in the desert, away from people and from the other herds", () => {
  const people = [
    ...Object.values(FARM_SPOTS).flat(),
    ...Object.values(SETTLEMENT_SPOTS),
    ...DESERT_PLACES,
    ...CAMPS,
    ...PASTURES,
    ...YARDS,
  ];
  const all = Object.values(herds).flat();
  assert.ok(all.length >= 34);
  Object.entries(herds).forEach(([kind, spots]) => assert.ok(spots.length > 1, kind));
  for (const herd of all) {
    assert.ok(isDry(herd.x, herd.z), "on dry land");
    assert.ok(Math.abs(herd.z - riverZ(herd.x)) > fieldEdge(herd.x) + 5, "out of the fields");
    assert.ok(Math.min(...people.map((place) => away(place, herd))) > 2, "away from people");
    assert.ok(all.every((other) => other === herd || away(other, herd) > 5));
  }
});

test("birds and crocodiles are found all along the river, and never close together", () => {
  for (const side of [-1, 1]) {
    const here = BANK_ANIMALS.filter((spot) => spot.side === side);
    assert.ok(here.length > 20);
    here.slice(1).forEach((spot, i) => assert.ok(spot.x - here[i].x > 2));
  }
  for (const kind of ["heron", "geese", "ibis", "kingfisher", "crocodile"]) {
    assert.ok(BANK_ANIMALS.filter((spot) => spot.kind === kind).length > 4, kind);
  }
});

test("nobody farms, builds or plants a tree in the hippos' pool", () => {
  assert.ok(inHippoPool(HIPPO_POOL.x, HIPPO_POOL.z) < 1);
  assert.ok(!isDry(HIPPO_POOL.x, HIPPO_POOL.z));
  const taken = [FARM_SPOTS, WOODS, SETTLEMENT_SPOTS].flatMap((places) => Object.values(places).flat());
  for (const { x, z } of [...taken, ...CAMPS, ...YARDS]) {
    assert.ok(inHippoPool(x, z) > 1, `${x}, ${z}`);
  }
  const beside = PLOTS.filter((plot) => plot.side === HIPPO_POOL.side);
  assert.ok(beside.every((plot) => Math.abs(plot.x - HIPPO_POOL.x) > HIPPO_POOL.wide));
});

test("six hippos live in the pool, a calf among them, and none floats into another or onto the shore", () => {
  assert.equal(HIPPO_HERD.length, 6);
  assert.equal(HIPPO_HERD.filter(({ size }) => size < 0.5).length, 1);
  const along = [-0.2, 0, 0.2, 0.38];
  for (let dive = 0; dive < 60; dive++) {
    const bodies = HIPPO_HERD.map(({ home, size }, i) => {
      const [x, z, turn] = hippoPlace(home, 40 + i, dive);
      return along.map((far) => ({
        x: x + Math.cos(turn) * far * size,
        z: z - Math.sin(turn) * far * size,
        wide: 0.12 * size,
      }));
    });
    bodies.forEach((body, i) => {
      assert.ok(body.every(({ x, z }) => inHippoPool(x, z) < 0.97));
      for (const other of bodies.slice(i + 1)) {
        for (const one of body) {
          assert.ok(other.every((part) => away(part, one) > part.wide + one.wide));
        }
      }
    });
  }
});

test("horses, sheep and pigs have ground of their own, clear of farms, towns, camps and wild herds", () => {
  assert.deepEqual([...new Set(HERD_GROUNDS.map(({ kind }) => kind))].sort(), ["horses", "pigs", "sheep"]);
  const others = [
    ...Object.values(FARM_SPOTS).flat(),
    ...Object.values(SETTLEMENT_SPOTS),
    ...CAMPS,
    ...PASTURES,
    ...Object.values(herds).flat(),
  ];
  for (const ground of HERD_GROUNDS) {
    assert.ok(isDry(ground.x, ground.z), "on dry land");
    assert.ok(Math.min(...others.map((place) => away(place, ground))) >= 2, `${ground.x}, ${ground.z}`);
  }
});

test("no animal slides sideways, however far round it has to turn", () => {
  for (const turn of [0, 1.5, 3, -2]) {
    let last = { x: 0, z: 0, turn, walked: 0 };
    let walker = follow(undefined, last, 0.3);
    for (let i = 0; i < 300; i++) {
      walker = follow(walker, { x: -2, z: 1, turn: 0.4 }, 0.3, 0.05);
      const [x, z] = [walker.x - last.x, walker.z - last.z];
      const sideways = x * Math.sin(walker.turn) + z * Math.cos(walker.turn);
      const ahead = x * Math.cos(walker.turn) - z * Math.sin(walker.turn);
      assert.ok(
        Math.abs(sideways) < 0.3 * Math.abs(ahead) + 0.0005 && ahead > -0.0005,
        `${sideways} ${ahead}`,
      );
      assert.ok(Math.hypot(x, z) < 0.001 || walker.walked > last.walked, "it moves and its legs do not");
      last = walker;
    }
    assert.ok(Math.hypot(walker.x + 2, walker.z - 1) < 0.1);
  }
});

test("every animal goes over from one season's work to the next, and never jumps", () => {
  const near = { x: 50, z: 0, turn: 0, size: 1, legs: 0 };
  const far = { x: 52, z: 1, turn: 2, size: 1, legs: 0, lie: 1 };
  setState({ season: 0, turn: 1, q: [] });
  let last = bySeason("test", 50, [() => near, () => far, () => near]);
  state.season = 1;
  for (let i = 0; i < 200; i++) {
    startSteps(0.05);
    const now = bySeason("test", 50, [() => near, () => far, () => near]);
    assert.ok(Math.hypot(now.x - last.x, now.z - last.z) < 0.06);
    last = now;
  }
  assert.deepEqual(last, far);
});
