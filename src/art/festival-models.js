// What stands and lies about at the festival of drunkenness: lamps, a cup that has been dropped, a shawl, the door on which
// somebody is carried home, and the goddess in her shrine on two poles.
import { ball, GOLD } from "./city-parts.js";
import { BLUE, RED } from "./palette.js";
import { box, cylinder, placeShape } from "./shapes.js";

const CLAY = "#b8623c";
const WOOD = "#8a6238";
const LINEN = "#f3ead2";
const FACE = "#e7bb52";
const HAIR = "#26345c";

const lying = (shape, x, y, z) => placeShape(shape, x, y, z, Math.PI / 2);

export const FESTIVAL_MODELS = {
  clayLamp: {
    parts: () => [
      cylinder(0.05, 0.038, 0.012, CLAY, 0, 0, 0, 12),
      cylinder(0.03, 0.055, 0.03, CLAY, 0, 0.012, 0, 12),
      box(0.02, 0.014, 0.035, CLAY, 0, 0.026, 0.055),
    ],
  },
  // On its side, with its mouth along z.
  droppedCup: { parts: () => [lying(cylinder(0.016, 0.027, 0.045, CLAY, 0, -0.022, 0, 9), 0, 0.024, 0)] },
  // A thread of wine, one high, hanging down from where it is put.
  wineThread: { parts: () => [cylinder(0.004, 0.006, 1, "#7a1f2b", 0, -1, 0, 6)], flat: true },
  // Over somebody who is asleep on their back, with their feet towards z.
  shawl: {
    parts: () => [
      ball(0.13, LINEN, 0, 0.02, 0, 1, 0.75, 1.9),
      ball(0.1, "#e3d6b4", 0.03, 0.03, 0.1, 1.05, 0.9, 1.4),
      box(0.27, 0.006, 0.02, RED, 0, 0.004, 0.245),
    ],
  },
  houseDoor: {
    parts: () => [
      ...[-0.09, 0, 0.09].map((x) => box(0.086, 0.022, 0.86, WOOD, x, 0, 0)),
      ...[-0.3, 0.3].map((z) => box(0.28, 0.016, 0.05, "#6f4a28", 0, 0.02, z)),
    ],
  },
  // Hathor, with a cow's ears and the sun between her horns, in an open shrine. The poles lie along z.
  goddessInShrine: {
    parts: () => [
      ...[-0.11, 0.11].map((x) => lying(cylinder(0.012, 0.012, 1.5, GOLD, 0, -0.75, 0, 7), x, 0, 0)),
      box(0.36, 0.045, 0.36, RED, 0, 0.012, 0),
      box(0.32, 0.03, 0.32, GOLD, 0, 0.057, 0),
      ...[-0.145, 0.145].flatMap((x) =>
        [-0.145, 0.145].map((z) => cylinder(0.013, 0.013, 0.52, GOLD, x, 0.087, z, 7)),
      ),
      box(0.37, 0.035, 0.37, BLUE, 0, 0.607, 0),
      box(0.4, 0.03, 0.4, GOLD, 0, 0.642, 0),
      ...[-0.13, -0.045, 0.045, 0.13].map((x) => ball(0.02, RED, x, 0.685, 0.17)),
      // She stands in a long dress.
      cylinder(0.05, 0.043, 0.2, RED, 0, 0.087, 0, 12),
      cylinder(0.043, 0.06, 0.08, FACE, 0, 0.287, 0, 12),
      ...[-0.07, 0.07].map((x) => cylinder(0.012, 0.014, 0.17, FACE, x, 0.19, 0.005, 7)),
      ball(0.041, FACE, 0, 0.405, 0.008),
      ball(0.047, HAIR, 0, 0.413, -0.012, 1.1, 1, 0.9),
      ...[-0.04, 0.04].map((x) => box(0.02, 0.1, 0.03, HAIR, x, 0.325, 0.02)),
      ...[-0.062, 0.062].map((x) => ball(0.018, FACE, x, 0.41, 0.012, 1.3, 0.6, 0.5)),
      // The horns, and the sun between them.
      ...[-1, 1].flatMap((side) => [
        placeShape(
          cylinder(0.009, 0.007, 0.055, FACE, 0, 0, 0, 6),
          side * 0.012,
          0.452,
          0,
          0,
          0,
          side * -0.95,
        ),
        placeShape(cylinder(0.007, 0.003, 0.06, FACE, 0, 0, 0, 6), side * 0.055, 0.482, 0, 0, 0, side * 0.1),
      ]),
      lying(cylinder(0.033, 0.033, 0.012, "#c8452c", 0, -0.006, 0, 16), 0, 0.5, 0),
    ],
  },
};
