// Models for making linen: flax in the field, sheaves, the pool it soaks in, looms and cloth on the grass.
import { ball, cone } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const GREEN = "#7d9a48";
const GREEN_DARK = "#66843c";
const BLUE = "#6f8fd0";
const STRAW = "#d9c98a";
const STRAW_DARK = "#bfa968";
const WOOD = "#7a4a26";
const CLOTH = "#f7f0dc";
const CLOTH_SHADE = "#e2d6ba";
const CORD = "#a5442c";

const STALKS = 12;
const stalkAt = (i) => [((i % 4) - 1.5) * 0.1 + (i % 3) * 0.012, (Math.floor(i / 4) - 1) * 0.1];

export const LINEN_BUILDERS = {
  flaxStanding: {
    parts: () =>
      Array.from({ length: STALKS }, (_, i) => {
        const [x, z] = stalkAt(i);
        const height = 0.34 + ((i * 5) % 4) * 0.025;
        return [
          box(0.014, height, 0.014, i % 2 ? GREEN : GREEN_DARK, x, 0, z),
          ball(0.026, i % 3 ? BLUE : "#8fa8dc", x, height + 0.01, z, 1, 0.7, 1),
        ];
      }).flat(),
  },
  flaxSheaf: {
    parts: () => [
      cone(0.09, 0.2, STRAW, 0, 0, 0, 7),
      placeShape(cone(0.1, 0.22, STRAW_DARK, 0, 0, 0, 7), 0, 0.33, 0, Math.PI),
      cylinder(0.04, 0.04, 0.03, CORD, 0, 0.13, 0, 7),
    ],
  },
  // Bundles held under water with stones.
  flaxPool: {
    parts: () => [
      box(1.05, 0.05, 0.62, "#8d6a44"),
      box(0.95, 0.02, 0.52, "#4f8f93", 0, 0.04, 0),
      ...[-0.3, 0, 0.3].map((x) => box(0.2, 0.03, 0.42, STRAW_DARK, x, 0.045, 0)),
      ...[-0.3, 0.02, 0.29].map((x, i) => box(0.12, 0.06, 0.11, "#a89a86", x, 0.065, (i - 1) * 0.1)),
    ],
  },
  // Pegged out on the ground, as in the model from Meketra's tomb.
  groundLoom: {
    parts: () => [
      ...[-0.42, 0.42].flatMap((x) => [-0.2, 0.2].map((z) => box(0.035, 0.12, 0.035, WOOD, x, 0, z))),
      ...[-0.42, 0.42].map((x) => box(0.035, 0.035, 0.46, WOOD, x, 0.08, 0)),
      box(0.42, 0.012, 0.34, CLOTH, -0.2, 0.09, 0),
      ...[-0.14, -0.07, 0, 0.07, 0.14].map((z) => box(0.4, 0.008, 0.012, STRAW, 0.21, 0.092, z)),
      box(0.025, 0.05, 0.42, "#a4693a", 0.12, 0.095, 0),
    ],
  },
  // A few sticks and some thread, for a child who wants to weave too.
  childsWeaving: {
    parts: () => [
      box(0.3, 0.02, 0.02, "#8d5a30", 0, 0, 0.11),
      box(0.3, 0.02, 0.02, "#8d5a30", 0, 0, -0.11),
      ...[-0.09, -0.045, 0, 0.045, 0.09].map((x) => box(0.008, 0.008, 0.22, "#f1e6c8", x, 0.018, 0)),
      box(0.2, 0.012, 0.09, "#e9dcba", 0, 0.02, 0.06),
    ],
  },
  standingLoom: {
    parts: () => [
      ...[-0.27, 0.27].map((x) => box(0.045, 0.78, 0.045, WOOD, x)),
      ...[0.08, 0.74].map((y) => box(0.62, 0.045, 0.045, WOOD, 0, y, 0)),
      box(0.42, 0.34, 0.016, CLOTH, 0, 0.12, 0),
      ...[-0.18, -0.09, 0, 0.09, 0.18].map((x) => box(0.012, 0.28, 0.01, STRAW, x, 0.46, 0)),
      box(0.5, 0.025, 0.05, "#a4693a", 0, 0.47, 0),
    ],
  },
  clothOnGrass: {
    parts: () => [box(1.15, 0.012, 0.24, CLOTH_SHADE), box(1.12, 0.006, 0.2, CLOTH, 0, 0.011, 0)],
    flat: true,
  },
};
