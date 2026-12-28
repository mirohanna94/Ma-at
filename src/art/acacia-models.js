// Models for the acacia woods: stumps, young trees and logs. The grown tree is in desert-models.js.
import { ball } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const BARK = "#6b4526";
const CUT = "#d9a066";
const THORN = "#7d8f4a";

const log = (x, y, z, length = 0.5, thick = 0.04) => [
  placeShape(cylinder(thick, thick, length, BARK, 0, -length / 2, 0, 7), x, y, z, 0, 0, Math.PI / 2),
  placeShape(
    cylinder(thick * 0.8, thick * 0.8, length + 0.012, CUT, 0, -length / 2 - 0.006, 0, 7),
    x,
    y,
    z,
    0,
    0,
    Math.PI / 2,
  ),
];

// These stand on the land until something changes them (living-land.js).
export const WOOD_LAND = {
  stump: () => [
    cylinder(0.055, 0.075, 0.11, BARK, 0, -0.02, 0, 7),
    cylinder(0.05, 0.05, 0.012, CUT, 0, 0.09, 0, 7),
    box(0.06, 0.02, 0.03, CUT, 0.13, 0, 0.05, 0.6),
    box(0.04, 0.02, 0.03, CUT, -0.1, 0, 0.09, 1.4),
  ],
  // In a ring of earth that holds the water.
  youngAcacia: () => [
    cylinder(0.16, 0.18, 0.03, "#8a6238", 0, -0.01, 0, 9),
    cylinder(0.12, 0.12, 0.032, "#5d4327", 0, -0.01, 0, 9),
    cylinder(0.012, 0.018, 0.3, BARK, 0, 0, 0, 5),
    ball(0.1, THORN, 0, 0.33, 0, 0.6),
    ball(0.07, "#8d9c55", 0.05, 0.25, 0.03, 0.6),
  ],
};

export const ACACIA_BUILDERS = {
  acaciaLogs: {
    parts: () => [...log(0, 0.04, -0.045, 0.3), ...log(0, 0.04, 0.045, 0.3), ...log(0, 0.11, 0, 0.28)],
  },
  logHeap: {
    parts: () => [
      ...[-0.09, 0, 0.09].flatMap((z) => log(0, 0.04, z)),
      ...[-0.045, 0.045].flatMap((z) => log(0.02, 0.115, z)),
      ...log(-0.01, 0.19, 0),
    ],
  },
  fallenAcacia: {
    parts: () => [
      ...log(-0.15, 0.05, 0, 0.55),
      placeShape(ball(0.26, THORN, 0, 0, 0, 0.7), 0.32, 0.16, 0),
      placeShape(ball(0.17, "#8d9c55", 0, 0, 0, 0.7), 0.42, 0.12, 0.2),
      placeShape(ball(0.16, "#718544", 0, 0, 0, 0.7), 0.38, 0.12, -0.2),
    ],
  },
};
