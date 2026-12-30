import assert from "node:assert/strict";
import test from "node:test";
import { CITY_SPOTS, riverZ } from "../src/map/geography.js";
import { freeLand } from "../src/map/land-spots.js";
import {
  BANK_SPOTS,
  CAMPS,
  PASTURES,
  PLOT_DEPTH,
  PLOT_LENGTH,
  PLOT_START,
  PLOTS,
  YARDS,
} from "../src/map/river-life-spots.js";
import { cityMiddle } from "../src/map/city-lots.js";
import { fieldEdge, outOnRiver, riverHalfWidth } from "../src/map/river-shape.js";
import { levelGround } from "../src/map/growing-cities.js";

test("there is something to do on every stretch of the river, on both banks", () => {
  const everything = [PLOTS, BANK_SPOTS, YARDS, PASTURES, CAMPS].flat();
  for (const side of [-1, 1]) {
    for (let x = -16; x < 86; x += 6) {
      const near = everything.filter((spot) => spot.side === side && Math.abs(spot.x - x) < 5);
      assert.ok(near.length > 0, `nobody near ${x} on side ${side}`);
    }
  }
});

test("yards, pastures and camps stay off land that is kept for buildings", () => {
  for (const { x, z } of [...YARDS, ...PASTURES, ...CAMPS]) {
    assert.ok(freeLand(x, z, 0.9), `something stands at ${x}, ${z}`);
  }
});

test("yards leave room for each city's walls, buildings and statues", () => {
  for (const yard of YARDS) {
    for (const [index, city] of CITY_SPOTS.entries()) {
      const middle = cityMiddle(index).z;
      const outside = Math.abs(yard.x - city.x) > 4.6 || Math.abs(yard.z - middle) > 3.6;
      assert.ok(outside, `a yard at ${yard.x} is inside a city`);
    }
  }
});

test("boats and hauled stone have their yards beside the road", () => {
  for (const yard of YARDS.filter(({ trade }) => trade === "boats" || trade === "stone")) {
    assert.ok(Math.abs(yard.z - riverZ(yard.x)) < fieldEdge(yard.x) + 3.6);
  }
});

test("strips of black land don't lie on top of each other", () => {
  for (const one of PLOTS) {
    for (const other of PLOTS) {
      assert.ok(one === other || one.side !== other.side || Math.abs(one.x - other.x) > 1.8);
    }
  }
});

test("a strip of black land lies on dry ground, and not across the edge of a city", () => {
  for (const { x, side } of PLOTS) {
    const raised = [];
    for (const along of [-0.5, -0.25, 0, 0.25, 0.5]) {
      for (const share of [0, 0.25, 0.5, 0.75, 1]) {
        const at = x + along * PLOT_LENGTH;
        const z = riverZ(at) + side * (riverHalfWidth(at) + PLOT_START + share * PLOT_DEPTH);
        assert.ok(outOnRiver(at, z) < 0, `the strip at ${x} on side ${side} is in the river`);
        raised.push(levelGround(at, z));
      }
    }
    assert.ok(Math.max(...raised) - Math.min(...raised) < 0.3, `a step in the strip at ${x} on side ${side}`);
  }
});
