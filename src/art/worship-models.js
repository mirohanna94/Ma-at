// What people bring to a god or to their dead, and the stone that a city puts up for the men who never came home.
import { ball, GOLD } from "./city-parts.js";
import { BLUE, RED } from "./palette.js";
import { cone, dome } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const PALE = "#e8dcc0";
const CUT = "#8f7a58";
const CLAY = "#a8603f";
const BREAD = "#c98d4a";
const LEAF = "#5f8a4a";
const PETAL = "#9fb8d8";
const PALE_LINEN = "#f7f0dc";

const jar = (x, y, z, size = 1) => [
  cylinder(0.022 * size, 0.045 * size, 0.09 * size, CLAY, x, y, z, 8),
  cylinder(0.045 * size, 0.022 * size, 0.045 * size, CLAY, x, y + 0.09 * size, z, 8),
  cylinder(0.024 * size, 0.024 * size, 0.02 * size, PALE, x, y + 0.135 * size, z, 8),
];
const lotus = (x, y, z, lean) => [
  placeShape(cylinder(0.005, 0.005, 0.16, LEAF, 0, 0, 0, 4), x, y, z, Math.PI / 2, 0, lean),
  placeShape(
    cone(0.024, 0.05, PETAL, 0, 0, 0, 6),
    x - Math.sin(lean) * 0.16,
    y,
    z + Math.cos(lean) * 0.16,
    1.4,
  ),
];

export const WORSHIP_MODELS = {
  offeringTable: {
    parts: () => [
      cylinder(0.05, 0.07, 0.2, PALE, 0, 0, 0, 9),
      box(0.42, 0.035, 0.26, PALE, 0, 0.2, 0),
      box(0.36, 0.008, 0.2, "#cdb98f", 0, 0.235, 0),
    ],
  },
  offerings: {
    parts: () => [
      ...[-0.13, -0.04, 0.05].map((x) => dome(0.04, 0.05, BREAD, x, 0, 0.05, 7)),
      ...[-0.09, 0.01].map((x) => dome(0.038, 0.05, "#d8a35c", x, 0.035, -0.02, 7)),
      ...jar(0.14, 0, 0.03, 0.9),
      ...jar(0.13, 0, -0.06, 0.8),
      ...lotus(-0.05, 0.08, -0.07, 0.2),
      ...lotus(0.02, 0.085, -0.06, -0.25),
    ],
  },
  incenseStand: {
    parts: () => [
      cylinder(0.035, 0.014, 0.24, "#c98a3d", 0, 0, 0, 8),
      cylinder(0.025, 0.05, 0.04, "#c98a3d", 0, 0.24, 0, 9),
      cylinder(0.036, 0.036, 0.006, "#e2582a", 0, 0.276, 0, 8),
    ],
  },
  breadAndBeer: {
    parts: () => [
      box(0.24, 0.012, 0.16, "#b98a4e"),
      ...[-0.07, 0.0].map((x) => dome(0.034, 0.042, BREAD, x, 0.01, 0.02, 7)),
      ...jar(0.075, 0.01, 0, 0.85),
    ],
  },
  lotusFlowers: {
    parts: () => [...lotus(0, 0.012, 0, 0.3), ...lotus(0.04, 0.014, 0, 0), ...lotus(0.07, 0.012, 0, -0.3)],
  },
};

