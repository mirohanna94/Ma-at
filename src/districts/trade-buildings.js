// What stands in the quarter of each guild, in houses of the city, with its front towards the river (+z).
//
//   hall   what is built when the first children begin to learn
//   more   what a guild that does well has besides. A guild that is dying loses it again
//   done   what the pharaoh asked them for (`order` in src/text/guild-quarters.js), once they've made it
//   main   the largest block of the hall, which its builders work on: { x, z, wide, deep, high }
//   roofs  what lies on the roofs of its people, so that the whole street belongs to the trade. A few of each, because no two roofs are alike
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
  washing,
} from "../art/city-parts.js";
import { BLUE, RED, ROOF } from "../art/palette.js";
import { box, cylinder, placeShape } from "../art/shapes.js";

const BRICK = "#d9b27e";
const PLASTER = "#f1e6cf";
const STONE = "#ece0c4";
const DARK = "#3d2719";
const COPPER = "#c8743c";
const EMBERS = "#ff8a2c";
const PAPYRUS = "#efe2b4";
const WATER = "#3f9a97";
const VINE = "#5f7340";
const GRAPES = "#5a2a6b";
const SOOT = "#5b4a40";
const GRANITE = "#9e6450";
const DYES = ["#8a5a9c", LIMEWASH, RED, BLUE, "#e0ab35"];

const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();
const post = (x, z, high, thick = 0.02, y = 0) => box(thick, high, thick, CEDAR, x, y, z);
const upright = (x, y, z, radius, thick, colour) =>
  placeShape(cylinder(radius, radius, thick, colour, 0, 0, 0, 14), x, y, z - thick / 2, Math.PI / 2);

// A long building with a door in the middle and a flat roof.
const hall = ({
  x = 0,
  z = -0.7,
  wide = 1.7,
  deep = 0.5,
  high = 0.44,
  colour = PLASTER,
  trim = RED,
  doors = [0],
}) => [
  sloping(wide, high, deep, 0.018, colour, x, 0, z),
  ...cornice(wide - 0.04, deep - 0.04, trim, x, high, z, 0.05),
  ...doors.flatMap((along) => [
    box(0.17, 0.26, 0.02, trim, x + along, 0, z + deep / 2),
    box(0.11, 0.21, 0.03, DARK, x + along, 0, z + deep / 2),
  ]),
];
const mainOf = ({ x = 0, z = -0.7, wide = 1.7, deep = 0.5, high = 0.44 } = {}) => ({
  x,
  z,
  wide,
  deep,
  high,
});

// A roof on posts, open on all sides.
const shelter = (x, z, wide, deep, high, colour = "#b99a62") => [
  ...[-1, 0, 1].flatMap((i) =>
    [-1, 1].map((j) => post(x + (i * wide) / 2.1, z + (j * deep) / 2.2, high, 0.026)),
  ),
  box(wide + 0.06, 0.025, deep + 0.06, colour, x, high, z),
  ...count(4, (i) =>
    box(wide + 0.08, 0.016, 0.016, "#8f7040", x, high + 0.024, z + (i / 3 - 0.5) * deep * 0.9),
  ),
];

const furnace = (x, z, size, y = 0) => [
  sloping(0.24 * size, 0.44 * size, 0.24 * size, 0.055 * size, "#8a4f34", x, y, z),
  sloping(0.13 * size, 0.2 * size, 0.13 * size, 0.012, "#6b3a28", x, y + 0.44 * size, z),
  box(0.08 * size, 0.012, 0.08 * size, EMBERS, x, y + 0.64 * size, z),
  box(0.11 * size, 0.11 * size, 0.02, EMBERS, x, y + 0.02, z + 0.115 * size),
];

const arbour = (x, y, z, wide, deep) => [
  ...[-1, 1].flatMap((i) =>
    [-1, 1].map((j) => post(x + i * (wide / 2 - 0.02), z + j * (deep / 2 - 0.02), 0.26, 0.018, y)),
  ),
  ...count(5, (i) =>
    ball(wide * 0.14, VINE, x + (i / 4 - 0.5) * wide * 0.82, y + 0.27, z, 1, 0.45, (deep / wide) * 3.2),
  ),
  ...count(6, (i) =>
    cylinder(0.002, 0.024, 0.075, GRAPES, x + (i / 5 - 0.5) * wide * 0.84, y + 0.165, z + deep * 0.4, 5),
  ),
];

const sheet = (x, y, z, wide, deep, colour = PAPYRUS, tilt = 0.24) =>
  placeShape(box(wide, 0.012, deep, colour), x, y, z, tilt);
const rack = (x, z, wide, rows) => [
  post(x - wide / 2, z, 0.38),
  post(x + wide / 2, z, 0.38),
  ...count(rows, (i) =>
    sheet(
      x + ((i % 3) - 1) * wide * 0.31,
      0.09 + Math.floor(i / 3) * 0.13,
      z + 0.02,
      wide * 0.27,
      0.11,
      i % 4 ? PAPYRUS : "#dcd08f",
      1.2,
    ),
  ),
];

