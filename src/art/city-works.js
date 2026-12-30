// What a city builds for itself outside its old walls: a school, a library, a granary, a masons' yard, a barracks,
// an archery range and a fire tower for the boats, and the new wall round it all. src/rules/city-growth.js decides when.
// Each one fits on a piece of ground 1.24 wide and 1.1 deep, and faces forwards.
import { Color, CylinderGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  ball,
  CEDAR,
  column,
  cone,
  cornice,
  GOLD,
  GREEN,
  jar,
  LIMEWASH,
  mast,
  palm,
  sloping,
} from "./city-parts.js";
import { BLUE, RED, ROOF, SANDSTONE } from "./palette.js";
import { aged } from "./worn.js";
import { box, builtMaterial, cylinder, material, paint, placeShape } from "./shapes.js";

const CUT = "#a58a63";
const SAND = "#e8c68f";
const MUD = "#d6ab70";
const PALE_MUD = "#e3c48f";
const DARK_MUD = "#b98a55";
const FLOOR = "#ddb981";
const DARK = "#3d2719";
const SKIN = "#9c4f2c";
const PAPYRUS = "#efe2b4";
const COPPER = "#a8643c";
const MAT = "#b99a62";
const MAT_EDGE = "#8f7040";
const FLAME = "#ff9a2e";
const HIDES = ["#f1e6cd", "#8a5230", "#d9b98a", "#5a3a28"];

const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();
const pair = (make) => [-1, 1].flatMap(make);
const post = (x, z, height, thick = 0.022, y = 0) => box(thick, height, thick, CEDAR, x, y, z);

// The yard that everything stands on. It goes down into the ground, because the land isn't level.
// Its edge is trodden out unevenly into the sand.
function yard(colour = FLOOR, width = 1.22, depth = 1.08) {
  const shape = paint(new CylinderGeometry(0.86, 1, 0.2, 28, 1), colour);
  const place = shape.attributes.position;
  const colours = shape.attributes.color;
  const sand = new Color(SAND);
  for (let i = 0; i < place.count; i++) {
    const angle = Math.atan2(place.getZ(i), place.getX(i));
    const far = Math.hypot(place.getX(i), place.getZ(i));
    // Between a circle and a square, and never quite either.
    const square = 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
    const uneven = 0.97 + 0.05 * Math.sin(angle * 5 + 1) + 0.03 * Math.sin(angle * 9);
    const out = far * (1 + (square - 1) * 0.72) * uneven;
    place.setX(i, Math.cos(angle) * out * width * 0.56);
    place.setZ(i, Math.sin(angle) * out * depth * 0.56);
    if (far > 0.5) {
      colours.setXYZ(i, sand.r, sand.g, sand.b);
    }
  }
  return placeShape(shape, 0, -0.07, 0);
}

// A low wall round a yard, open in the middle of the front.
function yardWall(height, colour, top = colour, width = 1.2, depth = 1.06, opening = 0.3) {
  const thick = 0.06;
  const piece = (long, deep, x, z) => [
    box(long, height, deep, colour, x, 0, z),
    box(long + 0.015, 0.025, deep + 0.015, top, x, height, z),
  ];
  const front = (width - opening) / 2;
  return [
    ...piece(width, thick, 0, -depth / 2 + thick / 2),
    ...pair((side) => [
      ...piece(thick, depth - thick * 2, side * (width / 2 - thick / 2), 0),
      ...piece(front, thick, side * (opening / 2 + front / 2), depth / 2 - thick / 2),
    ]),
  ];
}

// Somebody sitting cross-legged on the ground with the hands in the lap, as scribes and pupils were carved.
const sitter = (x, z, size = 1, cloth = LIMEWASH) => {
  const at = (shape) => placeShape(shape.scale(size, size, size), x, 0.03, z);
  const arm = (side) =>
    placeShape(
      cylinder(0.009, 0.012, 0.075, SKIN, 0, 0, 0, 5),
      side * 0.038,
      0.035,
      0.026,
      -0.5,
      0,
      side * -0.12,
    );
  return [
    at(ball(0.058, cloth, 0, 0.018, 0.012, 1.15, 0.42, 0.85)),
    at(ball(0.019, SKIN, -0.056, 0.014, 0.024, 1.3, 0.8, 1)),
    at(ball(0.019, SKIN, 0.056, 0.014, 0.024, 1.3, 0.8, 1)),
    at(cylinder(0.026, 0.037, 0.075, SKIN, 0, 0.028, -0.008, 8)),
    at(cylinder(0.011, 0.01, 0.02, SKIN, 0, 0.1, -0.006, 6)),
    at(ball(0.021, SKIN, 0, 0.133, -0.001, 0.92, 1.15, 1)),
    at(ball(0.0235, "#1c1410", 0, 0.139, -0.007, 1, 1.1, 1)),
    at(arm(-1)),
    at(arm(1)),
  ];
};

