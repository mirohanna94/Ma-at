// The palace: a gate with two towers, an open court, and at the back of it the great wall where everybody at court is carved
// (see court-wall.js). There are columns on the right, and the four stones for the season's work on the left. The camera flies in through the gate, so nothing may stand in the way.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CEDAR, column, cornice, GOLD, mast, sloping } from "./city-parts.js";
import { buildSideWall } from "./side-wall.js";
import { buildCourtWall } from "./court-wall.js";
import { buildPalaceRooms } from "./palace-rooms.js";
import { BLUE, RED } from "./palette.js";
import { addMesh, box, builtMaterial } from "./shapes.js";
import { aged } from "./worn.js";
import { fromRiver, PALACE_QUAY_X, riverZ } from "../map/geography.js";
import {
  COURT,
  FLOOR,
  GARDEN_MIDDLE,
  GATE,
  PALACE_SPOT,
  ROOMS_SIDE,
  SCRIBES_DOOR,
  SCRIBES_SIDE,
} from "../map/palace-spot.js";
import { riverHalfWidth } from "../map/river-shape.js";

const STONE = "#ecd2a0";
const PALE = "#e0c592";
const TOWER = { x: 0.99, width: 1.32, height: 1.85, depth: GATE.depth, lean: 0.09 };

function gate() {
  const front = TOWER.depth / 2;
  const tower = (side) => [
    sloping(TOWER.width, TOWER.height, TOWER.depth, TOWER.lean, STONE, side * TOWER.x, 0, 0),
    ...cornice(
      TOWER.width - TOWER.lean * 2,
      TOWER.depth - TOWER.lean * 2,
      PALE,
      side * TOWER.x,
      TOWER.height,
      0,
      0.11,
    ),
    box(0.09, 1.45, 0.05, RED, side * TOWER.x - 0.27, 0.12, front - 0.02),
    box(0.09, 1.45, 0.05, BLUE, side * TOWER.x + 0.27, 0.12, front - 0.02),
    ...mast(side * 1.52, front + 0.12, 2.5, side > 0 ? BLUE : RED),
    // The doors stand open inside the gate, so that nothing sticks out into the court.
    box(0.035, GATE.height - 0.05, 0.4, CEDAR, side * GATE.halfWidth, 0.02, -front + 0.22),
    box(0.04, 0.03, 0.4, GOLD, side * GATE.halfWidth, 0.3, -front + 0.22),
    box(0.04, 0.03, 0.4, GOLD, side * GATE.halfWidth, 0.85, -front + 0.22),
  ];
  return [
    ...tower(-1),
    ...tower(1),
    box(0.95, 0.24, TOWER.depth * 0.72, "#e2c38c", 0, GATE.height, 0),
    ...cornice(0.8, TOWER.depth * 0.72, PALE, 0, GATE.height + 0.24, 0, 0.07),
    box(0.3, 0.035, 0.02, BLUE, 0, GATE.height + 0.11, TOWER.depth * 0.36),
    box(0.075, 0.075, 0.03, GOLD, 0, GATE.height + 0.09, TOWER.depth * 0.36),
  ];
}

// The frame of the door to the scribe's room. What you see through it is the room itself: src/ui/scribe-visit.js.
function scribesDoor(wall) {
  const { height, halfWidth, face } = SCRIBES_DOOR;
  const [deep, middle] = [wall + face, SCRIBES_SIDE.middle];
  const x = wall - deep / 2;
  const front = -face - 0.004;
  return [
    box(0.02, height, halfWidth * 2, "#2a190c", -face + 0.05, 0, middle),
    box(deep, 0.13, halfWidth * 2 + 0.24, PALE, x, height, middle),
    ...cornice(deep, halfWidth * 2 + 0.24, PALE, x, height + 0.13, middle, 0.08),
    box(0.012, 0.022, halfWidth * 2 + 0.24, RED, front, height + 0.012, middle),
    box(0.012, 0.022, halfWidth * 2 + 0.24, BLUE, front, height + 0.098, middle),
    // The sun with its wings, as over the gate.
    box(0.012, 0.024, 0.36, BLUE, front, height + 0.053, middle),
    box(0.024, 0.05, 0.05, GOLD, front, height + 0.04, middle),
    ...[-1, 1].flatMap((side) => [
      box(deep, height, 0.12, PALE, x, 0, middle + side * (halfWidth + 0.06)),
      box(0.012, height, 0.022, BLUE, front, 0, middle + side * (halfWidth + 0.04)),
      box(0.012, height, 0.022, RED, front, 0, middle + side * (halfWidth + 0.08)),
    ]),
  ];
}

