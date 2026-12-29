// The animals of the farms, each looking along the x axis. Their build follows the cattle, donkeys and goats in the
// painted tombs and in the wooden cattle stable of Meketre: long-horned lean cattle, small grey donkeys, spotted goats.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const HORN = "#d8cbb0";
const HOOF = "#2f2520";
const DARK = "#1d1613";

// A rounded shape through a row of rings. Each ring is [x, y, z, half its height, half its width].
function body(rings, colour, { sides = 8, spots = null, below = null } = {}) {
  const places = [];
  const colours = [];
  const base = new Color(colour);
  const spot = spots && new Color(spots);
  const under = below && new Color(below);
  const points = rings.map(([x, y, z, tall, wide], i) => {
    const before = rings[Math.max(0, i - 1)];
    const after = rings[Math.min(rings.length - 1, i + 1)];
    const slope = Math.atan2(after[1] - before[1], after[0] - before[0]);
    return Array.from({ length: sides }, (_, k) => {
      const angle = (k / sides) * Math.PI * 2;
      const up = Math.cos(angle) * tall;
      return [x - Math.sin(slope) * up, y + Math.cos(slope) * up, z + Math.sin(angle) * wide];
    });
  });
  const face = (a, b, c, tint) => {
    places.push(...a, ...c, ...b);
    for (let i = 0; i < 3; i++) {
      colours.push(tint.r, tint.g, tint.b);
    }
  };
  for (let i = 0; i < points.length - 1; i++) {
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides;
      const onBack = Math.cos(((k + 0.5) / sides) * Math.PI * 2);
      const patchy = i > rings.length / 2;
      const tint = under && onBack < -0.6 ? under : spot && patchy ? spot : base;
      face(points[i][k], points[i + 1][next], points[i][next], tint);
      face(points[i][k], points[i + 1][k], points[i + 1][next], tint);
    }
  }
  const close = (ring, turned) => {
    for (let k = 1; k < sides - 1; k++) {
      face(ring[0], ring[turned ? k + 1 : k], ring[turned ? k : k + 1], base);
    }
  };
  close(points[0], false);
  close(points.at(-1), true);
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

