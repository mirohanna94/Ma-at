// Models for the guilds' own work: somebody wrapped for burial, a coffin, herbs drying, a merchant's scales and a painted wall.
import { ball } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const WOOD = "#7a4a26";
const PALE_WOOD = "#a4693a";
const CLOTH = "#f7f0dc";
const CLOTH_SHADE = "#e2d6ba";
const RED = "#a63a24";
const BLUE = "#2f6690";
const GOLD = "#e2b544";

const lying = (radius, length, colour, x, y) =>
  placeShape(cylinder(radius, radius * 0.8, length, colour, 0, 0, 0, 8), x, y, 0, 0, 0, -Math.PI / 2);

export const GUILD_MODELS = {
  // A low table for the dead, with lion's feet.
  layingTable: {
    parts: () => [
      box(0.95, 0.04, 0.34, PALE_WOOD, 0, 0.2, 0),
      ...[-0.42, 0.42].flatMap((x) => [-0.13, 0.13].map((z) => box(0.05, 0.2, 0.05, WOOD, x, 0, z))),
    ],
  },
  // Wrapped in linen, with the bands across.
  wrapped: {
    parts: () => [
      lying(0.085, 0.62, CLOTH, -0.2, 0.09),
      ball(0.075, CLOTH, -0.27, 0.1, 0),
      box(0.07, 0.13, 0.09, CLOTH_SHADE, 0.42, 0.02, 0),
      ...[-0.1, 0.05, 0.2, 0.34].map((x) => box(0.02, 0.172, 0.176, CLOTH_SHADE, x, 0.005, 0)),
    ],
  },
  coffin: {
    parts: () => [
      box(0.86, 0.15, 0.27, "#d9b16a"),
      box(0.8, 0.06, 0.22, GOLD, 0, 0.15, 0),
      ball(0.085, GOLD, -0.35, 0.2, 0, 0.8),
      ...[-0.18, 0, 0.18, 0.34].map((x, i) => box(0.04, 0.062, 0.225, i % 2 ? RED : BLUE, x, 0.152, 0)),
      box(0.87, 0.03, 0.28, BLUE, 0, 0.09, 0),
    ],
  },
  herbRack: {
    parts: () => [
      ...[-0.5, 0.5].map((x) => box(0.035, 0.62, 0.035, WOOD, x)),
      box(1.08, 0.03, 0.03, PALE_WOOD, 0, 0.6, 0),
      ...[-0.38, -0.23, -0.08, 0.08, 0.23, 0.38].map((x, i) =>
        cylinder(0.06, 0.02, 0.19, ["#6d8441", "#93a552", "#a07a9c"][i % 3], x, 0.41, 0, 6),
      ),
    ],
  },
  scales: {
    parts: () => [
      box(0.24, 0.03, 0.16, WOOD),
      box(0.035, 0.62, 0.035, WOOD),
      box(0.66, 0.025, 0.025, PALE_WOOD, 0, 0.6, 0),
      ...[-0.3, 0.3].flatMap((x) => [
        box(0.006, 0.24, 0.006, CLOTH_SHADE, x, 0.36, 0.05),
        box(0.006, 0.24, 0.006, CLOTH_SHADE, x, 0.36, -0.05),
        cylinder(0.1, 0.07, 0.03, "#b87333", x, 0.34, 0, 8),
      ]),
      box(0.09, 0.04, 0.06, GOLD, -0.3, 0.37, 0),
    ],
  },
  // A temple relief on its own block: bare stone, and then drawn, painted and gilded.
  relief: {
    parts: () => [
      box(0.95, 0.75, 0.16, "#e6d3a8"),
      box(0.95, 0.05, 0.18, "#cdb98d", 0, 0.75, 0),
      ...figure("#c3a877"),
    ],
  },
  reliefPainted: {
    parts: () => [box(0.95, 0.75, 0.16, "#efe0b8"), box(0.95, 0.05, 0.18, BLUE, 0, 0.75, 0), ...figure()],
  },
  reliefGold: {
    parts: () => [
      box(0.95, 0.75, 0.16, "#efe0b8"),
      box(0.95, 0.05, 0.18, GOLD, 0, 0.75, 0),
      ...figure(null, GOLD),
    ],
  },
  // Lines that children have drawn in the sand.
  sandWriting: {
    parts: () => [
      box(0.5, 0.008, 0.36, "#e3c994"),
      ...[-0.1, 0, 0.1].flatMap((z) =>
        [-0.16, -0.05, 0.05, 0.16].map((x, i) =>
          box(0.05, 0.004, i % 2 ? 0.012 : 0.05, "#a8854f", x, 0.008, z),
        ),
      ),
    ],
    flat: true,
  },
};

// A god on a throne, and somebody in front of him with an offering.
function figure(one, gold) {
  const at = 0.085;
  const flat = (width, height, colour, x, y) => box(width, height, 0.012, one || colour, x, y, at);
  return [
    flat(0.16, 0.2, BLUE, 0.24, 0.08),
    flat(0.13, 0.2, gold || "#8a4a2a", 0.22, 0.28),
    flat(0.09, 0.09, gold || "#8a4a2a", 0.21, 0.5),
    flat(0.07, 0.09, gold || RED, 0.22, 0.59),
    flat(0.12, 0.22, CLOTH, -0.2, 0.08),
    flat(0.1, 0.18, "#8a4a2a", -0.2, 0.3),
    flat(0.2, 0.035, "#8a4a2a", -0.1, 0.4),
    flat(0.08, 0.09, "#2a1c12", -0.2, 0.5),
    flat(0.07, 0.07, gold || "#3f7a4a", 0, 0.43),
  ];
}
