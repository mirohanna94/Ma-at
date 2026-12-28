// Checks the golden Amun: whole, standing on his plinth, right way round, and with a head that comes off.
import { test } from "node:test";
import assert from "node:assert/strict";

// The map is made for a browser, and only asks it this before anything is drawn.
globalThis.matchMedia = () => ({ matches: false });

const { amunShapes } = await import("../src/art/amun.js");
const { body, head } = amunShapes();

function heights(shape) {
  const { position } = shape.attributes;
  return [...shape.index.array].map((corner) => position.getY(corner));
}

test("Amun stands on his plinth and the head is on top of the body", () => {
  assert.ok(Math.abs(Math.min(...heights(body)) - 0.2) < 0.01);
  assert.ok(Math.min(...heights(head)) > 1);
  assert.ok(Math.max(...heights(head)) > Math.max(...heights(body)));
});

test("every triangle of Amun faces the way its corners do", () => {
  for (const shape of [body, head]) {
    const { position, normal } = shape.attributes;
    const corners = shape.index.array;
    const at = (list, i) => [list.getX(i), list.getY(i), list.getZ(i)];
    let right = 0;
    for (let i = 0; i < corners.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => at(position, corners[i + k]));
      const [u, v] = [b, c].map((point) => point.map((value, k) => value - a[k]));
      const out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const facing = at(normal, corners[i]);
      right += out[0] * facing[0] + out[1] * facing[1] + out[2] * facing[2] >= 0;
    }
    assert.ok(right / (corners.length / 3) > 0.97);
  }
});
