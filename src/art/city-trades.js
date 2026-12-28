// What each city is known for, built into it: a working quarter inside the walls, and signs of the trade on the roofs.
// The trades are the ones that its children learn in src/text/lessons.js.
import { ball, CEDAR, column, cone, GOLD, GREEN, jar, LIMEWASH, sloping, washing } from "./city-parts.js";
import { BLUE, RED, ROOF } from "./palette.js";
import { box, cylinder, placeShape } from "./shapes.js";

// The quarter fills this much of the ground, on the side of the gate where no god stands.
const LEFT = -1.62;
const RIGHT = -0.84;
const BACK = -0.34;
const FRONT = 0.92;
const MIDDLE = (LEFT + RIGHT) / 2;

const VINE = "#5f7340";
const GRAPES = "#5a2a6b";
const PAPYRUS = "#efe2b4";
const COPPER = "#c8743c";
const EMBERS = "#ff8a2c";
const GRANITE = ["#ad7460", "#9e6450", "#94604f"];
const WATER = "#3f9a97";
const FLAX = "#d9c98a";
const DYES = ["#8a5a9c", LIMEWASH, RED, BLUE, "#e0ab35"];

const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();
const floor = (colour) => box(RIGHT - LEFT, 0.04, FRONT - BACK, colour, MIDDLE, 0, (BACK + FRONT) / 2);
const post = (x, z, height, thick = 0.02) => box(thick, height, thick, CEDAR, x, 0, z);

// Vines trained over a frame, with the grapes hanging under them.
function arbour(x, y, z, width, depth) {
  return [
    ...[-1, 1].flatMap((sideX) =>
      [-1, 1].map((sideZ) =>
        box(0.018, 0.2, 0.018, CEDAR, x + sideX * (width / 2 - 0.02), y, z + sideZ * (depth / 2 - 0.02)),
      ),
    ),
    ...count(3, (i) =>
      ball(width * 0.24, VINE, x + (i - 1) * width * 0.3, y + 0.21, z, 1, 0.4, (depth / width) * 1.9),
    ),
    ...count(4, (i) =>
      cylinder(0.002, 0.026, 0.08, GRAPES, x + (i - 1.5) * width * 0.24, y + 0.1, z + depth * 0.42, 5),
    ),
  ];
}

// Sheets of new papyrus, set out in the sun.
const sheets = (x, y, z, width, depth) =>
  count(4, (i) =>
    placeShape(
      box(width * 0.4, 0.012, depth * 0.38, i % 3 ? PAPYRUS : "#dcd08f"),
      x + ((i % 2) - 0.5) * width * 0.48,
      y + 0.03,
      z + (Math.floor(i / 2) - 0.5) * depth * 0.46,
      0.22,
    ),
  );

// A stone with a rounded top and somebody's name on it.
function nameStone(x, y, z, size, colour) {
  return [
    box(0.13 * size, 0.17 * size, 0.035, colour, x, y, z),
    placeShape(
      cylinder(0.065 * size, 0.065 * size, 0.035, colour, 0, 0, 0, 10),
      x,
      y + 0.17 * size,
      z - 0.0175,
      Math.PI / 2,
    ),
    box(0.08 * size, 0.02 * size, 0.04, BLUE, x, y + 0.16 * size, z),
    box(0.09 * size, 0.012 * size, 0.04, RED, x, y + 0.11 * size, z),
    box(0.09 * size, 0.012 * size, 0.04, RED, x, y + 0.07 * size, z),
  ];
}

// A furnace of clay, narrow at the top, with the fire showing.
const furnace = (x, z, size) => [
  sloping(0.22 * size, 0.42 * size, 0.22 * size, 0.055 * size, "#8a4f34", x, 0, z),
  sloping(0.12 * size, 0.2 * size, 0.12 * size, 0.012, "#6b3a28", x, 0.42 * size, z),
  box(0.07 * size, 0.012, 0.07 * size, EMBERS, x, 0.62 * size, z),
  box(0.1 * size, 0.1 * size, 0.02, EMBERS, x, 0.02, z + 0.105 * size),
];

