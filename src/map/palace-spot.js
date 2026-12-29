// Where the palace stands, and the size of its court. The gate faces the river, and the great wall is at the back.
import { riverZ, stretchX } from "./geography.js";

const x = stretchX(-16.6);
export const PALACE_SPOT = { x, z: riverZ(x) - 6.2 };
export const FLOOR = 0.05;

// Measured from the middle of the gate. `open` is half of what lies between the two rows of columns.
export const COURT = { back: -3.1, halfWidth: 2.3, open: 0.9, wallHeight: 1.12 };
export const GATE = { height: 1.24, halfWidth: 0.34, depth: 0.95 };

// The middle of the foot of the painted wall, on the stage, where east and west are the other way round.
export const COURT_WALL = { x: -x, y: FLOOR, z: PALACE_SPOT.z + COURT.back };
