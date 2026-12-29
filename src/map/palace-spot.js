// Where the palace stands, and the size of its court. The gate faces the river, and the great wall is at the back.
import { riverZ, stretchX } from "./geography.js";

const x = stretchX(-16.6);
export const PALACE_SPOT = { x, z: riverZ(x) - 6.2 };
export const FLOOR = 0.05;

// Measured from the middle of the gate. `open` is half of what lies between the two rows of columns.
export const COURT = { back: -3.1, halfWidth: 2.3, open: 0.9, wallHeight: 1.12 };
export const GATE = { height: 1.24, halfWidth: 0.34, depth: 0.95 };

// The four stones for the season's work stand in a row along the left side of the court, looking across it. `row` is how long
// the row may be, and `farthest` how far back you can step before you bump into the columns.
export const STONES_SIDE = { wall: -2.215, face: -2.02, middle: -1.9, row: 2.3, farthest: 2.8 };

// The middle of the foot of the painted wall, on the stage, where east and west are the other way round.
export const COURT_WALL = { x: -x, y: FLOOR, z: PALACE_SPOT.z + COURT.back };

// The rooms, on the other side of the columns: two rows of three with a passage in front of each, and no roofs. All of this is
// measured from the middle of the gate, on the stage. You look at them from the side of the court, so `x` goes further away and
// `z` goes from left to right. `wall` is where the painting hangs, at the back of a room.
export const ROOMS_SIDE = { near: 2.42, far: 6.1, from: -7.4, to: -2, height: 0.95, sill: 0.2 };
const PASSAGE = 0.36;
const DEEP = (ROOMS_SIDE.far - ROOMS_SIDE.near) / 2;
const WIDE = (ROOMS_SIDE.to - ROOMS_SIDE.from) / 3;
export const ROOMS = {};
[
  ["kitchen", "garden", "guests"],
  ["hers", "yours", "children"],
].forEach((row, away) =>
  row.forEach((name, column) => {
    const near = ROOMS_SIDE.near + away * DEEP + PASSAGE;
    const left = ROOMS_SIDE.from + column * WIDE;
    ROOMS[name] = { near, wall: ROOMS_SIDE.near + (away + 1) * DEEP, left, right: left + WIDE };
  }),
);

// The painting on the wall of a room: how high it hangs, how high it is, and the most of the wall that it may take.
export const PAINTING = { foot: 0.1, height: 0.78, widest: WIDE - 0.16 };