const roll = (x, y, z, long, turn = 0) =>
  placeShape(cylinder(0.022, 0.022, long, PAPYRUS, 0, -long / 2, 0, 7), x, y, z, 0, turn, Math.PI / 2);

// A mat of reeds on four poles, sagging a little in the middle.
const awning = (x, z, width, depth, height) => [
  ...pair((side) =>
    placeShape(
      box(width / 2 + 0.01, 0.014, depth, MAT),
      x + (side * width) / 4,
      height + 0.002,
      z,
      0,
      0,
      side * 0.07,
    ),
  ),
  ...count(4, (i) =>
    box(width + 0.03, 0.016, 0.012, MAT_EDGE, x, height + 0.006, z + (i / 3 - 0.5) * depth * 0.92),
  ),
  ...pair((sideX) =>
    pair((sideZ) => [post(x + sideX * (width / 2 - 0.02), z + sideZ * (depth / 2 - 0.02), height + 0.02)]),
  ),
];

const doorway = (x, z, wide, high, frame = RED) => [
  box(wide + 0.06, high + 0.035, 0.022, frame, x, 0, z),
  box(wide, high, 0.032, DARK, x, 0, z),
];

// The House of Life, where books were copied and kept: a white hall behind a row of painted columns.
function library() {
  const face = -0.02;
  return [
    yard("#ecd5a6"),
    box(1.12, 0.07, 0.86, "#e8d2a2", 0, 0, -0.08),
    sloping(1.02, 0.5, 0.52, 0.015, LIMEWASH, 0, 0.07, -0.22),
    box(0.44, 0.16, 0.34, LIMEWASH, 0, 0.6, -0.24),
    ...cornice(0.44, 0.34, LIMEWASH, 0, 0.76, -0.24, 0.05),
    ...count(4, (i) => box(0.05, 0.07, 0.012, DARK, -0.15 + i * 0.1, 0.65, -0.066)),
    box(1.04, 0.05, 0.26, LIMEWASH, 0, 0.5, 0.14),
    ...cornice(1.06, 0.8, "#e0c592", 0, 0.55, -0.08, 0.07),
    ...count(6, (i) => column((i - 2.5) * 0.185, 0.07, 0.22, 0.43, 0.024)),
    box(0.2, 0.36, 0.02, GOLD, 0, 0.07, face + 0.07),
    box(0.14, 0.32, 0.03, DARK, 0, 0.07, face + 0.07),
    // Books in their niches, seen between the columns.
    ...pair((side) =>
      count(2, (row) => [
        box(0.3, 0.1, 0.012, "#c79a5f", side * 0.3, 0.17 + row * 0.14, face + 0.065),
        ...count(5, (i) =>
          ball(
            0.021,
            i % 3 ? PAPYRUS : "#d98f74",
            side * 0.3 + (i - 2) * 0.054,
            0.205 + row * 0.14,
            face + 0.075,
          ),
        ),
      ]),
    ),
    ...count(3, (i) => box(0.3 + i * 0.05, 0.07 - i * 0.022, 0.05, "#e8d2a2", 0, 0, 0.375 + i * 0.045)),
    // Two scribes in the sun, and a heap of rolls.
    ...sitter(-0.42, 0.42, 1.15),
    ...sitter(0.42, 0.42, 1.15),
    box(0.1, 0.008, 0.07, PAPYRUS, -0.42, 0.075, 0.475),
    box(0.1, 0.008, 0.07, PAPYRUS, 0.42, 0.075, 0.475),
    roll(0.24, 0.05, 0.47, 0.13, 0.2),
    roll(0.25, 0.05, 0.42, 0.13, 0.1),
    roll(0.25, 0.09, 0.445, 0.13, 0.15),
  ];
}

