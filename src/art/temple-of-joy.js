// The temple of a goddess of joy and of the home, like Bastet's at Bubastis: low and open, with trees around it and water on both
// sides, as Herodotus saw it. The columns have the face of Hathor, as some of the real ones there had. Its front is at +z.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { column, cornice, GOLD, LIMEWASH } from "./city-parts.js";
import { godShapes } from "./gods.js";
import { gardenTree, leafLook, lotuses, sycamore } from "./leafy.js";
import { addMesh, box, cylinder, placeShape } from "./shapes.js";
import { piecesOn } from "./temple-carvings.js";
import { addGiants, inTwoColours } from "./town-statues.js";

const PAVING = "#ecd5a6";
const RED = "#b5482f";
const BLUE = "#2f5da0";
const GREEN = "#5f9a86";
const SHADE = "#4a3626";
const WATER = "#3f8fa8";
const EDGE = "#efe2c2";
const SLAB = "#e6d3a6";

const FLOOR = 0.14;
const COLUMNS = { x: [-1.3, -0.46, 0.46, 1.3], z: 0.02, high: 1.02, face: 0.44, wide: 0.27 };
const BEAM = { y: FLOOR + COLUMNS.high + COLUMNS.face, high: 0.36, front: 0.2, back: -0.95, wide: 3.1 };
const SCREEN = { x: 0.88, wide: 0.58, high: 0.66 };
const CHANNEL = { x: 1.98, wide: 0.44, from: 0.75, to: -5 };
const STONE_OF_HERS = { x: 1.24, z: 1.0, wide: 0.52, high: 0.58 };

function build(stone) {
  const middle = (BEAM.front + BEAM.back) / 2;
  const deep = BEAM.front - BEAM.back;
  const long = CHANNEL.from - CHANNEL.to;
  const channel = (CHANNEL.from + CHANNEL.to) / 2;
  const parts = [
    box(4.6, 0.02, 6, PAVING, 0, 0, -2.2),
    box(3.2, FLOOR, 4.9, "#e9d5ab", 0, 0, -2.15),
    ...[0, 1, 2].map((i) => box(0.72, FLOOR * (1 - i / 3), 0.12, "#f3e6c6", 0, 0, 0.36 + i * 0.1)),
    // The roof of the porch, on its beams.
    box(BEAM.wide, BEAM.high, deep, stone, 0, BEAM.y, middle),
    ...cornice(BEAM.wide, deep, GREEN, 0, BEAM.y + BEAM.high, middle),
    box(3, BEAM.y - FLOOR, 0.1, LIMEWASH, 0, FLOOR, BEAM.back),
    box(0.62, 1.05, 0.12, SHADE, 0, FLOOR, BEAM.back + 0.01),
    box(0.8, 0.1, 0.16, RED, 0, FLOOR + 1.05, BEAM.back + 0.01),
    // Her house behind the garden court, low as well.
    box(2.3, 1, 1.5, stone, 0, FLOOR, -3.75),
    ...cornice(2.3, 1.5, RED, 0, FLOOR + 1, -3.75),
    box(1.2, 0.3, 0.8, LIMEWASH, 0, FLOOR + 1.05, -3.8),
    ...cornice(1.2, 0.8, GREEN, 0, FLOOR + 1.35, -3.8),
    box(0.5, 0.78, 0.04, SHADE, 0, FLOOR, -2.99),
  ];
  for (const [i, x] of COLUMNS.x.entries()) {
    const { z, high, face, wide } = COLUMNS;
    parts.push(
      cylinder(0.15, 0.15, 0.05, EDGE, x, FLOOR, z, 14),
      cylinder(0.1, 0.115, high, "#f6ecd3", x, FLOOR, z, 14),
      ...[BLUE, RED, GREEN].map((colour, band) =>
        cylinder(0.108, 0.108, 0.04, colour, x, FLOOR + high - 0.2 + band * 0.055, z, 14),
      ),
      box(wide, face, wide, "#dfe6e2", x, FLOOR + high, z),
      ...column(x, FLOOR, -0.55, BEAM.y - FLOOR - 0.06, 0.09),
    );
    // The garden court behind the porch has a row of thin columns on each side.
    if (i < 3) {
      for (const side of [-1, 1]) {
        parts.push(...column(side * 1.4, FLOOR, -1.45 - i * 0.55, 0.85, 0.055));
      }
    }
  }
  for (const side of [-1, 1]) {
    parts.push(
      box(SCREEN.wide, SCREEN.high, 0.1, LIMEWASH, side * SCREEN.x, FLOOR, 0.02),
      ...cornice(SCREEN.wide, 0.1, RED, side * SCREEN.x, FLOOR + SCREEN.high, 0.02, 0.05),
      box(0.16, 0.08, 1.9, EDGE, side * 1.4, FLOOR + 0.85, -1.95),
      // The water from the Nile, with a pale edge.
      box(CHANNEL.wide + 0.12, 0.05, long + 0.12, EDGE, side * CHANNEL.x, 0, channel),
      box(CHANNEL.wide, 0.056, long, WATER, side * CHANNEL.x, 0, channel),
    );
  }
  return parts;
}

