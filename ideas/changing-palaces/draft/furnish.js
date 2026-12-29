// What stands in the rooms that not every pharaoh has. `room` is where it is, and `tools` are the shapes of palace-rooms.js.
import { TorusGeometry } from "three";
import { ball, CEDAR, GOLD } from "../../../src/art/city-parts.js";
import { godShapes, goldenLook } from "../../../src/art/gods.js";
import { BLUE, RED } from "../../../src/art/palette.js";
import { addMesh, box, cylinder, paint, placeShape } from "../../../src/art/shapes.js";
import { FLOOR, PALACE_SPOT } from "./palace-spot.js";

const LINEN = "#f3ead6";
const COPPER = "#c0713c";
const HIDE = ["#efe3cb", "#7a4a2b", "#efe3cb", "#3f2a1d"];
const middle = ({ left, right }) => (left + right) / 2;

const spear = (x, z, lean = 0.12) => [
  placeShape(cylinder(0.011, 0.011, 0.74, CEDAR, 0, 0, 0, 5), -x, 0.36, z, lean),
  placeShape(cylinder(0.002, 0.026, 0.11, COPPER, 0, 0, 0, 5), -x, 0.77, z + 0.42 * lean, lean),
];

// Shields of cowhide with a round top, in a row against a wall on the left.
const shield = (x, z, colour) => [
  placeShape(box(0.2, 0.24, 0.022, colour), -x, 0.14, z, 0.16),
  placeShape(cylinder(0.1, 0.1, 0.022, colour, 0, 0, 0, 14), -x, 0.26, z + 0.018, Math.PI / 2 + 0.16),
  placeShape(ball(0.024, COPPER, 0, 0, 0), -x, 0.16, z + 0.018),
];

function chariot(x, z) {
  const wheel = (at) => [
    placeShape(paint(new TorusGeometry(0.155, 0.014, 6, 20), CEDAR), -x, 0.17, at),
    ...[0, 1, 2].map((i) => placeShape(box(0.3, 0.014, 0.014, GOLD), -x, 0.17, at, 0, 0, (i * Math.PI) / 3)),
  ];
  return [
    ...wheel(z - 0.2),
    ...wheel(z + 0.2),
    cylinder(0.014, 0.014, 0.42, CEDAR, -x, -0.04, z, 5),
    box(0.26, 0.02, 0.3, CEDAR, -x + 0.02, 0.17, z),
    box(0.02, 0.2, 0.3, RED, -x + 0.15, 0.18, z),
    box(0.24, 0.12, 0.02, RED, -x + 0.03, 0.18, z - 0.15),
    box(0.24, 0.12, 0.02, RED, -x + 0.03, 0.18, z + 0.15),
    box(0.024, 0.024, 0.31, GOLD, -x + 0.15, 0.38, z),
    placeShape(box(0.62, 0.022, 0.022, CEDAR), -x + 0.44, 0.15, z, 0, 0, -0.12),
    box(0.022, 0.022, 0.36, GOLD, -x + 0.74, 0.1, z),
  ];
}

const scroll = (x, y, z) =>
  placeShape(cylinder(0.02, 0.02, 0.15, "#e6cf96", 0, 0, 0, 7), -x, y, z, Math.PI / 2);

// Shelves against the wall on the left, full of scrolls.
function shelves(x, z, long) {
  const parts = [box(long, 0.5, 0.03, CEDAR, -x, 0, z)];
  for (let row = 0; row < 3; row++) {
    parts.push(box(long, 0.02, 0.17, CEDAR, -x, 0.04 + row * 0.17, z + 0.08));
    for (let i = 0; i * 0.052 < long - 0.06; i++) {
      if ((i * 7 + row * 3) % 9) {
        parts.push(scroll(x - long / 2 + 0.04 + i * 0.052, 0.082 + row * 0.17, z + 0.09));
      }
    }
  }
  return parts;
}

