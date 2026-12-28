// Places go by their Egyptian names, also in games saved before that.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CITIES } from "../src/text/cities.js";
import { knownToday, withEgyptianNames } from "../src/text/place-names.js";
import { SETTLEMENTS } from "../src/text/settlements.js";

test("every city and town can say what it's known as today", () => {
  for (const { n } of [...CITIES, ...Object.values(SETTLEMENTS)]) {
    assert.match(knownToday(n), /known today as [A-Z]/, n);
  }
  assert.equal(knownToday("The landing at Waset"), "Waset is known today as Thebes.");
  assert.equal(knownToday("The gold mine"), "");
});

test("an old saved game gets the new names, and its keys stay as they were", () => {
  const old = JSON.stringify({
    log: [{ t: "The masons went home to Memphis." }],
    noble: { r: "Lady of Herakleopolis" },
    land: { settlements: { crocodilopolis: { size: 3 }, buto: {} } },
  });
  const saved = JSON.parse(withEgyptianNames(old));
  assert.equal(saved.log[0].t, "The masons went home to Men-nefer.");
  assert.equal(saved.noble.r, "Lady of Henen-nesut");
  assert.deepEqual(saved.land.settlements, { crocodilopolis: { size: 3 }, buto: {} });
  const again = JSON.stringify(saved);
  assert.equal(withEgyptianNames(again), again);
});