const spears = (x, y, z, many = 6) => [
  box(many * 0.05 + 0.02, 0.02, 0.02, CEDAR, x, y + 0.26, z),
  post(x - many * 0.026, z, 0.28, 0.02, y),
  post(x + many * 0.026, z, 0.28, 0.02, y),
  ...count(many, (i) => [
    box(0.012, 0.44, 0.012, CEDAR, x + (i - (many - 1) / 2) * 0.05, y, z + 0.02),
    cone(0.02, 0.07, COPPER, x + (i - (many - 1) / 2) * 0.05, y + 0.44, z + 0.02, 4),
  ]),
];
// Rounded at the top and covered in cowhide.
const shield = (x, y, z, hide) => [
  box(0.13, 0.17, 0.02, hide, x, y, z),
  upright(x, y + 0.17, z, 0.065, 0.02, hide),
  ball(0.03, "#5a3a22", x + 0.02, y + 0.12, z + 0.008, 1, 1.4, 0.3),
];

const blocks = (x, z, many, across = 3, colour = "#f7efdc") =>
  count(many, (i) =>
    box(
      0.14,
      0.1,
      0.11,
      i % 3 ? colour : "#ece0c4",
      x + (i % across) * 0.16,
      Math.floor(i / across) * 0.1,
      z + ((i * 7) % 3) * 0.008,
    ),
  );

// A log that lies along the river, and a heap of them.
const log = (x, y, z, long, thick) =>
  placeShape(cylinder(thick, thick, long, "#8a5a36", 0, -long / 2, 0, 7), x, y, z, 0, 0, Math.PI / 2);
const logs = (x, z, long, rows) =>
  count(rows, (row) =>
    count(rows - row, (i) =>
      log(
        x,
        0.05 + row * 0.085,
        z + (i - (rows - row - 1) / 2) * 0.1,
        long * (0.92 + ((i * 3 + row) % 3) * 0.05),
        0.05,
      ),
    ),
  );

const sitting = (x, z, size, stone, cat) => [
  box(0.2 * size, 0.1 * size, 0.24 * size, stone, x, 0, z),
  box(0.15 * size, 0.34 * size, 0.1 * size, stone, x, 0.1 * size, z - 0.05 * size),
  box(0.14 * size, 0.09 * size, 0.18 * size, stone, x, 0.1 * size, z + 0.03 * size),
  ball(0.075 * size, stone, x, 0.5 * size, z - 0.03 * size),
  ...(cat
    ? [upright(x, 0.6 * size, z - 0.05 * size, 0.06 * size, 0.02, GOLD)]
    : [box(0.16 * size, 0.15 * size, 0.05 * size, BLUE, x, 0.42 * size, z - 0.08 * size)]),
];

// ---- What lies on the roofs ----

const heap = (colour, x, y, z, size = 1) => ball(0.09 * size, colour, x, y, z, 1, 0.55, 1);
const bales = (colour) => [
  box(0.12, 0.08, 0.1, colour, -0.08, 0, -0.06),
  box(0.12, 0.08, 0.1, colour, 0.07, 0, -0.05),
  box(0.12, 0.08, 0.1, colour, 0, 0.08, -0.05),
];