function court() {
  const { back, halfWidth, open, wallHeight } = COURT;
  const front = -TOWER.depth / 2;
  const deep = front - back;
  const middle = (front + back) / 2;
  const aisle = halfWidth - open;
  const parts = [
    box(halfWidth * 2, 0.03, deep, "#dcc08e", 0, -0.02, middle),
    // The great wall itself is thick, and its painted face is drawn by court-wall.js.
    box(halfWidth * 2 + 0.16, wallHeight, 0.26, STONE, 0, 0, back - 0.14),
    ...cornice(halfWidth * 2 + 0.16, 0.26, PALE, 0, wallHeight, back - 0.14, 0.09),
  ];
  for (const side of [-1, 1]) {
    const inner = side * (open + 0.09);
    const over = side * (open + aisle / 2);
    parts.push(box(0.45, wallHeight * 0.98, 0.16, STONE, side * (halfWidth - 0.2), 0, front - 0.06));
    // The left side is open to the sky, for the way to the scribe (see side-wall.js). The world is mirrored, so it is on the right here.
    if (side > 0) {
      parts.push(
        box(0.16, wallHeight, deep, STONE, side * halfWidth, 0, middle),
        ...cornice(0.16, deep, PALE, side * halfWidth, wallHeight, middle, 0.05),
        ...scribesDoor(halfWidth),
      );
      continue;
    }
    parts.push(
      box(0.17, 0.11, deep, PALE, inner, 0.96, middle),
      box(0.175, 0.03, deep, BLUE, inner, 0.985, middle),
      // The far side of the walk is open too, so that you look between the columns into the garden (see palace-rooms.js).
      box(0.17, 0.11, deep, PALE, side * halfWidth, 0.96, middle),
      box(0.175, 0.03, deep, BLUE, side * halfWidth, 0.985, middle),
      ...cornice(0.17, deep, PALE, side * halfWidth, 1.13, middle, 0.05),
    );
    // Only beams of cedar lie across the walk, so that the garden stays in view when the camera rises over it.
    for (let z = back + 0.12; z < front; z += 0.26) {
      parts.push(box(aisle + 0.04, 0.05, 0.055, CEDAR, over - side * 0.045, 1.07, z));
    }
    // Between the garden and the gate it is closed.
    parts.push(
      box(
        0.16,
        wallHeight,
        front - ROOMS_SIDE.to + 0.1,
        STONE,
        side * halfWidth,
        0,
        (front + ROOMS_SIDE.to - 0.1) / 2,
      ),
    );
    // The gap in the middle is wider, in line with the pool.
    for (const away of [-0.92, -0.52, 0.52, 0.92, 1.32]) {
      parts.push(...column(inner, 0, GARDEN_MIDDLE + away, 0.96, 0.066));
    }
    for (const away of [-0.88, 0.88]) {
      parts.push(...column(side * halfWidth, 0, GARDEN_MIDDLE + away, 0.96, 0.066));
    }
  }
  return parts;
}

export function buildPalace() {
  const { x, z } = PALACE_SPOT;
  // Built dead straight, because crooked pieces leave cracks that show from close by.
  addMesh(aged(mergeGeometries([...gate(), ...court()]), { much: 0 }), builtMaterial, x, FLOOR, z);
  buildCourtWall();
  buildSideWall();
  buildPalaceRooms();
}

export function buildPalaceQuay() {
  const riverMiddle = riverZ(PALACE_QUAY_X);
  const halfWidth = riverHalfWidth(PALACE_QUAY_X);
  const land = fromRiver(4.6);
  addMesh(
    mergeGeometries([
      box(1, 0.1, land - halfWidth + 0.2, "#e6cb95", 0, 0.03, -halfWidth - (land - halfWidth) / 2 + 0.1),
      box(2.5, 0.17, 0.5, "#dcbb84", 0, -0.06, -halfWidth + 0.02),
      ...[-1.12, 1.12].flatMap((item) => [
        box(0.16, 0.5, 0.16, "#dcbb84", item, 0.1, -halfWidth - 0.05),
        box(0.2, 0.05, 0.2, "#2b5da6", item, 0.6, -halfWidth - 0.05),
        box(0.11, 0.09, 0.11, "#eeb63f", item, 0.65, -halfWidth - 0.05),
      ]),
      ...[0, 1, 2, 3].flatMap((item) =>
        [-0.66, 0.66].map((item2) =>
          box(0.2, 0.16, 0.34, "#d8b077", item2, 0.05, -halfWidth - 0.75 - item * 0.72),
        ),
      ),
    ]),
    builtMaterial,
    PALACE_QUAY_X,
    0,
    riverMiddle,
  );
}
