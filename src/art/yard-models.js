// What the stonecutters and the potter work with: a block and the rough lumps on it, clay, a wheel, and pots wet and fired.
import { blockInStack, IN_A_STACK, SMALL_BLOCK } from "./small-blocks.js";
import { BoxGeometry } from "three";
import { RED } from "./palette.js";
import { ball, cone, dome } from "./round-shapes.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

const WET = "#6f4f35";
const WOOD = "#7a4a26";

const potIn = (colour, rim) => ({
  parts: () => [
    cylinder(0.03, 0.055, 0.1, colour, 0, 0, 0, 9),
    cylinder(0.055, 0.028, 0.05, colour, 0, 0.1, 0, 9),
    cylinder(0.03, 0.042, 0.02, rim, 0, 0.15, 0, 9),
  ],
});

// A box whose corners have been knocked about, and which bulges in the middle of every face.
function brokenStone() {
  const shape = new BoxGeometry(1, 1, 1, 2, 2, 2);
  const spots = shape.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const [x, y, z] = [spots.getX(i), spots.getY(i), spots.getZ(i)];
    const chance = Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5) % 1;
    const corner = (Math.abs(x) + Math.abs(y) + Math.abs(z)) / 1.5;
    const far = 1.22 - corner * 0.2 - chance * 0.16;
    spots.setXYZ(i, x * far, y * far + 0.5, z * far);
  }
  return paint(shape, "#cfb384");
}

