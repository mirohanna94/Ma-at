// The small models that show what people have done to the land: houses, farms, stores, animals and ruins.
import { Color, ConeGeometry, IcosahedronGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakDown, chunkOf, hills, plain } from "./breaking.js";
import { CITY_WORK_BUILDERS } from "./city-works.js";
import { BLUE, RED } from "./palette.js";
import { clamp } from "../lib/maths.js";
import { ball, cone, dome, smokePuff } from "./round-shapes.js";
import { wildShape } from "./wild-models.js";
import { rock } from "./rock-model.js";
import { WOOD_LAND } from "./acacia-models.js";
import { BLOCK_BUILDERS } from "./small-blocks.js";
import { DESERT_FLAT, DESERT_MODELS } from "./desert-models.js";
import { ROAD_FLAT, ROAD_MODELS } from "./road-models.js";
import { SETTLEMENT_FLAT, SETTLEMENT_MODELS } from "./settlement-models.js";
import {
  box,
  cylinder,
  material,
  models,
  paint,
  paintedMaterial,
  placeShape,
  builtMaterial,
} from "./shapes.js";
import { TOWN_STATUE_BUILDERS } from "./town-statues.js";
import { waterMaterial } from "./water.js";
import { MEMORIAL_BUILDERS } from "./worship-models.js";
import { aged } from "./worn.js";

const MUD = "#d3a468";
const PALE_MUD = "#dcb57f";
const DARK_MUD = "#bd8a52";
const ROOF = "#c79a5f";
const LIMEWASH = "#f1e6cd";
const WOOD = "#7a4a26";
const PROP = "#95683e";
const DOOR = "#4a2d1a";
const STRAW = "#dcb95f";
const EARTH = "#d6ae76";
const GRANITE = ["#ad7460", "#9e6450", "#bf6a52"];
const CLAY = "#9e6450";

// A flat-roofed house: walls, a raised edge round the roof, a door, a small high window and outside stairs.
function house(width, height, depth, colour, x = 0, z = 0, { stairs = true, trim = ROOF } = {}) {
  const parts = [
    box(width, height + 0.1, depth, colour, x, -0.1, z),
    box(width + 0.05, 0.05, depth + 0.05, trim, x, height, z),
    box(width - 0.07, 0.012, depth - 0.07, DARK_MUD, x, height + 0.05, z),
    box(0.11, 0.2, 0.02, DOOR, x - width * 0.18, 0, z + depth / 2 + 0.004),
    box(0.07, 0.05, 0.02, DOOR, x + width * 0.24, height * 0.62, z + depth / 2 + 0.004),
  ];
  if (stairs) {
    for (let i = 0; i < 3; i++) {
      parts.push(
        box(0.09, (height * (i + 1)) / 3.3, 0.13, DARK_MUD, x + width / 2 + 0.22 - i * 0.085, -0.02, z),
      );
    }
  }
  return parts;
}

function awning(x, y, z, width = 0.34) {
  return [
    box(width, 0.02, 0.28, "#b99a62", x, y + 0.2, z),
    ...[-0.1, 0, 0.1].map((at) => box(width + 0.03, 0.022, 0.012, "#8f7040", x, y + 0.2, z + at)),
    ...[-1, 1].flatMap((sideX) =>
      [-1, 1].map((sideZ) =>
        box(0.018, 0.2, 0.018, WOOD, x + sideX * (width / 2 - 0.02), y, z + sideZ * 0.12),
      ),
    ),
  ];
}

// A tuft of corn with few enough sides that a whole country of them can be drawn.
function tuft(stalk, ear) {
  return Array.from({ length: 11 }, (_, i) => {
    const angle = i * 2.4;
    const away = 0.075 * Math.sqrt(i);
    const blade = paint(new ConeGeometry(0.055, 0.5, 3, 1, true), i % 2 ? stalk : ear);
    return placeShape(blade, Math.cos(angle) * away, 0.24, Math.sin(angle) * away, 0, angle, 0.12);
  });
}

const jar = (x, z, size = 1) => cylinder(0.03 * size, 0.055 * size, 0.14 * size, CLAY, x, 0, z, 6);