// An upright limb: rings that go down instead of along, so they lie flat.
function leg(x, z, top, thick, colour, { back = false, step } = {}) {
  const ring = (height, size, shift) => [x + shift, height, z, size];
  const bend = back ? -0.018 : 0.006;
  const rows = [
    ring(top, thick * 1.9, 0),
    ring(top * 0.55, thick, bend),
    ring(top * 0.3, thick * 0.72, bend * 0.8),
    ring(0.012, thick * 0.8, 0),
    ring(0, thick * 0.95, 0.002),
  ];
  const places = [];
  const colours = [];
  const sides = 5;
  const at = ([cx, y, cz, size], k) => {
    const angle = (k / sides) * Math.PI * 2;
    return swing([cx + Math.cos(angle) * size, y, cz + Math.sin(angle) * size * 0.85], x, top, step);
  };
  for (let i = 0; i < rows.length - 1; i++) {
    const tint = new Color(i === rows.length - 2 ? HOOF : colour);
    for (let k = 0; k < sides; k++) {
      places.push(...at(rows[i], k), ...at(rows[i], k + 1), ...at(rows[i + 1], k + 1));
      places.push(...at(rows[i], k), ...at(rows[i + 1], k + 1), ...at(rows[i + 1], k));
      for (let j = 0; j < 6; j++) {
        colours.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

// A foot that is on the ground stays where it is while the animal moves on over it. Then it's lifted and comes forward.
const SWING = 0.42;
const LIFTED = 0.22;
function swing([x, y, z], hipX, top, step) {
  if (step === undefined) {
    return [x, y, z];
  }
  const now = ((step % 1) + 1) % 1;
  const lifted = Math.max(0, now - 0.5) * 2;
  const reach = Math.tan(SWING) * (lifted ? -Math.cos(lifted * Math.PI) : 1 - now * 4);
  const down = top - y;
  const bent = 1 - LIFTED * Math.sin(lifted * Math.PI);
  return [x + reach * down * bent, top - down * bent, z];
}

// One side after the other, and the back foot before the front one. Without `step` it stands still; from 0 to 1 is one step
// of every foot.
const fourLegs = (front, back, spread, top, thick, colour, step) =>
  [-1, 1].flatMap((side) => {
    const at = (early) => (step === undefined ? step : step + early + (side > 0 ? 0.5 : 0));
    return [
      leg(front, side * spread, top, thick, colour, { step: at(0.75) }),
      leg(back, side * spread, top * 1.04, thick, colour, { back: true, step: at(0) }),
    ];
  });
const both = (make) => [-1, 1].flatMap(make);
const thin = { sides: 4 };

function cattle(coat, spots, step) {
  return [
    body(
      [
        [-0.165, 0.2, 0, 0.018, 0.016],
        [-0.15, 0.195, 0, 0.05, 0.046],
        [-0.1, 0.185, 0, 0.065, 0.06],
        [-0.02, 0.172, 0, 0.068, 0.066],
        [0.06, 0.18, 0, 0.068, 0.06],
        [0.115, 0.198, 0, 0.055, 0.044],
        [0.155, 0.222, 0, 0.036, 0.028],
        [0.182, 0.246, 0, 0.028, 0.025],
      ],
      coat,
      { spots, below: spots ? null : "#a98a6c" },
    ),
    body(
      [
        [0.165, 0.262, 0, 0.027, 0.029],
        [0.2, 0.25, 0, 0.027, 0.026],
        [0.235, 0.226, 0, 0.018, 0.018],
        [0.25, 0.217, 0, 0.013, 0.016],
      ],
      coat,
      { sides: 6 },
    ),
    ...both((side) => [
      body(
        [
          [0.172, 0.284, side * 0.018, 0.007, 0.007],
          [0.18, 0.306, side * 0.05, 0.006, 0.006],
          [0.185, 0.345, side * 0.062, 0.004, 0.004],
          [0.18, 0.372, side * 0.05, 0.0015, 0.0015],
        ],
        HORN,
        thin,
      ),
      body(
        [
          [0.158, 0.268, side * 0.026, 0.009, 0.003],
          [0.146, 0.262, side * 0.054, 0.006, 0.003],
        ],
        coat,
        thin,
      ),
    ]),
    body(
      [
        [-0.158, 0.214, 0, 0.008, 0.008],
        [-0.182, 0.17, 0, 0.005, 0.005],
        [-0.184, 0.1, 0, 0.004, 0.004],
        [-0.184, 0.07, 0, 0.01, 0.009],
      ],
      DARK,
      thin,
    ),
    ...fourLegs(0.092, -0.128, 0.036, 0.17, 0.0135, coat, step),
  ];
}

function goatParts(step) {
  const coat = "#cdbb9c";
  return [
    body(
      [
        [-0.085, 0.125, 0, 0.022, 0.02],
        [-0.05, 0.118, 0, 0.036, 0.033],
        [0.02, 0.116, 0, 0.037, 0.034],
        [0.06, 0.128, 0, 0.03, 0.025],
        [0.085, 0.155, 0, 0.018, 0.015],
        [0.094, 0.172, 0, 0.015, 0.014],
      ],
      coat,
      { sides: 7, spots: "#6a4a34" },
    ),
    body(
      [
        [0.082, 0.182, 0, 0.015, 0.015],
        [0.105, 0.172, 0, 0.014, 0.012],
        [0.13, 0.155, 0, 0.008, 0.008],
      ],
      "#6a4a34",
      { sides: 5 },
    ),
    ...both((side) => [
      body(
        [
          [0.084, 0.194, side * 0.008, 0.005, 0.005],
          [0.07, 0.226, side * 0.016, 0.004, 0.004],
          [0.045, 0.24, side * 0.026, 0.0015, 0.0015],
        ],
        "#7d6a50",
        thin,
      ),
      body(
        [
          [0.08, 0.182, side * 0.014, 0.006, 0.002],
          [0.072, 0.165, side * 0.031, 0.004, 0.002],
        ],
        coat,
        thin,
      ),
    ]),
    ...fourLegs(0.05, -0.062, 0.018, 0.11, 0.0075, "#5a4030", step),
  ];
}

function donkeyParts(step) {
  const coat = "#8b8073";
  const pack = "#a88650";
  return [
    body(
      [
        [-0.145, 0.2, 0, 0.026, 0.022],
        [-0.12, 0.195, 0, 0.046, 0.042],
        [-0.04, 0.184, 0, 0.052, 0.05],
        [0.05, 0.188, 0, 0.05, 0.045],
        [0.105, 0.21, 0, 0.038, 0.029],
        [0.145, 0.256, 0, 0.027, 0.019],
        [0.165, 0.292, 0, 0.023, 0.018],
      ],
      coat,
      { below: "#c2b7a6" },
    ),
    body(
      [
        [0.145, 0.314, 0, 0.022, 0.022],
        [0.18, 0.3, 0, 0.024, 0.02],
        [0.22, 0.27, 0, 0.015, 0.014],
        [0.236, 0.258, 0, 0.012, 0.012],
      ],
      coat,
      { sides: 6 },
    ),
    ...both((side) => [
      body(
        [
          [0.15, 0.33, side * 0.012, 0.007, 0.005],
          [0.142, 0.366, side * 0.02, 0.009, 0.005],
          [0.134, 0.405, side * 0.024, 0.002, 0.002],
        ],
        "#6f655a",
        thin,
      ),
      // The baskets it carries.
      body(
        [
          [-0.075, 0.185, side * 0.075, 0.045, 0.026],
          [-0.055, 0.178, side * 0.078, 0.06, 0.036],
          [0.03, 0.178, side * 0.078, 0.06, 0.036],
          [0.05, 0.185, side * 0.075, 0.045, 0.026],
        ],
        pack,
        { sides: 7, spots: "#93733f" },
      ),
    ]),
    body(
      [
        [-0.06, 0.236, 0, 0.006, 0.062],
        [0.035, 0.238, 0, 0.006, 0.06],
      ],
      "#8f4a36",
      { sides: 6 },
    ),
    body(
      [
        [-0.142, 0.212, 0, 0.006, 0.006],
        [-0.16, 0.16, 0, 0.004, 0.004],
        [-0.162, 0.1, 0, 0.008, 0.007],
      ],
      DARK,
      thin,
    ),
    ...fourLegs(0.082, -0.112, 0.028, 0.17, 0.0115, "#7b7065", step),
  ];
}

function dogParts(step) {
  const coat = "#a9824f";
  return [
    body(
      [
        [-0.085, 0.118, 0, 0.016, 0.014],
        [-0.05, 0.112, 0, 0.021, 0.018],
        [0.01, 0.108, 0, 0.026, 0.022],
        [0.055, 0.112, 0, 0.028, 0.021],
        [0.085, 0.14, 0, 0.015, 0.013],
        [0.1, 0.158, 0, 0.013, 0.012],
      ],
      coat,
      { sides: 7, below: "#cdb68f" },
    ),
    body(
      [
        [0.088, 0.168, 0, 0.014, 0.014],
        [0.112, 0.164, 0, 0.012, 0.011],
        [0.15, 0.152, 0, 0.006, 0.006],
      ],
      coat,
      { sides: 5 },
    ),
    ...both((side) =>
      body(
        [
          [0.092, 0.178, side * 0.009, 0.006, 0.003],
          [0.086, 0.208, side * 0.012, 0.001, 0.001],
        ],
        "#86643a",
        thin,
      ),
    ),
    // The tail curls over its back, as the pharaohs' hounds were drawn.
    body(
      [
        [-0.082, 0.126, 0, 0.006, 0.006],
        [-0.108, 0.15, 0, 0.005, 0.005],
        [-0.1, 0.176, 0, 0.004, 0.004],
        [-0.082, 0.17, 0, 0.002, 0.002],
      ],
      coat,
      thin,
    ),
    ...fourLegs(0.055, -0.066, 0.013, 0.1, 0.006, coat, step),
  ];
}

function horseParts() {
  const coat = "#7a5036";
  const mane = "#2c1f18";
  return [
    body(
      [
        [-0.155, 0.255, 0, 0.026, 0.024],
        [-0.13, 0.25, 0, 0.056, 0.05],
        [-0.05, 0.236, 0, 0.056, 0.052],
        [0.05, 0.238, 0, 0.058, 0.05],
        [0.105, 0.262, 0, 0.05, 0.036],
        [0.14, 0.325, 0, 0.034, 0.02],
        [0.158, 0.385, 0, 0.025, 0.017],
      ],
      coat,
    ),
    body(
      [
        [0.142, 0.412, 0, 0.023, 0.018],
        [0.175, 0.398, 0, 0.025, 0.018],
        [0.225, 0.352, 0, 0.015, 0.013],
        [0.238, 0.34, 0, 0.012, 0.012],
      ],
      coat,
      { sides: 6 },
    ),
    body(
      [
        [0.142, 0.436, 0, 0.012, 0.006],
        [0.122, 0.396, 0, 0.016, 0.007],
        [0.09, 0.32, 0, 0.014, 0.006],
      ],
      mane,
      thin,
    ),
    ...both((side) =>
      body(
        [
          [0.146, 0.426, side * 0.01, 0.006, 0.004],
          [0.144, 0.456, side * 0.012, 0.001, 0.001],
        ],
        coat,
        thin,
      ),
    ),
    body(
      [
        [-0.152, 0.278, 0, 0.01, 0.01],
        [-0.185, 0.22, 0, 0.014, 0.012],
        [-0.19, 0.11, 0, 0.004, 0.004],
      ],
      mane,
      thin,
    ),
    ...fourLegs(0.088, -0.122, 0.028, 0.22, 0.0125, coat),
  ];
}

export const horseShape = () => mergeGeometries(horseParts());
export const dogShape = (step) => mergeGeometries(dogParts(step));
export const cowShape = (step) => mergeGeometries(cattle("#7a4a30", null, step));
export const spottedCowShape = () => mergeGeometries(cattle("#e0d5c0", "#2b221d"));
export const goatShape = (step) => mergeGeometries(goatParts(step));
export const donkeyShape = (step) => mergeGeometries(donkeyParts(step));

/** How far each of them comes in one step of all four feet: as far as a foot goes back while it's on the ground, twice. */
const stride = (top) => 4 * top * Math.tan(SWING);
export const WALKERS = {
  cow: { shape: cowShape, stride: stride(0.17) },
  goat: { shape: goatShape, stride: stride(0.11) },
  donkey: { shape: donkeyShape, stride: stride(0.17) },
  dog: { shape: dogShape, stride: stride(0.1) },
};