const spears = (x, z) => [
  box(0.3, 0.02, 0.02, CEDAR, x, 0.26, z),
  post(x - 0.15, z, 0.28),
  post(x + 0.15, z, 0.28),
  ...count(6, (i) => [
    box(0.012, 0.44, 0.012, CEDAR, x - 0.125 + i * 0.05, 0, z + 0.02),
    cone(0.02, 0.07, COPPER, x - 0.125 + i * 0.05, 0.44, z + 0.02, 4),
  ]),
];

const QUARTERS = {
  // Bubastis: a vineyard, the vat where the grapes are trodden, and the jars.
  bub: () => [
    floor("#a98a52"),
    ...count(3, (i) => arbour(MIDDLE + 0.02, 0.05, BACK + 0.14 + i * 0.27, 0.68, 0.16)),
    box(0.36, 0.13, 0.28, LIMEWASH, -1.38, 0, 0.72),
    box(0.3, 0.02, 0.22, "#7a2347", -1.38, 0.125, 0.72),
    ...count(2, (i) => post(-1.53 + i * 0.3, 0.72, 0.36)),
    box(0.34, 0.02, 0.02, CEDAR, -1.38, 0.36, 0.72),
    ...count(8, (i) => jar(-1.1 + (i % 4) * 0.075, 0.03, 0.62 + Math.floor(i / 4) * 0.12, 1.15)),
  ],
  // Memphis: a gate going up, with its ramp, its scaffold and its white blocks.
  mem: () => [
    floor("#c99d62"),
    sloping(0.3, 0.98, 0.26, 0.03, "#e8c48a", -1.42, 0, -0.14),
    sloping(0.3, 0.44, 0.26, 0.018, "#e8c48a", -1.04, 0, -0.14),
    box(0.13, 0.11, 0.13, "#fffaf0", -1.09, 0.44, -0.14),
    ...count(3, (i) => post(-1.21 + (i - 1) * 0.36, 0.04, i === 1 ? 0.8 : 1.2)),
    ...count(2, (i) => box(0.74, 0.02, 0.09, CEDAR, -1.21, 0.36 + i * 0.36, 0.04)),
    // The ramp.
    ...count(6, (i) => box(0.2, 0.44 - i * 0.07, 0.1, "#b98650", -1.04, 0, 0.1 + i * 0.1)),
    ...count(7, (i) =>
      box(
        0.13,
        0.09,
        0.1,
        i % 2 ? "#f7efdc" : "#ece0c4",
        -1.52 + (i % 3) * 0.15,
        i > 5 ? 0.09 : 0,
        0.4 + Math.floor(i / 3) * 0.13,
      ),
    ),
    // A new pharaoh, lying on a sledge until somebody comes to pull him.
    box(0.5, 0.04, 0.14, CEDAR, -1.32, 0, 0.82),
    box(0.4, 0.09, 0.11, "#d99a7c", -1.34, 0.04, 0.82),
    ball(0.055, "#d99a7c", -1.1, 0.1, 0.82, 1.2, 1, 1),
  ],
  // Herakleopolis: a canal through the middle of the town, with banks, a bridge and buckets on poles.
  her: () => [
    floor("#b98f58"),
    box(RIGHT - LEFT, 0.03, 0.42, WATER, MIDDLE, 0.03, 0.2),
    ...count(2, (i) => sloping(RIGHT - LEFT, 0.13, 0.12, 0.03, "#a97f4c", MIDDLE, 0, i ? 0.46 : -0.06)),
    box(0.16, 0.03, 0.62, "#e6cb95", -1.0, 0.13, 0.2),
    ...count(2, (i) => {
      const x = -1.5 + i * 0.26;
      return [
        post(x, 0.5, 0.42, 0.028),
        placeShape(box(0.016, 0.018, 0.6, CEDAR), x, 0.42, 0.44, 0.32),
        ball(0.045, "#8a6a45", x, 0.31, 0.72),
        box(0.006, 0.36, 0.006, "#d9c98a", x, 0.14, 0.16),
        cylinder(0.035, 0.026, 0.05, "#7a4a26", x, 0.1, 0.16, 7),
      ];
    }),
    ...count(9, (i) =>
      box(0.05, 0.03, 0.05, "#7c9a45", LEFT + 0.09 + (i % 5) * 0.15, 0.03, 0.66 + Math.floor(i / 5) * 0.14),
    ),
    // A reed boat.
    box(0.26, 0.04, 0.08, "#dcb95f", -1.36, 0.06, 0.2),
    cone(0.04, 0.1, "#dcb95f", -1.49, 0.07, 0.2, 5),
    cone(0.04, 0.1, "#dcb95f", -1.23, 0.07, 0.2, 5),
  ],
  // Hermopolis: a pool of papyrus reeds, racks of sheets, and the hall where they are written on.
  hrm: () => [
    floor("#e0c48c"),
    box(0.4, 0.035, 0.5, WATER, -1.4, 0.015, 0.62),
    ...count(13, (i) => {
      const x = -1.55 + (i % 4) * 0.1 + (i % 2) * 0.03;
      const z = 0.44 + Math.floor(i / 4) * 0.12;
      const height = 0.3 + ((i * 7) % 5) * 0.035;
      return [
        box(0.012, height, 0.012, "#5f8f3e", x, 0.02, z),
        cylinder(0.002, 0.045, 0.07, "#9dbb55", x, height, z, 6),
      ];
    }),
    ...count(3, (i) => sheets(-1.0, 0.03 + (i % 2) * 0.02, 0.36 + i * 0.23, 0.3, 0.2)),
    box(0.72, 0.4, 0.26, LIMEWASH, MIDDLE, 0, -0.18),
    box(0.78, 0.05, 0.4, ROOF, MIDDLE, 0.4, -0.12),
    box(0.785, 0.02, 0.405, BLUE, MIDDLE, 0.4, -0.12),
    ...count(5, (i) => column(MIDDLE + (i - 2) * 0.165, 0, 0.04, 0.4, 0.02)),
    ...count(3, (i) =>
      placeShape(
        cylinder(0.035, 0.035, 0.24, PAPYRUS, 0, 0, 0, 8),
        MIDDLE - 0.16 + i * 0.09,
        0.485 + (i === 1 ? 0.0 : 0),
        -0.24,
        Math.PI / 2,
      ),
    ),
  ],
  // Thebes: the painters' street, with a wall for trying things out, their pots of colour, and a gilded shrine.
  wst: () => [
    floor("#ecd5a6"),
    box(0.74, 0.62, 0.06, LIMEWASH, MIDDLE, 0, -0.24),
    box(0.74, 0.05, 0.075, BLUE, MIDDLE, 0.57, -0.24),
    box(0.74, 0.03, 0.075, RED, MIDDLE, 0.06, -0.24),
    ...count(5, (i) => {
      const x = MIDDLE + (i - 2) * 0.135;
      return [
        box(0.05, 0.15, 0.07, i === 4 ? "#e8dcc0" : LIMEWASH, x, 0.13, -0.235),
        box(0.055, 0.12, 0.072, i % 2 ? "#d9a35a" : "#9c4f2c", x, 0.27, -0.235),
        box(0.04, 0.06, 0.073, "#1c1410", x, 0.39, -0.235),
        box(0.012, 0.32, 0.074, [GOLD, GREEN, RED, BLUE, GREEN][i], x + 0.05, 0.14, -0.235),
      ];
    }),
    post(-1.5, -0.12, 0.44),
    post(-1.22, -0.12, 0.44),
    box(0.34, 0.02, 0.13, CEDAR, -1.36, 0.3, -0.12),
    ...count(10, (i) => {
      const x = -1.5 + (i % 5) * 0.13;
      const z = 0.12 + Math.floor(i / 5) * 0.16;
      return [
        cylinder(0.05, 0.036, 0.06, "#9e6450", x, 0.03, z, 8),
        cylinder(
          0.042,
          0.042,
          0.02,
          [RED, BLUE, "#e8b52c", GREEN, "#1c1410", LIMEWASH, "#d9824a"][i % 7],
          x,
          0.08,
          z,
          8,
        ),
      ];
    }),
    box(0.34, 0.06, 0.34, LIMEWASH, -1.2, 0, 0.66),
    box(0.26, 0.4, 0.26, GOLD, -1.2, 0.06, 0.66),
    sloping(0.28, 0.07, 0.28, -0.03, GOLD, -1.2, 0.46, 0.66),
    box(0.12, 0.28, 0.02, BLUE, -1.2, 0.08, 0.795),
    ball(0.03, RED, -1.2, 0.42, 0.79, 1, 1, 0.4),
  ],
  // Sais: looms standing in the yard, vats of dye, bundles of flax, and long cloths hung to dry.
  sai: () => [
    floor("#d9b27a"),
    ...count(2, (i) => {
      const x = -1.42 + i * 0.4;
      return [
        post(x - 0.14, -0.2, 0.56, 0.028),
        post(x + 0.14, -0.2, 0.56, 0.028),
        box(0.32, 0.028, 0.028, CEDAR, x, 0.54, -0.2),
        box(0.32, 0.028, 0.028, CEDAR, x, 0.08, -0.2),
        box(0.23, 0.24, 0.014, i ? "#8a5a9c" : BLUE, x, 0.1, -0.2),
        box(0.23, 0.2, 0.01, "#f7f0dc", x, 0.34, -0.2),
      ];
    }),
    ...count(6, (i) => {
      const x = -1.5 + (i % 3) * 0.23;
      const z = 0.08 + Math.floor(i / 3) * 0.22;
      return [
        cylinder(0.095, 0.075, 0.12, "#9e6450", x, 0, z, 10),
        cylinder(0.082, 0.082, 0.02, ["#6a3f8f", BLUE, RED, "#e0ab35", GREEN, "#8a2f5a"][i], x, 0.11, z, 10),
      ];
    }),
    ...washing(MIDDLE, 0.12, 0.54, 0.7, DYES),
    ...washing(MIDDLE, 0.06, 0.76, 0.7, [...DYES].reverse()),
    ...count(3, (i) => cone(0.055, 0.2, FLAX, -0.92, 0, -0.02 + i * 0.12, 6)),
  ],
  // Abydos: the stones of the dead, row behind row, with little white chapels, all facing the god's way.
  abd: () => [
    floor("#e8d2a2"),
    ...count(3, (row) =>
      count(4, (i) =>
        nameStone(
          LEFT + 0.13 + i * 0.18 + (row % 2) * 0.03,
          0.03,
          0.24 + row * 0.22,
          1 + ((i * 3 + row) % 4) * 0.12,
          i % 3 === row ? "#d8a58c" : "#f7f0de",
        ),
      ),
    ),
    ...count(3, (i) => {
      const x = LEFT + 0.14 + i * 0.25;
      return [
        box(0.2, 0.26, 0.24, "#f5eedd", x, 0, -0.16),
        placeShape(cylinder(0.1, 0.1, 0.24, "#f5eedd", 0, 0, 0, 12), x, 0.26, -0.28, Math.PI / 2),
        box(0.07, 0.17, 0.02, "#3d2719", x, 0, -0.035),
        box(0.16, 0.018, 0.02, i % 2 ? BLUE : RED, x, 0.23, -0.035),
      ];
    }),
  ],
  // Edfu: furnaces, moulds, ingots like stretched hides, and the spears that come out of it all.
  edf: () => [
    floor("#9c7348"),
    ...furnace(-1.45, -0.1, 1.25),
    ...furnace(-1.08, -0.14, 1.05),
    ...furnace(-1.27, 0.22, 0.85),
    ...count(5, (i) => box(0.15, 0.022, 0.1, COPPER, -1.5, 0.02 + i * 0.026, 0.46, (i % 2) * 0.12)),
    ...count(4, (i) => box(0.15, 0.022, 0.1, COPPER, -1.5, 0.02 + i * 0.026, 0.64, (i % 2) * 0.12)),
    ...count(3, (i) => [
      box(0.12, 0.05, 0.08, "#6b4a35", -1.22, 0.02, 0.5 + i * 0.13),
      box(0.08, 0.012, 0.03, i ? COPPER : EMBERS, -1.22, 0.068, 0.5 + i * 0.13),
    ]),
    ...spears(-0.98, 0.42),
    ...spears(-0.98, 0.72),
  ],
  // Elephantine: a cut in the red rock, an obelisk still lying in its bed, and blocks ready for the boats.
  ele: () => [
    floor("#c98a68"),
    ...count(5, (i) =>
      ball(
        0.17 + ((i * 5) % 3) * 0.045,
        GRANITE[i % 3],
        LEFT + 0.1 + i * 0.16,
        0.06,
        -0.24,
        1,
        1.15 + (i % 2) * 0.35,
        0.9,
      ),
    ),
    ...count(3, (i) => box(0.2, 0.34 - i * 0.1, 0.12, GRANITE[i], -1.52, 0, -0.04 + i * 0.12)),
    placeShape(sloping(0.13, 0.7, 0.13, 0.022, GRANITE[0]), -1.14, 0.09, 0.1, 0, 0, Math.PI / 2 - 0.05),
    box(0.8, 0.05, 0.24, "#8f4a38", MIDDLE + 0.02, 0.015, 0.1),
    ...count(8, (i) =>
      box(
        0.15,
        0.11,
        0.12,
        GRANITE[i % 3],
        -1.5 + (i % 4) * 0.18,
        i > 6 ? 0.11 : 0.02,
        0.42 + (Math.floor(i / 4) % 2) * 0.17,
      ),
    ),
    box(0.5, 0.035, 0.13, CEDAR, -1.3, 0.02, 0.8),
    box(0.24, 0.14, 0.12, GRANITE[1], -1.3, 0.055, 0.8),
  ],
};

