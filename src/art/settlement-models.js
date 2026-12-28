// What each of the smaller towns is known for, and what the pharaoh can tell them to build.
// The shapes come from real ones: the shrines of Buto and Nekheb are the two old signs for the shrines of Lower and Upper
// Egypt, the jackal lies on its chest as in Tutankhamun's tomb, and the pillar of Osiris has its four crossbars.
import { CylinderGeometry, TorusGeometry } from "three";
import { BLUE, LIMESTONE, RED, SANDSTONE } from "./palette.js";
import { ball, cone, dome } from "./round-shapes.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";
import { columnHall, obelisk, pylon } from "./temple-parts.js";
import { waterMaterial } from "./water.js";

const MUD = "#d3a468";
const DARK_MUD = "#bd8a52";
const LIMEWASH = "#f1e6cd";
const WOOD = "#7a4a26";
const DOOR = "#4a2d1a";
const GOLD = "#f0b93a";
const BLACK = "#241d1c";
const GREEN = "#3f8f6b";
const LEAF = "#5d8a3f";
const REED = "#7f9a45";

const moved = (shape, x, y, z, turn = 0) => placeShape(shape, x, y, z, 0, turn);

// A low wall round a court, open in front.
function court(halfWidth, halfDepth, height, colour, gate = 0.3) {
  const front = halfWidth - gate;
  return [
    box(halfWidth * 2, height, 0.09, colour, 0, -0.03, -halfDepth),
    box(0.09, height, halfDepth * 2, colour, -halfWidth, -0.03, 0),
    box(0.09, height, halfDepth * 2, colour, halfWidth, -0.03, 0),
    ...[-1, 1].map((side) => box(front, height, 0.09, colour, side * (gate + front / 2), -0.03, halfDepth)),
    box(halfWidth * 2, 0.05, halfDepth * 2, SANDSTONE, 0, -0.03, 0),
  ];
}

// A round roof lying from front to back, such as the lid of a chest. Its lower half is inside the walls.
function barrel(radius, length, colour, y, z, flatness) {
  const shape = paint(new CylinderGeometry(radius, radius, length, 12), colour);
  shape.rotateX(Math.PI / 2);
  shape.scale(1, flatness, 1);
  return placeShape(shape, 0, y, z);
}

function ram(x, z) {
  const horn = (side) =>
    placeShape(
      paint(new TorusGeometry(0.075, 0.026, 5, 9, 5), "#8a6a45"),
      x + side * 0.1,
      0.5,
      z + 0.2,
      0.2,
      Math.PI / 2,
    );
  return [
    box(0.32, 0.16, 0.62, SANDSTONE, x, 0, z),
    box(0.2, 0.17, 0.44, LIMESTONE, x, 0.16, z - 0.04),
    box(0.17, 0.16, 0.16, LIMESTONE, x, 0.36, z + 0.14),
    box(0.11, 0.1, 0.16, LIMESTONE, x, 0.36, z + 0.27),
    horn(-1),
    horn(1),
  ];
}

const pole = (x, z, height, colour) => [
  cylinder(0.018, 0.022, height, WOOD, x, 0, z, 5),
  box(0.26, 0.13, 0.015, colour, x + 0.14, height - 0.16, z),
];

