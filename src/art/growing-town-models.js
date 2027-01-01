// What makes each kind of town that grows by itself look like its trade, so that it can be told apart from across the map: a hall in
// the middle, yards full of what the people there work with, and tall banners in one colour. The quarter of the same trade in a
// great city has the same things in it. How they are placed is in growing-town-marks.js.
import { ball, cone, dome } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";
import { TOWN_TEMPLE_MODELS, TOWN_TEMPLE_WALLS } from "./town-temple-models.js";

const BRICK = "#d9b27e";
const PLASTER = "#f3e8d2";
const WOOD = "#7a4a26";
const PALE_WOOD = "#a9744a";
const DARK = "#3d2719";
const EARTH = "#d6ae76";
const COPPER = "#c8743c";
const EMBERS = "#ff8a2c";
const GOLD = "#d9a83f";
const LEAF = "#6b8a3c";
const RED = "#c22f22";
const BLUE = "#2f6f9f";
const TURQUOISE = "#2fa39a";
const YELLOW = "#e0a52c";
const GREEN = "#4f8a3f";
const PURPLE = "#7b3f73";
const HIDES = ["#e9dcc4", "#8a5a36", "#3d2c22"];
const CLAY = "#9e6450";

const many = (count, make) => Array.from({ length: count }, (_, i) => make(i)).flat();
const post = (x, z, high, thick = 0.03, y = 0) => box(thick, high, thick, WOOD, x, y, z);
const jar = (x, z, size = 1, y = 0) => cylinder(0.045 * size, 0.075 * size, 0.19 * size, CLAY, x, y, z, 7);

// A hall with a coloured edge round the roof and a door, on a low step.
const hall = (trim, { wide = 1.5, deep = 0.8, high = 0.62, wall = PLASTER } = {}) => [
  box(wide + 0.24, 0.12, deep + 0.3, "#e2c894", 0, -0.04, 0),
  box(wide, high, deep, wall, 0, 0.08, 0),
  box(wide + 0.1, 0.1, deep + 0.1, trim, 0, high + 0.06, 0),
  box(wide - 0.08, 0.02, deep - 0.08, "#c79a5f", 0, high + 0.155, 0),
  box(0.34, 0.46, 0.03, trim, 0, 0.08, deep / 2 + 0.005),
  box(0.23, 0.38, 0.04, DARK, 0, 0.08, deep / 2 + 0.008),
];
const banner = (x, z, high, colour) => [
  cylinder(0.02, 0.03, high, WOOD, x, 0, z, 6),
  box(0.4, 0.46, 0.025, colour, x + 0.2, high - 0.52, z),
  box(0.4, 0.05, 0.03, GOLD, x + 0.2, high - 0.52, z),
  ball(0.045, GOLD, x, high, z),
];
const ground = (colour = EARTH) => box(0.98, 0.04, 0.9, colour, 0, -0.025, 0);
const shelter = (colour, stripe, wide = 0.8, deep = 0.44) => [
  ...[-1, 1].flatMap((i) => [-1, 1].map((j) => post((i * wide) / 2.1, (j * deep) / 2.1, 0.44))),
  ...many(5, (i) => box(wide / 5, 0.03, deep + 0.08, i % 2 ? stripe : colour, (i - 2) * (wide / 5), 0.44, 0)),
];
// Rounded at the top and covered in cowhide.
const shield = (x, z, hide, size = 1) => [
  box(0.19 * size, 0.24 * size, 0.03, hide, x, 0.03, z),
  placeShape(
    cylinder(0.095 * size, 0.095 * size, 0.03, hide, 0, 0, 0, 12),
    x,
    0.03 + 0.24 * size,
    z - 0.015,
    Math.PI / 2,
  ),
  box(0.07 * size, 0.09 * size, 0.012, "#5a3a22", x + 0.02, 0.15 * size, z + 0.016),
];
const spears = (x, z, count = 6) => [
  box(count * 0.085 + 0.04, 0.03, 0.03, WOOD, x, 0.32, z),
  ...many(count, (i) => [
    box(0.02, 0.72, 0.02, PALE_WOOD, x + (i - (count - 1) / 2) * 0.085, 0, z + 0.03),
    cone(0.035, 0.12, COPPER, x + (i - (count - 1) / 2) * 0.085, 0.72, z + 0.03, 4),
  ]),
];
const furnace = (x, z, size = 1) => [
  cylinder(0.12 * size, 0.24 * size, 0.6 * size, "#8a4f34", x, -0.02, z, 8),
  cylinder(0.09 * size, 0.09 * size, 0.02, EMBERS, x, 0.58 * size, z, 8),
  box(0.15 * size, 0.15 * size, 0.04, EMBERS, x, 0, z + 0.22 * size),
];
const block = (x, y, z, colour = "#f2e7cb") => box(0.26, 0.17, 0.2, colour, x, y, z);
const log = (x, y, z, long = 0.8) =>
  placeShape(cylinder(0.055, 0.06, long, "#8a5a36", 0, -long / 2, 0, 7), x, y, z, 0, 0, Math.PI / 2);