// A school: children in rows on the ground with their writing boards, a teacher, and shade.
function school() {
  return [
    yard("#e3c48f"),
    ...yardWall(0.2, PALE_MUD, LIMEWASH),
    sloping(1.06, 0.36, 0.3, 0.012, LIMEWASH, 0, 0, -0.35),
    box(1.08, 0.05, 0.32, PALE_MUD, 0, 0.35, -0.35),
    ...pair((side) => doorway(side * 0.3, -0.195, 0.12, 0.22, BLUE)),
    // The painted line that ran along the foot of house walls.
    box(0.3, 0.012, 0.014, RED, 0, 0.14, -0.196),
    ...awning(-0.27, 0.0, 0.5, 0.3, 0.33),
    // The teacher sits on a stool with a stick.
    box(0.1, 0.09, 0.09, CEDAR, 0.3, 0.03, -0.06),
    ...sitter(0.3, -0.05, 1.35).map((shape) => shape.translate(0, 0.085, 0)),
    placeShape(box(0.01, 0.26, 0.01, CEDAR), 0.37, 0.16, 0.0, 0.5),
    ...count(9, (i) => {
      const x = -0.4 + (i % 5) * 0.2 + (i > 4 ? 0.1 : 0);
      const z = i > 4 ? 0.36 : 0.2;
      return [
        ...sitter(x, z, 0.92, i % 4 === 2 ? "#e9cf9a" : LIMEWASH),
        box(0.07, 0.008, 0.05, "#fffdf4", x, 0.075, z + 0.05),
      ];
    }),
    jar(0.5, 0.03, -0.1, 1.2),
    jar(0.5, 0.03, 0.02),
  ];
}

// Long stores of brick with rounded roofs, side by side, like those behind the temple of Ramesses in Thebes.
function granary() {
  const vault = (x, wide, long, z) => {
    const roof = paint(new CylinderGeometry(wide / 2, wide / 2, long, 14, 1, false, 0, Math.PI), PALE_MUD);
    return [
      box(wide, 0.24, long, MUD, x, 0, z),
      roof
        .rotateZ(Math.PI / 2)
        .rotateY(Math.PI / 2)
        .translate(x, 0.24, z),
      box(0.12, 0.22, 0.02, DARK, x, 0, z + long / 2 + 0.004),
      box(0.17, 0.025, 0.03, LIMEWASH, x, 0.22, z + long / 2 + 0.004),
      // The hole in the top where the grain goes in, with its lid.
      ...count(2, (i) => box(0.075, 0.03, 0.075, CEDAR, x, 0.235 + wide / 2, z - 0.14 + i * 0.26)),
    ];
  };
  return [
    yard("#d9b27a"),
    ...count(3, (i) => vault(-0.36 + i * 0.36, 0.33, 0.62, -0.2)),
    ...count(5, (i) => box(0.09, 0.09 + i * 0.075, 0.09, DARK_MUD, 0.565, 0, 0.1 - i * 0.09)),
    // What came in today, being measured and written down.
    cone(0.19, 0.17, "#e8bf4e", -0.32, 0.02, 0.33, 12),
    cone(0.13, 0.12, "#dfb042", -0.1, 0.02, 0.4, 12),
    ...count(3, (i) => [
      cylinder(0.06, 0.05, 0.08, CEDAR, 0.14 + i * 0.13, 0.02, 0.32, 9),
      cylinder(0.045, 0.045, 0.02, "#e8bf4e", 0.14 + i * 0.13, 0.09, 0.32, 9),
    ]),
    ...count(4, (i) =>
      ball(
        0.055,
        i % 2 ? "#e9d9b0" : "#dcc592",
        0.2 + (i % 2) * 0.11,
        0.06,
        0.44 + (i > 1 ? 0.06 : -0.01),
        1,
        1.2,
        0.8,
      ),
    ),
    ...sitter(-0.52, 0.42, 1.15),
  ];
}

