// Where the palace stands, and the size of its court. The gate faces the river, and the great wall is at the back.
import { riverZ, stretchX, WIDER } from "./geography.js";

const x = stretchX(-16.6);
export const PALACE_SPOT = { x, z: riverZ(x) - 6.2 - WIDER };
export const FLOOR = 0.05;

// Measured from the middle of the gate. `open` is half of what lies between the two rows of columns.
export const COURT = { back: -3.1, halfWidth: 2.3, open: 0.9, wallHeight: 1.12 };
export const GATE = { height: 1.24, halfWidth: 0.34, depth: 0.95 };

// The four stones for the season's work stand in a row along the left side of the court, looking across it. `row` is how long
// the row may be, and `farthest` how far back you can step before you bump into the columns.
export const STONES_SIDE = { wall: -2.215, face: -2.02, middle: -1.9, row: 2.3, farthest: 2.8 };

// The middle of the foot of the painted wall, on the stage, where east and west are the other way round.
export const COURT_WALL = { x: -x, y: FLOOR, z: PALACE_SPOT.z + COURT.back };