const heap = (x, z, size, colour) => cone(0.24 * size, 0.22 * size, colour, x, -0.02, z, 7);

/** What stands in the middle, once a town has filled up a little. */
const HALLS = {
  // Shields along the wall, and spears on both sides of the door.
  hallSoldiers: () => [
    ...hall(RED, { wide: 1.7 }),
    ...[-0.66, -0.4, 0.4, 0.66].flatMap((x, i) => shield(x, 0.45, HIDES[i % 3], 1.15)),
    ...[-1, 1].flatMap((side) => banner(side * 0.92, 0.4, 1.75, RED)),
  ],
  // A yard with rooms on three sides, where the donkeys are unloaded.
  hallCaravans: () => [
    box(1.75, 0.05, 1.35, EARTH, 0, -0.02, 0),
    box(1.7, 0.5, 0.36, PLASTER, 0, 0, -0.46),
    box(1.76, 0.07, 0.42, YELLOW, 0, 0.5, -0.46),
    ...[-1, 1].flatMap((side) => [
      box(0.32, 0.42, 0.9, BRICK, side * 0.69, 0, 0.16),
      box(0.37, 0.05, 0.95, YELLOW, side * 0.69, 0.42, 0.16),
    ]),
    ...[-0.36, 0, 0.36].map((x) => box(0.2, 0.34, 0.03, DARK, x, 0, -0.275)),
    cylinder(0.17, 0.19, 0.16, "#cbb48c", 0, 0, 0.2, 10),
    cylinder(0.13, 0.13, 0.02, "#2f6f86", 0, 0.15, 0.2, 10),
    ...banner(-0.75, -0.6, 1.7, YELLOW),
  ],
  // Where the ore is weighed, with blue-green stone beside the door and a furnace at each end.
  hallMine: () => [
    ...hall(TURQUOISE, { wide: 1.4 }),
    ...furnace(-0.62, 0.6, 0.75),
    ...furnace(0.62, 0.6, 0.75),
    heap(-0.3, 0.62, 0.45, TURQUOISE),
    heap(0.3, 0.62, 0.45, "#c08a66"),
    ...banner(0.86, 0.2, 1.7, TURQUOISE),
  ],
  // A long open shed on thick trunks, with a log on the trestles, planks piled up on both sides, and a young tree in a tub.
  hallTimber: () => [
    box(1.95, 0.08, 1.2, EARTH, 0, -0.03, 0),
    box(1.75, 0.5, 0.3, BRICK, 0, 0, -0.42),
    ...many(4, (i) => cylinder(0.05, 0.065, 0.66, WOOD, -0.78 + i * 0.52, 0, 0.36, 7)),
    ...many(9, (i) => box(0.19, 0.04, 1.08, i % 2 ? PALE_WOOD : "#8f5f38", -0.8 + i * 0.2, 0.64, -0.08)),
    box(1.88, 0.06, 0.06, LEAF, 0, 0.62, 0.46),
    ...[-0.3, 0.3].flatMap((x) => [box(0.05, 0.26, 0.26, WOOD, x, 0, 0.1)]),
    log(0, 0.32, 0.1, 0.95),
    ...[-1, 1].flatMap((side) =>
      many(5, (i) =>
        box(0.36, 0.045, 0.5, i % 2 ? "#c79a5f" : PALE_WOOD, side * 0.72, 0.03 + i * 0.055, 0.68),
      ),
    ),
    cylinder(0.12, 0.09, 0.15, CLAY, 0.36, 0, 0.72, 9),
    cylinder(0.015, 0.02, 0.24, WOOD, 0.36, 0.14, 0.72, 5),
    ball(0.13, LEAF, 0.36, 0.42, 0.72),
    ...banner(-0.98, 0.3, 1.75, LEAF),
  ],
  // A gate with two towers, and spears on top.
  hallFort: () => [
    ...[-0.62, 0.62].flatMap((x) => [
      box(0.5, 1.15, 0.6, BRICK, x, -0.05, 0),
      box(0.58, 0.14, 0.68, "#c79a5f", x, 1.08, 0),
      ...[-0.2, 0, 0.2].map((along) => box(0.1, 0.12, 0.7, BRICK, x + along, 1.2, 0)),
      ...shield(x, 0.32, HIDES[x > 0 ? 1 : 0], 1.3),
    ]),
    box(0.8, 0.3, 0.42, BRICK, 0, 0.55, 0),
    box(0.62, 0.55, 0.1, DARK, 0, 0, 0),
    ...[-0.62, 0.62].flatMap((x) => banner(x, 0, 2.15, RED)),
  ],
  // Three white granaries with their round roofs, on one terrace.
  hallGranary: () => [
    box(1.8, 0.16, 0.95, "#e2c894", 0, -0.04, 0),
    ...[-0.57, 0, 0.57].flatMap((x, i) => [
      cylinder(0.25, 0.28, 0.5 + (i % 2) * 0.12, PLASTER, x, 0.1, -0.06, 12),
      cylinder(0.262, 0.262, 0.06, GREEN, x, 0.54 + (i % 2) * 0.12, -0.06, 12),
      dome(0.25, 0.26, PLASTER, x, 0.6 + (i % 2) * 0.12, -0.06, 12),
      box(0.12, 0.13, 0.03, WOOD, x, 0.3, 0.2),
    ]),
    ...many(3, (i) => cone(0.13, 0.15, "#e6bd62", -0.4 + i * 0.4, 0.1, 0.36, 8)),
    ...banner(-0.92, 0.3, 1.55, GREEN),
  ],
  hallWhite: () => [...hall(BLUE), ...[-1, 1].flatMap((side) => banner(side * 0.86, 0.42, 1.6, BLUE))],
  hallStone: () => [
    ...hall("#a5673f"),
    ...many(5, (i) => block(-0.62 + (i % 3) * 0.29, 0.02 + Math.floor(i / 3) * 0.17, 0.62)),
    ...banner(0.86, 0.42, 1.6, "#c9703a"),
  ],
  hallCloth: () => [
    ...hall(PURPLE),
    ...[-0.6, 0.6].flatMap((x, i) => [
      post(x - 0.2, 0.56, 0.62),
      post(x + 0.2, 0.56, 0.62),
      box(0.4, 0.42, 0.02, i ? BLUE : RED, x, 0.18, 0.56),
    ]),
    ...banner(0.9, 0.2, 1.6, PURPLE),
  ],
  hallMetal: () => [
    ...hall("#7a3b25"),
    ...furnace(-0.6, 0.62, 0.8),
    ...furnace(0.6, 0.62, 0.8),
    ...banner(0.9, 0.2, 1.6, "#d8662a"),
  ],
  hallGreen: () => [
    ...hall(GREEN),
    ...[-0.6, -0.4, 0.4, 0.6].map((x) => jar(x, 0.52, 1.3)),
    ...banner(-0.9, 0.3, 1.6, GREEN),
  ],
  // For whoever governs a town that has become a city.
  governorHouse: () => [
    ...hall(BLUE, { wide: 1.15, deep: 0.7, high: 0.52 }),
    box(0.62, 0.4, 0.5, PLASTER, -0.16, 0.7, -0.05),
    box(0.7, 0.07, 0.58, BLUE, -0.16, 1.1, -0.05),
    ...[-0.3, 0.3].flatMap((x) => [post(x, 0.52, 0.62, 0.05), box(0.08, 0.06, 0.08, GOLD, x, 0.62, 0.52)]),
    box(0.78, 0.04, 0.3, "#c9a266", 0, 0.66, 0.5),
    ...banner(0.62, 0.2, 1.5, BLUE),
  ],
};

