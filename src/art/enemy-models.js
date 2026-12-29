// What the enemies wear and carry, as the Egyptians painted them. It's drawn over the body of an ordinary man (src/movement/skeleton.js).
// Libyans wore long patterned cloaks open at the front, two feathers, a lock of hair at each side and a pointed beard. Men of Kush
// wore a feather, a red sash and a kilt of coloured leather. The men of the coast had a high crown of feathers and a ribbed corslet.
import { ConeGeometry, LatheGeometry, SphereGeometry, Vector2 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TAU } from "../lib/maths.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

const HAIR = "#17110f";
const WOOD = "#7a4a26";
const CLOAK = "#96281b";

function ball(width, height, depth, colour, x, y, z, around = 8, down = 6) {
  return placeShape(paint(new SphereGeometry(1, around, down).scale(width, height, depth), colour), x, y, z);
}

// The part of a cap that covers the crown, and the part that goes round the back and sides.
function hairShape(colour, bottom, flare) {
  const crown = new SphereGeometry(1, 12, 5, 0, TAU, 0, Math.PI * 0.4).scale(0.053, 0.068, 0.061);
  const back = new SphereGeometry(1, 10, 4, Math.PI - 0.3, Math.PI + 0.6, Math.PI * 0.4, Math.PI * bottom);
  back.scale(0.053 * flare, 0.068, 0.061 * flare);
  return [
    placeShape(paint(crown, colour), 0, 0.047, 0.004),
    placeShape(paint(back, colour), 0, 0.047, 0.004),
  ];
}

// A thin band of cloth or feathers that goes round somebody, open at the front if `open` is more than 0.
function wrapped(profile, colour, open = 0, sides = 14, depth = 0.8) {
  const points = profile.map(([radius, height]) => new Vector2(radius, height));
  const shape = new LatheGeometry(points, sides, open, TAU - open * 2).scale(1, 1, depth);
  return paint(shape, colour);
}
const feather = (x, z, height, colour, lean, turn = 0) =>
  mergeGeometries([
    placeShape(ball(0.021, height / 2, 0.007, colour, 0, height / 2, 0, 7, 6), x, 0.1, z, lean, turn, -x * 5),
    placeShape(
      ball(0.024, height / 7, 0.012, colour, 0, height * 0.95, 0.012, 6, 5),
      x,
      0.1,
      z,
      lean,
      turn,
      -x * 5,
    ),
  ]);