// The masons' yard: blocks in rows, a gate half built with its ramp, and a pharaoh who is still only half out of the stone.
function masonsYard() {
  const block = (x, y, z, i) => box(0.15, 0.1, 0.11, i % 3 ? "#f3e6c9" : "#e6d2a4", x, y, z);
  return [
    yard("#d2a76c"),
    ...count(9, (i) =>
      block(-0.5 + (i % 3) * 0.17, 0.03 + Math.floor(i / 6) * 0.1, 0.16 + (Math.floor(i / 3) % 2) * 0.14, i),
    ),
    sloping(0.2, 0.72, 0.24, 0.02, "#eccf98", -0.4, 0, -0.34),
    sloping(0.2, 0.44, 0.24, 0.014, "#eccf98", 0.02, 0, -0.34),
    ...count(3, (i) => box(0.15, 0.4 - i * 0.12, 0.17, "#b98650", 0.02, 0, -0.14 + i * 0.15)),
    ...count(3, (i) => post(-0.55 + i * 0.27, -0.17, 0.86)),
    ...count(2, (i) => box(0.6, 0.02, 0.08, CEDAR, -0.28, 0.32 + i * 0.3, -0.17)),
    // The sledge that will take him to the boats, with its ropes.
    box(0.17, 0.035, 0.5, CEDAR, 0.4, 0.02, 0.18),
    // Still boxed in stone up to the waist, with the shoulders and head roughed out.
    sloping(0.16, 0.25, 0.24, 0.012, "#b98a72", 0.4, 0.055, 0.05),
    sloping(0.14, 0.13, 0.1, -0.012, "#b07f68", 0.4, 0.3, -0.01),
    ball(0.045, "#b07f68", 0.4, 0.475, 0.006, 0.95, 1.2, 1),
    sloping(0.15, 0.15, 0.075, 0.035, "#b98a72", 0.4, 0.4, -0.035),
    ...pair((side) => box(0.006, 0.006, 0.18, PAPYRUS, 0.4 + side * 0.05, 0.04, 0.5)),
    ...awning(0.38, -0.36, 0.38, 0.28, 0.32),
    box(0.26, 0.03, 0.12, CEDAR, 0.38, 0.1, -0.38),
    ...count(3, (i) => box(0.02, 0.02, 0.1, COPPER, 0.3 + i * 0.07, 0.13, -0.38)),
    ...sitter(0.12, 0.4, 1.15),
  ];
}

// A house for soldiers round a drill yard, with shields on its wall and spears ready.
function cityBarracks() {
  return [
    yard("#cfa066"),
    ...yardWall(0.24, MUD, PALE_MUD, 1.2, 1.06, 0.34),
    ...count(12, (i) => box(0.05, 0.05, 0.06, MUD, -0.555 + i * 0.101, 0.26, -0.5)),
    sloping(0.94, 0.36, 0.3, 0.012, PALE_MUD, 0.1, 0, -0.33),
    box(0.96, 0.05, 0.32, LIMEWASH, 0.1, 0.35, -0.33),
    ...count(3, (i) => doorway(-0.18 + i * 0.28, -0.175, 0.11, 0.21)),
    // The lookout.
    sloping(0.28, 0.8, 0.28, 0.02, MUD, -0.45, 0, -0.36),
    box(0.3, 0.05, 0.3, LIMEWASH, -0.45, 0.8, -0.36),
    ...pair((sideX) =>
      pair((sideZ) => box(0.07, 0.07, 0.07, MUD, -0.45 + sideX * 0.11, 0.84, -0.36 + sideZ * 0.11)),
    ),
    ...mast(-0.45, -0.36, 1.3, RED),
    // Shields of ox hide along the front.
    ...pair((side) =>
      count(3, (i) => [
        box(0.09, 0.12, 0.02, HIDES[(i + (side > 0 ? 1 : 0)) % 4], side * (0.26 + i * 0.125), 0.06, 0.54),
        ball(0.045, HIDES[(i + (side > 0 ? 1 : 0)) % 4], side * (0.26 + i * 0.125), 0.18, 0.54, 1, 1, 0.22),
      ]),
    ),
    // A rack of spears, and two posts bound with rope for practice.
    post(0.16, 0.06, 0.26),
    post(0.5, 0.06, 0.26),
    box(0.36, 0.02, 0.02, CEDAR, 0.33, 0.24, 0.06),
    ...count(7, (i) => [
      box(0.012, 0.44, 0.012, CEDAR, 0.18 + i * 0.05, 0.02, 0.08),
      cone(0.02, 0.07, COPPER, 0.18 + i * 0.05, 0.46, 0.08, 4),
    ]),
    ...count(2, (i) => [
      cylinder(0.026, 0.03, 0.3, CEDAR, -0.36 + i * 0.26, 0.02, 0.16, 7),
      cylinder(0.034, 0.034, 0.1, "#c0a56c", -0.36 + i * 0.26, 0.15, 0.16, 8),
    ]),
    jar(0.5, 0.03, 0.4, 1.2),
  ];
}