// Towns stood on the heaps of their own old houses, so the quarter is raised enough to be seen over the wall.
const RAISED = { her: 0.32, wst: 0.24, mem: 0.2, abd: 0.2 };

export function tradeQuarter(cityId) {
  const raised = RAISED[cityId] ?? 0.14;
  return [
    sloping(RIGHT - LEFT + 0.04, raised, FRONT - BACK + 0.04, 0.02, "#c99d62", MIDDLE, 0, (BACK + FRONT) / 2),
    ...QUARTERS[cityId]().map((part) => part.translate(0, raised, 0)),
  ];
}

// What lies on the roofs of ordinary houses. How many roofs have it, and how it is made.
const ROOFS = {
  bub: [0.4, (x, y, z, width, depth) => arbour(x, y, z, width * 0.8, depth * 0.55)],
  hrm: [0.5, (x, y, z, width, depth) => sheets(x, y, z, width * 0.9, depth * 0.85)],
  sai: [
    0.75,
    (x, y, z, width, depth, luck) =>
      washing(
        x,
        y,
        z,
        width * 0.85,
        luck(14) > 0.5 ? [DYES[0], DYES[1], DYES[2]] : [DYES[3], DYES[4], DYES[0]],
      ),
  ],
  edf: [0.25, (x, y, z) => count(3, (i) => box(0.13, 0.02, 0.09, COPPER, x, y + i * 0.024, z, i * 0.2))],
};

export function tradeRoof(cityId, luck) {
  const [part, make] = ROOFS[cityId] ?? [0];
  return luck(13) < part ? make : null;
}
