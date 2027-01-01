// The small things people use, make and leave behind along the river, and the animals that live there.
// They are drawn afresh in every frame, so that they can move, grow and be used up.
import { InstancedMesh, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ACACIA_BUILDERS } from "./acacia-models.js";
import { ANGRY_CITY_MODELS } from "./angry-city-models.js";
import { fitScene, goRoundRubble, inOpenCity, stepSize } from "./small-scenes.js";
import { canalIsDug } from "./canals.js";
import { cityCovers } from "./great-city.js";
import { GUILD_MODELS } from "./guild-models.js";
import { JOB_MODELS } from "./job-models.js";
import { landKinds } from "./land-models.js";
import { inRubble } from "../map/rubble.js";
import { BLUE, RED } from "./palette.js";
import { CARRIED_BUILDERS, goodsMaterial } from "./carried-goods.js";
import { CRAFT_BUILDERS } from "./craft-models.js";
import { CARVING_BUILDERS } from "./carving-models.js";
import { LINEN_BUILDERS } from "./linen-models.js";
import { PACKED_BUILDERS } from "./packed-models.js";
import { PAPYRUS_BUILDERS } from "./papyrus-models.js";
import { toolShapes } from "./people-models.js";
import { cone, dome } from "./round-shapes.js";
import { merchantBoat } from "./merchant-boat.js";
import { goodsBoat, oar } from "./sailing-boats.js";
import { BLOCK_BUILDERS } from "./small-blocks.js";
import { SAILING_SHAPES } from "./sails.js";
import { box, cylinder, paintedMaterial, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import { WRECK_MODELS } from "./wreck-models.js";
import { putOnTheLand } from "./wild-models.js";
import { isBoat, noteBoat } from "../movement/boats-afloat.js";
import { TAU } from "../lib/maths.js";
import { WORSHIP_MODELS } from "./worship-models.js";
import { DAILY_LIFE_MODELS } from "../daily-life/models.js";
import { FESTIVAL_MODELS } from "./festival-models.js";
import { YARD_BUILDERS } from "./yard-models.js";

const WOOD = "#7a4a26";
const PALE_WOOD = "#b98a55";
const MUD = "#b98650";
const WET_MUD = "#7d5a36";
const BLACK_LAND = "#5d4327";
const CLAY = "#9e6450";
const LINEN = "#f3ead6";
const REED = "#b98a4e";

// Bundles of papyrus tied side by side, with both ends bent up, as in the scenes of fowlers and fishermen.
function reedRaft() {
  const parts = [];
  for (let i = -2; i <= 2; i++) {
    const colour = i % 2 ? "#b9a257" : "#a7984c";
    const x = i * 0.125;
    parts.push(
      cylinder(0.07, 0.07, 1.3, colour, 0, -0.65, 0, 8)
        .rotateX(Math.PI / 2)
        .translate(x, 0, 0),
    );
    for (const end of [1, -1]) {
      const [front, back] = end > 0 ? [0.02, 0.07] : [0.07, 0.02];
      const tip = cylinder(back, front, 0.24, colour, 0, -0.12, 0, 8);
      parts.push(tip.rotateX(Math.PI / 2 - end * 0.5).translate(x, 0.045, end * 0.73));
    }
  }
  for (const z of [-0.55, -0.18, 0.18, 0.55]) {
    parts.push(box(0.66, 0.15, 0.035, "#6f5a2c", 0, -0.073, z));
  }
  return parts;
}

const GRAIN = "#ecc569";

const legs = (colour, length, spreadX, spreadZ, thickness = 0.018) =>
  [-1, 1].flatMap((sideX) =>
    [-1, 1].map((sideZ) => box(thickness, length, thickness, colour, sideX * spreadX, 0, sideZ * spreadZ)),
  );

// Every entry: the parts of the model, and whether it throws a shadow.
// Tools that somebody lays down. They look the same as in their hands, and lie on their side when they are tilted.
const TOOLS_AT_REST = [
  "maul",
  "saw",
  "mallet",
  "chisel",
  "hoe",
  "stick",
  "loaf",
  "cup",
  "beerJar",
  "carriedStone",
];
// These have a name of their own on the ground, where another model is called the same.
const LAID_DOWN = {
  sheaf: "sheafLaidDown",
  waterYoke: "yokeLaidDown",
  plank: "plankLaidDown",
  scroll: "scrollLaidDown",
};
export const onTheGroundIs = (name) => LAID_DOWN[name] ?? name;
const LYING_TOOLS = Object.fromEntries(
  [...TOOLS_AT_REST, ...Object.keys(LAID_DOWN)].map((name) => [
    onTheGroundIs(name),
    { parts: () => [toolShapes[name].clone()] },
  ]),
);

const BUILDERS = {
  ...PAPYRUS_BUILDERS,
  ...LINEN_BUILDERS,
  ...CRAFT_BUILDERS,
  ...PACKED_BUILDERS,
  ...CARRIED_BUILDERS,
  ...LYING_TOOLS,
  ...BLOCK_BUILDERS,
  ...CARVING_BUILDERS,
  ...ACACIA_BUILDERS,
  ...ANGRY_CITY_MODELS,
  ...JOB_MODELS,
  ...GUILD_MODELS,
  ...WORSHIP_MODELS,
  ...WRECK_MODELS,
  ...DAILY_LIFE_MODELS,
  ...FESTIVAL_MODELS,
  ...YARD_BUILDERS,
  // What flies up when a tool lands (src/movement/strokes.js).
  earthPiece: { parts: () => [box(0.034, 0.026, 0.03, BLACK_LAND)], flat: true },
  stonePiece: { parts: () => [box(0.026, 0.02, 0.03, "#e6d3aa")], flat: true },
  woodPiece: { parts: () => [box(0.04, 0.01, 0.018, "#d9ae74")], flat: true },
  strawPiece: { parts: () => [box(0.008, 0.008, 0.1, "#efc968")], flat: true },
  reedPiece: { parts: () => [box(0.008, 0.008, 0.1, "#7f9a48")], flat: true },
  grainPiece: { parts: () => [box(0.018, 0.012, 0.018, GRAIN)], flat: true },
  waterPiece: { parts: () => [box(0.016, 0.02, 0.016, "#cfe3e0")], flat: true },
  sparkPiece: { parts: () => [box(0.014, 0.014, 0.014, "#ffd27a")], flat: true },
  woodChips: {
    parts: () =>
      [0, 1, 2, 3, 4, 5, 6].map((i) =>
        box(
          0.05,
          0.012,
          0.024,
          i % 2 ? "#e0b980" : "#b98a55",
          Math.cos(i * 2.4) * 0.05 * i,
          0,
          Math.sin(i * 2.4) * 0.05 * i,
          i,
        ),
      ),
    flat: true,
  },
  // One pass of the plough, a unit long.
  furrow: { parts: () => [box(1, 0.05, 0.046, BLACK_LAND, 0, 0, 0)], flat: true },
  stubble: {
    parts: () =>
      [0, 1, 2, 3, 4].map((i) => box(0.02, 0.07, 0.02, "#d9b45f", (i % 3) * 0.08 - 0.08, 0, (i % 2) * 0.09)),
    flat: true,
  },
  sheaf: {
    parts: () => [
      cylinder(0.035, 0.08, 0.19, "#e6bd62", 0, 0, 0, 6),
      cylinder(0.046, 0.046, 0.03, RED, 0, 0.07, 0, 6),
    ],
  },
  plough: {
    parts: () => [
      placeShape(box(0.5, 0.022, 0.022, WOOD), 0.14, 0.14, 0, 0, 0, 0.12),
      placeShape(box(0.03, 0.34, 0.03, WOOD), -0.18, 0.18, 0, 0, 0, 0.45),
      placeShape(box(0.17, 0.03, 0.04, PALE_WOOD), -0.1, 0.02, 0, 0, 0, -0.25),
      box(0.024, 0.024, 0.34, WOOD, 0.4, 0.25, 0),
    ],
  },
  brick: { parts: () => [box(0.13, 0.05, 0.075, MUD)], flat: true },
  wetBrick: { parts: () => [box(0.13, 0.05, 0.075, WET_MUD)], flat: true },
  // What a wall is built of, and what the mason stands on (src/movement/builders-at-work.js).
  layBrick: { parts: () => [box(0.21, 0.08, 0.12, "#c2925a")] },
  layStone: { parts: () => [box(0.3, 0.16, 0.17, "#dcc08e")] },
  workBoard: { parts: () => [-0.13, 0, 0.13].map((z) => box(0.56, 0.02, 0.12, PALE_WOOD, 0, 0, z)) },
  hoistRope: { parts: () => [box(0.018, 1, 0.018, "#8a6d3b")], flat: true },
  boardPoles: { parts: () => legs(WOOD, 1, 0.25, 0.17, 0.02) },
  brickStack: {
    parts: () => [
      box(0.42, 0.1, 0.24, MUD),
      box(0.4, 0.1, 0.22, "#c2925a", 0, 0.1, 0),
      box(0.3, 0.09, 0.22, MUD, -0.04, 0.2, 0),
    ],
  },
  mudPit: {
    parts: () => [
      cylinder(0.4, 0.36, 0.05, "#a07848", 0, 0, 0, 10),
      cylinder(0.29, 0.29, 0.02, WET_MUD, 0, 0.045, 0, 10),
    ],
    flat: true,
  },
  storeroom: {
    parts: () => [
      box(0.86, 0.5, 0.06, MUD, 0, 0, -0.29),
      box(0.06, 0.5, 0.6, "#c2925a", -0.4),
      box(0.06, 0.5, 0.6, "#c2925a", 0.4),
      box(0.3, 0.5, 0.06, MUD, -0.28, 0, 0.29),
      box(0.3, 0.5, 0.06, MUD, 0.28, 0, 0.29),
    ],
  },
  storeroomRoof: {
    parts: () => [
      box(0.94, 0.05, 0.72, "#c79a5f"),
      ...[-0.3, -0.1, 0.1, 0.3].map((x) => box(0.04, 0.04, 0.8, WOOD, x, -0.03, 0)),
    ],
  },
  scaffold: {
    parts: () => [
      ...[-0.5, 0.5].map((x) => box(0.025, 0.72, 0.025, PALE_WOOD, x, 0, 0.42)),
      box(1.1, 0.025, 0.12, PALE_WOOD, 0, 0.34, 0.42),
      placeShape(box(0.025, 0.6, 0.025, PALE_WOOD), 0.36, 0.26, 0.52, 0.35),
    ],
  },
  threshingFloor: {
    parts: () => [
      cylinder(0.82, 0.78, 0.05, "#cfa568", 0, 0, 0, 16),
      cylinder(0.7, 0.7, 0.03, "#e3bd64", 0, 0.04, 0, 16),
    ],
    flat: true,
  },
  grainHeap: { parts: () => [cone(0.4, 0.34, GRAIN, 0, 0, 0, 10)] },
  sack: {
    parts: () => [dome(0.075, 0.13, "#dccfa8", 0, 0, 0, 7), box(0.03, 0.03, 0.03, "#dccfa8", 0, 0.12, 0)],
  },
  copperBar: {
    parts: () => [box(0.13, 0.045, 0.07, "#c4633a"), box(0.09, 0.02, 0.05, "#e08a55", 0, 0.045, 0)],
  },
  oar: { parts: () => [oar()] },
  goodsBoat: { parts: () => [goodsBoat()] },
  goldBar: { parts: () => [box(0.1, 0.04, 0.05, "#e8b53a"), box(0.07, 0.02, 0.035, "#ffe07a", 0, 0.04, 0)] },
  chaff: { parts: () => [box(0.022, 0.012, 0.012, "#f5dc91")], flat: true },
  sledge: {
    parts: () => [
      box(0.5, 0.06, 0.05, WOOD, 0, 0, 0.14),
      box(0.5, 0.06, 0.05, WOOD, 0, 0, -0.14),
      ...[-0.16, 0.16].map((x) => box(0.05, 0.04, 0.34, WOOD, x, 0.05, 0)),
      box(0.42, 0.27, 0.3, "#e2cda3", 0, 0.09, 0),
      box(0.44, 0.012, 0.32, "#f0e0ba", 0, 0.36, 0),
      box(0.03, 0.29, 0.32, "#c9ab74", -0.1, 0.09, 0),
      box(0.03, 0.29, 0.32, "#c9ab74", 0.1, 0.09, 0),
    ],
  },
  carvedBlock: {
    parts: () => [box(0.46, 0.27, 0.3, "#e2cda3"), box(0.47, 0.012, 0.31, "#f0e0ba", 0, 0.27, 0)],
  },
  // Its point is where it is put, and the rest of it is behind that.
  harpoon: {
    parts: () => [box(0.62, 0.014, 0.014, WOOD, -0.36), box(0.1, 0.03, 0.012, "#c4633a", -0.03, -0.008)],
  },
  rope: { parts: () => [box(1, 0.012, 0.012, "#cdb380")], flat: true },
  ropeAlong: { parts: () => [box(0.012, 0.012, 1, "#cdb380")], flat: true },
  wetTrack: { parts: () => [box(1, 0.03, 0.42, "#a37b4b")], flat: true },
  planks: {
    parts: () =>
      [0, 1, 2, 3, 4].map((i) =>
        box(
          0.62,
          0.03,
          0.07,
          i % 2 ? PALE_WOOD : "#a87a48",
          (i % 2) * 0.03,
          Math.floor(i / 3) * 0.032,
          (i % 3) * 0.08,
        ),
      ),
  },
  kiln: {
    parts: () => [
      cylinder(0.27, 0.19, 0.44, "#c08a55", 0, 0, 0, 10),
      cylinder(0.14, 0.14, 0.02, "#2a1a10", 0, 0.43, 0, 10),
      box(0.14, 0.13, 0.06, "#2a1a10", 0, 0, 0.24),
    ],
  },
  pot: {
    parts: () => [
      cylinder(0.03, 0.055, 0.1, CLAY, 0, 0, 0, 7),
      cylinder(0.055, 0.028, 0.05, CLAY, 0, 0.1, 0, 7),
      cylinder(0.03, 0.042, 0.02, "#d08a68", 0, 0.15, 0, 7),
    ],
  },
  linenDrying: {
    parts: () => [
      ...[-0.42, 0.42].map((x) => box(0.022, 0.5, 0.022, WOOD, x)),
      box(0.86, 0.012, 0.012, "#cdb380", 0, 0.47, 0),
      box(0.3, 0.32, 0.012, LINEN, -0.23, 0.15, 0),
      box(0.36, 0.24, 0.012, "#e6dabd", 0.18, 0.23, 0),
    ],
  },
  linenPile: { parts: () => [dome(0.1, 0.08, LINEN, 0, 0, 0, 7)], flat: true },
  shadufPost: {
    parts: () => [
      placeShape(box(0.05, 0.66, 0.05, WOOD), -0.1, 0.31, 0, 0, 0, -0.06),
      placeShape(box(0.05, 0.66, 0.05, WOOD), 0.1, 0.31, 0, 0, 0, 0.06),
      box(0.3, 0.035, 0.035, WOOD, 0, 0.6, 0),
    ],
  },
  // Lies along z and turns about its middle: the clay weight behind, the thin end in front.
  shadufPole: {
    parts: () => [
      box(0.03, 0.03, 1.25, PALE_WOOD, 0, 0, 0.2),
      box(0.12, 0.12, 0.13, "#a5733f", 0, -0.05, -0.4),
    ],
  },
  shadufBucket: {
    parts: () => [
      cylinder(0.04, 0.06, 0.09, "#8a5a34", 0, 0, 0, 8),
      box(0.008, 0.42, 0.008, "#cdb380", 0, 0.09, 0),
    ],
  },
  net: {
    parts: () => [
      ...[0, 1, 2, 3, 4].map((i) => box(0.05, 0.04, 0.05, "#d9b06a", 0, 0, -0.5 + i * 0.25)),
      box(0.012, 0.012, 1.04, "#e8dcc0", 0, 0.01, 0),
    ],
    flat: true,
  },
  fish: {
    parts: () => [
      placeShape(box(0.12, 0.05, 0.026, "#c6d3d6"), 0, 0, 0),
      placeShape(box(0.045, 0.06, 0.014, "#93a9b0"), -0.075, 0, 0, 0, 0, 0.5),
    ],
    flat: true,
  },
  // Held at the thick end, and leaning out over the water, with the line and its float.
  fishingRod: {
    parts: () => [
      placeShape(box(0.014, 0.014, 0.7, WOOD), 0, 0.12, 0.33, -0.36),
      box(0.005, 0.45, 0.005, "#efe6cf", 0, -0.22, 0.66),
      box(0.03, 0.03, 0.03, RED, 0, -0.24, 0.66),
    ],
    flat: true,
  },
  raft: {
    parts: () => [
      box(0.62, 0.09, 1.5, WOOD, 0, -0.02, 0),
      box(0.66, 0.05, 0.1, PALE_WOOD, 0, 0.07, 0.68),
      box(0.66, 0.05, 0.1, PALE_WOOD, 0, 0.07, -0.68),
    ],
  },
  reedRaft: { parts: reedRaft },
  waterDrop: { parts: () => [box(0.035, 0.05, 0.035, "#e6f3f2")], flat: true },
  stoneOnRaft: {
    parts: () => [box(0.3, 0.27, 0.42, "#e2cda3"), box(0.32, 0.012, 0.44, "#f0e0ba", 0, 0.27, 0)],
  },
  merchantBoat: { parts: merchantBoat },
  gangplank: { parts: () => [box(0.14, 0.025, 0.72, PALE_WOOD)] },
  marketMat: {
    parts: () => [
      box(0.5, 0.02, 0.32, REED),
      box(0.06, 0.022, 0.32, RED, -0.2),
      box(0.06, 0.022, 0.32, BLUE, 0.2),
      dome(0.07, 0.07, "#7f9a45", -0.09, 0.02, 0.05, 7),
      dome(0.07, 0.07, "#d8842f", 0.07, 0.02, 0.05, 7),
      dome(0.06, 0.05, "#9c3f5c", 0, 0.02, -0.08, 7),
    ],
  },
  camp: {
    parts: () => [
      // A herder's tent of goat hair on poles, open at the front.
      placeShape(box(0.95, 0.025, 0.52, "#5a4030"), 0, 0.4, -0.2, 0.5),
      placeShape(box(0.95, 0.025, 0.4, "#7a5a40"), 0, 0.46, 0.2, -0.25),
      ...[-0.42, 0, 0.42].map((x) => box(0.022, 0.52, 0.022, WOOD, x)),
      ...[-0.42, 0.42].map((x) => box(0.022, 0.4, 0.022, WOOD, x, 0, 0.38)),
      box(0.6, 0.025, 0.3, "#9c4a34", 0, 0, 0.05),
    ],
  },
  campFire: {
    parts: () => [
      ...[0, 1, 2, 3, 4, 5].map((i) =>
        box(0.06, 0.045, 0.06, "#8d8072", Math.cos(i * 1.05) * 0.12, 0, Math.sin(i * 1.05) * 0.12),
      ),
      cone(0.06, 0.13, "#ff9a3a", 0, 0.01, 0, 5),
    ],
    flat: true,
  },
  well: {
    parts: () => [
      cylinder(0.27, 0.24, 0.15, "#c9ab74", 0, 0, 0, 10),
      cylinder(0.17, 0.17, 0.02, "#2f5e66", 0, 0.14, 0, 10),
      box(0.03, 0.5, 0.03, WOOD, 0.22),
      placeShape(box(0.5, 0.03, 0.03, WOOD), 0.05, 0.5, 0, 0, 0, 0.18),
    ],
  },
  // Tall jars half buried in the sand, as the patrols left them along the desert tracks.
  waterStore: {
    parts: () =>
      [0, 1, 2, 3, 4].map((i) =>
        cylinder(0.05, 0.08, 0.24, CLAY, (i % 3) * 0.17 - 0.17, -0.04, Math.floor(i / 3) * 0.16, 7),
      ),
  },
  // The god's own boat, covered in gold, with a cabin in the middle that hides the statue.
  shrineBoat: {
    parts: () => [
      box(1.3, 0.13, 0.32, "#f0b93a", 0, 0, 0),
      box(1.1, 0.03, 0.26, PALE_WOOD, 0, 0.12, 0),
      ...[-1, 1].flatMap((end) => [
        placeShape(box(0.42, 0.1, 0.22, "#f0b93a"), end * 0.76, 0.15, 0, 0, 0, end * 0.5),
        placeShape(box(0.3, 0.08, 0.13, "#e0a62c"), end * 0.96, 0.35, 0, 0, 0, end * 1.15),
        // A ram's head at each end, for Amun.
        box(0.13, 0.12, 0.12, "#f0b93a", end * 1.03, 0.5, 0),
        box(0.09, 0.06, 0.08, "#f0b93a", end * 1.13, 0.5, 0),
        box(0.05, 0.13, 0.18, BLUE, end * 0.99, 0.46, 0),
      ]),
      box(0.46, 0.34, 0.24, LINEN, 0, 0.14, 0),
      box(0.56, 0.05, 0.3, BLUE, 0, 0.48, 0),
      box(0.5, 0.05, 0.24, "#f0b93a", 0, 0.53, 0),
      ...[-0.25, 0.25].map((x) => box(0.035, 0.36, 0.27, RED, x, 0.13, 0)),
      ...[-0.5, 0.5].flatMap((x) => [
        box(0.02, 0.62, 0.02, WOOD, x, 0.12, 0),
        box(0.13, 0.17, 0.015, RED, x + 0.075, 0.55, 0),
      ]),
    ],
  },
};

// Things that src/art/land-models.js has already made.
const BORROWED = [
  ...SAILING_SHAPES,
  "feluccaTiedUp",
  "cedarBoatTiedUp",
  "cedarBoatRowing",
  "canoe",
  "smoke",
  "wheatGreen",
  "wheatRipe",
  "acacia",
  "stall",
  "wineJar",
  "chariot",
  "graniteBlock",
  "seatedPharaoh",
  "sphinx",
  "namingStone",
  "sphinxRough",
  "ramSphinx",
  "pharaohSphinx",
];

const CROPS = new Set(["wheatGreen", "wheatRipe", "stubble", "sheaf"]);
const GOES_ROUND = /^(cow|goat|donkey|plough)/;

const pools = {};
const place = new Object3D();

// What people pick up looks the same in their hands.
const isGoods = (name) =>
  name in CARRIED_BUILDERS || name in PACKED_BUILDERS || name in LYING_TOOLS || name === "papyrusRolls";

function makePool(name, room) {
  const borrowed = BORROWED.includes(name) ? landKinds[name] : null;
  const shape = borrowed ? borrowed.shape : (pools[name]?.shape ?? mergeGeometries(BUILDERS[name].parts()));
  const look = borrowed ? borrowed.look : isGoods(name) ? goodsMaterial : paintedMaterial;
  const mesh = new InstancedMesh(shape, look, room);
  mesh.name = name;
  mesh.castShadow = borrowed ? borrowed.castShadow : !BUILDERS[name].flat;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.name = name;
  const old = pools[name];
  if (old) {
    mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array);
    world.remove(old.mesh);
    old.mesh.dispose();
  }
  pools[name] = { mesh, shape, room, count: old?.count ?? 0 };
  world.add(mesh);
}

