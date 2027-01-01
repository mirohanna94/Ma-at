import assert from "node:assert/strict";
import { test } from "node:test";
import { fieldsOf, nextPlot, passFields, toMake, workOn } from "../src/canals/making-fields.js";

test("a canal from an older game has all its fields", () => {
  const road = { id: "edfu", done: 1, sand: 0 };
  passFields(road);
  assert.equal(fieldsOf(road), 1);
  assert.equal("fields" in road, false);
});

test("the fields of a new canal are made over the years, and never before the water comes", () => {
  const road = { id: "edfu", done: 0.05, sand: 0, fields: 0 };
  passFields(road);
  passFields(road);
  assert.equal(road.fields, 0.05);
  road.done = 1;
  passFields(road);
  assert.ok(road.fields < 0.2);
  const before = road.fields;
  passFields({ ...road, sand: 1 });
  road.sand = 1;
  passFields(road);
  assert.equal(road.fields, before, "nobody makes a field beside a canal full of mud");
  road.sand = 0;
  for (let i = 0; i < 12; i++) {
    passFields(road);
  }
  assert.equal(road.fields, 1);
});

test("a family takes the nearest field that is free on its side, and works until it's done", () => {
  const plots = [1, 1, -1, 1, 1].map((way, x) => ({ x, z: 0, way, stage: 0 }));
  plots[0].stage = 1;
  plots[1].taken = {};
  const waiting = toMake(plots, 0.8);
  assert.equal(waiting.length, 3);
  assert.equal(nextPlot(waiting, 1, { x: 0, z: 0 }), plots[3]);
  assert.equal(nextPlot(waiting, -1, { x: 0, z: 0 }), plots[2]);
  for (let i = 0; i < 30; i++) {
    workOn(plots[3], 1, 1);
  }
  assert.equal(plots[3].stage, 1);
});