// The archery range. The targets are slabs of copper shaped like a stretched hide, as in the carving of Amenhotep II
// shooting clean through them.
function archeryRange() {
  const target = (x, high) => [
    post(x, -0.36, high + 0.32, 0.04),
    box(0.16, 0.24, 0.03, COPPER, x, high, -0.33),
    ...pair((sideX) =>
      pair((sideY) => box(0.06, 0.06, 0.03, COPPER, x + sideX * 0.085, high + 0.09 + sideY * 0.1, -0.33)),
    ),
    ...count(3, (i) => [
      placeShape(
        box(0.009, 0.009, 0.17, CEDAR),
        x + (i - 1) * 0.045,
        high + 0.09 + (i % 2) * 0.06,
        -0.24,
        -0.12,
      ),
      box(
        0.022,
        0.022,
        0.035,
        i % 2 ? RED : LIMEWASH,
        x + (i - 1) * 0.045,
        high + 0.075 + (i % 2) * 0.06,
        -0.16,
      ),
    ]),
  ];
  return [
    yard("#e0bd86"),
    // The bank of earth that stops the arrows that miss.
    sloping(1.16, 0.3, 0.16, 0.05, "#c08d55", 0, 0, -0.46),
    ...count(3, (i) => target(-0.38 + i * 0.38, 0.14 + (i % 2) * 0.05)),
    ...count(4, (i) => box(0.014, 0.01, 0.62, LIMEWASH, -0.57 + i * 0.38, 0.025, 0.02)),
    ...awning(-0.32, 0.4, 0.46, 0.24, 0.34),
    // Bows hung up, and arrows in jars.
    post(0.14, 0.42, 0.34),
    post(0.52, 0.42, 0.34),
    box(0.4, 0.02, 0.02, CEDAR, 0.33, 0.32, 0.42),
    ...count(4, (i) =>
      count(4, (part) =>
        placeShape(
          box(0.014, 0.085, 0.014, i % 2 ? CEDAR : RED),
          0.19 + i * 0.09 + [0, 0.028, 0.028, 0][part],
          0.02 + part * 0.075,
          0.435,
          0,
          0,
          [-0.62, -0.15, 0.15, 0.62][part],
        ),
      ),
    ),
    ...count(2, (i) => [
      cylinder(0.05, 0.05, 0.12, "#9e6450", -0.42 + i * 0.18, 0.03, 0.4, 8),
      ...count(4, (arrow) =>
        box(0.009, 0.14, 0.009, CEDAR, -0.44 + i * 0.18 + arrow * 0.014, 0.12, 0.39 + (arrow % 2) * 0.02),
      ),
      ...count(4, (arrow) =>
        box(
          0.02,
          0.03,
          0.02,
          arrow % 2 ? RED : LIMEWASH,
          -0.44 + i * 0.18 + arrow * 0.014,
          0.25,
          0.39 + (arrow % 2) * 0.02,
        ),
      ),
    ]),
  ];
}

// A tower with a fire on it, so that boats can find the city in the dark.
function fireTower() {
  return [
    yard("#dcb981", 0.96, 0.96),
    sloping(0.72, 0.62, 0.72, 0.045, MUD, 0, 0, -0.04),
    ...cornice(0.62, 0.62, LIMEWASH, 0, 0.62, -0.04, 0.06),
    sloping(0.5, 0.56, 0.5, 0.035, PALE_MUD, 0, 0.68, -0.04),
    ...cornice(0.42, 0.42, PALE_MUD, 0, 1.24, -0.04, 0.05),
    sloping(0.3, 0.3, 0.3, 0.02, LIMEWASH, 0, 1.3, -0.04),
    ...cornice(0.28, 0.28, LIMEWASH, 0, 1.6, -0.04, 0.045),
    ...doorway(0, 0.32, 0.13, 0.26),
    ...count(2, (i) => box(0.06, 0.1, 0.02, DARK, 0, 0.84 + i * 0.58, [0.195, 0.1][i])),
    // Stairs up the side.
    ...count(8, (i) => box(0.1, 0.075 * (i + 1), 0.075, DARK_MUD, 0.4, 0, 0.28 - i * 0.078)),
    cylinder(0.09, 0.13, 0.07, COPPER, 0, 1.66, -0.04, 10),
    ...pair((side) => jar(-0.4, 0.03, 0.3 + side * 0.06, 1.1)),
    ...count(5, (i) =>
      box(
        0.24,
        0.035,
        0.035,
        i % 2 ? CEDAR : "#8f5c33",
        -0.16,
        0.03 + Math.floor(i / 3) * 0.035,
        0.38 + (i % 3) * 0.04,
      ),
    ),
  ];
}

