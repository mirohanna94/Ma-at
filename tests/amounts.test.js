// Amounts shown in real units, and grain in hundreds of sacks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hundredsOfSacks, inUnits } from "../src/text/amounts.js";

test("amounts are shown in sacks, deben, blocks and jars", () => {
  assert.equal(inUnits("Costs 2 gold"), "Costs 20 deben of gold");
  assert.equal(inUnits("23 to 30 stone"), "2,300 to 3,000 blocks of stone");
  assert.equal(inUnits("Costs 6 grain and 1 wine"), "Costs 2,400 sacks of grain and 50 jars of wine");
  assert.equal(inUnits("The harvest came to 31."), "The harvest came to 12,400 sacks of grain.");
  assert.equal(inUnits("Three seasons, my lord, and no gold."), "Three seasons, my lord, and no gold.");
});

test("grain in the top corner is counted in hundreds of sacks", () => {
  assert.equal(hundredsOfSacks(52), "208");
  assert.equal(hundredsOfSacks(0), "0");
});
