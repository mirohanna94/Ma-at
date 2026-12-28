// Checks the golden gods: whole, standing on their plinths, right way round, and with heads that come off.
import { test } from "node:test";
import assert from "node:assert/strict";

// The map is made for a browser, and only asks it this before anything is drawn.
globalThis.matchMedia = () => ({ matches: false });

const { godShapes } = await import("../src/art/gods.js");
const { CITIES } = await import("../src/text/cities.js");
const gods = CITIES.map(({ id }) => ({ id, ...godShapes(id) }));

function heights(shape) {
  const { position } = shape.attributes;
  return [...shape.index.array].map((corner) => position.getY(corner));
}
const lowest = (shape) => heights(shape).reduce((a, b) => Math.min(a, b));
const highest = (shape) => heights(shape).reduce((a, b) => Math.max(a, b));

test("every god stands on a plinth, with the head on top of the body", () => {
  for (const { id, body, neck, head } of gods) {
    assert.ok(Math.abs(lowest(body) - 0.2) < 0.02, id);
    assert.ok(lowest(head) > 0.6, id);
    assert.ok(highest(head) > highest(body), id);
    assert.ok(neck.index.count > 60, id + " has raw stone where the head was");
  }
});

test("every triangle of a god faces the way its corners do", () => {
  for (const { id, body, head } of gods) {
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
      assert.ok(right / (corners.length / 3) > 0.95, id);
    }
  }
});