// The flame is its own thing, because it shines.
const towerFire = () => [
  cone(0.055, 0.15, FLAME, 0, 1.71, -0.04, 7),
  cone(0.032, 0.11, "#ffd76a", 0.03, 1.71, -0.01, 6),
  cone(0.034, 0.1, "#ff7a1f", -0.035, 1.71, -0.06, 6),
];

// A stone with a round top, where a city writes down something it is proud of.
function namingStone() {
  return [
    box(0.6, 0.14, 0.4, SANDSTONE, 0, -0.06, 0),
    box(0.36, 0.52, 0.09, "#efe0c2", 0, 0.08, 0),
    placeShape(cylinder(0.18, 0.18, 0.09, "#efe0c2", 0, -0.045, 0, 14), 0, 0.6, 0, Math.PI / 2),
    // Cut into the stone: a winged sun, a row of people bringing gifts to a god, and the text.
    ball(0.016, CUT, 0, 0.7, 0.042, 1, 1, 0.3),
    box(0.2, 0.012, 0.006, CUT, 0, 0.694, 0.044),
    box(0.13, 0.009, 0.006, CUT, 0, 0.681, 0.044),
    ...count(5, (i) => {
      const x = -0.116 + i * 0.058;
      return [
        placeShape(box(0.009, 0.066, 0.006, CUT), x + 0.009, 0.492, 0.045, 0, 0, 0.16),
        placeShape(box(0.009, 0.066, 0.006, CUT), x - 0.009, 0.492, 0.045, 0, 0, -0.16),
        sloping(0.02, 0.058, 0.006, -0.004, CUT, x, 0.52, 0.045),
        ball(0.0095, CUT, x, 0.592, 0.045, 1, 1.2, 0.3),
        placeShape(box(0.03, 0.007, 0.006, CUT), x + 0.02, 0.56, 0.045, 0, 0, 0.3),
      ];
    }),
    box(0.29, 0.007, 0.006, CUT, 0, 0.445, 0.045),
    ...count(6, (i) =>
      count(9, (k) =>
        (i * 5 + k * 3) % 7
          ? box(0.018, 0.012 + ((i + k) % 3) * 0.006, 0.006, CUT, -0.124 + k * 0.031, 0.14 + i * 0.048, 0.045)
          : [],
      ),
    ),
  ];
}

// A tall stone with a round top, a picture under a winged sun, and writing underneath. The pharaoh puts one up after a victory,
// and an enemy after beating Egypt.
const STELA_SKIN = "#a4502c";
const STELA_WHITE = "#f7f0dc";
const STELA_FRONT = 0.052;
// A piece of the picture, raised a little from the stone. `lean` tips it to the right.
const cut = (x, y, wide, high, color, lean = 0, deep = 0.012) =>
  placeShape(box(wide, high, deep, color, 0, -high / 2, 0), x, y, STELA_FRONT, 0, 0, -lean);

const stela = (stone, picture) => [
  box(0.46, 0.66, 0.1, stone, 0, 0, 0),
  placeShape(cylinder(0.23, 0.23, 0.1, stone, 0, -0.05, 0, 18), 0, 0.66, 0, Math.PI / 2),
  ball(0.024, "#b5502e", 0, 0.83, STELA_FRONT, 1, 1, 0.3),
  ...pair((side) => cut(side * 0.075, 0.832, 0.11, 0.018, BLUE, side * 0.12)),
  cut(0, 0.3, 0.4, 0.01, CUT),
  ...picture,
  ...count(5, (i) =>
    count(11, (k) =>
      (i * 5 + k * 3) % 7
        ? box(0.018, 0.012 + ((i + k) % 3) * 0.006, 0.006, CUT, -0.165 + k * 0.033, 0.05 + i * 0.045, 0.051)
        : [],
    ),
  ),
];

