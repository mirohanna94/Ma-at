// Models of the people, joint by joint, with their hair, clothes, tools and what they carry.
// Their build, kilts, hair and tools follow the painted workers in the Theban tombs.
import {
  Color,
  ConeGeometry,
  DodecahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { box, cylinder, material, paint, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import { TAU } from "../lib/maths.js";

const SKIN = "#9c5530";
const LINEN = "#f3ead6";
const LINEN_SHADE = "#dccfb2";
const HAIR = "#17110f";
const WOOD = "#7a4a26";
const COPPER = "#b06a3a";
const REED = "#b98a4e";
const REED_DARK = "#7d5630";
const STONE = "#e2cda3";

// Lengths between joints. src/movement/skeleton.js bends the limbs with the same numbers.
export const BONES = {
  thigh: 0.18,
  shin: 0.175,
  upperArm: 0.125,
  forearm: 0.12,
  hipWidth: 0.04,
  shoulderWidth: 0.09,
  shoulderHeight: 0.2,
  neckHeight: 0.258,
};

export const MOST_PEOPLE = 430; // joint by joint
export const MOST_FAR_PEOPLE = 3000;

const smoothMaterial = material("#ffffff", { vertexColors: true, flatShading: false });
const facetedMaterial = material("#ffffff", { vertexColors: true });

// A rounded shape turned around the upright line, from [radius, height] pairs.
function turned(profile, colour, sides = 9, depth = 1) {
  const points = profile.map(([radius, height]) => new Vector2(radius, height));
  return paint(new LatheGeometry(points, sides).scale(1, 1, depth), colour);
}

function ball(width, height, depth, colour, x, y, z, around = 8, down = 6) {
  return placeShape(paint(new SphereGeometry(1, around, down).scale(width, height, depth), colour), x, y, z);
}

function headShape() {
  const skull = new SphereGeometry(1, 12, 10);
  const position = skull.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const jaw = y < 0 ? 1 + y * 0.3 : 1;
    position.setXYZ(i, position.getX(i) * 0.046 * jaw, y * 0.061, position.getZ(i) * 0.054 * jaw);
  }
  skull.computeVertexNormals();
  return mergeGeometries([
    placeShape(paint(skull, SKIN), 0, 0.045, 0.006),
    placeShape(paint(new ConeGeometry(0.0095, 0.03, 4), SKIN), 0, 0.043, 0.06, -0.25),
    box(0.014, 0.0055, 0.006, "#2a1710", -0.018, 0.048, 0.0525),
    box(0.014, 0.0055, 0.006, "#2a1710", 0.018, 0.048, 0.0525),
    box(0.02, 0.004, 0.006, "#6b3019", 0, 0.016, 0.052),
    ball(0.008, 0.014, 0.01, SKIN, -0.046, 0.043, 0, 5, 4),
    ball(0.008, 0.014, 0.01, SKIN, 0.046, 0.043, 0, 5, 4),
  ]);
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

function bobShape() {
  const sides = [
    [0.047, -0.026],
    [0.061, -0.02],
    [0.06, 0.02],
    [0.052, 0.066],
    [0.038, 0.066],
    [0.038, -0.026],
    [0.047, -0.026],
  ].map(([radius, height]) => new Vector2(radius, height));
  const curtain = new LatheGeometry(sides, 12, Math.PI * 0.36, Math.PI * 1.28);
  return mergeGeometries([
    ...hairShape(HAIR, 0.2, 1),
    placeShape(paint(curtain, HAIR), 0, 0, 0),
    box(0.016, 0.092, 0.026, HAIR, -0.05, -0.026, 0.014),
    box(0.016, 0.092, 0.026, HAIR, 0.05, -0.026, 0.014),
    box(0.076, 0.014, 0.012, HAIR, 0, 0.063, 0.05),
  ]);
}

const partShapes = {
  torso: mergeGeometries([
    turned(
      [
        [0, -0.03],
        [0.058, -0.012],
        [0.06, 0.01],
        [0.055, 0.055],
        [0.07, 0.11],
        [0.084, 0.16],
        [0.084, 0.192],
        [0.062, 0.214],
        [0.028, 0.226],
        [0.024, 0.275],
      ],
      SKIN,
      12,
      0.66,
    ),
    ball(0.038, 0.024, 0.009, SKIN, -0.034, 0.165, 0.047),
    ball(0.038, 0.024, 0.009, SKIN, 0.034, 0.165, 0.047),
  ]),
  head: headShape(),
  upperArm: turned(
    [
      [0, -0.028],
      [0.024, -0.018],
      [0.029, 0.004],
      [0.024, 0.05],
      [0.019, 0.125],
    ],
    SKIN,
    7,
  ),
  forearm: mergeGeometries([
    turned(
      [
        [0.0, -0.016],
        [0.019, -0.004],
        [0.021, 0.03],
        [0.013, 0.112],
      ],
      SKIN,
      7,
    ),
    ball(0.016, 0.023, 0.019, SKIN, 0, 0.128, 0, 6, 5),
  ]),
  thigh: turned(
    [
      [0, -0.02],
      [0.04, 0.0],
      [0.042, 0.05],
      [0.028, 0.18],
    ],
    SKIN,
    8,
  ),
  shin: mergeGeometries([
    turned(
      [
        [0, -0.024],
        [0.026, -0.008],
        [0.029, 0.05],
        [0.016, 0.15],
        [0.018, 0.18],
      ],
      SKIN,
      7,
    ),
    box(0.036, 0.02, 0.085, SKIN, 0, 0.17, 0.024),
  ]),
  kilt: mergeGeometries([
    turned(
      [
        [0.08, -0.15],
        [0.076, -0.09],
        [0.068, 0],
        [0.06, 0.04],
        [0.056, 0.045],
      ],
      LINEN,
      12,
      0.82,
    ),
    turned(
      [
        [0.063, 0.028],
        [0.0625, 0.047],
      ],
      LINEN_SHADE,
      12,
      0.84,
    ),
    placeShape(box(0.05, 0.17, 0.01, LINEN_SHADE), 0, -0.13, 0.066, -0.09),
  ]),
  // For people who kneel or sit.
  seat: mergeGeometries([
    turned(
      [
        [0, -0.058],
        [0.05, -0.048],
        [0.071, -0.012],
        [0.069, 0.02],
        [0.0635, 0.04],
      ],
      LINEN,
      12,
      0.86,
    ),
    turned(
      [
        [0.066, 0.03],
        [0.064, 0.048],
      ],
      LINEN_SHADE,
      12,
      0.86,
    ),
  ]),
  // Linen that follows each thigh.
  lap: turned(
    [
      [0, -0.03],
      [0.05, -0.01],
      [0.05, 0.05],
      [0.041, 0.145],
      [0.03, 0.146],
    ],
    LINEN,
    8,
  ),
  shortHair: mergeGeometries(hairShape(HAIR, 0.22, 1)),
  bobbedHair: bobShape(),
  // Children had shaved heads, with one lock of hair on the side.
  sidelock: mergeGeometries([
    ball(0.02, 0.018, 0.024, HAIR, -0.038, 0.082, -0.006, 7, 5),
    ball(0.012, 0.045, 0.014, HAIR, -0.054, 0.04, -0.008, 7, 5),
    ball(0.01, 0.014, 0.014, HAIR, -0.056, -0.004, 0, 6, 4),
  ]),
  headcloth: mergeGeometries([
    ...hairShape(LINEN, 0.24, 1.02),
    placeShape(box(0.05, 0.06, 0.014, LINEN_SHADE), 0, -0.025, -0.052, 0.2),
  ]),
};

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

// The enemies, as the Egyptians painted them. Libyans wore long patterned cloaks open at the front, two feathers, a lock
// of hair at each side and a pointed beard. Men of Kush wore a feather, a red sash and a kilt of coloured leather. The
// men of the coast had a high crown of feathers and a ribbed corslet.
const CLOAK = "#96281b";
const enemyShapes = {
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
Object.assign(partShapes, enemyShapes);

// How many of each part one person can need.
const PART_COPIES = { upperArm: 2, forearm: 2, thigh: 2, shin: 2, lap: 2 };
const LINEN_PARTS = ["kilt", "seat", "lap"];
const PLAIN_PARTS = ["shortHair", "bobbedHair", "headcloth", "sidelock", ...Object.keys(enemyShapes)];

function roundedShield(width, height, depth, colour, z) {
  return mergeGeometries([
    box(width, height - width / 2, depth, colour, 0, -height / 2, z),
    placeShape(
      paint(cylinder(width / 2, width / 2, depth, colour, 0, -depth / 2, 0, 14).rotateX(Math.PI / 2), colour),
      0,
      height / 2 - width / 2,
      z,
    ),
  ]);
}

function basketShape(filling) {
  return mergeGeometries([
    turned(
      [
        [0, 0],
        [0.05, 0],
        [0.075, 0.05],
        [0.08, 0.09],
        [0.07, 0.09],
      ],
      REED,
      10,
    ),
    placeShape(paint(new TorusGeometry(0.078, 0.007, 4, 12), REED_DARK), 0, 0.088, 0, Math.PI / 2),
    ball(0.072, 0.035, 0.072, filling, 0, 0.085, 0),
  ]);
}

// Cut stalks tied in the middle, ears to the front, fanning out at both ends.
function sheafShape() {
  const stalks = [];
  for (let i = 0; i < 14; i++) {
    const around = i * 2.4;
    const out = 0.012 * Math.sqrt(i);
    const x = Math.cos(around) * out;
    const y = Math.sin(around) * out;
    const stalk = cylinder(0.006, 0.006, 0.36, i % 3 ? "#d9ad4a" : "#c4953a", 0, -0.18, 0, 4);
    const ear = cylinder(0.011, 0.005, 0.07, "#ecc968", 0, 0.16, 0, 5);
    stalks.push(placeShape(mergeGeometries([stalk, ear]), x, y, 0, Math.PI / 2 - y * 4, 0, -x * 4));
  }
  stalks.push(placeShape(cylinder(0.05, 0.05, 0.022, REED_DARK, 0, -0.011, 0, 9), 0, 0, 0, Math.PI / 2));
  return mergeGeometries(stalks);
}

// Tools lie along the upright line, with the hand at 0 and the working end up.
const toolShapes = {
  hoe: mergeGeometries([
    cylinder(0.0095, 0.0095, 0.42, WOOD, 0, -0.09, 0, 6),
    placeShape(box(0.075, 0.17, 0.014, "#8d6236"), 0, 0.335, 0, Math.PI - 0.75),
    placeShape(box(0.075, 0.04, 0.016, "#5a3c20"), 0, 0.236, 0.108, Math.PI - 0.75),
    placeShape(cylinder(0.005, 0.005, 0.11, "#cdb380", 0, 0, 0, 4), 0, 0.2, 0.005, 0.75),
  ]),
  sickle: mergeGeometries([
    cylinder(0.01, 0.01, 0.1, WOOD, 0, -0.04, 0, 6),
    placeShape(
      paint(new TorusGeometry(0.075, 0.009, 4, 10, Math.PI * 0.95), WOOD),
      0,
      0.13,
      0.0,
      0,
      Math.PI / 2,
      -Math.PI / 2,
    ),
  ]),
  maul: mergeGeometries([
    cylinder(0.011, 0.011, 0.29, WOOD, 0, -0.09, 0, 6),
    placeShape(paint(new DodecahedronGeometry(0.047), "#6a625b"), 0, 0.22, 0),
  ]),
  axe: mergeGeometries([
    cylinder(0.01, 0.01, 0.36, WOOD, 0, -0.09, 0, 6),
    box(0.016, 0.09, 0.085, COPPER, 0, 0.19, 0.045),
  ]),
  // Held out to the soldier who collects them.
  copperPlate: mergeGeometries([
    cylinder(0.1, 0.06, 0.022, COPPER, 0, 0, 0, 14),
    cylinder(0.082, 0.082, 0.004, "#e08e55", 0, 0.021, 0, 14),
  ]),
  copperMirror: mergeGeometries([
    cylinder(0.011, 0.011, 0.12, "#6b4423", 0, -0.04, 0, 6),
    placeShape(cylinder(0.075, 0.075, 0.012, "#e08e55", 0, 0, 0, 14), 0, 0.15, -0.006, Math.PI / 2),
  ]),
  mallet: mergeGeometries([
    cylinder(0.01, 0.01, 0.09, WOOD, 0, -0.03, 0, 6),
    cylinder(0.024, 0.036, 0.09, "#8d6236", 0, 0.05, 0, 9),
  ]),
  chisel: cylinder(0.009, 0.007, 0.13, COPPER, 0, -0.045, 0, 6),
  spear: mergeGeometries([
    cylinder(0.0085, 0.0085, 0.92, WOOD, 0, -0.4, 0, 6),
    placeShape(paint(new ConeGeometry(0.022, 0.11, 4), COPPER), 0, 0.57, 0),
  ]),
  // Two curved arms and the string, held upright.
  bow: mergeGeometries([
    ...[-1, 1].flatMap((end) => [
      placeShape(cylinder(0.009, 0.009, 0.17, WOOD, 0, -0.085, 0, 5), 0, end * 0.08, -0.008, end * -0.12),
      placeShape(cylinder(0.008, 0.008, 0.17, WOOD, 0, -0.085, 0, 5), 0, end * 0.235, -0.045, end * -0.38),
    ]),
    cylinder(0.0025, 0.0025, 0.62, "#e8dcc0", 0, -0.31, -0.08, 3),
  ]),
  shield: mergeGeometries([
    roundedShield(0.23, 0.37, 0.016, "#5b3a22", 0),
    roundedShield(0.205, 0.345, 0.016, "#eadcc0", 0.006),
    placeShape(cylinder(0.045, 0.045, 0.02, "#7a4526", 0, -0.01, 0, 7), 0.035, 0.04, 0.006, Math.PI / 2),
    placeShape(cylinder(0.032, 0.032, 0.02, "#7a4526", 0, -0.01, 0, 7), -0.05, -0.07, 0.006, Math.PI / 2),
    placeShape(cylinder(0.028, 0.028, 0.02, "#7a4526", 0, -0.01, 0, 7), 0.05, -0.12, 0.006, Math.PI / 2),
  ]),
  // What an enemy carries: a round shield, a torch, and the pole that they follow.
  roundShield: mergeGeometries([
    placeShape(cylinder(0.125, 0.125, 0.014, "#5b1a12", 0, -0.007, 0, 16), 0, 0, 0, Math.PI / 2),
    placeShape(cylinder(0.105, 0.105, 0.014, "#c23a22", 0, -0.007, 0, 16), 0, 0, 0.005, Math.PI / 2),
    ball(0.034, 0.034, 0.02, "#d9a441", 0, 0, 0.012, 9, 6),
  ]),
  // A long blade with a round pommel, from over the sea.
  sword: mergeGeometries([
    cylinder(0.012, 0.012, 0.09, "#5a3c20", 0, -0.045, 0, 6),
    box(0.075, 0.016, 0.024, "#d9a441", 0, 0.045, 0),
    placeShape(box(0.034, 0.36, 0.009, "#e8b36a"), 0, 0.06, 0),
    placeShape(paint(new ConeGeometry(0.024, 0.09, 4), "#e8b36a"), 0, 0.46, 0, 0, Math.PI / 4),
    ball(0.02, 0.02, 0.02, "#d9a441", 0, -0.055, 0, 7, 5),
  ]),
  club: mergeGeometries([
    cylinder(0.018, 0.011, 0.34, "#4a2f1b", 0, -0.08, 0, 7),
    ball(0.046, 0.062, 0.046, "#3a2416", 0, 0.28, 0, 8, 6),
  ]),
  arrow: mergeGeometries([
    cylinder(0.006, 0.006, 0.36, "#c9a873", 0, -0.18, 0, 4),
    placeShape(paint(new ConeGeometry(0.014, 0.06, 4), COPPER), 0, 0.2, 0),
    box(0.034, 0.075, 0.004, "#f4ead2", 0, -0.17, 0),
    box(0.004, 0.075, 0.034, "#f4ead2", 0, -0.17, 0),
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
  basket: basketShape("#8a5a34"),
  fruitBasket: basketShape("#4b2a4a"),
  breadBasket: basketShape("#d9a65c"),
  carriedJar: mergeGeometries([
    cylinder(0.07, 0.025, 0.17, "#c77a55", 0, 0, 0, 9),
    cylinder(0.03, 0.07, 0.05, "#c77a55", 0, 0.17, 0, 9),
    ball(0.036, 0.026, 0.036, "#8a7358", 0, 0.225, 0, 7, 5),
  ]),
  seedBag: mergeGeometries([
    ball(0.05, 0.055, 0.035, LINEN_SHADE, 0, 0, 0),
    placeShape(box(0.012, 0.25, 0.006, LINEN_SHADE), 0.03, 0.02, -0.02, 0, 0, 0.55),
  ]),
  sheaf: sheafShape(),
  carriedStone: box(0.13, 0.1, 0.21, STONE, 0, 0, 0),
  waterYoke: mergeGeometries([
    placeShape(cylinder(0.009, 0.009, 0.5, WOOD, 0, -0.25, 0, 5), 0, 0, 0, 0, 0, Math.PI / 2),
    ...[-0.23, 0.23].flatMap((x) => [
      cylinder(0.003, 0.003, 0.16, "#cdb380", x, -0.16, 0, 4),
      ball(0.048, 0.062, 0.048, "#9e6450", x, -0.2, 0, 7, 5),
      cylinder(0.026, 0.022, 0.03, "#c77a55", x, -0.15, 0, 7),
    ]),
  ]),
  plank: box(0.055, 0.022, 0.72, "#b98a55", 0, 0, 0),
  stick: cylinder(0.007, 0.008, 0.66, WOOD, 0, -0.38, 0, 5),
  winnowFan: box(0.07, 0.17, 0.02, "#8d6236", 0, 0.02, 0),
  scroll: box(0.13, 0.008, 0.09, "#efe0b4", 0, 0, 0),
  // Things that stay on the ground in front of the person using them.
  workedStone: mergeGeometries([
    box(0.28, 0.2, 0.2, STONE, 0, 0, 0),
    box(0.05, 0.025, 0.04, "#cbb287", 0.12, 0, -0.17, 0.5),
    box(0.035, 0.02, 0.045, "#cbb287", -0.09, 0, -0.16, 0.9),
  ]),
  grindstone: mergeGeometries([
    placeShape(box(0.12, 0.05, 0.26, "#a89a88"), 0, 0.0, 0, 0.14),
    placeShape(cylinder(0.018, 0.018, 0.13, "#8d8072", 0, -0.065, 0, 7), 0, 0.075, -0.02, 0, 0, Math.PI / 2),
  ]),
};

const FACETED_TOOLS = ["maul", "carriedStone", "workedStone", "hoe"];

export const parts = {};
export const tools = {};
export let farPeople;

// One whole person in a few plain shapes, in the middle of a step.
function farPersonShape() {
  return mergeGeometries([
    placeShape(box(0.05, 0.36, 0.055, SKIN), -0.04, 0, 0.07, -0.19),
    placeShape(box(0.05, 0.36, 0.055, SKIN), 0.04, 0, -0.07, 0.19),
    cylinder(0.085, 0.1, 0.2, LINEN, 0, 0.2, 0, 6),
    box(0.17, 0.2, 0.1, SKIN, 0, 0.38, 0),
    placeShape(box(0.045, 0.25, 0.05, SKIN), -0.11, 0.33, 0.03, -0.25),
    placeShape(box(0.045, 0.25, 0.05, SKIN), 0.11, 0.33, 0.03, -0.25),
    box(0.095, 0.1, 0.1, SKIN, 0, 0.59, 0.01),
    box(0.12, 0.065, 0.12, HAIR, 0, 0.66, -0.015),
  ]);
}

function addPeopleCopies(shape, look, copiesEach) {
  const copies = new InstancedMesh(shape, look, MOST_PEOPLE * copiesEach);
  copies.castShadow = true;
  copies.frustumCulled = false;
  copies.count = 0;
  world.add(copies);
  return copies;
}

export function buildPeople() {
  farPeople = new InstancedMesh(farPersonShape(), facetedMaterial, MOST_FAR_PEOPLE);
  farPeople.castShadow = true;
  farPeople.frustumCulled = false;
  farPeople.count = 0;
  world.add(farPeople);
  const colour = new Color();
  for (const name in partShapes) {
    const each = PART_COPIES[name] || 1;
    parts[name] = addPeopleCopies(partShapes[name], smoothMaterial, each);
    if (PLAIN_PARTS.includes(name)) {
      continue;
    }
    for (let i = 0; i < MOST_PEOPLE * each; i++) {
      const shade = (Math.floor(i / each) * 0.618) % 1;
      if (LINEN_PARTS.includes(name)) {
        colour.setHSL(0.11, 0.3, 0.84 + 0.16 * shade);
      } else {
        colour.setHSL(0.06, 0.2, 0.74 + 0.26 * shade);
      }
      parts[name].setColorAt(i, colour);
    }
  }
  for (const name in toolShapes) {
    tools[name] = addPeopleCopies(
      toolShapes[name],
      FACETED_TOOLS.includes(name) ? facetedMaterial : smoothMaterial,
      1,
    );
  }
}
