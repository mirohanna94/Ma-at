// What the pharaoh does to Egypt is watched from its beginning to its end, with nobody talking over it.
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { godAt, GODS_TAKE, HALTS, HAULED, STANDS, UPRIGHT, whereGodIs } =
  await import("../src/center-stage/way-of-a-god.js");
const { GOD_STANDS } = await import("../src/art/great-temple.js");

const inACity = { lane: GOD_STANDS.x, start: 0, front: GOD_STANDS.z };
const inATown = { lane: 1.25, start: 1.25, front: 1.1 };
const STEP = 1 / 60;

test("the golden god comes ashore lying down and ends upright on its plinth", () => {
  for (const at of [inACity, inATown]) {
    assert.equal(whereGodIs(at, 0).upright, 0);
    assert.ok(whereGodIs(at, 0).z > at.front + 1.5);
    const end = whereGodIs(at, GODS_TAKE);
    assert.ok(Math.abs(end.x - at.lane) < 1e-6 && Math.abs(end.z - at.front) < 1e-6);
    assert.ok(end.upright === 1 && end.climbed === 1 && Math.abs(end.sway) < 1e-6);
  }
});

test("the golden god never jumps and never goes back", () => {
  for (const at of [inACity, inATown]) {
    let last = whereGodIs(at, 0);
    for (let age = STEP; age <= GODS_TAKE; age += STEP) {
      const now = whereGodIs(at, age);
      const moved = Math.hypot(now.x - last.x, now.z - last.z) + Math.abs(now.high - last.high);
      assert.ok(moved < 0.03, `it jumps ${moved.toFixed(3)} at ${age.toFixed(2)} s`);
      assert.ok(Math.abs(now.upright + now.sway - last.upright - last.sway) < 0.03, `it jerks at ${age}`);
      assert.ok(now.hauled >= last.hauled - 1e-3 && now.pushed >= last.pushed - 1e-3);
      last = now;
    }
  }
});

test("the golden god is hauled only once it stands, and passes between the gate and the obelisk", () => {
  assert.equal(godAt(HAULED).hauled, 0);
  assert.ok(UPRIGHT < HAULED && HALTS < STANDS);
  const obelisk = { x: 0.72, z: 0.95 };
  for (let age = HALTS; age <= STANDS; age += 0.1) {
    const { x, z } = whereGodIs(inACity, age);
    assert.ok(Math.hypot(x - obelisk.x, z - obelisk.z) > 0.3, `too close to the obelisk at ${age}`);
  }
});

test("an answer is only read out after the change that it is about has been watched", () => {
  const dialog = readFileSync(new URL("../src/ui/dialog.js", import.meta.url), "utf8");
  const choose = dialog.slice(dialog.indexOf("const choose = async"));
  const [before, notes, shows] = ["rememberEgypt()", "noteChanges(", "await showChanges()"].map((part) =>
    choose.indexOf(part),
  );
  assert.ok(before > 0 && before < notes && notes < shows);
});