export function buildRiverLife() {
  for (const name of [...Object.keys(BUILDERS), ...BORROWED]) {
    makePool(name, 32);
  }
}

// ---- Tame animals ----
// They walk by themselves: their legs go as far as they have come since the last frame. Standing still, they graze or look up.
// The number is how big each is beside people.
const TAME = {
  cow: 1.3,
  spottedCow: 1.3,
  goat: 1.2,
  sheep: 1.2,
  donkey: 1.2,
  dog: 1.2,
  houseDog: 1.2,
  horse: 1.2,
};
const GRAZES = { cow: 1.5, spottedCow: 1.5, goat: 1.45, sheep: 1.4 };
const herds = Object.fromEntries(Object.keys(TAME).map((name) => [name, { count: 0, steps: [] }]));
let clock = 0;
let since = 0;

// Everything is where it belongs on the land already, as big as it is drawn there.
function putTame(name, x, y, z, turn, size) {
  const herd = herds[name];
  const number = herd.count++;
  const step = (herd.steps[number] ??= { x, z, walked: number * 0.37, going: 0 });
  const far = Math.hypot(x - step.x, z - step.z);
  const pace = far < 0.5 && since ? far / since : 0; // further than that, it is another animal
  step.going += (Math.min(1, pace / 0.09) - step.going) * Math.min(1, since * 4);
  step.walked += far < 0.5 ? far : 0;
  step.x = x;
  step.z = z;
  const big = size * TAME[name];
  const beat = (step.walked / (0.2 * big)) * TAU;
  const still = 1 - step.going;
  const down = Math.min(1, Math.max(0, Math.sin(clock * 0.31 + number * 2.4) * 3 + 0.9));
  putOnTheLand(name, x, y, z, turn, big, {
    legs: Math.sin(beat) * 0.42 * step.going,
    lift: Math.cos(beat) * 0.8 * step.going,
    neck: -(GRAZES[name] ?? 0.12) * down * still + Math.sin(beat * 2) * 0.03 * step.going,
    swish: Math.sin(clock * 2.1 + number) * 0.35,
  });
}

