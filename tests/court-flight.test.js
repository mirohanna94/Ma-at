// The camera flies from the Nile to the wall of the court, over the barge and in through the gate, without touching anything.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PALACE_QUAY_X, PALACE_X, riverZ } from "../src/map/geography.js";
import {
  COURT,
  COURT_WALL,
  FLOOR,
  GATE,
  PALACE_SPOT,
  SCRIBES_DOOR,
  SCRIBES_SIDE,
} from "../src/map/palace-spot.js";
import {
  advanceFlight,
  chooseWay,
  flight,
  flyTo,
  inTheAir,
  standBefore,
  throughTheDoor,
  towardsTheScrolls,
  turn,
  viewFromFlight,
} from "../src/movement/court-flight.js";

globalThis.window = { __fast: false };
globalThis.matchMedia = () => ({ matches: false });

const MAST = 1.7; // the top of the barge at the quay, and a little more
const HOMES = {
  "a computer": { x: PALACE_X, z: 1.8, d: 38, el: 0.72, az: 0 },
  "a phone": { x: PALACE_X, z: 1.8, d: 48, el: 0.72, az: 0 },
  "close by": { x: PALACE_X, z: 0, d: 13, el: 0.72, az: 0 },
  "low down": { x: -9, z: 4, d: 25, el: 0.34, az: 0.4 },
  "just past the palace": { x: 1.5, z: 1.8, d: 38, el: 0.72, az: 0 },
  "far up the river": { x: 80, z: 3, d: 38, el: 0.72, az: 0 },
  "down by the sea": { x: -22, z: 1, d: 30, el: 0.72, az: 0.3 },
  "up the river on a phone": { x: 60, z: 1.8, d: 48, el: 0.72, az: -Math.PI / 2 },
  "all of Egypt": { x: 33, z: 0.6, d: 139, el: 0.92, az: 0 },
  "high up on a phone": { x: 33, z: 0.6, d: 140, el: 1.02, az: -Math.PI / 2 },
  "behind the palace": { x: -10, z: -4, d: 30, el: 0.9, az: Math.PI * 0.9 },
};

function cameraAt(home, at) {
  chooseWay(1, home);
  flight.at = at;
  const view = { ...home };
  const lift = viewFromFlight(view, home);
  const flat = Math.cos(view.el) * view.d;
  return {
    x: -view.x + Math.sin(view.az) * flat,
    y: lift + Math.sin(view.el) * view.d,
    z: riverZ(view.x) * 0.6 + view.z + Math.cos(view.az) * flat,
    view,
  };
}

standBefore(1.247, 0.045);

for (const [name, home] of Object.entries(HOMES)) {
  test("the flight from " + name + " starts from there and ends square on the wall", () => {
    const start = cameraAt(home, 0);
    for (const key in home) {
      assert.ok(Math.abs(start.view[key] - home[key]) < 1e-9, key);
    }
    const end = cameraAt(home, 1);
    assert.ok(Math.abs(end.x - COURT_WALL.x) < 1e-9);
    assert.ok(Math.abs(Math.sin(end.view.az)) < 1e-9 && Math.abs(end.view.el) < 1e-9);
    assert.ok(end.z > COURT_WALL.z + 2.4 && end.z < PALACE_SPOT.z - GATE.depth / 2);
  });

  test("the flight from " + name + " goes over the barge and through the gate, with no jump", () => {
    const quay = { x: -PALACE_QUAY_X, z: riverZ(PALACE_QUAY_X) - 1 };
    let last = cameraAt(home, 0);
    for (let i = 1; i <= 2000; i++) {
      const here = cameraAt(home, i / 2000);
      const step = Math.hypot(here.x - last.x, here.y - last.y, here.z - last.z);
      assert.ok(step < 0.004 * (home.d + Math.abs(home.x)) + 0.02, "a jump of " + step);
      if (Math.abs(here.z - PALACE_SPOT.z) < GATE.depth / 2 + 0.4 && here.y < 2.2) {
        assert.ok(Math.abs(here.x + PALACE_SPOT.x) < GATE.halfWidth - 0.1, "beside the gate");
        assert.ok(
          here.y < FLOOR + GATE.height - 0.1 && here.y > FLOOR + 0.2,
          "too high for the gate: " + here.y,
        );
      }
      if (Math.abs(here.z - quay.z) < 0.5 && Math.abs(here.x - quay.x) < 1.6) {
        assert.ok(here.y > MAST, "into the mast: " + here.y);
      }
      last = here;
    }
  });
}

