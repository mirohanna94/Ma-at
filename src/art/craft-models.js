// What weavers, spinners, smiths and bakers have in their hands and beside them, after the painted workshops of Thebes and
// Beni Hasan (ideas/how-crafts-were-done). The same thing looks the same in somebody's hand and on the ground.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ball, cone } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";
import { THREAD_LONG } from "../movement/craft-poses.js";

const WOOD = "#7a4a26";
const PALE_WOOD = "#b98a55";
const THREAD = "#f1e6c8";
const DARK_STONE = "#6a625b";
const CLAY = "#a8603f";
const REED = "#c9a266";
const CLOTH = "#f7f0dc";
const STRAW = "#d9c98a";
const GREEN = "#7d9a48";

// Stalks with their roots and a little soil, held about the middle.
const flaxPulled = () => [
  ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => {
    const [x, z] = [Math.cos(i * 2.4) * 0.011 * Math.sqrt(i), Math.sin(i * 2.4) * 0.011 * Math.sqrt(i)];
    return [
      placeShape(box(0.009, 0.36, 0.009, i % 2 ? GREEN : "#66843c", 0, -0.16, 0), x, 0, z, z * 6, 0, -x * 6),
      ball(0.017, i % 3 ? "#6f8fd0" : "#8fa8dc", x * 2.4, 0.2, z * 2.4, 0.7),
    ];
  }),
  cone(0.026, 0.07, "#8d6a44", 0, -0.2, 0, 6),
];

const HELD = {
  flaxPulled,
  // A flat wooden stick that beats each new thread down against the cloth. The hand is at one end.
  beater: () => [box(0.36, 0.034, 0.012, PALE_WOOD, 0.13, -0.017, 0).rotateZ(Math.PI / 2)],
  thread: () => [cylinder(0.0022, 0.0022, THREAD_LONG, THREAD, 0, 0, 0, 4)],
  cord: () => [cylinder(0.004, 0.004, THREAD_LONG, "#cdb380", 0, 0, 0, 4)],
  threadBall: () => [ball(0.026, THREAD, 0, 0, 0, 0.85), box(0.055, 0.007, 0.007, WOOD, 0, 0.018, 0)],
  spindle: () => [
    cylinder(0.005, 0.004, 0.2, WOOD, 0, -0.2, 0, 5),
    cylinder(0.026, 0.03, 0.016, PALE_WOOD, 0, -0.035, 0, 9),
    ball(0.017, THREAD, 0, -0.085, 0, 2.2),
  ],
  // The stone of a smith: as large as a fist, and without a handle. The carvers rub with a larger, flatter one.
  handStone: () => [ball(0.024, DARK_STONE, 0, 0, 0, 1.15)],
  rubbingStone: () => [ball(0.036, DARK_STONE, 0, -0.012, 0, 1.1)],
  poundingStone: () => [ball(0.062, "#4d4a48", 0, -0.02, 0, 0.95)],
  tongs: () =>
    [-1, 1].map((side) =>
      placeShape(box(0.008, 0.29, 0.01, "#8a5a34", 0, -0.03, 0), side * 0.012, 0, 0, 0, 0, side * 0.035),
    ),
  goldBead: () => [ball(0.02, "#ffc24a", 0, 0, 0, 0.8)],
  // A reed with a tip of clay. The mouth is at 0.
  blowpipe: () => [
    cylinder(0.006, 0.006, 0.24, REED, 0, 0, 0, 6),
    cylinder(0.006, 0.013, 0.04, CLAY, 0, 0.23, 0, 7),
  ],
  pestle: () => [
    cylinder(0.011, 0.011, 0.5, WOOD, 0, -0.42, 0, 7),
    cylinder(0.024, 0.02, 0.16, WOOD, 0, -0.56, 0, 8),
    cylinder(0.02, 0.022, 0.1, WOOD, 0, 0.06, 0, 8),
  ],
  // A long green stalk that is being peeled.
  stalk: () => [
    cylinder(0.01, 0.007, 0.62, "#8ba24c", 0, -0.3, 0, 5),
    placeShape(box(0.016, 0.16, 0.003, "#dfe0a8", 0, -0.16, 0), 0.02, 0.02, 0, 0, 0, -0.28),
  ],
};
export const CRAFT_TOOLS = Object.fromEntries(
  Object.entries(HELD).map(([name, parts]) => [name, mergeGeometries(parts())]),
);