// Rows of small men, each beside the marks of his name. There's no pharaoh on it, because he didn't put it up.
function memorial(rows, wide) {
  const high = 0.26 + rows * 0.13;
  const front = 0.056;
  const parts = [
    box(wide + 0.22, 0.07, 0.34, "#cbb48a", 0, 0, 0.04),
    box(wide, high, 0.11, PALE, 0, 0.07, 0),
    placeShape(
      cylinder(wide / 2, wide / 2, 0.11, PALE, 0, -0.055, 0, 20),
      0,
      0.07 + high,
      0,
      Math.PI / 2,
      0,
      0,
    ),
    // Osiris's two eyes watch over them, under the sun.
    ball(0.024, RED, 0, high + 0.07 + wide * 0.34, front, 1, 1, 0.3),
    ...[-1, 1].flatMap((side) => [
      box(0.07, 0.012, 0.008, BLUE, side * wide * 0.2, high + 0.13, front),
      ball(0.016, BLUE, side * wide * 0.2, high + 0.115, front, 1, 1, 0.3),
    ]),
    box(wide - 0.05, 0.01, 0.008, GOLD, 0, high + 0.07, front),
  ];
  const across = Math.floor((wide - 0.06) / 0.1);
  for (let row = 0; row < rows; row++) {
    const y = 0.13 + row * 0.13;
    parts.push(box(wide - 0.05, 0.006, 0.006, CUT, 0, y - 0.014, front));
    for (let i = 0; i < across; i++) {
      const x = (i - (across - 1) / 2) * 0.1;
      parts.push(
        box(0.022, 0.034, 0.008, PALE_LINEN, x - 0.022, y, front),
        box(0.02, 0.03, 0.008, "#9c5530", x - 0.022, y + 0.034, front),
        ball(0.011, "#5a2f1c", x - 0.022, y + 0.075, front, 1, 1.1, 0.4),
        ...[0, 1, 2].map((k) =>
          box(0.02 - ((i + k + row) % 3) * 0.004, 0.012, 0.006, CUT, x + 0.018, y + 0.01 + k * 0.024, front),
        ),
      );
    }
  }
  return parts;
}

// For a temple that was destroyed. Its front is cut into the stone, with one tower whole and the other broken off, over three
// lines of writing.
function stoneForATemple() {
  const [wide, high, front] = [0.5, 0.5, 0.058];
  const line = "#b08d58";
  // The two towers get narrower towards the top, so each is cut in rows. The right one stops halfway, with a ragged edge.
  const towers = [-1, 1].flatMap((side) =>
    Array.from({ length: side < 0 ? 7 : 4 }, (_, i) => {
      const broken = side > 0 && i === 3;
      const across = (0.135 - i * 0.006) * (broken ? 0.5 : 1);
      return box(
        across,
        0.03,
        0.012,
        side < 0 ? "#c4764a" : "#b98a63",
        side * 0.115 + (broken ? 0.03 : 0),
        0.33 + i * 0.03,
        front,
      );
    }),
  );
  return [
    box(wide + 0.2, 0.06, 0.32, "#cbb48a", 0, 0, 0.03),
    box(wide, high, 0.12, PALE, 0, 0.06, 0),
    placeShape(
      cylinder(wide / 2, wide / 2, 0.12, PALE, 0, -0.06, 0, 22),
      0,
      0.06 + high,
      0,
      Math.PI / 2,
      0,
      0,
    ),
    ball(0.034, GOLD, 0, high + 0.17, front, 1, 1, 0.3),
    ...[-1, 1].map((side) => box(0.11, 0.02, 0.01, BLUE, side * 0.095, high + 0.165, front)),
    ...towers,
    box(0.17, 0.02, 0.014, "#c4764a", -0.115, 0.54, front),
    box(0.1, 0.1, 0.012, "#6b3f26", 0, 0.33, front),
    box(wide - 0.06, 0.012, 0.012, line, 0, 0.312, front),
    // Two blocks that have fallen in front of the broken one.
    box(0.035, 0.022, 0.014, "#b98a63", 0.205, 0.326, front),
    ...[0, 1, 2].flatMap((row) => [
      box(wide - 0.06, 0.005, 0.006, line, 0, 0.106 + row * 0.064, front),
      ...Array.from({ length: 9 }, (_, i) =>
        box(
          0.016 + ((i * 5 + row * 3) % 4) * 0.005,
          0.016 + ((i * 7 + row) % 3) * 0.01,
          0.007,
          CUT,
          (i - 4) * 0.046,
          0.118 + row * 0.064,
          front,
        ),
      ),
    ]),
  ];
}
export const MEMORIAL_BUILDERS = {
  lossStone: stoneForATemple,
  memorialStone: () => memorial(3, 0.46),
  memorialStoneTall: () => memorial(5, 0.62),
};