const FURNISH = {
  shrine(room, { block, mat, pot }) {
    const x = room.near + 0.86;
    const z = middle(room);
    const { body, head } = godShapes("wst");
    for (const shape of [body, head]) {
      const god = addMesh(shape, goldenLook, PALACE_SPOT.x - x, FLOOR + 0.02, PALACE_SPOT.z + z, Math.PI / 2);
      god.scale.setScalar(0.3);
    }
    return [
      block(x, z, 0.42, 0.08, 0.42, LINEN),
      ...mat(room.near + 0.42, z, 0.4, 0.5, [BLUE, GOLD, BLUE]),
      block(room.near + 0.5, z - 0.5, 0.2, 0.2, 0.26, LINEN),
      ball(0.04, "#c98f4e", -(room.near + 0.47), 0.22, z - 0.55),
      ball(0.04, RED, -(room.near + 0.54), 0.22, z - 0.47),
      block(room.near + 0.5, z + 0.5, 0.2, 0.2, 0.26, LINEN),
      ball(0.05, "#5f7a3c", -(room.near + 0.5), 0.23, z + 0.5),
      pot(room.near + 0.2, z - 0.6, 1.4),
      pot(room.near + 0.2, z + 0.6, 1.4),
    ];
  },
  commander(room, { block, mat, bed, stool }) {
    const { near, left, right } = room;
    return [
      ...mat(near + 0.6, middle(room), 0.6, 0.5, ["#7a4a2b", "#c9a55f", "#7a4a2b"]),
      ...bed(near + 0.62, right - 0.32, 0.66, "#8a5a36", CEDAR),
      ...[0.34, 0.6, 0.86, 1.12].flatMap((at, i) => shield(near + at, left + 0.12, HIDE[i])),
      ...[0.26, 0.47, 0.73, 0.99].flatMap((at) => spear(near + at, left + 0.17, -0.1)),
      // A low table with a map of the river on it.
      block(near + 0.58, middle(room) - 0.06, 0.4, 0.1, 0.3, CEDAR),
      block(near + 0.58, middle(room) - 0.06, 0.36, 0.008, 0.26, "#e6cf96", 0.1),
      block(near + 0.58, middle(room) - 0.03, 0.36, 0.004, 0.035, BLUE, 0.108),
      ...stool(near + 0.24, middle(room)),
    ];
  },
  // The commander's room after he was sent away: what he didn't bother to take.
  empty(room, { block, pot }) {
    const { near, left, right } = room;
    return [
      ...shield(near + 0.86, left + 0.12, HIDE[1]),
      placeShape(
        cylinder(0.011, 0.011, 0.74, CEDAR, 0, 0, 0, 5),
        -(near + 0.95),
        0.02,
        middle(room) - 0.1,
        Math.PI / 2,
        0,
        0.5,
      ),
      // Clean squares on the floor where his bed and his table stood for years.
      block(near + 0.62, right - 0.32, 0.66, 0.004, 0.32, "#f3dcae"),
      block(near + 0.58, middle(room) - 0.06, 0.42, 0.004, 0.32, "#f3dcae"),
      placeShape(box(0.12, 0.02, 0.12, RED), -(near + 0.95), 0.05, right - 0.36, Math.PI / 2 - 0.2),
      pot(near + 0.98, right - 0.16, 1.5),
    ];
  },
  spymaster(room, { block, mat, bed, chest, stool }) {
    const { near, left, right } = room;
    const door = near + 0.86;
    return [
      ...mat(near + 0.56, middle(room) + 0.1, 0.5, 0.6, ["#5b4a3a", "#8d7a5a", "#5b4a3a"]),
      ...bed(near + 0.62, right - 0.32, 0.62, "#4c5b66", CEDAR),
      ...chest(near + 0.3, left + 0.7, "#5b4a3a"),
      // A little door of its own to the desert, so that nobody sees who comes at night.
      block(door, left + 0.03, 0.34, 0.62, 0.1, RED),
      block(door, left + 0.05, 0.26, 0.56, 0.1, "#3d2719"),
      block(door - 0.09, left + 0.1, 0.03, 0.03, 0.03, GOLD, 0.28),
      // A screen of reeds in front of it.
      ...[0, 1, 2, 3].map((i) =>
        block(
          door - 0.27 + i * 0.18,
          left + 0.42 + (i % 2) * 0.07,
          0.17,
          0.44,
          0.022,
          i % 2 ? "#b8934e" : "#c9a55f",
        ),
      ),
      block(near + 0.56, middle(room) + 0.05, 0.22, 0.12, 0.3, CEDAR),
      scroll(near + 0.52, 0.14, middle(room)),
      scroll(near + 0.6, 0.14, middle(room) + 0.06),
      ball(0.03, "#ffd27a", -(near + 0.5), 0.15, middle(room) + 0.17),
      ...stool(near + 0.24, middle(room) + 0.05),
    ];
  },
  scrolls(room, { block, mat, pot }) {
    const { near, left, right } = room;
    const sit = (x, z) => [
      ...mat(x, z, 0.34, 0.34, ["#c9a55f", BLUE, "#c9a55f"]),
      block(x - 0.02, z, 0.16, 0.012, 0.22, "#efdcae", 0.02),
      block(x + 0.11, z + 0.1, 0.035, 0.03, 0.1, CEDAR, 0.012),
    ];
    return [
      ...shelves(near + 1.12, left + 0.08, 1.5),
      block(near + 1.2, middle(room) + 0.05, 0.62, 0.14, 0.36, "#e0c592"),
      ...[0, 1, 2, 3, 4].map((i) => scroll(near + 0.98 + i * 0.1, 0.165, middle(room) + 0.05)),
      ...sit(near + 0.6, middle(room) - 0.25),
      ...sit(near + 0.6, middle(room) + 0.35),
      ...[0.7, 0.92, 1.14, 1.36].flatMap((at, i) => [
        pot(near + at, right - 0.2, 1.9),
        scroll(near + at, 0.25, right - 0.2 - 0.01 * i),
      ]),
    ];
  },
  guards(room, { block, pot }) {
    const { near, left, right } = room;
    const targets = [0.75, 1.35].flatMap((at) => [
      cylinder(0.022, 0.03, 0.42, CEDAR, -(near + at), 0, right - 0.3, 6),
      block(near + at, right - 0.32, 0.26, 0.3, 0.03, COPPER, 0.22),
      block(near + at, right - 0.345, 0.09, 0.09, 0.02, RED, 0.325),
      placeShape(
        cylinder(0.006, 0.006, 0.26, LINEN, 0, 0, 0, 4),
        -(near + at + 0.03),
        0.37,
        right - 0.46,
        Math.PI / 2,
      ),
    ]);
    return [
      block(
        (near + room.wall) / 2,
        middle(room),
        room.wall - near - 0.1,
        0.01,
        right - left - 0.1,
        "#cfa468",
      ),
      ...chariot(near + 0.98, left + 0.78),
      ...chariot(near + 1.62, left + 0.78),
      ...targets,
      ...[0.5, 0.72, 0.94, 1.16, 1.38, 1.6].flatMap((at, i) => [
        ...shield(near + at, left + 0.12, HIDE[i % 4]),
        ...spear(near + at + 0.1, left + 0.17, -0.1),
      ]),
      pot(near + 0.3, right - 0.24, 2),
      pot(near + 0.3, right - 0.42, 1.7),
    ];
  },
};

export const furnish = (what, room, tools) => FURNISH[what]?.(room, tools) ?? [];
