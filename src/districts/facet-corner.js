// What the people of a city love about their god, where everybody can see it. Three sides of Ptah so far (src/text/god-facets.js).
// `corner` stands beside the gate of his temple, and `token` is the same thing small, at the gates of the yards and at the market, so
// that it goes through the whole town. In houses of the city, with the front at +z.
import { ball, column, GOLD, GREEN, jar, LIMEWASH, sloping } from "../art/city-parts.js";
import { BLUE, RED } from "../art/palette.js";
import { box, cylinder, placeShape } from "../art/shapes.js";

const STONE = "#efe3c6";
const SKIN = "#4f7f6b"; // green, as he is always painted
const WHITE = "#f7f1e2";
const WOOD = "#7a4a2b";
const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();

// Ptah, wrapped in white, with a blue cap and his staff, in a house of his own.
const ptah = (x, z, size) => [
  box(0.42 * size, 0.07 * size, 0.36 * size, STONE, x, 0, z),
  box(0.4 * size, 0.62 * size, 0.04 * size, BLUE, x, 0.07 * size, z - 0.15 * size),
  ...[-1, 1].map((side) =>
    box(0.035 * size, 0.62 * size, 0.3 * size, GOLD, x + side * 0.19 * size, 0.07 * size, z),
  ),
  sloping(0.46 * size, 0.08 * size, 0.38 * size, -0.03 * size, GOLD, x, 0.69 * size, z),
  sloping(0.15 * size, 0.38 * size, 0.12 * size, 0.012 * size, WHITE, x, 0.07 * size, z - 0.02 * size),
  ball(0.055 * size, SKIN, x, 0.49 * size, z - 0.01 * size, 1, 1.15, 1),
  ball(0.06 * size, "#2f5da0", x, 0.52 * size, z - 0.025 * size, 1, 0.9, 1),
  box(0.02 * size, 0.42 * size, 0.02 * size, GOLD, x, 0.07 * size, z + 0.07 * size),
  box(0.09 * size, 0.05 * size, 0.04 * size, SKIN, x, 0.31 * size, z + 0.05 * size),
];

// An ear as they were carved for him: a rim, and the hollow painted dark.
const ear = (x, y, z, size, side, colour) => [
  ball(0.05 * size, colour, x, y, z, 0.62, 1.15, 0.36),
  ball(0.03 * size, "#7a3a2a", x + side * 0.006 * size, y + 0.004 * size, z + 0.011 * size, 0.6, 1.1, 0.35),
  ball(0.018 * size, colour, x - side * 0.012 * size, y - 0.045 * size, z + 0.006 * size, 1, 1, 0.5),
];
const earStone = (x, z, size) => [
  box(0.26 * size, 0.3 * size, 0.05 * size, STONE, x, 0, z),
  placeShape(
    cylinder(0.13 * size, 0.13 * size, 0.05 * size, STONE, 0, 0, 0, 14),
    x,
    0.3 * size,
    z - 0.025 * size,
    Math.PI / 2,
  ),
  ...[-1, 1].flatMap((side) =>
    ear(x + side * 0.06 * size, 0.23 * size, z + 0.025 * size, 1.05 * size, side, side > 0 ? BLUE : GREEN),
  ),
  box(0.2 * size, 0.018 * size, 0.056 * size, RED, x, 0.09 * size, z),
];

// The pillar with four shelves that means that something lasts.
const pillar = (x, z, size) => [
  box(0.24 * size, 0.06 * size, 0.24 * size, STONE, x, 0, z),
  cylinder(0.05 * size, 0.07 * size, 0.5 * size, GREEN, x, 0.06 * size, z, 9),
  ...count(4, (i) =>
    cylinder(
      0.095 * size,
      0.085 * size,
      0.035 * size,
      [BLUE, RED, GOLD, BLUE][i],
      x,
      (0.38 + i * 0.06) * size,
      z,
      10,
    ),
  ),
];
const feather = (x, y, z, size) => [
  box(0.05 * size, 0.24 * size, 0.012, LIMEWASH, x, y, z),
  ball(0.035 * size, LIMEWASH, x + 0.012 * size, y + 0.25 * size, z, 1, 1, 0.2),
  box(0.008 * size, 0.27 * size, 0.016, RED, x, y, z),
];