function victoryStela() {
  const front = STELA_FRONT;
  return stela("#efe0c2", [
    // The pharaoh, striding to the right.
    cut(-0.105, 0.36, 0.028, 0.13, STELA_SKIN, 0.42),
    cut(-0.03, 0.36, 0.028, 0.13, STELA_SKIN, -0.36),
    cut(-0.068, 0.445, 0.085, 0.07, STELA_WHITE),
    cut(-0.068, 0.525, 0.062, 0.11, STELA_SKIN),
    cut(-0.068, 0.57, 0.08, 0.022, GOLD),
    ball(0.027, STELA_SKIN, -0.064, 0.61, front, 1, 1.1, 0.35),
    cut(-0.074, 0.655, 0.036, 0.075, STELA_WHITE, -0.1),
    ball(0.015, STELA_WHITE, -0.078, 0.7, front, 1, 1, 0.5),
    // The arm with the mace, up behind his head.
    cut(-0.128, 0.585, 0.02, 0.085, STELA_SKIN, -0.75),
    cut(-0.152, 0.645, 0.018, 0.075, STELA_SKIN, 0.15),
    cut(-0.115, 0.69, 0.009, 0.13, CEDAR, 1.15),
    ball(0.019, STELA_WHITE, -0.054, 0.717, front, 1, 1, 0.5),
    // The arm that holds the enemy, and the enemy on his knees, looking back.
    cut(-0.005, 0.54, 0.018, 0.11, STELA_SKIN, 1.75),
    cut(0.062, 0.512, 0.02, 0.05, DARK),
    ball(0.023, "#6e3f27", 0.066, 0.472, front, 1, 1.1, 0.35),
    cut(0.082, 0.415, 0.05, 0.09, "#6e3f27", -0.28),
    cut(0.09, 0.35, 0.062, 0.045, "#d08a3c"),
    cut(0.108, 0.318, 0.1, 0.024, "#6e3f27"),
    cut(0.142, 0.44, 0.015, 0.09, "#6e3f27", -0.7),
  ]);
}

// Their man stands up straight with a staff, and the pharaoh is face down in front of him, in a blue crown.
function enemyStone() {
  const front = STELA_FRONT;
  const skin = "#6e3f27";
  return stela("#cbb49a", [
    ...[-0.13, -0.095].map((x) => cut(x, 0.4, 0.026, 0.1, skin)),
    cut(-0.112, 0.5, 0.085, 0.12, "#a8432c"),
    cut(-0.112, 0.6, 0.066, 0.11, skin),
    cut(-0.112, 0.605, 0.08, 0.02, GOLD),
    ball(0.03, skin, -0.108, 0.65, front, 1, 1.1, 0.35),
    cut(-0.114, 0.688, 0.058, 0.024, DARK),
    cut(-0.115, 0.73, 0.012, 0.05, STELA_WHITE, 0.3),
    cut(-0.07, 0.585, 0.017, 0.085, skin, 0.9),
    cut(-0.035, 0.66, 0.01, 0.35, CEDAR),
    // The pharaoh: his back is the highest part of him.
    cut(0.165, 0.345, 0.08, 0.026, STELA_SKIN),
    cut(0.15, 0.405, 0.06, 0.07, STELA_WHITE, 0.5),
    cut(0.1, 0.4, 0.1, 0.04, STELA_SKIN, -0.28),
    cut(0.05, 0.352, 0.075, 0.016, STELA_SKIN),
    ball(0.022, STELA_SKIN, 0.04, 0.352, front, 1.1, 1, 0.35),
    cut(0.055, 0.388, 0.042, 0.036, BLUE, 0.5),
    ball(0.008, GOLD, 0.026, 0.374, front, 1, 1, 0.5),
  ]);
}

// What a statue stands on.
const statuePlinth = () => [
  box(0.6, 0.24, 0.84, SANDSTONE, 0, -0.12, 0),
  box(0.62, 0.03, 0.86, "#e8d2a2", 0, 0.02, 0),
];

