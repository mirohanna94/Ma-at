// The signs in a city never lie on top of each other, or behind the top of a phone's screen.
import assert from "node:assert/strict";
import { test } from "node:test";
import { spreadSigns } from "../src/ui/spread-signs.js";

const sign = (x, y, half = 50) => ({ x, y, half });
const feet = (signs, least) => spreadSigns(signs, least).map((up, i) => signs[i].y - up);

test("a sign with room stays where it is", () => {
  assert.deepEqual(spreadSigns([sign(60, 300), sign(300, 300)], 166), [0, 0]);
});

test("a sign goes up while there is room, and down when there isn't", () => {
  const [low, high] = feet([sign(60, 300), sign(60, 295)], 166);
  assert.equal(low, 300);
  assert.equal(high, 272);
  assert.deepEqual(feet([sign(60, 166), sign(60, 166), sign(60, 166)], 166), [166, 194, 222]);
});

test("nine signs crowded at the top of a phone are all apart and in sight", () => {
  const signs = [
    ...[80, 90, 100, 110].map((x) => sign(x, 166, 80)),
    ...[270, 300, 320].map((x) => sign(x, 166, 45)),
    sign(195, 196, 75),
    sign(195, 280, 40),
  ];
  const at = feet(signs, 166);
  for (const [i, y] of at.entries()) {
    assert.ok(y >= 166);
    for (const [j, other] of at.entries()) {
      const near = Math.abs(signs[i].x - signs[j].x) < signs[i].half + signs[j].half;
      assert.ok(i === j || !near || Math.abs(y - other) >= 27, `${i} is on top of ${j}`);
    }
  }
});

test("a sign that points at its place keeps it, and one whose place is out of sight makes room", () => {
  const away = { ...sign(60, 200), off: true };
  assert.deepEqual(feet([away, sign(60, 195)], 166), [167, 195]);
});
