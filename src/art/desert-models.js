// What stands far out in the desert: wells, thorn trees, piles of stones that mark the way, and gardens round a spring.
import { ball, cone } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";
import { LIMESTONE, RED, SANDSTONE } from "./palette.js";

const WOOD = "#7a4a26";
const CLAY = "#b5634c";
const STONE = "#c9ab74";
const THORN = "#7d8f4a";
const LEAF = "#5d8a3f";

export const DESERT_MODELS = {
  roadShort: () => [box(1.14, 0.05, 0.24, "#e2bb7e", 0, -0.02, 0)],
  cairn: () => [
    box(0.17, 0.09, 0.15, "#a98a62", 0, -0.01, 0, 0.3),
    box(0.12, 0.08, 0.11, "#b99a6c", 0.01, 0.08, 0, 0.9),
    box(0.07, 0.08, 0.07, "#a98a62", 0, 0.16, 0, 0.2),
  ],
  well: () => [
    cylinder(0.27, 0.24, 0.15, STONE, 0, 0, 0, 10),
    cylinder(0.17, 0.17, 0.02, "#2f5e66", 0, 0.14, 0, 10),
    box(0.03, 0.5, 0.03, WOOD, 0.22),
    placeShape(box(0.5, 0.03, 0.03, WOOD), 0.05, 0.5, 0, 0, 0, 0.18),
  ],
  waterStore: () =>
    [0, 1, 2, 3, 4, 5, 6].map((i) =>
      cylinder(0.05, 0.08, 0.24, CLAY, (i % 4) * 0.17 - 0.25, -0.04, Math.floor(i / 4) * 0.16, 7),
    ),
  // The flat-topped tree of the dry valleys.
  acacia: () => [
    placeShape(cylinder(0.03, 0.05, 0.5, WOOD, 0, 0, 0, 5), 0, -0.02, 0, 0, 0, 0.12),
    placeShape(cylinder(0.02, 0.03, 0.34, WOOD, 0, 0, 0, 5), -0.05, 0.38, 0, 0.3, 0, 0.6),
    placeShape(cylinder(0.02, 0.03, 0.34, WOOD, 0, 0, 0, 5), -0.05, 0.38, 0, -0.3, 0, -0.5),
    ball(0.4, THORN, -0.02, 0.76, 0, 0.42),
    ball(0.26, "#8d9c55", 0.3, 0.7, 0.12, 0.42),
    ball(0.24, "#718544", -0.32, 0.71, -0.08, 0.42),
  ],
  // Rows of vegetables in little squares of wet earth, with a low wall to keep out the sand.
  garden: () => [
    box(1.3, 0.05, 0.9, "#6b4d2c", 0, -0.02, 0),
    ...[-0.45, 0, 0.45].flatMap((x) =>
      [-0.26, 0, 0.26].map((z) => box(0.36, 0.1, 0.16, z ? LEAF : "#7ba04a", x, 0.02, z)),
    ),
    box(1.4, 0.14, 0.05, STONE, 0, -0.02, -0.5),
    box(0.05, 0.14, 1, STONE, -0.7, -0.02, 0),
    box(0.05, 0.14, 1, STONE, 0.7, -0.02, 0),
  ],
  // A pen of thorn branches for goats and donkeys.
  pen: () =>
    [...Array(15)].map((item, i) => {
      const angle = 0.5 + (i / 15) * 5.5;
      return placeShape(
        box(0.24, 0.17, 0.05, i % 2 ? "#8d6f45" : "#9c7d50"),
        Math.sin(angle) * 0.6,
        -0.01,
        Math.cos(angle) * 0.5,
        0,
        angle,
        0.12,
      );
    }),
  desertShrine: () => [
    box(0.9, 0.08, 0.7, SANDSTONE, 0, -0.02, 0),
    box(0.62, 0.5, 0.46, LIMESTONE, 0, 0.06, -0.05),
    box(0.74, 0.08, 0.58, SANDSTONE, 0, 0.56, -0.05),
    box(0.18, 0.32, 0.03, "#4a2d1a", 0, 0.06, 0.185),
    box(0.28, 0.06, 0.05, RED, 0, 0.42, 0.19),
    cone(0.05, 0.12, "#f0b93a", 0.36, 0.06, 0.26, 5),
  ],
};

export const DESERT_FLAT = ["roadShort", "cairn", "garden"];