export function startThings(seconds = 0) {
  clock += seconds;
  since = seconds;
  for (const name in herds) {
    herds[name].count = 0;
  }
  for (const name in pools) {
    pools[name].count = 0;
  }
}

export function finishThings() {
  for (const name in pools) {
    const { mesh, count } = pools[name];
    if (count || mesh.count) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
    mesh.visible = count > 0;
  }
}

// Size is one number, or how long, how high and how wide.
export function putThing(name, x, y, z, turn = 0, size = 1, tilt = 0, lean = 0) {
  const spot = fitScene({ x, y, z, size: 1 });
  if ((cityCovers(spot.x, spot.z) && !inOpenCity()) || canalIsDug(spot.x, spot.z, 0.25)) {
    return; // the city has been built over the place
  }
  if (CROPS.has(name) && inRubble(spot.x, spot.z)) {
    return;
  }
  if (GOES_ROUND.test(name)) {
    goRoundRubble(spot, turn + Math.PI / 2);
  }
  put(name, spot, turn, size, tilt, lean);
}

/** Exactly here, also in the streets of a city that has grown. */
export const putInPlace = (name, x, y, z, turn = 0, size = 1, tilt = 0, lean = 0) =>
  put(name, { x, y, z, size: 1 }, turn, size, tilt, lean);

