// The day turns to night and back without a jump, and the sun and the moon change places while neither gives any light.
import assert from "node:assert/strict";
import { test } from "node:test";
import { darkness, lightFrom, lookAt, shadowsEvery } from "../src/art/hours.js";

const STEPS = 2999;
const moments = Array.from({ length: STEPS }, (_, i) => i / STEPS);
const next = (at) => (at + 1 / STEPS) % 1;

test("the light never changes at once", () => {
  for (const at of moments) {
    const [now, then] = [lookAt(at), lookAt(next(at))];
    assert.ok(Math.abs(now.power - then.power) < 0.03, `power at ${at}`);
    assert.ok(Math.abs(now.sheen - then.sheen) < 0.03, `sheen at ${at}`);
    for (const part of ["sky", "ground", "haze"]) {
      for (const colour of ["r", "g", "b"]) {
        assert.ok(Math.abs(now[part][colour] - then[part][colour]) < 0.03, `${part} at ${at}`);
      }
    }
    assert.ok(Math.abs(darkness(at) - darkness(next(at))) < 0.03, `darkness at ${at}`);
  }
});

test("the shadows only jump when there is no light to throw them", () => {
  let jumps = 0;
  for (const at of moments) {
    if (lightFrom(at).dot(lightFrom(next(at))) < 0.999) {
      jumps++;
      assert.ok(lookAt(at).power < 0.05 && lookAt(next(at)).power < 0.05, `at ${at}`);
    }
    assert.ok(lightFrom(at).y > 0.3, `the light stays above the hills at ${at}`);
  }
  assert.equal(jumps, 2);
});

test("most of the day is light, and the night is short", () => {
  const dark = moments.filter((at) => darkness(at) > 0.5).length / STEPS;
  assert.ok(dark > 0.15 && dark < 0.3, `${dark}`);
  assert.equal(darkness(0.3), 0);
  assert.equal(darkness(0.85), 1);
});

test("buildings get new shadows once a second from far away, and sooner up close", () => {
  assert.equal(shadowsEvery(38), 1);
  assert.equal(shadowsEvery(8), 0.25);
  assert.equal(shadowsEvery(38, true), 0.5, "the pyramids");
});