export const TRADE_BUILDINGS = {
  // A gate as large as a temple's, which began as practice, with its ramp and its scaffold.
  builders: {
    hall: () => [
      sloping(0.72, 1.12, 0.36, 0.045, "#efd9a8", -0.52, 0, -0.72),
      sloping(0.72, 0.62, 0.36, 0.026, "#efd9a8", 0.52, 0, -0.72),
      box(0.36, 0.13, 0.3, "#e8c48a", 0, 0.5, -0.72),
      ...count(4, (i) => box(0.15, 0.1, 0.13, "#fffaf0", 0.28 + i * 0.16, 0.62, -0.7 + (i % 2) * 0.05)),
      ...count(3, (i) => post(-0.84 + i * 0.32, -0.49, 1.24, 0.024)),
      ...count(3, (i) => box(0.74, 0.02, 0.1, "#a06a40", -0.52, 0.3 + i * 0.32, -0.49)),
    ],
    more: () => [
      // The ramp comes up from the side, and grows with the stones.
      ...count(9, (i) => sloping(0.13, 0.58 - i * 0.062, 0.28, 0.012, "#b98650", 0.96 + i * 0.07, 0, -0.72)),
      ...blocks(-1.45, -0.76, 9),
      ...blocks(-1.42, -0.55, 5),
      box(0.42, 0.04, 0.15, CEDAR, 1.24, 0, -0.38),
      box(0.26, 0.15, 0.13, "#fffaf0", 1.24, 0.04, -0.38),
    ],
    done: () => [
      sloping(0.65, 0.5, 0.3, 0.02, "#efd9a8", 0.52, 0.62, -0.72),
      ...cornice(0.6, 0.27, BLUE, 0.52, 1.12, -0.72, 0.08),
      ...cornice(0.6, 0.27, BLUE, -0.52, 1.12, -0.72, 0.08),
      ...[-0.94, -0.12, 0.12, 0.94].flatMap((x, i) => mast(x, -0.44, 1.6, i % 2 ? RED : BLUE)),
    ],
    main: { x: -0.52, z: -0.72, wide: 0.72, deep: 0.36, high: 1.12 },
    roofs: [
      () => blocks(-0.1, -0.05, 5, 2),
      () => [
        box(0.3, 0.02, 0.05, CEDAR, 0, 0, -0.08),
        box(0.3, 0.02, 0.05, CEDAR, 0.01, 0.02, -0.03),
        cylinder(0.05, 0.04, 0.05, "#7a4a26", -0.08, 0, 0.1, 7),
      ],
      () => [box(0.09, 0.2, 0.09, "#fffaf0", 0.05, 0, -0.05), box(0.12, 0.03, 0.12, BLUE, 0.05, 0.2, -0.05)],
    ],
  },
  artists: {
    hall: () => [
      ...hall({ x: -0.75, wide: 1.2, trim: BLUE }),
      // Half of a pharaoh, still in his block.
      box(0.44, 0.52, 0.36, "#e2c79a", 0.55, 0, -0.68),
      ball(0.13, "#efd9b0", 0.55, 0.66, -0.68, 1, 1.15, 1),
      box(0.26, 0.17, 0.12, "#efd9b0", 0.55, 0.52, -0.72),
    ],
    more: () => [
      sloping(0.16, 0.94, 0.16, 0.026, GRANITE, 1.3, 0, -0.75),
      ...count(3, (i) => post(0.28 + i * 0.27, -0.44, 0.72, 0.02)),
      box(0.62, 0.02, 0.1, "#a06a40", 0.55, 0.36, -0.44),
      ...count(6, (i) =>
        cylinder(
          0.042,
          0.032,
          0.05,
          [RED, BLUE, "#e8b52c", GREEN, DARK, LIMEWASH][i],
          -1.2 + i * 0.12,
          0,
          -0.36,
          8,
        ),
      ),
    ],
    done: () => [...sitting(0.02, -0.44, 1.5, "#f3e3c0"), box(0.4, 0.04, 0.44, STONE, 0.02, 0, -0.44)],
    main: mainOf({ x: -0.75, wide: 1.2 }),
    roofs: [
      () =>
        count(6, (i) =>
          cylinder(
            0.04,
            0.03,
            0.045,
            [RED, BLUE, "#e8b52c", GREEN, DARK, LIMEWASH][i],
            ((i % 3) - 1) * 0.1,
            0,
            Math.floor(i / 3) * 0.11 - 0.06,
            8,
          ),
        ),
      () => sitting(0, 0, 0.42, "#efd9b0"),
      () => [
        box(0.28, 0.2, 0.03, LIMEWASH, 0, 0, -0.08),
        box(0.28, 0.02, 0.034, BLUE, 0, 0.18, -0.08),
        box(0.04, 0.11, 0.036, RED, -0.05, 0.03, -0.08),
        box(0.04, 0.11, 0.036, "#c98a4a", 0.05, 0.03, -0.08),
      ],
    ],
  },
  smiths: {
    hall: () => [
      ...hall({ x: -0.8, wide: 1.1, high: 0.4, colour: "#b98f66", trim: SOOT }),
      ...furnace(0.1, -0.72, 1.7),
      ...furnace(0.62, -0.76, 1.4),
    ],
    more: () => [
      ...furnace(1.08, -0.7, 1.6),
      ...furnace(1.44, -0.78, 1.15),
      ...count(8, (i) =>
        box(0.16, 0.022, 0.1, COPPER, 1.38, Math.floor(i / 2) * 0.026, -0.42 + (i % 2) * 0.12, (i % 3) * 0.1),
      ),
      ...count(5, (i) => heap("#2c2420", -1.35 + i * 0.13, 0.02, -0.34 + (i % 2) * 0.06, 0.9)),
    ],
    done: () => [
      box(0.26, 0.6, 0.03, COPPER, -0.94, 0, -0.42),
      box(0.26, 0.6, 0.03, COPPER, -0.66, 0, -0.42),
      ...count(6, (i) =>
        box(0.2, 0.012, 0.04, GOLD, i % 2 ? -0.94 : -0.66, 0.08 + Math.floor(i / 2) * 0.2, -0.42),
      ),
    ],
    main: mainOf({ x: -0.8, wide: 1.1, high: 0.4 }),
    roofs: [
      () => count(4, (i) => box(0.14, 0.022, 0.09, COPPER, 0, i * 0.024, -0.04, (i % 2) * 0.25)),
      () => furnace(0.05, -0.04, 0.42),
      () =>
        count(4, (i) =>
          cylinder(
            0.055 - (i % 2) * 0.01,
            0.03,
            0.03,
            i % 2 ? "#e08a55" : COPPER,
            (i % 2) * 0.14 - 0.07,
            0,
            Math.floor(i / 2) * 0.13 - 0.06,
            9,
          ),
        ),
    ],
  },
  weavers: {
    hall: () => [
      ...hall({ x: -0.55, wide: 1.6, colour: "#f3ead6", trim: "#8a5a9c", doors: [-0.45, 0.45] }),
      ...washing(0.85, 0, -0.78, 0.7, ["#8a5a9c", LIMEWASH, BLUE]).map((part) => part.scale(1, 2, 1)),
    ],
    more: () => [
      ...washing(0.95, 0, -0.55, 0.9, [RED, LIMEWASH, "#e0ab35", LIMEWASH]).map((part) =>
        part.scale(1, 1.8, 1),
      ),
      ...washing(-0.55, 0.52, -0.7, 1.4, [LIMEWASH, BLUE, LIMEWASH, RED, LIMEWASH, "#e0ab35"]),
      ...count(5, (i) => [
        cylinder(0.085, 0.07, 0.11, GRANITE, -1.35 + i * 0.21, 0, -0.33, 10),
        cylinder(
          0.072,
          0.072,
          0.02,
          ["#6a3f8f", BLUE, RED, "#e0ab35", GREEN][i],
          -1.35 + i * 0.21,
          0.1,
          -0.33,
          10,
        ),
      ]),
    ],
    done: () =>
      count(2, (i) =>
        washing(-0.5 + i * 1.1, 0, -0.28, 1, [RED, RED, "#c4452f", RED, "#c4452f"]).map((part) =>
          part.scale(1, 2.6, 1),
        ),
      ),
    main: mainOf({ x: -0.55, wide: 1.6 }),
    roofs: [
      () => washing(0, 0, 0, 0.34, [DYES[0], DYES[1], DYES[2]]),
      () => washing(0, 0, -0.03, 0.34, [DYES[3], DYES[1], DYES[4]]),
      () => [box(0.32, 0.012, 0.15, LIMEWASH, 0, 0, 0.06), box(0.32, 0.012, 0.13, DYES[3], 0, 0, -0.1)],
    ],
  },
  // The ribs of a boat as long as the yard.
  boatmen: {
    hall: () => [
      box(2.3, 0.05, 0.1, CEDAR, 0, 0.1, -0.66),
      ...count(5, (i) => box(0.1, 0.1, 0.34, "#8a5a36", -0.96 + i * 0.48, 0, -0.66)),
      ...count(9, (i) => {
        const x = -0.96 + i * 0.24;
        const wide = 0.25 * Math.sqrt(1 - (x / 1.25) ** 2) + 0.03;
        return [-1, 1].map((side) =>
          placeShape(box(0.03, 0.34, 0.03, "#a06a40"), x, 0.26, -0.66 + side * wide * 0.78, side * 0.5),
        );
      }),
      placeShape(box(0.36, 0.06, 0.07, CEDAR), -1.28, 0.24, -0.66, 0, 0, -0.75),
      placeShape(box(0.36, 0.06, 0.07, CEDAR), 1.28, 0.24, -0.66, 0, 0, 0.75),
    ],
    more: () => [
      // Planked on both sides, up to the edge.
      ...count(3, (row) =>
        [-1, 1].map((side) =>
          box(
            2.1 + row * 0.12,
            0.075,
            0.03,
            row % 2 ? "#b98250" : "#a8713f",
            0,
            0.12 + row * 0.085,
            -0.66 + side * (0.12 + row * 0.055),
          ),
        ),
      ),
      ...count(3, (row) =>
        [-1, 1].map((side) =>
          box(1.5, 0.07, 0.03, "#b07843", 0, 0.12 + row * 0.085, -0.66 + side * (0.15 + row * 0.06)),
        ),
      ),
      ...count(6, (i) =>
        box(0.5, 0.022, 0.09, "#c08d5a", 1.1, Math.floor(i / 2) * 0.024, -0.26 + (i % 2) * 0.1),
      ),
    ],
    done: () => [
      cylinder(0.026, 0.018, 1.5, "#8d3a22", 0.1, 0.15, -0.66, 7),
      box(0.95, 0.022, 0.022, CEDAR, 0.1, 1.5, -0.65),
      box(0.95, 0.022, 0.022, CEDAR, 0.1, 0.7, -0.65),
      box(0.9, 0.79, 0.014, "#b5382a", 0.1, 0.71, -0.64),
    ],
    main: { x: 0, z: -0.66, wide: 2.3, deep: 0.5, high: 0.42 },
    roofs: [
      () =>
        count(4, (i) =>
          box(
            0.34,
            0.02,
            0.06,
            i % 2 ? "#c08d5a" : "#a8713f",
            0,
            Math.floor(i / 2) * 0.022,
            (i % 2) * 0.08 - 0.04,
          ),
        ),
      () => [
        cylinder(0.08, 0.08, 0.035, "#cdb380", -0.06, 0, 0, 10),
        cylinder(0.065, 0.065, 0.035, "#d9c290", -0.06, 0.035, 0, 10),
        box(0.3, 0.014, 0.02, CEDAR, 0.02, 0, 0.12),
      ],
      () => [post(-0.14, 0, 0.2), post(0.14, 0, 0.2), box(0.3, 0.13, 0.012, LIMEWASH, 0, 0.07, 0)],
    ],
  },
  woodcutters: {
    hall: () => [
      ...shelter(-0.75, -0.7, 1.1, 0.5, 0.42),
      ...logs(-0.75, -0.7, 0.9, 3),
      ...logs(0.7, -0.72, 1.1, 4),
    ],
    more: () => [
      ...logs(0.75, -0.24, 0.8, 2),
      ...count(8, (i) =>
        box(
          0.6,
          0.02,
          0.08,
          i % 2 ? "#c08d5a" : "#b07843",
          -0.75,
          Math.floor(i / 2) * 0.03,
          -0.3 + (i % 2) * 0.1,
        ),
      ),
      cylinder(0.09, 0.09, 0.09, "#8a5a36", 0, 0, -0.45, 9),
    ],
    done: () =>
      count(3, (i) =>
        palm(-0.15 + i * 0.16, -0.75 + (i % 2) * 0.3, 0.34 + i * 0.05, "palm" + "ABC"[i], i * 2),
      ),
    main: { x: -0.75, z: -0.7, wide: 1.1, deep: 0.5, high: 0.42 },
    roofs: [
      () =>
        count(5, (i) =>
          log(0, 0.03 + (i > 2 ? 0.05 : 0), ((i % 3) - 1) * 0.065 + (i > 2 ? 0.03 : 0), 0.32, 0.03),
        ),
      () => count(4, (i) => box(0.3, 0.02, 0.055, "#c08d5a", 0, 0, (i - 1.5) * 0.07)),
      () => [
        cylinder(0.055, 0.055, 0.07, "#8a5a36", 0.06, 0, 0, 8),
        box(0.2, 0.02, 0.02, CEDAR, -0.04, 0, 0.12),
      ],
    ],
  },
  winemakers: {
    hall: () => [
      ...arbour(-0.95, 0, -0.78, 1.1, 0.3),
      ...arbour(-0.95, 0, -0.42, 1.1, 0.24),
      // The vat, under a roof with ropes to hold on to.
      box(0.62, 0.17, 0.42, LIMEWASH, 0.3, 0, -0.72),
      box(0.54, 0.02, 0.34, "#7a2347", 0.3, 0.165, -0.72),
      ...shelter(0.3, -0.72, 0.78, 0.52, 0.62, "#a98a52"),
    ],
    more: () => [
      ...arbour(1.2, 0, -0.78, 0.7, 0.3),
      ...count(12, (i) => jar(0.78 + (i % 6) * 0.1, 0, -0.5 + Math.floor(i / 6) * 0.13, 1.4)),
    ],
    done: () => [
      box(0.9, 0.04, 0.3, "#b98a4e", 0.2, 0, -0.34),
      ...count(14, (i) => [
        jar(-0.18 + (i % 7) * 0.125, 0.04, -0.42 + Math.floor(i / 7) * 0.14, 1.5),
        ball(0.03, LIMEWASH, -0.18 + (i % 7) * 0.125, 0.205, -0.42 + Math.floor(i / 7) * 0.14),
      ]),
    ],
    main: { x: 0.3, z: -0.72, wide: 0.78, deep: 0.52, high: 0.62 },
    roofs: [
      () => arbour(0, 0, 0, 0.34, 0.3),
      () => arbour(0, 0, -0.03, 0.36, 0.24),
      () => count(6, (i) => jar(((i % 3) - 1) * 0.09, 0, Math.floor(i / 3) * 0.11 - 0.05, 1.15)),
    ],
  },
  scribes: {
    hall: () => [
      ...hall({ x: 0, wide: 2.1, deep: 0.42, z: -0.76, trim: BLUE, high: 0.5 }),
      box(2.2, 0.05, 0.3, ROOF, 0, 0.5, -0.42),
      ...count(8, (i) => column(-0.98 + i * 0.28, 0, -0.32, 0.5, 0.024)),
    ],
    more: () => [
      // Rolls, drying on the roof.
      ...count(9, (i) =>
        placeShape(
          cylinder(0.035, 0.035, 0.24, i % 3 ? PAPYRUS : "#dcd08f", 0, 0, 0, 8),
          -0.8 + i * 0.2,
          0.62,
          -0.86,
          Math.PI / 2,
        ),
      ),
      ...sitting(-1.35, -0.6, 0.95, "#5a4a44"),
      ...sitting(1.35, -0.6, 0.95, "#5a4a44"),
    ],
    done: () => [
      box(1.5, 0.36, 0.04, LIMEWASH, 0, 0.56, -0.56),
      box(1.5, 0.03, 0.05, BLUE, 0, 0.92, -0.56),
      ...count(36, (i) =>
        box(
          0.03 + ((i * 5) % 3) * 0.012,
          0.05,
          0.046,
          [RED, BLUE, DARK, GREEN][(i * 3) % 4],
          -0.68 + (i % 12) * 0.123,
          0.6 + Math.floor(i / 12) * 0.1,
          -0.555,
        ),
      ),
    ],
    main: mainOf({ wide: 2.1, deep: 0.42, z: -0.76, high: 0.5 }),
    roofs: [
      () => count(4, (i) => sheet(((i % 2) - 0.5) * 0.17, 0.03, Math.floor(i / 2) * 0.15 - 0.07, 0.14, 0.11)),
      () =>
        count(5, (i) =>
          placeShape(
            cylinder(0.022, 0.022, 0.18, PAPYRUS, 0, 0, 0, 7),
            (i - 2) * 0.06,
            0.025,
            -0.09,
            Math.PI / 2,
          ),
        ),
      () => [
        box(0.3, 0.012, 0.22, "#b98a4e", 0, 0, 0),
        ...count(2, (i) => box(0.05, 0.03, 0.1, i ? DARK : RED, -0.05 + i * 0.1, 0.012, 0)),
      ],
    ],
  },
  soldiers: {
    hall: () => [
      ...hall({ x: 0, wide: 1.9, high: 0.42, colour: BRICK, doors: [-0.55, 0.55] }),
      ...[-1.12, 1.12].flatMap((x) => [
        sloping(0.38, 0.78, 0.5, 0.03, BRICK, x, 0, -0.7),
        ...count(6, (i) => box(0.07, 0.07, 0.07, BRICK, x + ((i % 3) - 1) * 0.13, 0.78, i < 3 ? -0.5 : -0.9)),
      ]),
    ],
    more: () => [
      ...count(6, (i) => shield(-0.38 + i * 0.155, 0.13, -0.435, ["#e9dcc4", "#8a5a36", "#3d2c22"][i % 3])),
      ...spears(-1.42, 0, -0.32, 5),
      ...spears(1.42, 0, -0.32, 5),
    ],
    done: () =>
      count(4, (i) => [
        ...mast(-0.75 + i * 0.5, -0.32, 1.05, "#c22f22"),
        box(0.13, 0.26, 0.012, "#c22f22", -0.75 + i * 0.5, 0.74, -0.3),
      ]),
    main: mainOf({ wide: 1.9, high: 0.42 }),
    roofs: [
      () => spears(0, 0, -0.06, 5),
      () => [...shield(-0.09, 0, 0, "#e9dcc4"), ...shield(0.08, 0, -0.03, "#8a5a36")],
      () => [post(0, 0, 0.42), box(0.14, 0.16, 0.012, RED, 0.08, 0.24, 0)],
    ],
  },
  merchants: {
    hall: () => [
      ...hall({ x: -0.6, wide: 1.5, trim: "#e0ab35", doors: [-0.4, 0, 0.4] }),
      ...count(3, (i) => shelter(0.52 + i * 0.42, -0.72, 0.34, 0.36, 0.36, [RED, LIMEWASH, BLUE][i])),
    ],
    more: () => [
      ...count(4, (i) =>
        shelter(-1.1 + i * 0.38, -0.32, 0.3, 0.2, 0.34, ["#d9a441", RED, "#2f5da0", LIMEWASH][i]),
      ),
      ...count(9, (i) => jar(0.42 + (i % 9) * 0.12, 0, -0.42, 1.2)),
      ...count(6, (i) =>
        box(
          0.13,
          0.09,
          0.1,
          ["#b98a4e", LIMEWASH, "#8a5a9c"][i % 3],
          0.52 + (i % 3) * 0.42,
          Math.floor(i / 3) * 0.09,
          -0.72,
        ),
      ),
    ],
    done: () => [
      ...count(8, (i) =>
        ball(0.05, i % 2 ? "#2f5da0" : GOLD, 0.55 + (i % 4) * 0.1, 0.03, -0.26 + Math.floor(i / 4) * 0.1),
      ),
      box(0.5, 0.02, 0.26, "#a9402c", 0.7, 0, -0.2),
    ],
    main: mainOf({ x: -0.6, wide: 1.5 }),
    roofs: [
      () => shelter(0, 0, 0.28, 0.24, 0.2, RED),
      () => bales("#b98a4e"),
      () => shelter(0, 0, 0.28, 0.24, 0.18, "#2f5da0"),
    ],
  },
  // White walls with hardly a door in them, and nobody who shouts.
  keepers: {
    hall: () => [
      ...hall({ x: -0.35, wide: 1.9, deep: 0.56, high: 0.52, colour: "#fbf6ea", trim: "#3d3a38" }),
      box(0.36, 0.26, 0.24, "#fbf6ea", 1.05, 0, -0.62),
      // The jackal who watches over them, lying on a chest.
      box(0.4, 0.06, 0.12, "#241d1a", 1.03, 0.29, -0.62),
      box(0.06, 0.16, 0.08, "#241d1a", 1.2, 0.33, -0.62),
      box(0.12, 0.05, 0.05, "#241d1a", 1.25, 0.46, -0.62),
      ...[-1, 1].map((side) => box(0.02, 0.07, 0.02, "#241d1a", 1.19, 0.5, -0.62 + side * 0.025)),
    ],
    more: () => [
      ...count(4, (i) => [
        box(0.06, 0.2, 0.06, "#fbf6ea", -1.35 + i * 0.66, 0, -0.32),
        cylinder(0.05, 0.03, 0.035, "#9e6450", -1.35 + i * 0.66, 0.2, -0.32, 8),
        ball(0.018, "#ffd27a", -1.35 + i * 0.66, 0.25, -0.32, 1, 1.8, 1),
      ]),
      ...washing(-0.35, 0.56, -0.72, 1.5, [LIMEWASH, LIMEWASH, LIMEWASH, LIMEWASH, LIMEWASH]),
    ],
    done: () =>
      count(6, (i) => [
        box(0.12, 0.09, 0.34, "#f6eeda", 0.3 + i * 0.17, 0, -0.22),
        ball(0.045, "#d9a04c", 0.3 + i * 0.17, 0.1, -0.09),
      ]),
    main: mainOf({ x: -0.35, wide: 1.9, deep: 0.56, high: 0.52 }),
    roofs: [
      () => washing(0, 0, 0, 0.34, [LIMEWASH, LIMEWASH]),
      () => [
        box(0.32, 0.03, 0.12, "#fbf6ea", 0, 0, 0),
        cylinder(0.035, 0.022, 0.03, "#9e6450", 0, 0.03, 0, 8),
        ball(0.013, "#ffd27a", 0, 0.07, 0, 1, 1.8, 1),
      ],
      () =>
        count(4, (i) => [
          cylinder(0.026, 0.034, 0.09, "#e8dcc4", (i - 1.5) * 0.08, 0, -0.05, 8),
          ball(0.026, i % 2 ? "#3d2719" : "#c98a4a", (i - 1.5) * 0.08, 0.1, -0.05),
        ]),
    ],
  },
  physicians: {
    hall: () => [
      ...hall({ x: -0.7, wide: 1.4, trim: GREEN }),
      // Beds of herbs, each with its own green.
      ...count(6, (i) => [
        box(0.36, 0.05, 0.24, "#6b4a30", 0.35 + (i % 3) * 0.44, 0, -0.85 + Math.floor(i / 3) * 0.32),
        ...count(5, (j) =>
          ball(
            0.045,
            ["#6f8f3e", "#8aa65a", "#4f7a4a", "#a3a84e"][i % 4],
            0.22 + (i % 3) * 0.44 + j * 0.065,
            0.075,
            -0.85 + Math.floor(i / 3) * 0.32 + (j % 2) * 0.07 - 0.03,
          ),
        ),
      ]),
    ],
    more: () => [
      ...shelter(-0.7, -0.27, 1.3, 0.24, 0.34, LIMEWASH),
      ...count(4, (i) => box(0.2, 0.03, 0.13, i % 2 ? "#b98a4e" : LIMEWASH, -1.18 + i * 0.32, 0, -0.27)),
      ...count(8, (i) => ball(0.04, "#8a5a9c", 0.2 + i * 0.17, 0.09, -0.29, 1, 1.3, 1)),
    ],
    done: () => count(4, (i) => sitting(-1.42 + i * 0.95, -0.14, 0.75, "#3f3a3a", true)),
    main: mainOf({ x: -0.7, wide: 1.4 }),
    roofs: [
      () => count(5, (i) => ball(0.042, i % 2 ? "#8aa65a" : "#6f8f3e", (i - 2) * 0.07, 0.03, -0.05)),
      () => [
        post(-0.14, 0, 0.18),
        post(0.14, 0, 0.18),
        box(0.3, 0.014, 0.014, CEDAR, 0, 0.17, 0),
        ...count(5, (i) => cone(0.022, 0.09, "#7d8f4a", (i - 2) * 0.055, 0.075, 0, 5)),
      ],
      () => count(4, (i) => jar((i - 1.5) * 0.08, 0, 0, 0.9)),
    ],
  },
  papyrusmakers: {
    hall: () => [
      ...hall({ x: -0.85, wide: 1.1, trim: GREEN }),
      // The pool where the reeds stand until they are needed.
      box(1.5, 0.05, 0.48, "#c9a26c", 0.75, 0, -0.72),
      box(1.4, 0.052, 0.38, WATER, 0.75, 0.002, -0.72),
      ...count(22, (i) => {
        const [x, z] = [
          0.14 + (i % 11) * 0.12 + (i % 2) * 0.03,
          -0.84 + Math.floor(i / 11) * 0.2 + (i % 3) * 0.02,
        ];
        const high = 0.36 + ((i * 7) % 5) * 0.045;
        return [
          box(0.012, high, 0.012, "#5f8f3e", x, 0.03, z),
          cylinder(0.002, 0.05, 0.075, "#9dbb55", x, high, z, 6),
        ];
      }),
    ],
    more: () => [...rack(-1.12, -0.32, 0.56, 9), ...rack(-0.42, -0.32, 0.56, 9), ...rack(0.7, -0.33, 0.7, 9)],
    done: () => [
      box(2.4, 0.09, 0.14, "#8a5a36", 0, 0, -0.14),
      box(2.36, 0.012, 0.11, PAPYRUS, 0, 0.09, -0.14),
      placeShape(cylinder(0.05, 0.05, 0.13, PAPYRUS, 0, 0, 0, 9), 1.2, 0.13, -0.2, Math.PI / 2),
    ],
    main: mainOf({ x: -0.85, wide: 1.1 }),
    roofs: [
      () =>
        count(6, (i) =>
          sheet(
            ((i % 3) - 1) * 0.115,
            0.025,
            Math.floor(i / 3) * 0.15 - 0.07,
            0.1,
            0.12,
            i % 3 ? PAPYRUS : "#dcd08f",
          ),
        ),
      () => count(4, (i) => sheet(((i % 2) - 0.5) * 0.17, 0.03, Math.floor(i / 2) * 0.15 - 0.07, 0.14, 0.12)),
      () =>
        count(5, (i) =>
          box(0.3, 0.025, 0.028, i % 2 ? "#7f9a48" : "#9dbb55", 0, i > 2 ? 0.025 : 0, (i % 3) * 0.04 - 0.04),
        ),
    ],
  },
  miners: {
    hall: () => [
      ...hall({ x: -0.9, wide: 1, colour: "#c79a6a", trim: GOLD }),
      ...count(9, (i) =>
        ball(
          0.13 + ((i * 5) % 3) * 0.035,
          ["#9a7a5c", "#b08d68", "#87694e"][i % 3],
          0 + (i % 5) * 0.17,
          0.05 + (i > 4 ? 0.14 : 0),
          -0.8 + (i % 2) * 0.1,
        ),
      ),
      // Sloping tables where the sand is washed off the gold.
      ...count(2, (i) => [
        placeShape(box(0.42, 0.03, 0.2, "#d9c7a0"), 1.18, 0.15, -0.84 + i * 0.3, 0, 0, 0.3),
        post(1.34, -0.84 + i * 0.3, 0.2),
      ]),
    ],
    more: () => [
      ...count(7, (i) =>
        ball(
          0.12 + ((i * 3) % 3) * 0.03,
          ["#9a7a5c", "#b08d68", "#87694e"][i % 3],
          -1.3 + (i % 4) * 0.16,
          0.04 + (i > 3 ? 0.12 : 0),
          -0.32,
        ),
      ),
      ...count(4, (i) => [
        cylinder(0.075, 0.06, 0.07, "#8b8078", 0.05 + i * 0.22, 0, -0.45, 9),
        ball(0.02, GOLD, 0.05 + i * 0.22, 0.075, -0.45),
      ]),
      box(0.42, 0.014, 0.15, WATER, 1.2, 0.0, -0.36),
    ],
    done: () => [
      box(0.5, 0.12, 0.3, STONE, 0.45, 0, -0.2),
      ...count(14, (i) =>
        box(
          0.09,
          0.03,
          0.05,
          i % 3 ? "#e8b53a" : "#ffe07a",
          0.27 + (i % 5) * 0.095,
          0.12 + Math.floor(i / 5) * 0.032,
          -0.2,
        ),
      ),
    ],
    main: mainOf({ x: -0.9, wide: 1 }),
    roofs: [
      () =>
        count(4, (i) =>
          heap(
            ["#9a7a5c", "#b08d68"][i % 2],
            (i % 2) * 0.14 - 0.07,
            0.01,
            Math.floor(i / 2) * 0.12 - 0.06,
            0.7,
          ),
        ),
      () => [cylinder(0.07, 0.055, 0.06, "#8b8078", 0, 0, 0, 9), ball(0.02, GOLD, 0, 0.065, 0)],
      () => bales("#a98a62"),
    ],
  },
};