// At night people put down what they carry, and fires shine (src/movement/going-home.js). This finds how far down something
// is by now.
let whoPutsDown = null;
export const lowerThings = (find) => (whoPutsDown = find);
/** What lies in a stack is in nobody's hands, however close they stand, so it stays where it is. */
export function lyingStill(draw) {
  const find = whoPutsDown;
  whoPutsDown = null;
  draw();
  whoPutsDown = find;
}

function put(name, spot, turn, size, tilt, lean) {
  if (TAME[name]) {
    putTame(name, spot.x, spot.y, spot.z, turn, size * spot.size);
    return;
  }
  if (pools[name].count === pools[name].room) {
    makePool(name, pools[name].room * 2);
  }
  if (isBoat(name)) {
    const big = typeof size === "number" ? [size, size, size] : size;
    noteBoat(
      name,
      spot.x,
      spot.z,
      turn,
      big.map((side) => side * spot.size),
    );
  }
  const pool = pools[name];
  const lowered = whoPutsDown?.(name, spot, size);
  if (lowered) {
    spot.y += (lowered.ground - spot.y) * lowered.down;
  }
  place.position.set(spot.x, spot.y, spot.z);
  place.rotation.set(tilt, turn, lean, "YXZ");
  if (typeof size === "number") {
    place.scale.setScalar(size);
  } else {
    place.scale.set(...size);
  }
  place.scale.multiplyScalar(spot.size);
  place.updateMatrix();
  pool.mesh.setMatrixAt(pool.count++, place.matrix);
}

// For something that leans on something else: its whole place in one matrix.
export function putThingAt(name, matrix) {
  if (pools[name].count === pools[name].room) {
    makePool(name, pools[name].room * 2);
  }
  pools[name].mesh.setMatrixAt(pools[name].count++, matrix);
}

/** An animal that has walked this far. Its feet keep time with the ground by themselves (putTame above). */
export const putWalking = (kind, x, y, z, turn, walked, size = 1) => putThing(kind, x, y, z, turn, size);