const CATS_AT = { x: 0.72, z: 1.28, size: 1.15 };

// Plinths for her cats, and a stone that a pharaoh put up for her.
const before = () => [
  ...[-1, 1].map((side) => box(0.52, 0.225, 0.74, "#c9b58c", side * CATS_AT.x, 0, CATS_AT.z)),
  box(STONE_OF_HERS.wide + 0.1, 0.1, 0.24, "#d9c396", STONE_OF_HERS.x, 0, STONE_OF_HERS.z),
  // Its top is round.
  box(STONE_OF_HERS.wide, STONE_OF_HERS.high * 0.45, 0.1, SLAB, STONE_OF_HERS.x, 0.1, STONE_OF_HERS.z),
  placeShape(
    cylinder(0.26, 0.26, 0.1, SLAB, 0, 0, 0, 28),
    STONE_OF_HERS.x,
    0.1 + STONE_OF_HERS.high - 0.26,
    STONE_OF_HERS.z - 0.05,
    Math.PI / 2,
  ),
];

const leaves = leafLook();
const BRONZE = { stone: "#7d6247", top: GOLD };
let cat;
let garden;

// Trees between the water and her house, and around it, and flowers on the water.
function trees() {
  const planted = [
    [gardenTree(3), 1.5, -2.8, 0.8],
    [sycamore(1), 1.52, -4.9, 0.95],
    [gardenTree(5), 2.02, -5.3, 0.9],
    [gardenTree(8), 0.72, -2.1, 0.62],
  ].flatMap(([tree, x, z, size]) =>
    [-1, 1].map((side) =>
      tree
        .clone()
        .scale(size, size, size)
        .rotateY(side)
        .translate(side * x, 0.02, z),
    ),
  );
  const flowers = [-1, 1].flatMap((side) =>
    Array.from({ length: 16 }, (_, i) => [
      side * (CHANNEL.x + (((i * 7) % 5) - 2) * 0.07),
      CHANNEL.from - 0.25 - i * 0.33,
    ]),
  );
  return mergeGeometries([...planted, lotuses(flowers, 0.058)]);
}

function adorn(group, size) {
  if (!cat) {
    const { body, neck, head } = godShapes("bub");
    cat = inTwoColours(mergeGeometries([body, neck, head]), BRONZE);
    garden = trees();
  }
  addGiants(group, cat, CATS_AT, size);
  addMesh(garden.clone().scale(size, size, size), leaves, 0, 0, 0, 0, group).userData.isTree = true;
  piecesOn(group, "bastet", carvings(), size);
}

// Where they are in bastet-temple.webp.
const BUDS = [14, 12, 1008, 240];
const BAND = [14, 244, 1008, 328];
const FACE = [760, 335, 1010, 763];
const CAT = [14, 337, 390, 738];
const HER_STONE = [404, 335, 744, 637];

function carvings() {
  const { x, z, high, face, wide } = COLUMNS;
  const front = BEAM.front + 0.008;
  const half = BEAM.wide / 2 - 0.02;
  const turned = ([left, top, right, bottom]) => [right, top, left, bottom];
  const slab = STONE_OF_HERS;
  return [
    {
      at: [slab.x - slab.wide / 2, 0.1, slab.x + slab.wide / 2, 0.1 + slab.high],
      z: slab.z + 0.058,
      from: HER_STONE,
    },
    ...x.map((at) => ({
      at: [at - wide / 2, FLOOR + high, at + wide / 2, FLOOR + high + face],
      z: z + wide / 2 + 0.008,
      from: FACE,
    })),
    // Each half of the beam has the whole row, and they meet in the middle.
    ...[-1, 1].flatMap((side) => {
      const at = side > 0 ? [0, half] : [-half, 0];
      const shown = (part) => (side > 0 ? part : turned(part));
      return [
        { at: [at[0], BEAM.y + 0.01, at[1], BEAM.y + 0.1], z: front, from: shown(BAND) },
        { at: [at[0], BEAM.y + 0.1, at[1], BEAM.y + BEAM.high - 0.01], z: front, from: shown(BUDS) },
        {
          at: [
            side * SCREEN.x - SCREEN.wide / 2 + 0.01,
            FLOOR + 0.03,
            side * SCREEN.x + SCREEN.wide / 2 - 0.01,
            FLOOR + SCREEN.high - 0.01,
          ],
          z: 0.08,
          from: side < 0 ? CAT : turned(CAT),
        },
      ];
    }),
  ];
}

/** One of the kinds in temples-by-god.js. */
export const ofJoy = { size: { small: 1, great: 1.25 }, build, before, adorn };
