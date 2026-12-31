// What stands along the roads that a pharaoh lays (src/roads/): the road itself, small forts, wells with a roof, and sphinxes.
import { ball, cone, dome } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";
import { BLUE, LIMESTONE, RED, SANDSTONE } from "./palette.js";

const WOOD = "#7a4a26";
const STONE = "#d9c08c";
const PALE = "#ead9b0";
const BRICK = "#cfa468";
const BRICK_TOP = "#e6c592";
const SKIN = "#c98a55";
const GOLD = "#e0ab35";

// They lie along z, and look towards +z.
const lion = () => [
  box(0.3, 0.13, 0.62, STONE, 0, 0, 0),
  box(0.26, 0.03, 0.58, PALE, 0, 0.13, 0),
  ball(0.1, PALE, 0, 0, 0, 0.95).scale(0.98, 1, 2.1).translate(0, 0.26, -0.1),
  ball(0.095, PALE, 0, 0.25, -0.2, 1),
  box(0.045, 0.045, 0.26, PALE, -0.075, 0.16, 0.16),
  box(0.045, 0.045, 0.26, PALE, 0.075, 0.16, 0.16),
  box(0.05, 0.08, 0.14, PALE, -0.1, 0.16, -0.17),
  box(0.05, 0.08, 0.14, PALE, 0.1, 0.16, -0.17),
];
const ram = () => [
  ...lion(),
  box(0.12, 0.17, 0.12, PALE, 0, 0.3, 0.07),
  box(0.1, 0.1, 0.17, PALE, 0, 0.38, 0.14),
  box(0.07, 0.06, 0.06, STONE, 0, 0.37, 0.24),
  ...[-1, 1].flatMap((side) => [
    placeShape(
      cylinder(0.05, 0.05, 0.035, "#b98d55", 0, 0, 0, 9),
      side * 0.075,
      0.41,
      0.09,
      0,
      0,
      Math.PI / 2,
    ),
    placeShape(cone(0.026, 0.09, "#b98d55", 0, 0, 0, 5), side * 0.09, 0.39, 0.13, 2.2, 0, 0),
  ]),
  // The pharaoh, standing between its front feet.
  box(0.05, 0.16, 0.04, LIMESTONE, 0, 0.13, 0.26),
  ball(0.026, LIMESTONE, 0, 0.31, 0.262, 1),
];
// The striped cloth that pharaohs wear, round a face, with a beard.
const pharaohHead = (skin, cloth, stripe) => [
  placeShape(cylinder(0.075, 0.125, 0.2, cloth, 0, 0, 0, 10), 0, 0.26, 0.03, 0.12),
  ball(0.092, cloth, 0, 0.45, 0.05, 0.85),
  ...[-1, 1].flatMap((side) => [
    box(0.05, 0.15, 0.05, cloth, side * 0.065, 0.24, 0.12),
    box(0.052, 0.018, 0.052, stripe, side * 0.065, 0.28, 0.12),
    box(0.052, 0.018, 0.052, stripe, side * 0.065, 0.33, 0.12),
  ]),
  placeShape(cylinder(0.094, 0.1, 0.022, stripe, 0, 0, 0, 10), 0, 0.455, 0.055, 0.12),
  ball(0.068, skin, 0, 0.405, 0.095, 1.15),
  box(0.022, 0.06, 0.022, stripe, 0, 0.29, 0.155),
];

const LINE = "#a5442c";
// The stone as it comes: a long block, and a higher one at the front where the head will be. The red lines are the carver's.
const roughStone = () => [
  box(0.33, 0.34, 0.68, "#cdb27d", 0, 0, 0),
  box(0.31, 0.012, 0.66, "#dcc594", 0, 0.335, 0),
  box(0.27, 0.22, 0.3, "#cdb27d", 0, 0.33, 0.12),
  box(0.25, 0.012, 0.28, "#dcc594", 0, 0.545, 0.12),
  ...[-1, 1].flatMap((side) => [
    box(0.004, 0.01, 0.66, LINE, side * 0.166, 0.14, 0),
    box(0.004, 0.33, 0.01, LINE, side * 0.166, 0.01, -0.12),
    box(0.004, 0.2, 0.01, LINE, side * 0.136, 0.34, 0.12),
  ]),
];

