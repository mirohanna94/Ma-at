// What people pick up is the same thing, and as large, on the ground as in their hands.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { CARRIED_BUILDERS } = await import("../src/art/carried-goods.js");
const { PACKED_BUILDERS } = await import("../src/art/packed-models.js");
const { PAPYRUS_BUILDERS } = await import("../src/art/papyrus-models.js");
const { ALL_BUNDLES, CARGOES } = await import("../src/daily-life/goods-boat.js");
const { FROM_VILLAGES } = await import("../src/daily-life/porters.js");

test("nothing changes its look or size as it is lifted or put down", () => {
  for (const { thing, load, size } of [...ALL_BUNDLES, ...CARGOES, ...FROM_VILLAGES]) {
    assert.equal(thing, load);
    assert.equal(size, 1, thing);
    assert.ok(thing in { ...CARRIED_BUILDERS, ...PACKED_BUILDERS, ...PAPYRUS_BUILDERS }, thing);
  }
});