const ruinWalls = (width, depth) => [
  box(width, 0.2, 0.06, "#c49a62", 0, -0.02, -depth / 2),
  box(0.06, 0.26, depth, "#bd935c", -width / 2, -0.02, 0),
  box(0.06, 0.11, depth * 0.6, "#c49a62", width / 2, -0.02, -0.06),
  box(width * 0.35, 0.12, 0.06, "#c49a62", -width * 0.3, -0.02, depth / 2),
  placeShape(box(0.035, 0.035, width, WOOD), 0, 0.09, 0.02, 0.35, 0.7),
  dome(0.24, 0.09, "#e6c188", 0.08, -0.02, 0.06),
];

const grownPalm = (name) => {
  const shape = models[name].clone();
  shape.deleteAttribute("normal");
  return shape;
};

const PAINTED = paintedMaterial;
// Land that people water themselves. src/art/living-land.js turns its colour with the seasons.
export const watered = material("#8f9a52");

// Each entry: the parts of the model, and what it is made of when that is not plain painted clay.
const BUILDERS = {
  ...SETTLEMENT_MODELS,
  ...DESERT_MODELS,
  ...ROAD_MODELS,
  ...WOOD_LAND,
  hut: () => [
    cylinder(0.2, 0.23, 0.2, "#c9a24e", 0, -0.02, 0, 8),
    cone(0.29, 0.24, STRAW, 0, 0.18, 0, 8),
    box(0.11, 0.17, 0.03, DOOR, 0, 0, 0.215),
  ],
  houseLow: () => [...house(0.62, 0.34, 0.48, MUD), jar(0.12, 0.33), jar(0.22, 0.31, 0.8)],
  houseAwning: () => [
    ...house(0.56, 0.4, 0.46, PALE_MUD, 0, 0, { stairs: false }),
    ...awning(-0.04, 0.45, 0),
  ],
  houseTall: () => [
    ...house(0.62, 0.42, 0.5, MUD),
    ...house(0.36, 0.72, 0.44, "#cfa066", -0.11, -0.01, { stairs: false }),
  ],
  houseWhite: () => [
    ...house(0.68, 0.46, 0.5, LIMEWASH, 0, 0, { trim: LIMEWASH }),
    ...house(0.34, 0.76, 0.42, LIMEWASH, 0.13, -0.02, { stairs: false, trim: LIMEWASH }),
    ...awning(-0.17, 0.51, 0, 0.24),
  ],
  houseRow: () => [
    ...house(0.42, 0.3, 0.5, LIMEWASH, 0, 0, { stairs: false }),
    box(0.44, 0.13, 0.03, DARK_MUD, 0, 0, 0.42),
  ],
  houseEmpty: () => [
    box(0.6, 0.42, 0.46, "#c2965c", 0, -0.1, 0),
    box(0.64, 0.04, 0.12, "#b98650", 0, 0.32, -0.18),
    box(0.12, 0.2, 0.02, "#2a1a10", -0.1, 0, 0.234),
    box(0.3, 0.03, 0.2, "#7a5a3a", 0.12, 0.3, 0.08, 0.2, 0.25),
    dome(0.26, 0.12, "#e6c188", -0.34, -0.03, 0.2),
  ],
  ruin: () => ruinWalls(0.6, 0.5),
  drift: () => [
    dome(0.42, 0.13, "#e9c78f", 0, -0.02, 0),
    dome(0.26, 0.1, "#e6c188", 0.32, -0.02, 0.14),
    box(0.3, 0.14, 0.05, "#c49a62", -0.06, 0, -0.1, 0.3),
  ],
  silo: () => [
    cylinder(0.12, 0.13, 0.16, LIMEWASH, 0, -0.02, 0, 8),
    dome(0.125, 0.17, LIMEWASH, 0, 0.14, 0, 8),
    box(0.06, 0.06, 0.03, DOOR, 0, 0.17, 0.11),
  ],
  shrine: () => [
    box(0.6, 0.08, 0.6, "#e6cb95", 0, -0.02, 0),
    box(0.42, 0.5, 0.36, LIMEWASH, 0, 0.06, -0.04),
    box(0.52, 0.07, 0.46, LIMEWASH, 0, 0.56, -0.04),
    box(0.525, 0.02, 0.465, BLUE, 0, 0.57, -0.04),
    box(0.44, 0.012, 0.38, ROOF, 0, 0.625, -0.04),
    box(0.14, 0.28, 0.02, DOOR, 0, 0.06, 0.145),
    ...[-0.24, 0.24].flatMap((x) => [
      box(0.02, 0.92, 0.02, WOOD, x, 0.04, 0.24),
      box(0.13, 0.08, 0.015, RED, x + 0.065, 0.86, 0.24),
    ]),
  ],
  cow: () => [wildShape("cow")],
  goat: () => [wildShape("goat")],
  donkey: () => [wildShape("donkey")],
  sheaves: () =>
    [0, 1, 2, 3].flatMap((i) => [
      cylinder(0.035, 0.09, 0.2, "#e6bd62", (i % 2) * 0.17, 0, Math.floor(i / 2) * 0.16, 6),
      cylinder(0.05, 0.05, 0.03, RED, (i % 2) * 0.17, 0.07, Math.floor(i / 2) * 0.16, 6),
    ]),
  stall: () => [
    ...awning(0, 0.06, 0, 0.5),
    box(0.4, 0.12, 0.16, WOOD, 0, 0, 0.02),
    box(0.1, 0.05, 0.1, "#d8842f", -0.12, 0.12, 0.02),
    box(0.1, 0.05, 0.1, "#7f9a45", 0, 0.12, 0.02),
    box(0.1, 0.05, 0.1, "#9c3f5c", 0.12, 0.12, 0.02),
    jar(0.3, 0.05),
  ],
  road: () => [box(2.0, 0.05, 0.3, EARTH, 0, -0.02, 0)],
  yard: () => [box(0.92, 0.05, 0.82, EARTH, 0, -0.025, 0)],
  mound: () => [dome(1.3, 0.17, "#cda068", 0, -0.02, 0, 12)],
  palmA: () => [grownPalm("palmA")],
  palmB: () => [grownPalm("palmB")],
  green: {
    parts: () => [cylinder(0.98, 1.04, 0.3, "#ffffff", 0, -0.26, 0, 9)],
    look: () => watered,
  },
  wheatGreen: () => tuft("#86ad45", "#a3c65a"),
  wheatRipe: () => tuft("#d8a640", "#f3cd6c"),
  weeds: { copy: "grass", look: () => material("#c9b268", { vertexColors: true }) },
  ditchBank: () => [
    box(0.14, 0.34, 5, "#a98a5c", -0.2, -0.2, 0),
    box(0.14, 0.34, 5, "#a98a5c", 0.2, -0.2, 0),
    ...[-1.6, 0.2, 1.9].map((z) => box(0.5, 0.03, 0.12, WOOD, 0, 0.14, z)),
  ],
  ditchWater: { parts: () => [box(0.28, 0.3, 5, "#ffffff", 0, -0.2, 0)], look: () => waterMaterial() },
  ditchSand: () => [box(0.28, 0.28, 5, "#dcb57a", 0, -0.2, 0)],
  // The grain is what matters in a store, so the stores are open and you can see how full they are.
  bin: () => [
    box(0.62, 0.52, 0.06, LIMEWASH, 0, 0, 0.28),
    box(0.62, 0.52, 0.06, "#e3d3ae", 0, 0, -0.28),
    box(0.06, 0.52, 0.62, LIMEWASH, -0.28),
    box(0.06, 0.52, 0.62, LIMEWASH, 0.28),
    box(0.63, 0.06, 0.07, RED, 0, 0.36, 0.28),
    box(0.16, 0.14, 0.02, DOOR, 0, 0.05, 0.312),
    ...[0, 1, 2].map((i) => box(0.08, 0.15 * (i + 1), 0.12, DARK_MUD, 0.52 - i * 0.075, 0, 0)),
  ],
  grain: () => [box(0.5, 0.3, 0.5, "#e6bd62", 0, -0.3, 0), cone(0.3, 0.13, "#f0cb70", 0, -0.02, 0, 8)],
  grainHeap: () => [cone(0.5, 0.4, "#ecc569", 0, -0.02, 0, 10), jar(0.5, 0.2, 1.4)],
  storeWall: () => [box(0.7, 0.36, 0.07, MUD), box(0.09, 0.44, 0.1, ROOF, -0.35)],
  block: () => [box(0.34, 0.2, 0.26, "#ddb98a"), box(0.3, 0.012, 0.22, "#ecd2a6", 0, 0.2)],
  goldPot: {
    parts: () => [cylinder(0.07, 0.1, 0.11, "#b98a4e", 0, 0, 0, 8), ball(0.085, "#ffc23a", 0, 0.11, 0, 0.6)],
    look: () => material("#ffffff", { vertexColors: true, metalness: 0.2, roughness: 0.45 }),
  },
  wineJar: () => [
    cylinder(0.03, 0.085, 0.2, "#c77a55", 0, 0, 0, 7),
    cylinder(0.045, 0.03, 0.06, "#c77a55", 0, 0.2, 0, 7),
    cylinder(0.05, 0.05, 0.03, "#5a2a6b", 0, 0.25, 0, 7),
  ],
  platform: () => [box(1.5, 0.1, 1.9, "#e6cb95", 0, -0.03, 0)],
  granite: () => [box(0.98, 0.5, 0.62, GRANITE[0], 0, -0.1, 0), box(0.86, 0.02, 0.5, "#bd8a76", 0, 0.4, 0)],
  graniteDark: () => [
    box(0.98, 0.5, 0.62, GRANITE[1], 0, -0.1, 0),
    ...[-0.3, 0, 0.3].map((x) => box(0.03, 0.4, 0.02, "#8f4a38", x, 0, 0.312)),
  ],
  graniteBlock: () => [box(0.36, 0.22, 0.28, GRANITE[2])],
  unfinishedObelisk: () => [
    box(0.4, 0.26, 2.9, GRANITE[0], 0, -0.02, 0),
    placeShape(cone(0.28, 0.5, "#bd8a76", 0, 0, 0, 4), 0, 0.11, 1.45, Math.PI / 2, Math.PI / 4),
  ],
  shaft: () => [
    placeShape(rock(0.75, "#a3704f", 0.75), -0.42, 0.14, -0.62, 0.08, 1),
    placeShape(rock(0.68, "#b17e59", 0.68), 0.46, 0.18, -0.6, 0.1, 2),
    placeShape(rock(0.6, "#a97654", 0.6), 0.02, 0.5, -0.62, 0.05, 0.5),
    box(0.42, 0.5, 0.3, "#1c1008", 0, 0, 0.06),
    box(0.07, 0.55, 0.09, WOOD, -0.25, 0, 0.18),
    box(0.07, 0.55, 0.09, WOOD, 0.25, 0, 0.18),
    box(0.62, 0.07, 0.1, WOOD, 0, 0.55, 0.18),
  ],
  // Two more frames in front of the opening, with a plank roof on them, and the logs that are still to go in.
  mineProps: () => [
    ...[0.42, 0.68].flatMap((z) => [
      box(0.08, 0.5, 0.08, PROP, -0.27, -0.02, z),
      box(0.08, 0.5, 0.08, PROP, 0.27, -0.02, z),
      box(0.7, 0.08, 0.1, PROP, 0, 0.48, z),
    ]),
    ...[-0.2, 0, 0.2].map((x) => box(0.17, 0.03, 0.62, "#a5764a", x, 0.56, 0.5)),
  ],
  propLogs: () =>
    [
      [0, 0],
      [0.13, 0],
      [0.26, 0],
      [0.065, 0.1],
      [0.195, 0.1],
    ].map(([x, y], i) => box(0.11, 0.1, 0.6 + (i % 2) * 0.07, i % 2 ? PROP : "#a5764a", x, y, 0)),
  stoneHut: () => [
    cylinder(0.24, 0.22, 0.24, "#b08a62", 0, -0.03, 0, 7),
    cylinder(0.27, 0.24, 0.04, "#8a6a45", 0, 0.21, 0, 7),
    box(0.11, 0.17, 0.03, DOOR, 0, 0, 0.225),
  ],
  spoil: () => [cone(0.46, 0.34, "#c79b6e", 0, -0.03, 0, 8), cone(0.3, 0.24, "#b98658", 0.4, -0.03, 0.12, 7)],
  ore: {
    parts: () => [
      box(0.2, 0.13, 0.17, "#a8743c", 0, 0, 0),
      box(0.12, 0.09, 0.11, "#ffcf4e", 0.02, 0.12, 0),
      box(0.09, 0.08, 0.09, "#f0c24a", 0.17, 0, 0.09),
    ],
    look: () => material("#ffffff", { vertexColors: true, metalness: 0.2, roughness: 0.45 }),
  },
  oven: () => [
    dome(0.27, 0.32, "#c98f55", 0, 0, 0),
    box(0.16, 0.14, 0.04, "#3a1c0e", 0, 0, 0.25),
    box(0.62, 0.05, 0.56, "#cfa066", 0, -0.02, 0),
  ],
  breadRack: () => [
    box(0.5, 0.04, 0.24, WOOD, 0, 0.14, 0),
    ...[-0.2, 0.2].map((x) => box(0.03, 0.15, 0.2, WOOD, x, 0, 0)),
    ...[0, 1, 2, 3, 4].map((i) =>
      dome(0.055, 0.05, "#d8a052", -0.18 + i * 0.09, 0.18, (i % 2) * 0.08 - 0.04, 6),
    ),
  ],
  tent: { copy: "tent", look: () => PAINTED },
  // Low tents of dark wool, for the people who come out of the desert.
  woolTent: () => [
    cone(0.34, 0.27, "#4d3a2f", 0, 0, 0, 5),
    cone(0.2, 0.2, "#6b4a3a", 0.26, 0, 0.1, 4),
    box(0.02, 0.36, 0.02, WOOD, 0, 0, 0),
    box(0.12, 0.2, 0.02, "#241a15", 0, 0, 0.27),
  ],
  spears: () =>
    [-0.16, -0.05, 0.06, 0.17].map((x, i) =>
      box(0.02, 0.5 + (i % 2) * 0.06, 0.02, WOOD, x, 0, (i % 2) * 0.06),
    ),
  longHouse: () => [
    ...house(1.5, 0.36, 0.52, PALE_MUD, 0, 0, { stairs: false }),
    ...[0.15, 0.5].map((x) => box(0.11, 0.2, 0.02, DOOR, x, 0, 0.265)),
    ...[-0.6, 0.6].map((x) => box(0.16, 0.2, 0.03, x < 0 ? RED : "#e9d9b0", x, 0.08, 0.28)),
  ],
  campWall: () => [
    box(1.02, 0.5, 0.16, MUD, 0, -0.05, 0),
    ...[-0.38, -0.13, 0.13, 0.38].map((x) => box(0.14, 0.1, 0.18, ROOF, x, 0.45, 0)),
  ],
  tower: () => [
    box(0.5, 0.95, 0.5, MUD, 0, -0.05, 0),
    box(0.58, 0.12, 0.58, ROOF, 0, 0.9, 0),
    box(0.025, 0.6, 0.025, WOOD, 0, 1, 0),
    box(0.26, 0.16, 0.02, RED, 0.13, 1.42, 0),
  ],
  horse: () => [wildShape("horse")],
  chariot: () => [
    box(0.2, 0.05, 0.24, WOOD, 0, 0.12, 0),
    box(0.03, 0.18, 0.24, "#c9893c", 0.1, 0.16, 0),
    ...[-0.15, 0.15].map((z) =>
      placeShape(cylinder(0.12, 0.12, 0.025, RED, 0, 0, 0, 10), -0.02, 0.12, z - 0.012, Math.PI / 2),
    ),
    box(0.4, 0.02, 0.02, WOOD, 0.3, 0.16, 0),
  ],
  felucca: { copy: "felucca", look: () => PAINTED },
  feluccaTiedUp: { copy: "feluccaTiedUp", look: () => PAINTED },
  cedarBoat: { copy: "cedarBoat", look: () => PAINTED },
  cedarBoatTorn: { copy: "cedarBoatTorn", look: () => PAINTED },
  cedarBoatTiedUp: { copy: "cedarBoatTiedUp", look: () => PAINTED },
  cedarBoatRowing: { copy: "cedarBoatRowing", look: () => PAINTED },
  canoe: { copy: "canoe", look: () => PAINTED },
  smoke: {
    parts: () => [smokePuff()],
    look: () =>
      material("#efe2cc", { transparent: true, opacity: 0.2, depthWrite: false, flatShading: false }),
  },
};