export const ROAD_MODELS = {
  sphinxRough: () => roughStone(),
  // The body is there, and the head is still a square lump.
  sphinxHalf: () => [
    ...lion(),
    box(0.27, 0.14, 0.3, "#d3b984", 0, 0.13, 0.15),
    box(0.2, 0.26, 0.24, "#d3b984", 0, 0.27, 0.12),
    box(0.004, 0.24, 0.008, LINE, 0.102, 0.28, 0.12),
    box(0.004, 0.24, 0.008, LINE, -0.102, 0.28, 0.12),
    box(0.204, 0.008, 0.004, LINE, 0, 0.4, 0.242),
  ],
  roadCleared: () => [
    box(1.14, 0.025, 0.5, "#c79f66", 0, -0.02, 0),
    ...[-1, 1].map((side) => box(1.1, 0.012, 0.012, "#8d6236", 0, 0.05, side * 0.27)),
    ...[-1, 1].flatMap((side) =>
      [-0.5, 0.5].map((x) => box(0.025, 0.13, 0.025, WOOD, x, -0.02, side * 0.27)),
    ),
  ],
  // Where a road is going to be, before there is any of it.
  roadStakes: () =>
    [-1, 1].flatMap((side) => [
      box(0.028, 0.42, 0.028, WOOD, 0, -0.02, side * 0.27),
      box(0.15, 0.09, 0.012, RED, 0.08, 0.29, side * 0.27),
    ]),
  // Where donkeys and people have walked over soft sand not long ago.
  freshTracks: () =>
    [-0.42, -0.27, -0.1, 0.04, 0.2, 0.37].flatMap((x, i) => [
      box(0.055, 0.012, 0.04, "#a77c4c", x, 0, i % 2 ? 0.075 : -0.06),
      box(0.05, 0.012, 0.035, "#b0854f", x + 0.05, 0, i % 2 ? -0.15 : 0.16),
    ]),
  roadFortBegun: () => [
    ...[-1, 1].flatMap((side) => [
      box(1.5, 0.17, 0.15, BRICK, 0, -0.03, side * 0.62),
      box(0.15, 0.17, 1.2, BRICK, side * 0.7, -0.03, 0),
      ...[-1, 1].map((end) => box(0.34, 0.24, 0.34, "#c99c60", side * 0.7, -0.03, end * 0.62)),
    ]),
    ...[-0.3, 0, 0.3].map((x) => box(0.24, 0.14, 0.18, BRICK_TOP, x, -0.03, -0.1)),
  ],
  roadLaid: () => [
    box(1.12, 0.06, 0.4, "#ddb87e", 0, -0.02, 0),
    ...[-1, 1].flatMap((side) =>
      [-0.42, -0.14, 0.14, 0.42].map((x, i) =>
        box(0.17, 0.07 + (i % 2) * 0.02, 0.07, i % 2 ? "#a98a62" : "#bb9d70", x, -0.01, side * 0.23, 0.1 * i),
      ),
    ),
  ],
  roadPaved: () => [
    box(1.1, 0.06, 0.62, "#e3cd9d", 0, -0.02, 0),
    ...[-0.36, 0, 0.36].flatMap((x, i) =>
      [-0.15, 0.15].map((z, j) => box(0.33, 0.012, 0.27, (i + j) % 2 ? "#eddcb4" : "#e6d2a6", x, 0.04, z)),
    ),
    ...[-1, 1].map((side) => box(1.1, 0.075, 0.04, "#cdb27d", 0, -0.02, side * 0.31)),
  ],
  roadBridge: () => [
    box(1.14, 0.05, 0.56, "#a87a48", 0, 0.06, 0),
    ...[-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48].map((x) => box(0.13, 0.02, 0.6, "#c2935a", x, 0.11, 0)),
    ...[-1, 1].flatMap((side) => [
      box(1.14, 0.03, 0.03, WOOD, 0, 0.29, side * 0.28),
      ...[-0.45, 0, 0.45].map((x) => box(0.05, 0.72, 0.05, WOOD, x, -0.42, side * 0.28)),
    ]),
  ],
  // Two towers of brick with a beam across, for the end of a street.
  roadGate: () => [
    ...[-1, 1].flatMap((side) => [
      box(0.42, 0.95, 0.4, BRICK, 0, -0.03, side * 0.56),
      box(0.48, 0.07, 0.46, BRICK_TOP, 0, 0.92, side * 0.56),
      box(0.03, 0.34, 0.16, RED, 0.215, 0.35, side * 0.56),
      box(0.03, 0.34, 0.16, RED, -0.215, 0.35, side * 0.56),
      cylinder(0.014, 0.014, 0.5, WOOD, 0, 0.98, side * 0.56, 5),
      box(0.2, 0.1, 0.012, side > 0 ? RED : BLUE, 0.11, 1.36, side * 0.56),
      box(0.16, 0.5, 1.1, BRICK, 0, -0.03, side * 1.28),
    ]),
    box(0.26, 0.09, 0.8, WOOD, 0, 0.72, 0),
    box(0.3, 0.04, 0.84, BRICK_TOP, 0, 0.8, 0),
  ],
  roadSand: () => [
    dome(0.42, 0.11, "#e9c78f", 0, -0.02, 0.05),
    dome(0.3, 0.09, "#e6c188", 0.33, -0.02, -0.12),
    dome(0.24, 0.08, "#ecd09c", -0.32, -0.02, 0.1),
  ],
  roadFort: () => [
    ...[-1, 1].flatMap((side) => [
      box(1.5, 0.44, 0.15, BRICK, 0, -0.03, side * 0.62),
      box(0.15, 0.44, 1.2, BRICK, side * 0.7, -0.03, 0),
      ...[-0.45, -0.15, 0.15, 0.45].map((x) => box(0.13, 0.1, 0.16, BRICK_TOP, x, 0.41, side * 0.62)),
      ...[-0.36, -0.12, 0.12, 0.36].map((z) => box(0.16, 0.1, 0.12, BRICK_TOP, side * 0.7, 0.41, z)),
      ...[-1, 1].flatMap((end) => [
        box(0.34, 0.72, 0.34, "#c99c60", side * 0.7, -0.03, end * 0.62),
        box(0.4, 0.08, 0.4, BRICK_TOP, side * 0.7, 0.69, end * 0.62),
      ]),
    ]),
    box(0.3, 0.34, 0.17, "#4a2c18", 0, -0.03, 0.62),
    box(0.62, 0.28, 0.4, "#c98f55", -0.2, -0.03, -0.3),
    cylinder(0.18, 0.16, 0.1, STONE, 0.32, -0.03, 0.05, 9),
    cylinder(0.11, 0.11, 0.02, "#2f5e66", 0.32, 0.065, 0.05, 9),
    cylinder(0.02, 0.02, 0.8, WOOD, 0.7, 0.75, 0.62, 5),
    box(0.3, 0.17, 0.02, RED, 0.86, 1.36, 0.62),
  ],
  roadWell: () => [
    cylinder(0.3, 0.27, 0.16, STONE, 0, -0.02, 0, 11),
    cylinder(0.2, 0.2, 0.02, "#2f5e66", 0, 0.135, 0, 11),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.045, 0.62, 0.045, WOOD, x * 0.46, -0.02, z * 0.4))),
    box(1.08, 0.05, 0.96, "#c9a24e", 0, 0.6, 0),
    ...[-0.36, -0.12, 0.12, 0.36].map((z) => box(1.1, 0.02, 0.04, "#8f7040", 0, 0.65, z)),
    box(0.9, 0.1, 0.12, SANDSTONE, 0, -0.02, 0.56),
    box(0.36, 0.09, 0.14, STONE, 0.66, -0.02, -0.1),
    box(0.3, 0.02, 0.09, "#2f5e66", 0.66, 0.06, -0.1),
  ],
  ramSphinx: () => ram(),
  pharaohSphinx: () => [...lion(), ...pharaohHead(PALE, PALE, "#cdb27d")],
  yourSphinx: () => [...lion(), ...pharaohHead(SKIN, BLUE, GOLD)],
  dogSphinx: () => [
    ...lion(),
    box(0.11, 0.14, 0.12, PALE, 0, 0.29, 0.07),
    box(0.06, 0.05, 0.15, PALE, 0, 0.33, 0.18),
    ...[-1, 1].map((side) => placeShape(cone(0.028, 0.1, "#b98d55", 0, 0, 0, 4), side * 0.04, 0.42, 0.06)),
    placeShape(cylinder(0.014, 0.022, 0.24, PALE, 0, 0, 0, 5), 0, 0.27, -0.33, -0.5),
  ],
};
export const ROAD_FLAT = ["roadLaid", "roadPaved", "roadSand", "roadCleared", "roadStakes", "freshTracks"];
