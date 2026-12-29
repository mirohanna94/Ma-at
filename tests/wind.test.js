// The wind in clothes, hair and sand only shows at the closest zoom, and comes and goes softly.
import assert from "node:assert/strict";
import { test } from "node:test";
import { windAt } from "../src/art/wind.js";

test("the wind shows only when the view is close", () => {
  assert.equal(windAt(6), 1);
  assert.equal(windAt(10.5), 0);
  assert.equal(windAt(38), 0);
});

test("the wind never comes or goes at once", () => {
  for (let distance = 6; distance < 14; distance += 0.1) {
    const change = windAt(distance) - windAt(distance + 0.1);
    assert.ok(change >= 0 && change < 0.06, `at ${distance}`);
  }
});
