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
  comeDown,
  comeOutside,
  goInside,
  onScreen,
  palaceMoving,
  rise,
  riseOver,
  SEEN,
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

function outOfTheWalls({ x, y, z }) {
  const { near, far, from, to, height } = ROOMS_SIDE;
  if (x > near - 0.1 && x < far + 0.1 && z > from - 0.1 && z < to + 0.1 && y < height + 0.05) {
    const room = Object.values(ROOMS).find((one) => x > one.near - 0.36 && x < one.wall - 0.1);
    assert.ok(room, `not in a back wall: ${x} ${y} ${z}`);
    assert.ok(y > 0.25, "above the low walls");
  }
  // Out of the court it goes over the columns on its right side.
  if (Math.abs(x) < COURT.halfWidth + 0.3 && x > COURT.open - 0.1 && z > COURT.back && z < 0.3) {
    assert.ok(y > COURT.wallHeight + 0.15, `over the columns: ${x} ${y} ${z}`);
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
          const seen = (room.wall - inside.x) * SEEN;
          const middle = (room.left + room.right) / 2;
          const reach = Math.abs(inside.z - middle) + (seen * aspect) / 2;
          assert.ok(reach <= painting.wide / 2 + 1e-6, "nothing beside the painting");
          assert.ok(inside.y - seen / 2 >= PAINTING.foot - 1e-6, "nothing under it");
          assert.ok(inside.y + seen / 2 <= PAINTING.foot + PAINTING.height + 1e-6, "nothing over it");
          comeOutside();
          fly(home, aspect, inside);
        }
      }
      goInside("yours", SHORT);
      const inside = fly(home, aspect, above);
      comeDown();
      const end = fly(home, aspect, inside);
      assert.ok(Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z) < 1e-6);
    });
  }
}

test("from the wall it turns to the right before it leaves the court", () => {
  Object.assign(rise, { at: 0, goal: 0 });
  Object.assign(visit, { at: 0, goal: 0 });
  const [home] = Object.values(HOMES);
  const start = eye(home, 1.78);
  riseOver();
  for (const now of flying(home, 1.78)) {
    assert.ok(now.az <= start.az + 1e-9, "never to the left");
    if (now.x > COURT.open) {
      assert.ok(now.az < -1, "it is facing the rooms by then");
    }
  }
});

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