const chair = (x, z, y = 0) => [
  box(0.13, 0.02, 0.13, WOOD, x, y + 0.09, z),
  box(0.13, 0.15, 0.018, WOOD, x, y + 0.1, z - 0.06),
  ...[-1, 1].flatMap((i) => [-1, 1].map((j) => box(0.018, 0.09, 0.018, WOOD, x + i * 0.05, y, z + j * 0.05))),
];
const chest = (x, z, y = 0) => [
  box(0.18, 0.1, 0.12, "#a06a40", x, y, z),
  box(0.2, 0.025, 0.14, GOLD, x, y + 0.1, z),
  ...count(4, (i) => box(0.02, 0.07, 0.125, i % 2 ? BLUE : RED, x + (i - 1.5) * 0.045, y + 0.014, z)),
];

export const FACET_CORNERS = {
  // Whoever makes something shows it to him first.
  maker: {
    corner: () => [
      ...ptah(0, -0.18, 1),
      ...[-0.62, 0.62].flatMap((x) => [
        box(0.62, 0.1, 0.24, STONE, x, 0, -0.2),
        box(0.64, 0.018, 0.26, "#d6c39a", x, 0.1, -0.2),
      ]),
      ...chair(-0.82, -0.2, 0.118),
      ...chest(-0.5, -0.2, 0.118),
      ...count(3, (i) => jar(0.42 + i * 0.12, 0.118, -0.22 + (i % 2) * 0.05, 1.2 - i * 0.15)),
      box(0.12, 0.17, 0.09, "#efd9b0", 0.83, 0.118, -0.2),
      ball(0.045, "#efd9b0", 0.83, 0.32, -0.2),
    ],
    token: () => [
      box(0.17, 0.16, 0.17, STONE, 0, 0, 0),
      box(0.19, 0.025, 0.19, BLUE, 0, 0.16, 0),
      jar(-0.04, 0.185, 0, 1),
      box(0.018, 0.12, 0.018, WOOD, 0.045, 0.185, 0),
      box(0.07, 0.03, 0.03, "#c8743c", 0.045, 0.29, 0),
    ],
  },
  // Ears in the wall, for whoever has something to say and nobody to say it to.
  ears: {
    corner: () => [
      sloping(1.9, 0.52, 0.16, 0.02, STONE, 0, 0, -0.26),
      box(1.94, 0.035, 0.2, BLUE, 0, 0.52, -0.26),
      box(1.9, 0.025, 0.17, RED, 0, 0.05, -0.255),
      ...count(14, (i) => {
        const [column_, row] = [i % 7, Math.floor(i / 7)];
        return ear(
          (column_ - 3) * 0.25,
          0.2 + row * 0.19,
          -0.17 - row * 0.008,
          1.7,
          i % 2 ? 1 : -1,
          [BLUE, GREEN, "#c98a4a", RED][(i * 3) % 4],
        );
      }),
      ...[-1.12, 1.12].flatMap((x) => earStone(x, -0.1, 1.1)),
    ],
    token: () => earStone(0, 0, 0.95),
  },
  // Two people who can't agree come and say it again in front of him.
  truth: {
    corner: () => [
      box(1.5, 0.05, 0.5, STONE, 0, 0, -0.16),
      box(1.3, 0.05, 0.4, "#e2d2a8", 0, 0.05, -0.18),
      ...ptah(0, -0.18, 1.05).map((part) => part.translate(0, 0.1, 0)),
      ...pillar(-0.5, -0.18, 1).map((part) => part.translate(0, 0.1, 0)),
      box(0.2, 0.3, 0.2, BLUE, 0.5, 0.1, -0.18),
      ...feather(0.5, 0.4, -0.18, 1.3),
      ...column(-0.86, 0, -0.3, 0.55, 0.03),
      ...column(0.86, 0, -0.3, 0.55, 0.03),
    ],
    token: () => [...pillar(0, 0, 0.62), ...feather(0, 0.02, 0.09, 0.8)],
  },
};