const LOOM_THREADS = [-0.15, -0.09, -0.03, 0.03, 0.09, 0.15];

export const CRAFT_BUILDERS = {
  ...Object.fromEntries(Object.entries(HELD).map(([name, parts]) => [name, { parts }])),
  // Both looms without their cloth, which grows while you watch.
  groundLoomFrame: {
    parts: () => [
      ...[-0.42, 0.42].flatMap((x) => [-0.2, 0.2].map((z) => box(0.035, 0.12, 0.035, WOOD, x, 0, z))),
      ...[-0.42, 0.42].map((x) => box(0.035, 0.035, 0.46, WOOD, x, 0.08, 0)),
      ...LOOM_THREADS.map((z) => box(0.84, 0.006, 0.008, STRAW, 0, 0.092, z)),
      box(0.02, 0.03, 0.4, "#a4693a", 0.27, 0.1, 0),
    ],
  },
  standingLoomFrame: {
    parts: () => [
      ...[-0.27, 0.27].map((x) => box(0.045, 0.78, 0.045, WOOD, x)),
      ...[0.08, 0.74].map((y) => box(0.62, 0.045, 0.045, WOOD, 0, y, 0)),
      ...LOOM_THREADS.map((x) => box(0.009, 0.62, 0.008, STRAW, x * 1.2, 0.12, 0)),
      box(0.5, 0.022, 0.04, "#a4693a", 0, 0.62, 0),
    ],
  },
  // One unit in each direction.
  wovenCloth: { parts: () => [box(1, 1, 1, CLOTH)] },
  lowStool: {
    parts: () => [
      ...[0.4, 2.5, 4.6].map((turn) => {
        const [x, z] = [Math.cos(turn) * 0.06, Math.sin(turn) * 0.06];
        return placeShape(cylinder(0.011, 0.013, 0.13, WOOD, 0, 0, 0, 5), x * 1.2, 0, z * 1.2);
      }),
      cylinder(0.085, 0.078, 0.022, PALE_WOOD, 0, 0.12, 0, 12),
    ],
  },
  // Charcoal in a clay bowl, to heat a piece again without getting up.
  coalBowl: {
    parts: () => [
      cylinder(0.13, 0.09, 0.09, CLAY, 0, 0, 0, 12),
      cylinder(0.11, 0.11, 0.01, "#2a1c16", 0, 0.085, 0, 12),
      ...[0, 1, 2, 3, 4].map((i) =>
        ball(
          0.026,
          i % 2 ? "#ff8a2c" : "#4a2a1e",
          Math.cos(i * 1.3) * 0.055,
          0.095,
          Math.sin(i * 1.3) * 0.055,
        ),
      ),
    ],
  },
  // The goldsmith's small fire on its red stand.
  fireStand: {
    parts: () => [
      cylinder(0.05, 0.075, 0.18, "#a5442c", 0, 0, 0, 10),
      cylinder(0.095, 0.05, 0.06, "#a5442c", 0, 0.18, 0, 10),
      cylinder(0.08, 0.08, 0.01, "#ff9a3c", 0, 0.232, 0, 10),
    ],
  },
  threadPot: {
    parts: () => [
      cylinder(0.062, 0.045, 0.12, CLAY, 0, 0, 0, 10),
      cylinder(0.05, 0.062, 0.03, CLAY, 0, 0.12, 0, 10),
      cylinder(0.042, 0.042, 0.006, THREAD, 0, 0.148, 0, 10),
    ],
  },
  mortar: {
    parts: () => [
      cylinder(0.07, 0.1, 0.05, "#a89a88", 0, 0, 0, 10),
      cylinder(0.13, 0.08, 0.2, "#a89a88", 0, 0.05, 0, 12),
      cylinder(0.105, 0.105, 0.008, "#ecc569", 0, 0.244, 0, 12),
    ],
  },
};
