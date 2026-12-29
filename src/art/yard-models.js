// What the stonecutters and the potter work with: a block and the rough lumps on it, clay, a wheel, and pots wet and fired.
import { BoxGeometry } from "three";
import { ball, dome } from "./round-shapes.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

const WET = "#6f4f35";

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
