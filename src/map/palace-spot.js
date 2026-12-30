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

// The rest of the palace, on the right of the court: a garden court that you look into between the columns, the kitchens beside
// it, three rooms in a row behind them, and a wing with two more at the far end. Nothing has a roof but the walks around the
// garden. All of it is measured from the middle of the gate, on the stage, and you look at it from the court, so `x` goes
// further away and `z` goes from left to right. `wall` is where the painting hangs, at the back of a room.
export const ROOMS_SIDE = { near: 2.4, far: 6.15, from: -7.2, to: -0.8, height: 0.95 };
export const HOUSE_FROM = -5.6; // the wing lies between this and `from`
const MIDDLE_WALL = 4.62; // between the garden and the rooms behind it
const WIDE = (ROOMS_SIDE.to - HOUSE_FROM) / 3;
const GARDEN_FROM = -3.4;
const roomBehind = (column) => ({
  near: MIDDLE_WALL + 0.1,
  wall: ROOMS_SIDE.far - 0.1,
  left: HOUSE_FROM + column * WIDE,
  right: HOUSE_FROM + (column + 1) * WIDE,
});
// The pharaoh always sleeps in the middle. What the other four are for is different in each reign: src/palace/store.js.
export const ROOMS = {
  kitchen: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: HOUSE_FROM, right: GARDEN_FROM },
  garden: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: GARDEN_FROM, right: ROOMS_SIDE.to },
  left: roomBehind(0),
  middle: roomBehind(1),
  right: roomBehind(2),
  wingBack: { ...roomBehind(0), left: ROOMS_SIDE.from, right: HOUSE_FROM },
  wingFront: { near: ROOMS_SIDE.near, wall: MIDDLE_WALL, left: ROOMS_SIDE.from, right: HOUSE_FROM },
};
// Behind the great wall and in front of the kitchens lies an orchard, inside a low wall.
export const ORCHARD = { near: 0.1, far: ROOMS_SIDE.near, from: HOUSE_FROM, to: COURT.back - 0.34 };
// You stand in line with the pool to look into the garden.
export const GARDEN_MIDDLE = (GARDEN_FROM + ROOMS_SIDE.to) / 2;

// The painting on the wall of a room: how high it hangs, how high it is, and the most of the wall that it may take.
export const PAINTING = { foot: 0.1, height: 0.78, widest: WIDE - 0.16 };

// Where the stone with the name of each place stands: on the wall in front of it. Those in a row can't be wider than their
// rooms. A tall screen sees the whole court, so the court's name stands on its front wall there, and otherwise over the columns.
const inTheMiddle = ({ left, right }) => (left + right) / 2;
const inTheRow = (room) => ({
  x: MIDDLE_WALL + 0.02,
  y: ROOMS_SIDE.height + 0.07,
  z: inTheMiddle(room),
  widest: WIDE - 0.05,
});
export const SIGN_SPOTS = {
  left: inTheRow(ROOMS.left),
  middle: inTheRow(ROOMS.middle),
  right: inTheRow(ROOMS.right),
  wingBack: inTheRow(ROOMS.wingBack),
  wingFront: { x: ROOMS_SIDE.near, y: 0.49, z: inTheMiddle(ROOMS.wingFront), widest: WIDE - 0.05 },
  kitchen: { x: ROOMS_SIDE.near, y: 0.49, z: inTheMiddle(ROOMS.kitchen) },
  garden: { x: COURT.halfWidth, y: 1.21, z: GARDEN_MIDDLE },
  throne: {
    x: COURT.open + 0.05,
    y: 1.19,
    z: GARDEN_MIDDLE,
    tall: { x: -COURT.halfWidth, y: COURT.wallHeight + 0.08, z: COURT.back / 2 },
  },
};
