// What people pick up is the same thing, and as large, on the ground as in their hands.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CARRIED_BUILDERS } from "../src/art/carried-goods.js";
import { PACKED_BUILDERS } from "../src/art/packed-models.js";
import { PAPYRUS_BUILDERS } from "../src/art/papyrus-models.js";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { ALL_BUNDLES, CARGOES } = await import("../src/daily-life/goods-boat.js");
const { FROM_VILLAGES } = await import("../src/daily-life/porters.js");

test("nothing changes its look or size as it is lifted or put down", () => {
  for (const { thing, load, size } of [...ALL_BUNDLES, ...CARGOES, ...FROM_VILLAGES]) {
    assert.equal(thing, load);
    assert.equal(size, 1, thing);
    assert.ok(thing in { ...CARRIED_BUILDERS, ...PACKED_BUILDERS, ...PAPYRUS_BUILDERS }, thing);
  }
});
