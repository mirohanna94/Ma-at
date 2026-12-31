// What stands on the market, on the quay and at the feasts: goods on their mats, scales, jars, and a boat that carries goods.
import { enemyThings } from "../art/enemy-models.js";
import { ball, GOLD } from "../art/city-parts.js";
import { BLUE, RED } from "../art/palette.js";
import { cone, dome } from "../art/round-shapes.js";
import { box, cylinder, placeShape } from "../art/shapes.js";

const REED = "#c9a868";
const REED_DARK = "#8a5a34";
const CLAY = "#a8603f";
const PALE_CLAY = "#c77a55";
const BREAD = "#c98d4a";
const WOOD = "#8a6238";
const PALE_WOOD = "#b98a55";
const LINEN = "#f3ead2";
const COPPER = "#c4633a";
const STONE = "#8d8072";
const FISH = "#b9c7cc";

const mat = (wide, deep, stripe) => [
  box(wide, 0.012, deep, REED),
  ...[-1, 1].map((side) => box(0.03, 0.014, deep, stripe, side * (wide / 2 - 0.035), 0, 0)),
];
const jar = (x, y, z, size = 1, colour = CLAY) => [
  cylinder(0.022 * size, 0.055 * size, 0.12 * size, colour, x, y, z, 9),
  cylinder(0.055 * size, 0.03 * size, 0.05 * size, colour, x, y + 0.12 * size, z, 9),
  cylinder(0.03 * size, 0.034 * size, 0.018 * size, PALE_CLAY, x, y + 0.17 * size, z, 9),
];
const basket = (x, z, size, what) => [
  cylinder(0.06 * size, 0.085 * size, 0.075 * size, REED_DARK, x, 0, z, 10),
  cylinder(0.088 * size, 0.09 * size, 0.015 * size, REED, x, 0.07 * size, z, 10),
  dome(0.075 * size, 0.045 * size, what, x, 0.078 * size, z, 9),
];
const fish = (x, y, z, turn) => placeShape(ball(0.05, FISH, 0, 0, 0, 1.3, 0.35, 0.5), x, y, z, 0, turn);
const onion = (x, z, turn) =>
  placeShape(cylinder(0.011, 0.004, 0.13, "#6f9a48", 0, 0, 0, 5), x, 0.022, z, Math.PI / 2, 0, turn);

const stallPoles = (colour) =>
  [-0.42, 0.42].flatMap((x) => [
    box(0.024, 0.74, 0.024, colour, x, 0, 0.2),
    box(0.024, 0.84, 0.024, colour, x, 0, -0.2),
  ]);