export const YARD_BUILDERS = {
  // Both are a unit big, so that they can be drawn as wide, high and deep as they are.
  smoothBlock: {
    parts: () => [box(1, 0.96, 1, "#e6d3ab"), box(0.985, 0.04, 0.985, "#f3e5c3", 0, 0.96, 0)],
  },
  // As big as a smooth block, but split into small ones that one man can carry.
  paleStack: {
    parts: () =>
      Array.from({ length: IN_A_STACK }, (_, i) => {
        const [x, y, z] = blockInStack(i);
        const [long, high, deep] = SMALL_BLOCK;
        return box(long, high, deep, i % 5 === 1 ? "#dcc79c" : i % 3 ? "#ead9b3" : "#e3cfa5", x, y, z);
      }),
  },
  stoneLump: { parts: () => [brokenStone()] },
  // A unit big and about their own middle, for the boats in hull-parts.js.
  boatPlank: { parts: () => [box(1, 1, 1, "#bd8c53", 0, -0.5, 0)] },
  darkPlank: { parts: () => [box(1, 1, 1, "#9a6a3a", 0, -0.5, 0)] },
  rolledSail: {
    parts: () => [
      placeShape(cylinder(0.035, 0.035, 1, "#f0e4c8", 0, -0.5, 0, 8), 0, 0, 0, 0, 0, Math.PI / 2),
      ...[-0.32, 0, 0.32].map((x) => box(0.018, 0.078, 0.078, "#a98a52", x, -0.039, 0)),
    ],
  },
  boatBlock: { parts: () => [box(0.09, 0.06, 0.34, "#7a5230")] },
  roller: {
    parts: () => [
      placeShape(cylinder(0.025, 0.025, 0.9, "#8d6236", 0, -0.45, 0, 7), 0, 0.02, 0, 0, 0, Math.PI / 2),
    ],
    flat: true,
  },
  // For the smiths.
  smithsShade: {
    parts: () => [
      ...[-1.1, 1.1].flatMap((x) =>
        [-0.62, -0.98].map((z) => box(0.035, z < -1 ? 0.78 : 0.86, 0.035, WOOD, x, 0, z)),
      ),
      placeShape(box(2.4, 0.03, 0.52, "#c4a468"), 0, 0.84, -0.8, 0.16),
      box(0.5, 0.16, 0.22, "#a87848", -0.6, 0, -0.8),
      cylinder(0.05, 0.09, 0.26, "#9e6450", 0.2, 0, -0.8, 8),
      dome(0.2, 0.16, "#2f2620", 0.75, 0, -0.8, 8),
    ],
  },
  coldHearth: {
    parts: () => [
      cylinder(0.25, 0.22, 0.07, "#8a5a3c", 0, 0, 0, 11),
      dome(0.19, 0.07, "#2a211c", 0, 0.05, 0, 9),
    ],
  },
  hearth: {
    parts: () => [
      cylinder(0.25, 0.22, 0.07, "#8a5a3c", 0, 0, 0, 11),
      dome(0.19, 0.07, "#d9501c", 0, 0.05, 0, 9),
      ...Array.from({ length: 9 }, (_, i) =>
        box(
          0.05,
          0.035,
          0.04,
          i % 3 ? "#3a2a22" : "#ff9a3c",
          Math.cos(i * 2.4) * (0.05 + i * 0.013),
          0.09 - i * 0.004,
          Math.sin(i * 2.4) * (0.05 + i * 0.013),
          i,
        ),
      ),
    ],
  },
  flame: {
    parts: () => [
      cone(0.035, 0.11, "#ff9a3c", 0, 0, 0, 5),
      cone(0.018, 0.075, "#ffe08a", 0, 0.004, 0.012, 5),
    ],
    flat: true,
  },
  bellows: {
    parts: () => [dome(0.07, 0.09, "#6b4a30", 0, 0, 0, 8), box(0.03, 0.02, 0.2, "#8a5a3c", 0, 0.01, -0.13)],
  },
  crucible: {
    parts: () => [
      cylinder(0.075, 0.05, 0.08, "#5a3d30", 0, 0, 0, 10),
      cylinder(0.06, 0.06, 0.012, "#2a1c16", 0, 0.072, 0, 10),
    ],
  },
  claySlab: {
    parts: () => [box(0.3, 0.05, 0.22, "#a5714a"), box(0.17, 0.006, 0.11, "#5f3f2c", 0, 0.049, 0)],
  },
  anvilStone: { parts: () => [cylinder(0.13, 0.17, 0.22, "#6f6a66", 0, 0, 0, 7)] },
  moltenMetal: {
    parts: () => [
      cylinder(0.064, 0.064, 0.01, "#ffa030", 0, 0.078, 0, 10),
      cylinder(0.042, 0.042, 0.01, "#ffe08a", 0, 0.081, 0, 10),
    ],
    flat: true,
  },
  hotLump: { parts: () => [box(1, 1, 1, "#ffa030"), box(0.7, 1.03, 0.7, "#ffe08a")], flat: true },
  goldLump: { parts: () => [box(1, 1, 1, "#e0a92e")] },
  copperLump: { parts: () => [box(1, 1, 1, "#b8622f")] },
  goodsMat: {
    parts: () => [
      box(0.86, 0.018, 0.56, "#c9ab6b", 0.05, 0, 0.12),
      box(0.05, 0.02, 0.56, RED, -0.3, 0, 0.12),
      box(0.05, 0.02, 0.56, RED, 0.4, 0, 0.12),
    ],
    flat: true,
  },
  goldPiece: {
    parts: () => [box(0.1, 0.035, 0.075, "#e0a92e"), box(0.085, 0.008, 0.06, "#f6cf62", 0, 0.034, 0)],
  },
  bowlPiece: {
    parts: () => [
      cylinder(0.08, 0.04, 0.05, "#c9743f", 0, 0, 0, 12),
      cylinder(0.066, 0.066, 0.008, "#7c3f20", 0, 0.045, 0, 12),
    ],
  },
  bareDoor: {
    parts: () => [
      box(0.44, 0.94, 0.045, "#7a4a26"),
      box(0.05, 0.7, 0.05, WOOD, -0.12, 0, -0.16),
      box(0.05, 0.7, 0.05, WOOD, 0.12, 0, -0.16),
    ],
  },
  doorPiece: {
    parts: () => [box(0.17, 0.195, 0.02, "#c9743f"), box(0.13, 0.15, 0.024, "#dc8f56", 0, 0.022, 0)],
  },
  // For the sawyers.
  roughLog: {
    parts: () => [
      placeShape(cylinder(0.075, 0.085, 0.95, "#6e4a2c", 0, -0.475, 0, 8), 0, 0, 0, 0, 0, Math.PI / 2),
      placeShape(cylinder(0.066, 0.066, 0.958, "#d9ae74", 0, -0.479, 0, 8), 0, 0, 0, 0, 0, Math.PI / 2),
    ],
  },
  sawPost: {
    parts: () => [
      box(0.07, 1.02, 0.07, WOOD),
      box(0.32, 0.05, 0.32, "#8d6236"),
      ...[0.14, 0.17, 0.2].map((y) => box(0.02, 0.018, 0.02, "#cdb380", 0, y, 0.05)),
    ],
  },
  lashing: {
    parts: () => [0, 0.022, 0.044].map((y) => box(0.24, 0.016, 0.27, "#cdb380", 0, y, 0)),
    flat: true,
  },
  // Boards are one wide, high and deep about their middle, and are stretched to size.
  freshBoard: { parts: () => [box(1, 1, 1, "#d9ae74", 0, -0.5, 0)] },
  // A part of a standing log, with bark in front, behind, and on one side of the outer ones.
  innerSlab: {
    parts: () => [
      box(1, 1, 0.9, "#d9ae74", 0, -0.5, 0),
      ...[-0.475, 0.475].map((z) => box(1, 1, 0.05, "#6e4a2c", 0, -0.5, z)),
    ],
  },
  outerSlab: {
    parts: () => [
      box(0.75, 1, 0.9, "#d9ae74", -0.125, -0.5, 0),
      box(0.25, 1, 0.9, "#6e4a2c", 0.375, -0.5, 0),
      ...[-0.475, 0.475].map((z) => box(1, 1, 0.05, "#6e4a2c", 0, -0.5, z)),
    ],
  },
  sawHorse: {
    parts: () =>
      [-0.24, 0.24].flatMap((x) => [
        box(0.05, 0.05, 0.26, WOOD, x, 0.13, 0),
        box(0.035, 0.14, 0.035, WOOD, x, 0, -0.09),
        box(0.035, 0.14, 0.035, WOOD, x, 0, 0.09),
      ]),
  },
  sawdust: {
    parts: () => [dome(0.16, 0.07, "#e6c48c", 0, 0, 0, 9), dome(0.09, 0.05, "#d9ae74", 0.13, 0, 0.05, 7)],
    flat: true,
  },
  wetPot: potIn(WET, "#7f5c40"),
  firedPot: potIn("#c06238", "#dd8a58"),
  clayHeap: { parts: () => [dome(0.16, 0.15, WET, 0, 0, 0, 8), ball(0.05, "#7f5c40", 0.15, 0.03, 0.07)] },
  potterWheel: {
    parts: () => [
      cylinder(0.07, 0.05, 0.06, "#8a6a48", 0, 0, 0, 9),
      cylinder(0.13, 0.13, 0.025, "#a98a62", 0, 0.06, 0, 14),
    ],
  },
  // The glow in the mouth of the kiln.
  kilnFire: {
    parts: () => [
      box(0.12, 0.1, 0.03, "#ff9a3c"),
      box(0.07, 0.07, 0.034, "#ffe08a"),
      box(0.2, 0.004, 0.12, "#f0a656", 0, 0.012, -0.07),
    ],
    flat: true,
  },
};