// ---- Every yard ----

/** Trodden earth inside a low wall that is open towards the river. */
export function yardGround(halfWide, halfDeep) {
  const wall = (wide, deep, x, z) => sloping(wide, 0.15, deep, 0.012, BRICK, x, 0, z);
  const front = halfWide - 0.42;
  return [
    box(halfWide * 2 - 0.02, 0.014, halfDeep * 2 - 0.02, "#d0a56c", 0, 0, 0),
    wall(halfWide * 2, 0.07, 0, -halfDeep + 0.035),
    ...[-1, 1].flatMap((side) => [
      wall(0.07, halfDeep * 2 - 0.14, side * (halfWide - 0.035), 0),
      wall(front, 0.07, side * (halfWide - front / 2), halfDeep - 0.035),
      sloping(0.12, 0.26, 0.12, 0.012, PLASTER, side * 0.42, 0, halfDeep - 0.04),
    ]),
  ];
}

/** What is left of a guild that was here once: the feet of its walls. */
export const oldWalls = () => [
  box(0.62, 0.13, 0.07, BRICK, -0.95, 0, -0.9),
  box(0.3, 0.24, 0.07, BRICK, -1.12, 0, -0.9),
  box(0.07, 0.17, 0.42, BRICK, -1.24, 0, -0.68),
  box(0.4, 0.09, 0.07, BRICK, -0.95, 0, -0.42),
  box(0.07, 0.1, 0.26, BRICK, -0.3, 0, -0.78),
  box(0.55, 0.16, 0.07, BRICK, 0.55, 0, -0.9),
  ...count(7, (i) =>
    box(0.1, 0.045, 0.06, "#c99d62", -0.05 + ((i * 5) % 7) * 0.16, 0, -0.6 + ((i * 3) % 4) * 0.07, i),
  ),
];
