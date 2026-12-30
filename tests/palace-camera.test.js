// The camera turns away from the wall of the court, rises over the rooms and goes down into one, without touching anything.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PALACE_X, riverZ } from "../src/map/geography.js";
import {
  COURT,
  COURT_WALL,
  FLOOR,
  PAINTING,
  PALACE_SPOT,
  ROOMS,
  ROOMS_SIDE,
} from "../src/map/palace-spot.js";
import {
  aboveTheRooms,
  advancePalace,
  beforeTheGarden,
  comeDown,
  comeOutside,
  goInside,
  onScreen,
  palaceMoving,
  rise,
  riseOver,
  SEEN_INSIDE,
  viewInPalace,
  visit,
} from "../src/movement/palace-camera.js";

globalThis.window = { __fast: false };
globalThis.matchMedia = () => ({ matches: false });

const WALL_LIFT = 0.6;
const HOMES = {
  "the wall of the court": [
    { x: -COURT_WALL.x, z: COURT_WALL.z - riverZ(-COURT_WALL.x) * 0.6, d: 2.5, el: 0, az: 0 },
    WALL_LIFT,
  ],
  "the Nile": [{ x: PALACE_X, z: 1.8, d: 38, el: 0.72, az: 0 }, 0],
  "the Nile on a phone": [{ x: PALACE_X, z: 1.8, d: 48, el: 0.72, az: 0 }, 0],
  "a turned map": [{ x: 10, z: 1.8, d: 48, el: 0.72, az: Math.PI * 1.5 }, 0],
};
const SCREENS = { "a computer": 1366 / 768, "a phone": 390 / 844, "a tablet": 4 / 3 };
const LONG = { whole: 2.14, wide: 1.64 };
const SHORT = { whole: 1.43, wide: 1.43 };
const FRAME = 1 / 60;

function eye([home, lift], aspect) {
  const view = { ...home };
  const y = viewInPalace(view, lift, aspect);
  const flat = Math.cos(view.el) * view.d;
  return {
    x: -view.x + Math.sin(view.az) * flat + PALACE_SPOT.x, // measured from the gate, like the rooms
    y: y + Math.sin(view.el) * view.d - FLOOR,
    z: riverZ(view.x) * 0.6 + view.z + Math.cos(view.az) * flat - PALACE_SPOT.z,
    az: view.az,
    el: view.el,
    d: view.d,
  };
}

function* flying(home, aspect) {
  for (let frame = 0; palaceMoving(); frame++) {
    assert.ok(frame < 1000, "it arrives");
    advancePalace(FRAME);
    yield eye(home, aspect);
  }
}

const inside = (value, from, to, room = 0.05) => value > from - room && value < to + room;

function outOfTheWalls({ x, y, z }) {
  const { near, far, from, to, height } = ROOMS_SIDE;
  const { garden, left, middle, wingBack } = ROOMS;
  const where = `${x} ${y} ${z}`;
  assert.ok(y > 0.25, "above the furniture: " + where);
  if (y < height + 0.1 && inside(x, near, far) && inside(z, from, to)) {
    assert.ok(!inside(x, garden.wall, left.near), "in the wall behind the garden: " + where);
    assert.ok(x < left.wall - 0.1, "in the back wall: " + where);
    const sides =
      x < garden.wall
        ? [from, wingBack.right, garden.left, to]
        : [from, wingBack.right, left.right, middle.right, to];
    assert.ok(!sides.some((side) => inside(z, side - 0.06, side + 0.06)), "in a side wall: " + where);
  }
  // The columns and beams on the right of the court.
  if (inside(x, COURT.open, COURT.halfWidth, 0.12) && inside(z, COURT.back, 0)) {
    assert.ok(y > 1.25, "over the beams: " + where);
  }
}

function fly(home, aspect, before) {
  let last = before;
  for (const now of flying(home, aspect)) {
    outOfTheWalls(now);
    const step = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z);
    assert.ok(
      step < 0.055 * Math.max(last.y, 0) + 0.06,
      `no jump, and slower down low: ${step} at ${last.y}`,
    );
    assert.ok(Math.abs(now.az - last.az) < 0.06 && Math.abs(now.el - last.el) < 0.06, "no sudden turn");
    last = now;
  }
  return last;
}

for (const [from, home] of Object.entries(HOMES)) {
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    test(`from ${from} on ${screen}, into every room and back`, () => {
      Object.assign(rise, { at: 0, goal: 0 });
      Object.assign(visit, { at: 0, goal: 0 });
      const start = eye(home, aspect);
      riseOver();
      const above = fly(home, aspect, start);
      for (const [name, room] of Object.entries(ROOMS)) {
        for (const painting of [LONG, SHORT]) {
          goInside(name, painting, 0.5);
          const inside = fly(home, aspect, above);
          assert.ok(Math.abs(inside.el) < 1e-6 && Math.abs(Math.cos(inside.az)) < 1e-6, "square on");
          const seen = (room.wall - inside.x) * SEEN_INSIDE;
          const middle = (room.left + room.right) / 2;
          const reach = Math.abs(inside.z - middle) + (seen * aspect) / 2;
          assert.ok(reach <= painting.wide / 2 + 1e-6, "nothing beside the painting");
          assert.ok(inside.y - seen / 2 >= PAINTING.foot - 1e-6, "nothing under it");
          assert.ok(inside.y + seen / 2 <= PAINTING.foot + PAINTING.height + 1e-6, "nothing over it");
          comeOutside();
          fly(home, aspect, inside);
        }
      }
      goInside("middle", SHORT);
      const inside = fly(home, aspect, above);
      comeDown();
      const end = fly(home, aspect, inside);
      assert.ok(Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z) < 1e-6);
    });
  }
}

for (const [screen, aspect] of Object.entries(SCREENS)) {
  test(
    "from the wall it turns right and stands still before the garden, and only then rises, on " + screen,
    () => {
      Object.assign(rise, { at: 0, goal: 0 });
      Object.assign(visit, { at: 0, goal: 0 });
      const [home] = Object.values(HOMES);
      let last = eye(home, aspect);
      let still = 0;
      const stop = beforeTheGarden(aspect);
      riseOver();
      for (const now of flying(home, aspect)) {
        const moved = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z);
        assert.ok(now.az <= last.az + 1e-9, "never to the left");
        if (moved < 1e-9 && rise.at < 0.9) {
          still += FRAME;
          assert.ok(Math.abs(Math.cos(now.az)) < 1e-6, "square on to the garden");
          assert.ok(
            Math.abs(now.z - (stop.z - PALACE_SPOT.z)) < 1e-6 && now.y < 0.9,
            "at the height of somebody standing",
          );
        } else if (!still) {
          assert.ok(now.y < 0.9 && Math.abs(now.x) < COURT.halfWidth, "it stays down in the court");
        }
        last = now;
      }
      assert.ok(still > 1.4, "long enough to see it: " + still);
    },
  );
}

test("every room is on the screen from above, on any screen", () => {
  for (const aspect of [...Object.values(SCREENS), 0.45, 2.3]) {
    assert.ok(aboveTheRooms(aspect).d > 6);
    for (const { near, wall, left, right } of Object.values(ROOMS)) {
      for (const point of [
        { x: near, y: 0, z: left },
        { x: wall, y: ROOMS_SIDE.height, z: right },
      ]) {
        const [x, y] = onScreen(point, aspect);
        assert.ok(x > 0 && x < 1 && y > 0.02 && y < 1, `${x} ${y}`);
      }
    }
  }
});