const NO_SHADOW = [
  ...SETTLEMENT_FLAT,
  ...DESERT_FLAT,
  ...ROAD_FLAT,
  "road",
  "yard",
  "mound",
  "green",
  "wheatGreen",
  "wheatRipe",
  "weeds",
  "ditchWater",
  "ditchSand",
  "ditchBank",
  "grain",
  "smoke",
  "drift",
  "goat",
  "platform",
  "towerFire",
];

// Whatever people build, which grows old as buildings do.
const BUILT = [
  "hut",
  "houseLow",
  "houseAwning",
  "houseTall",
  "houseWhite",
  "houseRow",
  "houseEmpty",
  "ruin",
  "silo",
  "shrine",
  "bin",
  "storeWall",
  ...Object.keys(SETTLEMENT_MODELS).filter((kind) => kind.startsWith("landmark")),
];

export const landKinds = {};

// Statues wear away like everything else. Each worn look is only made once a city has one: "sphinx2" is a crumbling sphinx.
// The stones among them, and the colour that they are inside.
const STONES = { namingStone: "#cbb48c", victoryStela: "#e2cfa6", enemyStone: "#bfa588" };
/** Everything that stands where a city has room for a statue. */
export const STATUES = [...Object.keys(TOWN_STATUE_BUILDERS), ...Object.keys(STONES)];
const STATUE_WEAR = {
  1: { low: 0.88, high: 1.12, grain: 5, jag: 0.03, bare: 0.55, dent: 0.012 },
  2: { low: 0.74, high: 0.9, bare: 0.85, jag: 0.12, dent: 0.014 },
  3: { low: 0.34, high: 0.52, bare: 1.05, jag: 0.14, dent: 0.02 },
};
// Sand settles on whatever faces up and gathers round the foot, and the sun bleaches the rest. The colours are divided by the
// colour of the stone, because the look multiplies them again, and on dark granite nothing would be seen of them otherwise.
const DUST = new Color("#e0bf8c");
const DUSTY = [0, 0.75, 0.85, 0.95];
function dusty(shape, stage, height, stone) {
  const { position, normal, color } = shape.attributes;
  const dust = new Color(DUST.r / stone.r, DUST.g / stone.g, DUST.b / stone.b);
  const colour = new Color();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const patch = hills(x * 9 + z * 5, y * 7 - z * 4, stage + 3);
    const lies = clamp(normal.getY(i) * 1.3, 0, 1) * (0.55 + patch * 0.6);
    const foot = clamp(1 - y / (height * (0.12 + stage * 0.05)) + (patch - 0.5) * 0.9, 0, 1);
    const bleached = clamp((patch - 0.5) * 2.4, 0, 1) * 0.4;
    colour
      .fromBufferAttribute(color, i)
      .lerp(dust, Math.min(1, Math.max(lies, foot, bleached)) * DUSTY[stage]);
    color.setXYZ(i, colour.r, colour.g, colour.b);
  }
  return shape;
}