export const enemyClothes = {
  libyanHead: mergeGeometries([
    ...hairShape(HAIR, 0.22, 1.04),
    ball(0.014, 0.055, 0.016, HAIR, -0.052, 0.0, 0.016, 6, 6),
    ball(0.014, 0.055, 0.016, HAIR, 0.052, 0.0, 0.016, 6, 6),
    placeShape(paint(new ConeGeometry(0.017, 0.055, 5), HAIR), 0, -0.022, 0.042, Math.PI),
    cylinder(0.058, 0.057, 0.014, "#f0e4c4", 0, 0.076, 0.004, 12),
    feather(-0.024, 0.0, 0.21, "#fbf4e0", 0.14),
    feather(0.024, 0.0, 0.21, "#fbf4e0", 0.14),
  ]),
  libyanCloak: mergeGeometries([
    wrapped(
      [
        [0.036, 0.228],
        [0.105, 0.203],
        [0.118, 0.12],
        [0.112, 0.02],
        [0.13, -0.09],
        [0.146, -0.19],
      ],
      CLOAK,
      0.55,
    ),
    wrapped(
      [
        [0.147, -0.19],
        [0.143, -0.165],
      ],
      "#e9d5a0",
      0.55,
    ),
    wrapped(
      [
        [0.1395, -0.135],
        [0.1365, -0.115],
      ],
      "#27435a",
      0.55,
    ),
    wrapped(
      [
        [0.12, 0.09],
        [0.1195, 0.11],
      ],
      "#e9d5a0",
      0.55,
    ),
    wrapped(
      [
        [0.1165, 0.045],
        [0.118, 0.065],
      ],
      "#27435a",
      0.55,
    ),
  ]),
  libyanKilt: wrapped(
    [
      [0.082, -0.13],
      [0.074, -0.06],
      [0.066, 0.045],
    ],
    "#5a3420",
    0,
    12,
    0.84,
  ),
  kushHead: mergeGeometries([
    ...hairShape("#0e0a09", 0.16, 1),
    cylinder(0.058, 0.057, 0.018, "#d8341c", 0, 0.072, 0.004, 12),
    feather(0.0, -0.03, 0.23, "#e8481f", -0.12),
    ball(0.011, 0.014, 0.007, "#f0b93a", -0.053, 0.022, 0, 6, 5),
    ball(0.011, 0.014, 0.007, "#f0b93a", 0.053, 0.022, 0, 6, 5),
  ]),
  kushSash: mergeGeometries([
    placeShape(
      wrapped(
        [
          [0.094, -0.022],
          [0.097, 0.022],
        ],
        "#d8341c",
        0,
        14,
        0.7,
      ),
      0,
      0.105,
      0,
      0,
      0,
      0.72,
    ),
    cylinder(0.05, 0.068, 0.018, "#f0b93a", 0, 0.206, 0, 12),
  ]),
  kushKilt: mergeGeometries([
    wrapped(
      [
        [0.098, -0.135],
        [0.086, -0.07],
        [0.07, 0.03],
      ],
      "#e07b1e",
      0,
      12,
      0.84,
    ),
    wrapped(
      [
        [0.102, -0.135],
        [0.098, -0.105],
      ],
      "#7d1d10",
      0,
      12,
      0.84,
    ),
    wrapped(
      [
        [0.074, 0.022],
        [0.071, 0.05],
      ],
      "#7d1d10",
      0,
      12,
      0.84,
    ),
  ]),
  coastHead: mergeGeometries([
    ...hairShape(HAIR, 0.2, 1),
    cylinder(0.06, 0.059, 0.028, "#c79a3a", 0, 0.06, 0.004, 12),
    ...Array.from({ length: 14 }, (item, i) => {
      const angle = (i / 14) * TAU;
      const [x, z] = [Math.sin(angle) * 0.057, Math.cos(angle) * 0.06];
      return placeShape(
        box(0.02, 0.105, 0.007, i % 2 ? "#7b2f6d" : "#a34a8f"),
        x * 1.12,
        0.084,
        z * 1.12 + 0.004,
        0,
        angle,
      );
    }),
  ]),
  coastCorslet: mergeGeometries(
    [0.02, 0.055, 0.09, 0.125, 0.16].flatMap((y, i) => [
      wrapped(
        [
          [0.068 + i * 0.006, y - 0.018],
          [0.074 + i * 0.006, y],
          [0.07 + i * 0.006, y + 0.018],
        ],
        i % 2 ? "#c79a3a" : "#4c2f63",
        0,
        12,
        0.76,
      ),
    ]),
  ),
  coastKilt: mergeGeometries([
    wrapped(
      [
        [0.1, -0.14],
        [0.085, -0.07],
        [0.07, 0.045],
      ],
      "#5b3578",
      0,
      12,
      0.84,
    ),
    wrapped(
      [
        [0.104, -0.14],
        [0.099, -0.115],
      ],
      "#c79a3a",
      0,
      12,
      0.84,
    ),
    wrapped(
      [
        [0.093, -0.08],
        [0.0885, -0.065],
      ],
      "#c79a3a",
      0,
      12,
      0.84,
    ),
  ]),
};

export const enemyThings = {
  // What an enemy carries: a round shield, a torch, and the pole that they follow.
  roundShield: mergeGeometries([
    placeShape(cylinder(0.125, 0.125, 0.014, "#5b1a12", 0, -0.007, 0, 16), 0, 0, 0, Math.PI / 2),
    placeShape(cylinder(0.105, 0.105, 0.014, "#c23a22", 0, -0.007, 0, 16), 0, 0, 0.005, Math.PI / 2),
    ball(0.034, 0.034, 0.02, "#d9a441", 0, 0, 0.012, 9, 6),
  ]),
  torch: mergeGeometries([
    cylinder(0.01, 0.013, 0.3, WOOD, 0, -0.08, 0, 6),
    ball(0.026, 0.03, 0.026, "#3a241a", 0, 0.23, 0, 7, 5),
    placeShape(paint(new ConeGeometry(0.042, 0.15, 7), "#f07a1e"), 0, 0.31, 0),
    placeShape(paint(new ConeGeometry(0.022, 0.1, 6), "#ffd75a"), 0, 0.3, 0.012),
  ]),
  warPole: mergeGeometries([
    cylinder(0.011, 0.011, 1.3, WOOD, 0, -0.42, 0, 6),
    box(0.34, 0.24, 0.012, "#b3261a", 0.17, 0.6, 0),
    box(0.34, 0.035, 0.016, "#f0b93a", 0.17, 0.7, 0),
    ball(0.05, 0.035, 0.05, "#1d1512", 0, 0.88, 0, 8, 6),
  ]),
};