test("you can turn back on the way, and whoever was waiting hears about it", async () => {
  flight.at = flight.goal = 0;
  const home = HOMES["a computer"];
  const there = flyTo(1, home);
  advanceFlight(1);
  assert.ok(flight.at > 0.2 && flight.at < 1);
  const back = flyTo(0, home);
  await there;
  assert.equal(flight.goal, 0);
  for (let i = 0; i < 60; i++) {
    advanceFlight(0.05);
  }
  await back;
  assert.equal(flight.at, 0);
});

test("from far along the river it comes down to the water and follows the river", () => {
  const home = HOMES["far up the river"];
  let low = 0;
  for (let i = 0; i <= 400; i++) {
    const here = cameraAt(home, i / 400);
    if (-here.x > 12 && here.y < 2.6) {
      low++;
      assert.ok(here.y > MAST, "into a sail: " + here.y);
      assert.ok(Math.abs(here.z - riverZ(-here.x)) < 1.2, "over the land: " + (here.z - riverZ(-here.x)));
    }
  }
  assert.ok(low > 100, "only low for " + low);
});

test("in the court it goes through the door to the scribe without touching anything, and faces the wall again to leave", () => {
  const home = HOMES["a computer"];
  flight.at = flight.goal = turn.at = turn.goal = 0;
  turn.ready = false;
  const place = () => {
    const view = { ...home };
    const lift = viewFromFlight(view, home);
    const flat = Math.cos(view.el) * view.d;
    return {
      x: -view.x + Math.sin(view.az) * flat - COURT_WALL.x,
      y: lift + Math.sin(view.el) * view.d,
      z: riverZ(view.x) * 0.6 + view.z + Math.cos(view.az) * flat - PALACE_SPOT.z,
      az: view.az,
    };
  };
  const fly = (goal) => {
    flyTo(goal, home, true);
    let last = place();
    for (let i = 0; inTheAir(); i++) {
      assert.ok(i < 2000, "it never gets there");
      if (i === 700 && goal) {
        assert.equal(turn.at, 0, "it waits at the wall for the room");
        turn.ready = true;
      }
      advanceFlight(1 / 120);
      const here = place();
      assert.ok(Math.hypot(here.x - last.x, here.y - last.y, here.z - last.z) < 0.6, "a jump");
      if (here.y < GATE.height && Math.abs(here.z) < GATE.depth / 2) {
        assert.ok(Math.abs(here.x) < GATE.halfWidth - 0.08, "into the gate: " + here.x);
      }
      if (here.z < -GATE.depth / 2) {
        assert.ok(here.x < COURT.open && here.z > COURT.back + 0.1, "into a column");
      }
      if (turn.at && here.x < SCRIBES_DOOR.face + 0.1) {
        assert.ok(Math.abs(here.z - SCRIBES_SIDE.middle) < SCRIBES_DOOR.halfWidth - 0.1, "into the frame");
        assert.ok(
          here.y > FLOOR + 0.2 && here.y < FLOOR + SCRIBES_DOOR.height - 0.1,
          "too high for the door",
        );
      }
      // From here on only the room is drawn, so the door has to fill even a very wide screen.
      if (throughTheDoor()) {
        const seen = Math.max(0, here.x - SCRIBES_DOOR.face) * Math.tan((14 * Math.PI) / 180) * 3.2;
        assert.ok(seen < SCRIBES_DOOR.halfWidth, "the frame is still in view: " + here.x);
      }
      last = here;
    }
    return last;
  };
  const there = fly(1);
  assert.ok(Math.abs(Math.sin(there.az) - 1) < 1e-9, "straight ahead in the room");
  assert.ok(there.x < SCRIBES_DOOR.face && Math.abs(there.z - SCRIBES_SIDE.middle) < 1e-9);
  assert.equal(towardsTheScrolls(), 1);
  fly(0);
  assert.equal(turn.at, 0);
});