/** One yard among the houses, about as large as the ground of four of them. */
const YARDS = {
  yardSoldiers: () => [
    ground(),
    ...spears(-0.12, -0.3),
    ...[-0.3, -0.05, 0.2].flatMap((x, i) => shield(x, 0.02, HIDES[(i + 1) % 3])),
    ...banner(0.36, -0.12, 1.45, RED),
  ],
  yardMerchants: () => [
    ground(),
    ...shelter(BLUE, PLASTER),
    box(0.66, 0.17, 0.2, WOOD, 0, 0, 0.12),
    ...[RED, YELLOW, LEAF, PURPLE].map((colour, i) =>
      box(0.13, 0.07, 0.14, colour, -0.24 + i * 0.16, 0.17, 0.12),
    ),
    jar(0.4, 0.34, 1.1),
    jar(-0.4, 0.34, 0.9),
  ],
  yardCaravans: () => [
    ground(),
    ...shelter(YELLOW, RED),
    ...[-0.24, 0, 0.24].map((x) => ball(0.12, "#e3cf9f", x, 0.06, 0.08, 0.8)),
    ...[-0.3, -0.1].map((x) => box(0.16, 0.1, 0.12, "#b98650", x, 0, 0.36)),
    jar(0.32, 0.36, 1.1),
  ],
  yardMetal: () => [
    ground("#b08a63"),
    ...furnace(-0.22, -0.08),
    ...furnace(0.24, 0.02, 0.8),
    heap(-0.3, 0.32, 0.6, "#3a322e"),
    ...many(3, (i) => box(0.18, 0.05, 0.07, COPPER, 0.12 + (i % 2) * 0.2, Math.floor(i / 2) * 0.05, 0.36)),
  ],
  yardMine: () => [
    ground("#c49a6e"),
    ...furnace(-0.24, -0.1, 0.95),
    heap(0.24, -0.16, 1, "#c08a66"),
    heap(0.02, 0.28, 0.6, TURQUOISE),
    ...many(3, (i) => box(0.16, 0.05, 0.07, GOLD, 0.24 + (i % 2) * 0.1, i * 0.05, 0.3)),
    ...banner(0.4, -0.34, 1.35, TURQUOISE),
  ],
  yardStone: () => [
    ground("#e2cda2"),
    ...many(5, (i) => block(-0.26 + (i % 3) * 0.28, Math.floor(i / 3) * 0.17, -0.2)),
    box(0.62, 0.05, 0.3, WOOD, 0, 0, 0.24),
    block(0, 0.05, 0.24, "#e0c79a"),
  ],
  // Somebody is coming out of the stone.
  yardCarvers: () => [
    ground("#e2cda2"),
    box(0.3, 0.3, 0.3, "#e9ddc0", -0.16, 0, -0.1),
    box(0.22, 0.3, 0.2, "#d8c59b", -0.16, 0.3, -0.12),
    ball(0.1, "#d8c59b", -0.16, 0.7, -0.12),
    block(0.28, 0, -0.22),
    ...[RED, BLUE, YELLOW].map((colour, i) => cylinder(0.06, 0.05, 0.07, colour, 0.1 + i * 0.15, 0, 0.3, 8)),
  ],
  yardCloth: () => [
    ground(),
    ...[-0.24, 0.16].flatMap((z, row) => [
      post(-0.42, z, 0.62),
      post(0.42, z, 0.62),
      ...[0, 1, 2].map((i) =>
        box(
          0.25,
          0.4,
          0.02,
          [RED, PLASTER, BLUE, YELLOW, PURPLE, PLASTER][i + row * 3],
          -0.28 + i * 0.28,
          0.2,
          z,
        ),
      ),
    ]),
  ],
  yardTimber: () => [
    ground(),
    ...many(5, (i) =>
      log(0, 0.06 + Math.floor(i / 3) * 0.11, -0.24 + (i % 3) * 0.13 + Math.floor(i / 3) * 0.06),
    ),
    ...many(3, (i) => log(0.05, 0.05, 0.2 + i * 0.12, 0.6)),
  ],
  // A boat with its ribs still showing.
  yardBoats: () => [
    ground(),
    placeShape(box(0.86, 0.05, 0.1, WOOD), 0, 0.14, 0),
    ...many(6, (i) => [
      box(0.03, 0.2, 0.03, PALE_WOOD, -0.33 + i * 0.13, 0.14, 0.15),
      box(0.03, 0.2, 0.03, PALE_WOOD, -0.33 + i * 0.13, 0.14, -0.15),
      box(0.03, 0.03, 0.3, PALE_WOOD, -0.33 + i * 0.13, 0.14, 0),
    ]),
    ...[-0.15, 0.15].map((z) => box(0.76, 0.05, 0.03, "#b9834f", 0, 0.24, z)),
    ...[-1, 1].map((side) =>
      placeShape(box(0.05, 0.34, 0.06, WOOD), side * 0.44, 0.26, 0, 0, 0, -side * 0.5),
    ),
  ],
  yardVines: () => [
    ground("#b98f5e"),
    ...[-0.24, 0.06].flatMap((z) => [
      post(-0.4, z, 0.34),
      post(0.4, z, 0.34),
      ...many(4, (i) => ball(0.13, LEAF, -0.33 + i * 0.22, 0.34, z, 0.6)),
      ...many(4, (i) => cone(0.035, 0.1, PURPLE, -0.27 + i * 0.2, 0.2, z + 0.09, 5)),
    ]),
    ...many(4, (i) => jar(-0.3 + i * 0.2, 0.36)),
  ],
  yardPapyrus: () => [
    ground(),
    ...[-0.22, 0.14].flatMap((z) => [
      post(-0.42, z, 0.4),
      post(0.42, z, 0.4),
      ...many(3, (i) => placeShape(box(0.25, 0.02, 0.32, "#efe2b4"), -0.28 + i * 0.28, 0.24, z + 0.06, 0.9)),
    ]),
    ...many(4, (i) => cone(0.05, 0.3, LEAF, -0.3 + i * 0.2, 0, 0.4, 5)),
  ],
  yardHerbs: () => [
    ground("#a8794c"),
    ...many(12, (i) =>
      ball(
        0.075,
        ["#6b8a3c", "#8a5a9c", "#d8c24a"][Math.floor(i / 4)],
        -0.32 + (i % 4) * 0.21,
        0.05,
        -0.28 + Math.floor(i / 4) * 0.27,
        0.9,
      ),
    ),
  ],
  // A small chapel with a pointed top, as over the tombs at Thebes.
  yardTombs: () => [
    ground("#e2cda2"),
    box(0.42, 0.34, 0.36, PLASTER, -0.14, 0, -0.12),
    cone(0.33, 0.36, "#e9ddc0", -0.14, 0.34, -0.12, 4),
    box(0.13, 0.22, 0.02, DARK, -0.14, 0, 0.07),
    box(0.46, 0.13, 0.17, BLUE, 0.16, 0, 0.3),
    box(0.4, 0.04, 0.12, GOLD, 0.16, 0.13, 0.3),
  ],
  yardScrolls: () => [
    ground(),
    ...shelter(PLASTER, BLUE),
    ...many(6, (i) =>
      placeShape(
        cylinder(0.035, 0.035, 0.24, "#efe2b4", 0, -0.12, 0, 7),
        -0.25 + (i % 3) * 0.25,
        0.05 + Math.floor(i / 3) * 0.07,
        0.1,
        0,
        0,
        Math.PI / 2,
      ),
    ),
  ],
  yardFarm: () => [
    ground("#8a6a45"),
    ...many(4, (row) => box(0.84, 0.13, 0.12, row % 2 ? "#86ad45" : "#a3c65a", 0, 0, -0.32 + row * 0.2)),
    ...many(4, (i) => cone(0.07, 0.17, "#e6bd62", -0.3 + i * 0.2, 0, 0.42, 6)),
  ],
};

export const GROWING_MODELS = { ...HALLS, ...YARDS, ...TOWN_TEMPLE_MODELS };
export const GROWING_HALLS = [...Object.keys(HALLS), ...TOWN_TEMPLE_WALLS];
