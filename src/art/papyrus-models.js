// Models for making papyrus: the reeds, cut bundles, sheets under stones, sheets in the sun, and finished rolls.
import { cone } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const STEM = "#5f8f3e";
const STEM_DARK = "#4d7a35";
const TUFT = "#9dbb55";
const WET_SHEET = "#cfc98c";
const SHEET = "#efe2b4";
const SHEET_EDGE = "#d8c68c";
const CORD = "#a5442c";
const WOOD = "#7a4a26";
const STONE = "#a89a86";

const STEMS = 9;
const stemAt = (i) => [Math.sin(i * 2.4) * (0.08 + i * 0.028), Math.cos(i * 2.4) * (0.06 + i * 0.022)];

// Lies on its side along x.
const roll = (x, y, z, length = 0.24, thick = 0.032) => [
  placeShape(cylinder(thick, thick, length, SHEET, 0, -length / 2, 0, 8), x, y, z, 0, 0, Math.PI / 2),
  placeShape(cylinder(thick * 1.1, thick * 1.1, 0.02, CORD, 0, 0, 0, 8), x, y, z, 0, 0, Math.PI / 2),
];

export const PAPYRUS_BUILDERS = {
  papyrusReeds: {
    parts: () =>
      Array.from({ length: STEMS }, (_, i) => {
        const [x, z] = stemAt(i);
        const height = 0.62 + ((i * 7) % 5) * 0.06;
        return [
          box(0.018, height, 0.018, i % 2 ? STEM : STEM_DARK, x, 0, z),
          // The tuft opens upwards like a feather duster.
          placeShape(cone(0.085, 0.13, TUFT, 0, 0, 0, 6), x, height + 0.12, z, Math.PI),
          box(0.05, 0.02, 0.05, "#c2cf7a", x, height + 0.11, z),
        ];
      }).flat(),
  },
  papyrusStubble: {
    parts: () =>
      Array.from({ length: STEMS }, (_, i) => {
        const [x, z] = stemAt(i);
        return box(0.02, 0.09 + (i % 3) * 0.02, 0.02, i % 2 ? "#8a9a4a" : STEM, x, 0, z);
      }),
    flat: true,
  },
  // A wide basket, and the stalks that stand in it, without their tufts.
  reedBasket: {
    parts: () => [
      cylinder(0.125, 0.095, 0.13, "#b98d4c", 0, 0, 0, 11),
      cylinder(0.132, 0.13, 0.022, "#8f6a35", 0, 0.12, 0, 11),
      cylinder(0.118, 0.118, 0.006, "#6d5028", 0, 0.139, 0, 11),
      ...[-1, 1].map((end) => box(0.03, 0.05, 0.07, "#8f6a35", end * 0.13, 0.12, 0)),
    ],
  },
  cutReeds: {
    parts: () =>
      Array.from({ length: 16 }, (_, i) => {
        const [x, z] = [Math.sin(i * 2.4) * (0.02 + i * 0.0055), Math.cos(i * 2.4) * (0.02 + i * 0.0055)];
        const tall = 0.36 + ((i * 5) % 7) * 0.016;
        const colour = [STEM, "#74a04a", STEM_DARK, "#8fb55a"][i % 4];
        return placeShape(box(0.026, tall, 0.026, colour), x, 0.02, z, z * 1.6, 0, -x * 1.6);
      }),
  },
  // Reed mats on poles, open on the side of the viewer.
  papyrusAwning: {
    parts: () => [
      ...[-1.15, 0, 1.15].flatMap((x) => [
        cylinder(0.028, 0.034, 0.98, WOOD, x, 0, -0.26, 7),
        cylinder(0.028, 0.034, 0.84, WOOD, x, 0, 0.3, 7),
      ]),
      ...[-0.9, -0.3, 0.3, 0.9].map((x, i) =>
        placeShape(box(0.62, 0.03, 0.78, i % 2 ? "#c9ad6a" : "#bd9f5b"), x, 0.9, 0.02, 0.22),
      ),
      ...[-0.75, -0.25, 0.25, 0.75].map((x, i) =>
        box(0.36, 0.26, 0.012, i % 2 ? SHEET : "#f6ecc8", x, 0.5, -0.27),
      ),
      box(2.3, 0.018, 0.018, CORD, 0, 0.77, -0.27),
      box(1.5, 0.02, 0.44, "#a98f52", -0.1, 0, 0.02),
    ],
  },
  papyrusBundle: {
    parts: () => [
      ...[-1, 0, 1].map((i) => box(0.56, 0.05, 0.05, i ? STEM : "#74a04a", 0, 0, i * 0.045)),
      box(0.5, 0.045, 0.08, STEM_DARK, 0, 0.045, 0),
      box(0.025, 0.105, 0.15, CORD, -0.15, -0.002, 0),
      box(0.025, 0.105, 0.15, CORD, 0.15, -0.002, 0),
    ],
  },
  // A low table with strips laid one way and then the other.
  papyrusTable: {
    parts: () => [
      box(0.56, 0.035, 0.36, WOOD, 0, 0.09, 0),
      ...[-0.24, 0.24].flatMap((x) => [-0.14, 0.14].map((z) => box(0.035, 0.09, 0.035, WOOD, x, 0, z))),
      ...[0, 1, 2, 3, 4, 5].map((i) =>
        box(0.4, 0.01, 0.036, i % 2 ? WET_SHEET : "#dcd79c", 0, 0.125, i * 0.046 - 0.115),
      ),
      ...[0, 1, 2, 3].map((i) =>
        box(0.036, 0.01, 0.27, i % 2 ? "#c4be7e" : "#e2ddaa", i * 0.046 - 0.19, 0.135, 0),
      ),
    ],
  },
  // Sheets between boards, with stones on top.
  papyrusPress: {
    parts: () => [
      box(0.4, 0.03, 0.32, WOOD),
      box(0.34, 0.05, 0.26, WET_SHEET, 0, 0.03, 0),
      box(0.4, 0.03, 0.32, "#8d5a30", 0, 0.08, 0),
      box(0.17, 0.12, 0.16, STONE, -0.08, 0.11, 0.02),
      box(0.13, 0.1, 0.14, "#968874", 0.1, 0.11, -0.03),
    ],
  },
  papyrusSheet: {
    parts: () => [
      box(0.3, 0.012, 0.22, SHEET_EDGE),
      box(0.27, 0.006, 0.19, SHEET, 0, 0.011, 0),
      ...[-0.06, 0, 0.06].map((z) => box(0.27, 0.003, 0.006, SHEET_EDGE, 0, 0.016, z)),
    ],
    flat: true,
  },
  // It split while it dried: one corner is gone, and there is a hole where a strip came loose.
  papyrusSheetTorn: {
    parts: () => [
      box(0.13, 0.01, 0.22, SHEET_EDGE, -0.085, 0, 0, 0.05),
      box(0.11, 0.006, 0.18, "#d9c98f", -0.085, 0.009, 0, 0.05),
      box(0.12, 0.01, 0.1, SHEET_EDGE, 0.07, 0, 0.055, -0.22),
      box(0.05, 0.01, 0.05, SHEET_EDGE, 0.12, 0, -0.075, 0.7),
    ],
    flat: true,
  },
  papyrusSheetWet: {
    parts: () => [
      box(0.3, 0.012, 0.22, "#aeb06c"),
      box(0.27, 0.006, 0.19, WET_SHEET, 0, 0.011, 0),
      ...[-0.06, 0, 0.06].map((z) => box(0.27, 0.003, 0.006, "#aeb06c", 0, 0.016, z)),
    ],
    flat: true,
  },
  papyrusRolls: {
    parts: () => [
      ...[-0.07, 0, 0.07].flatMap((z) => roll(0, 0.033, z)),
      ...[-0.035, 0.035].flatMap((z) => roll(0, 0.09, z)),
      ...roll(0, 0.147, 0),
    ],
  },
};
