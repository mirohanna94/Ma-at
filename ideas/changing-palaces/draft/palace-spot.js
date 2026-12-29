// Where the palace stands, and the size of its court. The gate faces the river, and the great wall is at the back.
import { riverZ, stretchX } from "../../../src/map/geography.js";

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

// The rest of the palace, on the right of the court: a garden court that you look into between the columns, the kitchens beside
// it, and the family's rooms in a row behind them. Nothing has a roof but the walks around the garden. All of it is measured
// from the middle of the gate, on the stage, and you look at it from the court, so `x` goes further away and `z` goes from
// left to right. `wall` is where the painting hangs, at the back of a room.
export const ROOMS_SIDE = { near: 2.4, far: 6.15, from: -7.85, to: -0.8, height: 0.95 };
export const HOUSE_FROM = -5.6; // the wing lies between this and `from`
const MIDDLE_WALL = 4.62; // between the garden and the family's rooms
const WIDE = (ROOMS_SIDE.to - HOUSE_FROM) / 3;
const GARDEN_FROM = -3.4;
const familyRoom = (column) => ({
  near: MIDDLE_WALL + 0.1,
  wall: ROOMS_SIDE.far - 0.1,
  left: HOUSE_FROM + column * WIDE,
  right: HOUSE_FROM + (column + 1) * WIDE,
});
export const ROOMS = {
  kitchen: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: HOUSE_FROM, right: GARDEN_FROM },
  garden: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: GARDEN_FROM, right: ROOMS_SIDE.to },
};
// Where things can go: three rooms at the back, and the two of the wing. PLAN says what is in each, for one pharaoh.
export const SLOTS = {
  left: familyRoom(0),
  middle: familyRoom(1),
  right: familyRoom(2),
  wingBack: { ...familyRoom(0), left: ROOMS_SIDE.from, right: HOUSE_FROM },
  wingFront: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: ROOMS_SIDE.from, right: HOUSE_FROM },
};
export const PLAN = globalThis.palacePlan;
for (const slot in PLAN) {
  ROOMS[PLAN[slot]] = SLOTS[slot];
}
ROOMS.children ??= SLOTS.right; // so that the page of the game still works without them
// Behind the great wall and in front of the kitchens lies an orchard, inside a low wall.
export const ORCHARD = { near: 0.1, far: ROOMS_SIDE.near, from: HOUSE_FROM, to: COURT.back - 0.34 };
// You stand in line with the pool to look into the garden.
export const GARDEN_MIDDLE = (GARDEN_FROM + ROOMS_SIDE.to) / 2;

// The painting on the wall of a room: how high it hangs, how high it is, and the most of the wall that it may take.
export const PAINTING = { foot: 0.1, height: 0.78, widest: WIDE - 0.16 };

// Where the stones with the names stand (see src/art/room-signs.js).
const inTheMiddle = ({ left, right }) => (left + right) / 2;
const onTheWall = (room) =>
  room.wall > MIDDLE_WALL
    ? { x: MIDDLE_WALL + 0.02, y: ROOMS_SIDE.height + 0.07, z: inTheMiddle(room), widest: WIDE - 0.05 }
    : { x: ROOMS_SIDE.near, y: 0.49, z: inTheMiddle(room) };
export const SIGN_SPOTS = Object.fromEntries(
  Object.entries(ROOMS).map(([what, room]) => [what, onTheWall(room)]),
);
SIGN_SPOTS.garden = { x: COURT.halfWidth, y: 1.21, z: GARDEN_MIDDLE };
SIGN_SPOTS.throne = { x: COURT.open + 0.05, y: 1.19, z: GARDEN_MIDDLE };