export const SETTLEMENT_MODELS = {
  // Buto: the shrine of the cobra goddess, with tall posts at its sides and a round roof, on its own mound.
  landmarkButo: () => [
    dome(1.05, 0.22, "#cda068", 0, -0.04, 0, 12),
    box(1.05, 0.1, 0.85, LIMEWASH, 0, 0.12, 0),
    box(0.8, 0.62, 0.6, LIMEWASH, 0, 0.2, -0.04),
    barrel(0.4, 0.6, GREEN, 0.82, -0.04, 0.6),
    ...[-1, 1].flatMap((side) => [
      box(0.1, 1.12, 0.62, "#e3d3ae", side * 0.42, 0.18, -0.04),
      box(0.12, 0.05, 0.64, RED, side * 0.42, 1.3, -0.04),
    ]),
    box(0.24, 0.42, 0.03, DOOR, 0, 0.2, 0.265),
    box(0.4, 0.05, 0.04, RED, 0, 0.64, 0.27),
    // The cobra, reared up over the door.
    cylinder(0.035, 0.05, 0.22, GOLD, 0, 1.02, 0.16, 6),
    box(0.17, 0.22, 0.05, GOLD, 0, 1.16, 0.18),
    box(0.08, 0.07, 0.13, GOLD, 0, 1.36, 0.2),
  ],
  // Mendes: a temple front with two stone rams before it.
  landmarkMendes: () => [
    moved(pylon(0.42), 0, 0, -0.25),
    moved(columnHall(3, 0.6), 0, 0, -0.62),
    ...ram(-0.55, 0.62),
    ...ram(0.55, 0.62),
  ],
  // Busiris: the pillar of Osiris, standing in its court with the ropes still on it.
  landmarkBusiris: () => [
    ...court(0.9, 0.72, 0.24, LIMEWASH),
    box(0.7, 0.12, 0.6, SANDSTONE, 0, 0, -0.08),
    cylinder(0.12, 0.19, 1.95, "#f1e6cd", 0, 0.12, -0.08, 10),
    ...[RED, BLUE, RED].map((colour, i) =>
      cylinder(0.165, 0.17, 0.05, colour, 0, 0.98 + i * 0.09, -0.08, 10),
    ),
    ...[0, 1, 2, 3].flatMap((i) => [
      cylinder(0.27, 0.27, 0.06, i % 2 ? BLUE : GREEN, 0, 1.3 + i * 0.2, -0.08, 12),
      cylinder(0.25, 0.25, 0.02, "#f1e6cd", 0, 1.36 + i * 0.2, -0.08, 12),
    ]),
    ...[-1, 1].map((side) =>
      placeShape(box(0.02, 1.2, 0.02, WOOD), side * 0.42, 0.1, 0.1, 0, 0, side * 0.55),
    ),
  ],
  // Heliopolis: an open court for the sun, a white altar, and two old obelisks with gold on their tips.
  landmarkHeliopolis: () => [
    ...court(1, 0.8, 0.3, SANDSTONE),
    moved(obelisk(1.75), -0.5, 0.02, 0.1),
    moved(obelisk(1.75), 0.5, 0.02, 0.1),
    box(0.5, 0.16, 0.42, "#fbf3df", 0, 0.02, -0.34),
    cylinder(0.13, 0.13, 0.07, "#fbf3df", 0, 0.18, -0.34, 10),
    cone(0.24, 0.4, GOLD, 0, 0.18, -0.62, 4),
  ],
  // Crocodilopolis: a columned hall that looks down on the lake.
  landmarkCrocodilopolis: () => [
    box(1.7, 0.16, 1.2, SANDSTONE, 0, -0.04, 0),
    moved(columnHall(3, 0.8), 0, 0.12, -0.12),
    box(0.5, 0.08, 0.22, SANDSTONE, 0, -0.02, 0.68),
    ...[-0.62, 0.62].flatMap((x) => [
      box(0.13, 0.09, 0.42, GREEN, x, 0.12, 0.36),
      box(0.1, 0.06, 0.2, GREEN, x, 0.13, 0.64),
      box(0.05, 0.03, 0.14, GOLD, x, 0.21, 0.36),
    ]),
  ],
  // Hardai: Anubis, black, lying on his chest and looking down the street.
  landmarkHardai: () => [
    box(1.2, 0.12, 1.3, SANDSTONE, 0, -0.03, 0),
    box(0.62, 0.42, 0.95, "#d9a441", 0, 0.09, -0.05),
    box(0.7, 0.06, 1.03, GOLD, 0, 0.51, -0.05),
    box(0.64, 0.05, 0.97, BLUE, 0, 0.22, -0.05),
    box(0.26, 0.2, 0.66, BLACK, 0, 0.57, -0.12),
    box(0.22, 0.32, 0.16, BLACK, 0, 0.62, 0.17),
    box(0.18, 0.15, 0.18, BLACK, 0, 0.92, 0.2),
    box(0.09, 0.08, 0.17, BLACK, 0, 0.93, 0.35),
    ...[-0.07, 0.07].map((x) => cone(0.045, 0.2, BLACK, x, 1.05, 0.16, 4)),
    ...[-0.09, 0.09].map((x) => box(0.07, 0.07, 0.4, BLACK, x, 0.57, 0.34)),
    box(0.2, 0.05, 0.18, GOLD, 0, 0.84, 0.18),
    box(0.06, 0.4, 0.05, BLACK, 0.05, 0.2, -0.56),
  ],
  // Nekheb: the shrine of the vulture goddess, its roof high in front and falling to the back, with horns and a fence.
  landmarkNekheb: () => [
    box(1.1, 0.1, 1.1, SANDSTONE, 0, -0.03, 0),
    box(0.66, 0.66, 0.66, LIMEWASH, 0, 0.07, -0.1),
    ...[0, 1, 2, 3].map((i) =>
      box(0.76, 0.3 - i * 0.06, 0.21, i % 2 ? "#c98f3f" : "#d9a24e", 0, 0.72, 0.2 - i * 0.19),
    ),
    box(0.24, 0.42, 0.03, DOOR, 0, 0.07, 0.235),
    // The vulture spreads her wings over the door.
    box(0.62, 0.07, 0.03, BLUE, 0, 0.6, 0.24),
    box(0.4, 0.06, 0.035, GOLD, 0, 0.55, 0.24),
    ...[-1, 1].map((side) =>
      placeShape(box(0.035, 0.42, 0.035, LIMEWASH), side * 0.3, 0.98, 0.26, 0.5, 0, -side * 0.35),
    ),
    ...[-0.5, -0.36, 0.36, 0.5].map((x) => box(0.035, 0.3, 0.035, WOOD, x, 0.05, 0.5)),
    ...[-0.43, 0.43].map((x) => box(0.2, 0.03, 0.02, WOOD, x, 0.25, 0.5)),
    ...[-1, 1].flatMap((side) => pole(side * 0.6, 0.3, 1.35, side < 0 ? RED : LIMEWASH)),
  ],
  // Ombos: one temple for two gods, on a high terrace with steps, a falcon on one side and a crocodile on the other.
  landmarkOmbos: () => [
    box(1.8, 0.34, 1.3, DARK_MUD, 0, -0.04, -0.08),
    box(1.7, 0.05, 1.2, SANDSTONE, 0, 0.3, -0.08),
    ...[0, 1, 2, 3].map((i) => box(0.46, 0.08 * (4 - i), 0.12, SANDSTONE, 0, 0, 0.62 + i * 0.1)),
    moved(columnHall(3, 0.6), 0, 0.33, -0.34),
    ...[-0.62, 0.62].map((x) => box(0.24, 0.24, 0.24, LIMESTONE, x, 0.33, 0.28)),
    // The falcon.
    box(0.13, 0.24, 0.15, GOLD, -0.62, 0.57, 0.27),
    box(0.1, 0.1, 0.12, GOLD, -0.62, 0.81, 0.31),
    box(0.14, 0.2, 0.05, BLUE, -0.62, 0.57, 0.18),
    // The crocodile.
    box(0.12, 0.09, 0.3, GREEN, 0.62, 0.57, 0.25),
    box(0.08, 0.05, 0.18, GREEN, 0.62, 0.59, 0.47),
  ],
  crocodile: () => [
    box(0.42, 0.07, 0.15, "#5f7044", 0, 0.01, 0),
    box(0.2, 0.05, 0.1, "#6b7c4c", 0.3, 0.02, 0),
    box(0.3, 0.05, 0.07, "#566640", -0.34, 0.01, 0.02, 0.2),
    box(0.34, 0.03, 0.06, "#48562f", 0, 0.08, 0),
    ...[-0.12, 0.14].map((x) => box(0.05, 0.03, 0.25, "#566640", x, 0, 0)),
  ],
  lakeEdge: () => [cylinder(1.3, 1.38, 0.2, "#c9a06a", 0, -0.1, 0, 14)],
  lakeWater: {
    parts: () => [cylinder(1.12, 1.12, 0.05, "#ffffff", 0, 0.075, 0, 14)],
    look: () => waterMaterial(),
  },
  reeds: () =>
    [0, 1, 2, 3, 4, 5, 6].flatMap((i) => {
      const x = Math.cos(i * 2.4) * 0.05 * i;
      const z = Math.sin(i * 2.4) * 0.05 * i;
      const height = 0.4 + (i % 3) * 0.09;
      return [cylinder(0.008, 0.012, height, REED, x, 0, z, 4), cone(0.06, 0.07, "#a3b85a", x, height, z, 5)];
    }),
  ramAnimal: () => [
    box(0.2, 0.11, 0.1, "#e9dcc0", 0, 0.08, 0),
    box(0.07, 0.07, 0.06, "#d8c7a0", 0.13, 0.15, 0),
    ...[-1, 1].map((side) =>
      placeShape(paint(new TorusGeometry(0.03, 0.012, 4, 7, 5), "#8a6a45"), 0.12, 0.18, side * 0.045),
    ),
    ...[-1, 1].flatMap((sideX) =>
      [-1, 1].map((sideZ) => box(0.02, 0.09, 0.02, "#a08a68", sideX * 0.07, 0, sideZ * 0.03)),
    ),
  ],
  dog: () => [
    box(0.2, 0.06, 0.06, "#b9793f", 0, 0.1, 0),
    box(0.07, 0.06, 0.05, "#b9793f", 0.12, 0.15, 0),
    box(0.06, 0.03, 0.03, "#8f5a2e", 0.17, 0.15, 0),
    ...[-0.015, 0.015].map((z) => box(0.015, 0.05, 0.012, "#8f5a2e", 0.1, 0.21, z)),
    box(0.08, 0.015, 0.015, "#8f5a2e", -0.12, 0.15, 0, 0, 0.6),
    ...[-1, 1].flatMap((sideX) =>
      [-1, 1].map((sideZ) => box(0.016, 0.1, 0.016, "#8f5a2e", sideX * 0.075, 0, sideZ * 0.02)),
    ),
  ],

  well: () => [
    cylinder(0.27, 0.3, 0.2, LIMESTONE, 0, -0.02, 0, 10),
    cylinder(0.2, 0.2, 0.02, "#2c4a52", 0, 0.17, 0, 10),
    // The long arm that lifts the bucket.
    box(0.05, 0.62, 0.05, WOOD, -0.38, 0, 0),
    placeShape(box(1.05, 0.04, 0.04, WOOD), -0.3, 0.6, 0, 0, 0, 0.25),
    ball(0.09, DARK_MUD, -0.8, 0.5, 0),
    box(0.012, 0.42, 0.012, "#c9b268", 0.18, 0.32, 0),
    cylinder(0.05, 0.035, 0.08, "#b5634c", 0.18, 0.25, 0, 7),
    ...[0.32, 0.44].map((z) => cylinder(0.035, 0.06, 0.15, "#b5634c", 0.2, 0, z, 7)),
  ],
  garden: () => [
    box(1.05, 0.08, 0.85, "#6b4a2e", 0, -0.02, 0),
    box(0.34, 0.03, 0.5, "#3f9fae", 0, 0.06, 0),
    ...[-0.38, 0.38].flatMap((x) =>
      [-0.26, 0.02, 0.3].flatMap((z, i) => [
        cylinder(0.02, 0.025, 0.16, WOOD, x, 0.05, z, 5),
        ball(0.12 + (i % 2) * 0.03, i % 2 ? LEAF : "#4d7a35", x, 0.3, z, 0.85),
      ]),
    ),
    ...[-0.22, 0.22].flatMap((x) =>
      [-0.3, -0.1, 0.1, 0.3].map((z) => ball(0.03, x < 0 ? "#3f62b8" : RED, x, 0.09, z)),
    ),
  ],
  market: () =>
    [-0.42, 0, 0.42].flatMap((x, i) => [
      box(0.38, 0.02, 0.36, [RED, LIMEWASH, BLUE][i], x, 0.36, i % 2 ? -0.16 : 0.1),
      ...[-0.16, 0.16].flatMap((dx) =>
        [-0.14, 0.14].map((dz) => box(0.018, 0.36, 0.018, WOOD, x + dx, 0, (i % 2 ? -0.16 : 0.1) + dz)),
      ),
      box(0.3, 0.13, 0.15, WOOD, x, 0, (i % 2 ? -0.16 : 0.1) + 0.04),
      ...[-0.09, 0, 0.09].map((dx, j) =>
        ball(0.045, ["#d8842f", REED, "#9c3f5c"][(i + j) % 3], x + dx, 0.15, (i % 2 ? -0.16 : 0.1) + 0.04),
      ),
    ]),
  statue: () => [
    box(0.44, 0.2, 0.62, SANDSTONE, 0, -0.02, 0),
    // The pharaoh, seated.
    box(0.3, 0.3, 0.3, LIMESTONE, 0, 0.18, -0.12),
    box(0.3, 0.52, 0.08, LIMESTONE, 0, 0.18, -0.26),
    box(0.26, 0.09, 0.34, "#c98a5a", 0, 0.42, 0.02),
    ...[-0.07, 0.07].map((x) => box(0.09, 0.26, 0.09, "#c98a5a", x, 0.18, 0.15)),
    box(0.26, 0.3, 0.15, "#c98a5a", 0, 0.5, -0.14),
    box(0.15, 0.15, 0.14, "#c98a5a", 0, 0.81, -0.12),
    box(0.27, 0.17, 0.1, BLUE, 0, 0.77, -0.17),
    box(0.2, 0.07, 0.17, GOLD, 0, 0.94, -0.13),
    box(0.04, 0.1, 0.03, GOLD, 0, 0.71, -0.03),
  ],
  flags: () => [
    box(0.95, 0.08, 0.26, SANDSTONE, 0, -0.02, 0),
    ...[RED, LIMEWASH, BLUE].flatMap((colour, i) => pole(-0.34 + i * 0.34, 0, 1.75 - (i % 2) * 0.16, colour)),
  ],
  stores: () => [
    box(1, 0.05, 0.72, SANDSTONE, 0, -0.02, 0),
    ...[-0.32, 0, 0.32].flatMap((x, i) => {
      const z = i % 2 ? -0.18 : 0.12;
      return [
        cylinder(0.17, 0.19, 0.26, LIMEWASH, x, 0, z, 9),
        dome(0.175, 0.28, LIMEWASH, x, 0.26, z, 9),
        box(0.09, 0.09, 0.03, DOOR, x, 0.27, z + 0.165),
      ];
    }),
  ],
  beerHouse: () => [
    box(0.72, 0.4, 0.48, MUD, -0.1, -0.03, -0.12),
    box(0.77, 0.05, 0.53, DARK_MUD, -0.1, 0.37, -0.12),
    box(0.14, 0.26, 0.02, DOOR, -0.2, 0, 0.125),
    box(0.8, 0.02, 0.4, "#c9b268", -0.1, 0.42, 0.3),
    ...[-0.44, 0.24].map((x) => box(0.025, 0.42, 0.025, WOOD, x, 0, 0.46)),
    box(0.42, 0.13, 0.15, WOOD, 0.02, 0, 0.32),
    ...[0.42, 0.54].flatMap((x) => [-0.1, 0.1].map((z) => cylinder(0.05, 0.08, 0.24, "#b5634c", x, 0, z, 7))),
  ],
  school: () => [
    box(0.62, 0.4, 0.42, LIMEWASH, -0.18, -0.03, -0.2),
    box(0.67, 0.05, 0.47, BLUE, -0.18, 0.37, -0.2),
    box(0.13, 0.25, 0.02, DOOR, -0.18, 0, 0.02),
    box(0.94, 0.03, 0.44, "#dcb95f", 0, -0.005, 0.28),
    // The writing boards, propped up along the wall.
    ...[-0.36, 0.02, 0.24].map((x) => placeShape(box(0.11, 0.16, 0.015, "#fbf3df"), x, 0.02, 0.05, -0.2)),
    cylinder(0.016, 0.02, 0.7, WOOD, 0.42, 0, 0.04, 5),
    box(0.2, 0.1, 0.015, GREEN, 0.53, 0.58, 0.04),
  ],
  feastFlags: () => [
    ...[-0.8, 0.8].map((x) => cylinder(0.018, 0.022, 0.95, WOOD, x, 0, 0, 5)),
    ...[RED, GOLD, BLUE, LIMEWASH, RED, GOLD, BLUE].map((colour, i) =>
      placeShape(box(0.12, 0.13, 0.012, colour), -0.66 + i * 0.22, 0.72 + ((i - 3) / 3) ** 2 * 0.1, 0),
    ),
  ],
};

export const SETTLEMENT_FLAT = ["lakeEdge", "lakeWater", "ramAnimal", "dog"];