export const DAILY_LIFE_MODELS = {
  // A pole that lies in a boat, along x.
  restingPole: {
    parts: () => [
      placeShape(cylinder(0.01, 0.01, 1.05, "#c9a266", 0, -0.525, 0, 6), 0, 0.01, 0, 0, 0, Math.PI / 2),
    ],
  },
  thinRope: {
    parts: () => [placeShape(cylinder(0.004, 0.004, 1, "#d9c08a", 0, 0, 0, 5), 0, 0, 0, 0, 0, -Math.PI / 2)],
    flat: true,
  },
  splashDrop: { parts: () => [ball(0.022, "#dff0ec", 0, 0, 0)], flat: true },
  dustPuff: { parts: () => [ball(0.06, "#e2c48c", 0, 0, 0, 1, 0.5)], flat: true },
  breadOnMat: {
    parts: () => [
      ...mat(0.36, 0.3, RED),
      ...[-0.09, 0, 0.09].flatMap((x) => [-0.06, 0.04].map((z) => dome(0.04, 0.045, BREAD, x, 0.012, z, 8))),
      ...[-0.045, 0.045].map((x) => dome(0.038, 0.045, "#d8a35c", x, 0.045, -0.01, 8)),
      ...[-0.1, -0.03, 0.04].map((x) => cone(0.026, 0.09, "#b97a3a", x, 0.012, 0.11, 7)),
    ],
  },
  fishOnMat: {
    parts: () => [
      ...mat(0.36, 0.3, BLUE),
      ...[-0.1, -0.035, 0.03, 0.095].map((x, i) => fish(x, 0.03, -0.045, 1.35 + (i % 2) * 0.2)),
      ...[-0.07, 0, 0.07].map((x, i) => fish(x, 0.03, 0.08, 1.5 + (i % 2) * 0.2)),
      ...[-0.03, 0.05].map((x) => fish(x, 0.055, -0.02, 1.2)),
    ],
  },
  greensOnMat: {
    parts: () => [
      ...mat(0.36, 0.3, "#5f8a4a"),
      ...basket(-0.09, -0.05, 0.85, "#7a3b57"),
      ...basket(0.085, -0.055, 0.8, "#c9793a"),
      ...[-0.02, 0.01, 0.04, 0.07].map((x, i) => onion(x, 0.06, 0.1 * i)),
      ...[-0.12, -0.075].map((x) => cone(0.024, 0.1, "#7fa352", x, 0.012, 0.09, 7)),
    ],
  },
  clothOnMat: {
    parts: () => [
      ...mat(0.36, 0.3, BLUE),
      box(0.13, 0.03, 0.1, LINEN, -0.08, 0.012, -0.06),
      box(0.12, 0.028, 0.095, "#e3d6b4", -0.08, 0.042, -0.06),
      box(0.125, 0.026, 0.1, LINEN, -0.08, 0.07, -0.06),
      box(0.12, 0.03, 0.1, "#a94c33", 0.08, 0.012, -0.06),
      box(0.115, 0.026, 0.095, "#4a7391", 0.08, 0.042, -0.06),
      // Sandals, in pairs.
      ...[-0.11, -0.07, 0.02, 0.06, 0.12].map((x) => box(0.026, 0.012, 0.085, "#d9b981", x, 0.012, 0.085)),
    ],
  },
  jarsInStand: {
    parts: () => [
      box(0.42, 0.03, 0.16, WOOD, 0, 0.05, 0),
      ...[-0.19, 0.19].flatMap((x) => [-0.06, 0.06].map((z) => box(0.02, 0.06, 0.02, WOOD, x, 0, z))),
      ...[-0.13, 0, 0.13].flatMap((x, i) => jar(x, 0.05, 0, 1.12, i % 2 ? "#b56b45" : CLAY)),
      // Vine leaves over the mouths, to keep the flies out.
      ...[-0.13, 0.13].map((x) => dome(0.036, 0.022, "#6f9148", x, 0.262, 0, 7)),
    ],
  },
  cupsOnMat: {
    parts: () => [
      ...mat(0.3, 0.2, RED),
      ...[-0.08, -0.02, 0.04, 0.1].flatMap((x, i) => [
        cylinder(0.014, 0.024, 0.04, "#b8623c", x, 0.012, (i % 2) * 0.07 - 0.03, 8),
      ]),
    ],
  },
  bigJar: { parts: () => jar(0, 0, 0, 1.5) },
  // A roof of matting on four poles, high at the front. What is under it is seen from above and in front.
  sunShade: {
    parts: () => [
      ...[-0.4, 0.4].flatMap((x) => [
        box(0.022, 0.8, 0.022, WOOD, x, 0, 0.2),
        box(0.022, 0.92, 0.022, WOOD, x, 0, -0.22),
      ]),
      placeShape(box(0.94, 0.014, 0.4, "#d8bd80"), 0, 0.92, -0.12, 0.28),
      ...[-0.3, -0.1, 0.1, 0.3].map((x) =>
        placeShape(box(0.05, 0.016, 0.4, "#b8925a"), x, 0.921, -0.12, 0.28),
      ),
    ],
  },
  // The scales in three parts, because the beam tips and the pans hang straight.
  scalesPost: {
    parts: () => [
      box(0.17, 0.02, 0.12, WOOD),
      cylinder(0.014, 0.011, 0.5, WOOD, 0, 0.02, 0, 7),
      ball(0.022, GOLD, 0, 0.53, 0),
    ],
  },
  scalesBeam: {
    parts: () => [
      box(0.4, 0.014, 0.014, PALE_WOOD, 0, -0.007, 0),
      ...[-0.195, 0.195].map((x) => box(0.014, 0.022, 0.018, COPPER, x, -0.011, 0)),
    ],
  },
  scalesPan: {
    parts: () => [
      ...[-1, 1].flatMap((side) => [
        placeShape(box(0.003, 0.23, 0.003, "#e8dcc0"), side * 0.028, -0.23, 0, 0, 0, side * 0.24),
        placeShape(box(0.003, 0.23, 0.003, "#e8dcc0"), 0, -0.23, side * 0.028, -side * 0.24, 0, 0),
      ]),
      cylinder(0.04, 0.062, 0.02, COPPER, 0, -0.245, 0, 12),
    ],
  },
  stoneWeight: { parts: () => [dome(0.032, 0.05, STONE, 0, 0, 0, 8)] },
  copperBit: { parts: () => [box(0.045, 0.02, 0.028, COPPER)], flat: true },
  // For those who eat together: the mat, one loaf, and the jar that they all drink from.
  mealMat: { parts: () => mat(0.42, 0.32, RED) },
  oneLoaf: { parts: () => [dome(0.036, 0.04, BREAD, 0, 0, 0, 8)] },
  dishOfOnions: {
    parts: () => [
      cylinder(0.04, 0.06, 0.018, PALE_CLAY, 0, 0, 0, 10),
      ...[-0.02, 0, 0.02].map((x) => placeShape(onion(x, -0.05, 0), 0, 0, 0)),
    ],
  },
  // The snake goddess who looks after the harvest, in a small shrine, with the first corn in front of her.
  renenutet: {
    parts: () => [
      box(0.36, 0.06, 0.26, "#e2cda3"),
      box(0.3, 0.4, 0.03, LINEN, 0, 0.06, -0.1),
      ...[-0.14, 0.14].map((x) => box(0.03, 0.4, 0.2, RED, x, 0.06, 0)),
      box(0.38, 0.05, 0.28, BLUE, 0, 0.46, 0),
      box(0.34, 0.03, 0.24, GOLD, 0, 0.51, 0),
      cylinder(0.075, 0.055, 0.05, GOLD, 0, 0.06, 0, 10),
      ball(0.055, GOLD, 0, 0.2, 0.01, 1, 1.6, 0.45),
      ball(0.026, GOLD, 0, 0.3, 0.02),
      cylinder(0.022, 0.022, 0.008, RED, 0, 0.335, 0.015, 9),
    ],
  },
  // For the quarrels in src/quarrels/: a basket whose loaves can fall out, onions on a mat, and a stone to throw.
  emptyMarketBasket: {
    parts: () => [
      cylinder(0.057, 0.08, 0.071, REED_DARK, 0, 0, 0, 10),
      cylinder(0.083, 0.085, 0.014, REED, 0, 0.066, 0, 10),
      cylinder(0.07, 0.07, 0.004, "#5a3a22", 0, 0.078, 0, 10),
    ],
  },
  thrownStone: { parts: () => [ball(0.026, "#8d8072", 0, 0, 0, 1, 0.8, 0.9)], flat: true },
  fig: {
    parts: () => [ball(0.022, "#5d3350", 0, 0, 0, 1, 0.95, 1), cone(0.008, 0.016, "#7d8a4a", 0, 0.015, 0, 6)],
  },
  // A god on his way through the town, behind a curtain. The two poles lie on the shoulders of whoever carries it.
  carriedShrine: {
    parts: () => [
      ...[-0.1, 0.1].map((x) => box(0.026, 0.026, 1.2, WOOD, x, -0.013, 0)),
      box(0.27, 0.03, 0.34, GOLD, 0, 0.013, 0),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.022, 0.26, 0.022, RED, x * 0.105, 0.043, z * 0.14))),
      box(0.18, 0.25, 0.25, LINEN, 0, 0.043, 0),
      ...[-0.06, 0, 0.06].map((z) => box(0.19, 0.25, 0.012, "#ded0ae", 0, 0.043, z)),
      box(0.26, 0.026, 0.33, BLUE, 0, 0.3, 0),
      box(0.29, 0.026, 0.36, GOLD, 0, 0.326, 0),
      cylinder(0.05, 0.05, 0.012, GOLD, 0, 0.36, 0, 12),
    ],
  },
  // A stall in the street that catches fire: its poles, its roof of matting, and what is left of both.
  stallPoles: { parts: () => stallPoles(WOOD) },
  burntPoles: { parts: () => stallPoles("#2b211b") },
  stallRoof: {
    parts: () => [
      box(0.96, 0.016, 0.52, "#d8bd80", 0, 0, 0),
      ...[-0.36, -0.12, 0.12, 0.36].map((x) => box(0.05, 0.02, 0.52, "#b8925a", x, 0, 0)),
    ],
  },
  burntRoof: {
    parts: () => [
      box(0.52, 0.016, 0.3, "#2f251e", -0.2, 0, -0.08),
      box(0.3, 0.014, 0.22, "#3d2f25", 0.24, 0, 0.1),
      ...[-0.4, -0.05, 0.3].map((x, i) => box(0.026, 0.022, 0.5 - i * 0.08, "#1f1814", x, 0, 0)),
    ],
  },
  ash: {
    parts: () => [
      ball(0.24, "#5d5249", 0, 0, 0, 1.5, 0.05, 0.9),
      ball(0.13, "#3a322c", 0.1, 0.004, 0.05, 1.4, 0.07, 1),
    ],
    flat: true,
  },
  torchInTheAir: {
    parts: () => [placeShape(enemyThings.torch.clone(), 0, 0.02, 0, 0, 0, Math.PI / 2)],
    flat: true,
  },
  torchPutOut: {
    parts: () => [
      placeShape(cylinder(0.01, 0.013, 0.3, WOOD, 0, -0.15, 0, 6), 0, 0.014, 0, 0, 0, Math.PI / 2),
      ball(0.028, "#2b211b", -0.16, 0.02, 0),
    ],
  },
  cudgelOnTheGround: {
    parts: () => [
      placeShape(cylinder(0.013, 0.009, 0.43, WOOD, 0, -0.215, 0, 7), 0, 0.012, 0, 0, 0, Math.PI / 2),
    ],
  },
  // A ring drawn in the dust for the wrestlers.
  wrestlingRing: {
    parts: () => [
      cylinder(0.62, 0.62, 0.012, "#e7cd97", 0, 0, 0, 24),
      cylinder(0.57, 0.57, 0.014, "#d9b87e", 0, 0, 0, 24),
    ],
    flat: true,
  },
};