function wornStatue(name, stage) {
  const { shape, look, castShadow } = landKinds[name];
  shape.computeBoundingBox();
  const height = shape.boundingBox.max.y;
  const raw = new Color(STONES[name] ?? "#d6cdbd");
  const how = { ...STATUE_WEAR[stage], seed: name.length + stage, level: height, keep: -1, raw };
  const flat = plain(shape);
  const parts = [breakDown(flat, how).shape];
  if (stage === 3 && !STONES[name]) {
    const lost = chunkOf(flat, height, 0.55, 0.95, { ...how, seed: 5 });
    parts.push(lost.rotateZ(1.8).rotateY(0.9).translate(0.34, -0.06, 0.28));
  }
  return { shape: dusty(mergeGeometries(parts), stage, height, look.color), look, castShadow };
}

export function buildLandModels() {
  const { blockStack } = BLOCK_BUILDERS;
  const builders = {
    blockStack,
    ...BUILDERS,
    ...CITY_WORK_BUILDERS,
    ...TOWN_STATUE_BUILDERS,
    ...MEMORIAL_BUILDERS,
  };
  for (const kind in builders) {
    const builder = builders[kind];
    const parts = builder.copy ? null : (builder.parts ?? builder)();
    const shape = builder.copy ? models[builder.copy] : parts.length > 1 ? mergeGeometries(parts) : parts[0];
    landKinds[kind] = {
      shape: BUILT.includes(kind) ? aged(shape) : shape,
      look: builder.look ? builder.look() : BUILT.includes(kind) ? builtMaterial : PAINTED,
      castShadow: !NO_SHADOW.includes(kind),
    };
  }
  for (const name of STATUES) {
    for (const stage of [1, 2, 3]) {
      let made;
      Object.defineProperty(landKinds, name + stage, {
        get: () => (made ??= wornStatue(name, stage)),
      });
    }
  }
}