// A small garden with a pool, where people sit in the evening.
function pool() {
  return [
    yard("#c9b06c"),
    box(0.62, 0.05, 0.46, LIMEWASH, 0, 0, 0.05),
    box(0.52, 0.055, 0.36, "#3f9a97", 0, 0, 0.05),
    ...count(5, (i) =>
      cylinder(0.035, 0.035, 0.006, "#5f7340", -0.18 + i * 0.09, 0.056, 0.02 + (i % 2) * 0.1, 7),
    ),
    ...count(2, (i) => cone(0.022, 0.04, "#e9a7b8", -0.09 + i * 0.18, 0.06, 0.12 - i * 0.1, 6)),
    palm(-0.46, -0.3, 0.6, "palmA", 1),
    palm(0.44, -0.34, 0.68, "palmB", 2),
    palm(0.48, 0.36, 0.5, "palmA", 4),
    ...count(6, (i) =>
      ball(
        0.07,
        i % 2 ? "#5f7340" : "#7a8a4e",
        -0.45 + (i % 3) * 0.07,
        0.05,
        0.28 + Math.floor(i / 3) * 0.14,
      ),
    ),
    box(0.3, 0.06, 0.1, SANDSTONE, 0.02, 0.02, -0.36),
  ];
}

// The new wall, in lengths of 0.74, with its towers and the gates in its sides.
const TALL = 0.4;
const wall = () => [
  sloping(0.76, TALL + 0.25, 0.17, 0.02, MUD, 0, -0.25, 0),
  box(0.76, 0.03, 0.12, PALE_MUD, 0, TALL, 0),
  ...count(4, (i) => sloping(0.1, 0.09, 0.07, 0.018, MUD, -0.285 + i * 0.19, TALL + 0.02, 0.03)),
];
const wallTower = () => [
  sloping(0.36, TALL * 1.45 + 0.25, 0.36, 0.025, MUD, 0, -0.25, 0),
  box(0.35, 0.05, 0.35, LIMEWASH, 0, TALL * 1.45, 0),
  ...pair((sideX) =>
    pair((sideZ) => box(0.08, 0.08, 0.08, MUD, sideX * 0.125, TALL * 1.45 + 0.04, sideZ * 0.125)),
  ),
];
const wallGate = () => [
  ...pair((side) => [
    sloping(0.2, TALL * 1.7 + 0.25, 0.28, 0.02, PALE_MUD, side * 0.28, -0.25, 0),
    ...cornice(0.18, 0.25, RED, side * 0.28, TALL * 1.7, 0, 0.05),
  ]),
  box(0.4, 0.09, 0.16, LIMEWASH, 0, TALL * 1.15, 0),
  box(0.4, 0.025, 0.17, BLUE, 0, TALL * 1.15, 0),
  ball(0.03, GOLD, 0, TALL * 1.15 + 0.06, 0.08, 1, 1, 0.4),
];
const wallRuin = () => [
  sloping(0.7, 0.4, 0.17, 0.05, DARK_MUD, 0, -0.25, 0),
  sloping(0.26, 0.5, 0.16, 0.05, DARK_MUD, -0.2, -0.25, 0),
  ...count(4, (i) => box(0.09, 0.05, 0.07, MUD, -0.25 + i * 0.17, -0.02, 0.15 + (i % 2) * 0.06, i)),
];

const standing = (make) => ({ parts: () => [aged(mergeGeometries(make()))], look: () => builtMaterial });

// In the form that src/art/land-models.js builds from.
export const CITY_WORK_BUILDERS = {
  library: standing(library),
  school: standing(school),
  granary: standing(granary),
  masonsYard: standing(masonsYard),
  cityBarracks: standing(cityBarracks),
  archeryRange: standing(archeryRange),
  fireTower: standing(fireTower),
  towerFire: {
    parts: towerFire,
    look: () => material("#ffffff", { vertexColors: true, emissive: "#ff8a2c", emissiveIntensity: 0.9 }),
  },
  namingStone: standing(namingStone),
  victoryStela: standing(victoryStela),
  enemyStone: standing(enemyStone),
  statuePlinth: standing(statuePlinth),
  pool: standing(pool),
  cityWall: standing(wall),
  cityWallTower: standing(wallTower),
  cityWallGate: standing(wallGate),
  cityWallRuin: standing(wallRuin),
};
