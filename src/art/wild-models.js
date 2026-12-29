// The wild animals: birds, hippos, crocodiles and the animals of the desert, each looking along the x axis. They are built like
// the animals of the farms (animal-models.js), after the way Egyptians painted them, and their necks, legs, wings and jaws move.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshDepthMaterial,
  Object3D,
  RGBADepthPacking,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { body, leg } from "./animal-models.js";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";

const WHITE = "#f4efe2";
const BLACK = "#26211f";
const both = (make) => [-1, 1].flatMap(make);

// ---- What can move ----
// Every corner knows the joint it turns with: where that is, and which kind. How far each joint is turned comes with every
// single animal, as four numbers: legs or wings, neck, outer wings or jaws, and tail.
const NECK = 1;
const LEG = 2;
const OTHER_LEG = 3;
const WING = 4;
const WING_TIP = 5;
const UPPER_JAW = 6;
const LOWER_JAW = 7;
const TAIL = 8;

function joined(shapes, kind = 0, x = 0, y = 0, z = 0) {
  return [shapes].flat(3).map((shape) => {
    const { count } = shape.attributes.position;
    const joints = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      joints.set([x, y, z, kind], i * 4);
    }
    shape.setAttribute("joint", new BufferAttribute(joints, 4));
    return shape;
  });
}
const still = (...shapes) => joined(shapes);

const JOINT_NAMES = `
attribute vec4 joint;
attribute vec4 pose;
vec3 turnUp(vec3 at, vec2 middle, float angle) {
  vec2 from = at.xy - middle;
  float c = cos(angle);
  float s = sin(angle);
  return vec3(middle + vec2(c * from.x - s * from.y, s * from.x + c * from.y), at.z);
}
vec3 beat(vec3 at, float height, float root, float angle) {
  float hand = sign(at.z);
  vec2 from = vec2(at.z * hand - root, at.y - height);
  float c = cos(angle);
  float s = sin(angle);
  return vec3(at.x, height + s * from.x + c * from.y, hand * (root + c * from.x - s * from.y));
}
`;
const JOINT_WORK = `#include <begin_vertex>
if (joint.w > 0.5) {
  if (joint.w < 1.5) transformed = turnUp(transformed, joint.xy, pose.y);
  else if (joint.w < 2.5) transformed = turnUp(transformed, joint.xy, pose.x);
  else if (joint.w < 3.5) transformed = turnUp(transformed, joint.xy, -pose.x);
  else if (joint.w < 4.5) transformed = beat(transformed, joint.y, joint.x, pose.x);
  else if (joint.w < 5.5) transformed = beat(beat(transformed, joint.y, joint.z, pose.z), joint.y, joint.x, pose.x);
  else if (joint.w < 6.5) transformed = turnUp(transformed, joint.xy, pose.z);
  else if (joint.w < 7.5) transformed = turnUp(transformed, joint.xy, -pose.z * 0.45);
  else transformed = turnUp(transformed, joint.xy, pose.w);
}`;

function moves(look, name) {
  const before = look.onBeforeCompile;
  look.onBeforeCompile = (shader) => {
    before?.(shader);
    shader.vertexShader =
      JOINT_NAMES + shader.vertexShader.replace("#include <begin_vertex>", () => JOINT_WORK);
  };
  look.customProgramCacheKey = () => name;
  return look;
}

// ---- Birds ----

// A flat, slightly arched piece of wing from one place outwards to the next. Each row is [how far out, front edge, back edge,
// height]. The back part has the colour of the long feathers.
function feathers(rows, front, back) {
  const places = [];
  const colours = [];
  const tints = [new Color(front), new Color(back)];
  const face = (tint, ...corners) => {
    for (const order of [
      [0, 1, 2],
      [2, 1, 0],
    ]) {
      for (const i of order) {
        // The two sides lie a little apart, so that neither shows through the other.
        const [x, y, z] = corners[i];
        places.push(x, y + (order[0] ? -0.0015 : 0.0015), z);
        colours.push(tint.r, tint.g, tint.b);
      }
    }
  };
  for (const hand of [-1, 1]) {
    for (let i = 1; i < rows.length; i++) {
      const at = ([out, lead, trail, y], share) => [
        lead + (trail - lead) * share,
        y + (share > 0 && share < 1 ? 0.005 : 0),
        hand * out,
      ];
      const [one, two] = [rows[i - 1], rows[i]];
      [
        [0, 0.45],
        [0.45, 1],
      ].forEach(([from, to], part) => {
        face(tints[part], at(one, from), at(one, to), at(two, to));
        face(tints[part], at(one, from), at(two, to), at(two, from));
      });
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

// Both wings of a flying bird: `half` is how far one reaches, `wide` how deep it is from front to back.
function wings({
  y,
  root = 0.02,
  half,
  wide,
  front,
  back,
  tip = back,
  x = 0.02,
  swept = 0.25,
  square = 0.55,
}) {
  const elbow = root + half * 0.45;
  const lead = x + wide * 0.5;
  return [
    ...joined(
      feathers(
        [
          [root * 0.5, lead - wide * 0.05, lead - wide, y],
          [elbow, lead + wide * 0.12, lead - wide * 0.92, y],
        ],
        front,
        back,
      ),
      WING,
      root,
      y,
    ),
    ...joined(
      [
        feathers(
          [
            [elbow, lead + wide * 0.12, lead - wide * 0.92, y],
            [root + half * 0.78, lead - wide * swept * 0.4, lead - wide * (0.8 + swept * 0.25), y],
          ],
          front,
          tip,
        ),
        feathers(
          [
            [root + half * 0.78, lead - wide * swept * 0.4, lead - wide * (0.8 + swept * 0.25), y],
            [root + half, lead - wide * swept * 1.6, lead - wide * (swept * 1.6 + square), y],
          ],
          tip,
          tip,
        ),
      ],
      WING_TIP,
      root,
      y,
      elbow,
    ),
  ];
}

// A line of places [x, y, thickness] as a round neck, a bill or a tail.
const along = (points, colour, options = {}) =>
  body(
    points.map(([x, y, thick, wide = thick]) => [x, y, 0, thick, wide]),
    colour,
    { sides: 5, ...options },
  );
const stilt = (x, z, height, thick, colour) => [
  body(
    [
      [x, height, z, thick * 1.3, thick * 1.3],
      [x - 0.006, height * 0.5, z, thick, thick],
      [x, 0.006, z, thick, thick],
    ],
    colour,
    { sides: 4 },
  ),
  body(
    [
      [x - 0.012, 0.004, z, 0.003, 0.004],
      [x + 0.026, 0.003, z, 0.003, 0.012],
    ],
    colour,
    { sides: 4 },
  ),
];
const legsOf = (x, spread, height, thick, colour) =>
  both((side) =>
    joined(stilt(x, side * spread, height, thick, colour), side > 0 ? LEG : OTHER_LEG, x, height),
  );

// The folded wing on each side, lying along the back.
const folded = (from, to, y, high, out, colour, tip) =>
  both((side) =>
    still(
      body(
        [
          [from, y, side * out * 0.8, high * 0.5, 0.006],
          [from - (from - to) * 0.3, y + 0.004, side * out, high, 0.009],
          [from - (from - to) * 0.72, y - high * 0.1, side * out * 0.7, high * 0.7, 0.008],
          [to, y - high * 0.3, side * out * 0.2, high * 0.2, 0.004],
        ],
        colour,
        { sides: 6, bands: [colour, colour, tip] },
      ),
    ),
  );

const BIRDS = {
  // The sacred ibis of Thoth: white, with a bare black head and black plumes over the tail.
  ibis: () => [
    ...still(
      along(
        [
          [-0.08, 0.108, 0.006],
          [-0.05, 0.12, 0.026, 0.022],
          [0, 0.13, 0.036, 0.031],
          [0.04, 0.142, 0.026, 0.023],
          [0.058, 0.156, 0.012],
        ],
        WHITE,
        { sides: 7 },
      ),
      along(
        [
          [-0.035, 0.143, 0.014, 0.018],
          [-0.08, 0.128, 0.022, 0.02],
          [-0.104, 0.098, 0.008, 0.012],
        ],
        BLACK,
      ),
    ),
    ...folded(0.045, -0.075, 0.134, 0.024, 0.032, WHITE, BLACK),
    ...joined(
      [
        along(
          [
            [0.05, 0.15, 0.012],
            [0.07, 0.176, 0.0085],
            [0.068, 0.202, 0.0075],
            [0.08, 0.222, 0.012],
            [0.096, 0.222, 0.009],
          ],
          BLACK,
        ),
        along(
          [
            [0.094, 0.223, 0.006],
            [0.125, 0.212, 0.0045],
            [0.146, 0.186, 0.002],
          ],
          BLACK,
          { sides: 4 },
        ),
      ],
      NECK,
      0.045,
      0.145,
    ),
    ...legsOf(-0.006, 0.013, 0.108, 0.0045, "#3a3230"),
  ],
  // The grey heron, which Egyptians drew as the Benu bird, with two long feathers behind its head.
  heron: () => [
    ...still(
      along(
        [
          [-0.115, 0.15, 0.007],
          [-0.07, 0.17, 0.026, 0.021],
          [-0.01, 0.19, 0.034, 0.029],
          [0.035, 0.212, 0.025, 0.02],
          [0.05, 0.228, 0.012],
        ],
        "#9aa3a6",
        { sides: 7, below: "#d9d8cf" },
      ),
    ),
    ...folded(0.035, -0.11, 0.194, 0.027, 0.03, "#8b969b", "#3d464c"),
    ...joined(
      [
        along(
          [
            [0.036, 0.215, 0.015],
            [0.066, 0.246, 0.0095],
            [0.052, 0.284, 0.008],
            [0.062, 0.322, 0.0075],
            [0.08, 0.342, 0.0125],
            [0.1, 0.342, 0.009],
          ],
          "#d9d8cf",
        ),
        along(
          [
            [0.098, 0.342, 0.007],
            [0.158, 0.334, 0.0015],
          ],
          "#d0a040",
          { sides: 4 },
        ),
        along(
          [
            [0.086, 0.353, 0.004],
            [0.064, 0.352, 0.005],
            [0.018, 0.322, 0.0012],
          ],
          BLACK,
          { sides: 4 },
        ),
      ],
      NECK,
      0.036,
      0.215,
    ),
    ...legsOf(-0.012, 0.012, 0.162, 0.0048, "#6d6248"),
  ],
  goose: () =>
    waterBird({
      size: 1,
      body: "#b98d5e",
      belly: "#dcc59b",
      wing: "#8f5f3c",
      neck: "#d3b98a",
      bill: "#c4676a",
      legs: "#c4676a",
      mask: "#7a4326",
    }),
  gosling: () =>
    waterBird({
      size: 0.5,
      body: "#c9b27a",
      belly: "#e6d7a4",
      wing: "#a08a58",
      neck: "#d8c48c",
      bill: "#8a6a50",
      legs: "#8a6a50",
      mask: "#a08a58",
    }),
  // The pintail: the duck of the hunting scenes, brown head, white breast and a long thin tail.
  duck: () =>
    waterBird({
      size: 0.76,
      body: "#a49f96",
      belly: "#e8e2d2",
      wing: "#8d877d",
      neck: "#5f3f2a",
      bill: "#59636b",
      legs: "#59636b",
      mask: "#5f3f2a",
      tail: true,
    }),
  pelican: () => [
    ...still(
      along(
        [
          [-0.15, 0.1, 0.012, 0.025],
          [-0.1, 0.108, 0.05, 0.048],
          [-0.01, 0.112, 0.068, 0.064],
          [0.07, 0.13, 0.052, 0.046],
          [0.1, 0.156, 0.026, 0.024],
        ],
        WHITE,
        { sides: 8 },
      ),
    ),
    ...folded(0.07, -0.14, 0.13, 0.044, 0.062, "#efe6d4", BLACK),
    ...joined(
      [
        along(
          [
            [0.08, 0.142, 0.028],
            [0.118, 0.19, 0.016],
            [0.092, 0.24, 0.013],
            [0.104, 0.282, 0.014],
            [0.13, 0.294, 0.02],
            [0.154, 0.284, 0.012],
          ],
          WHITE,
          { sides: 6 },
        ),
        along(
          [
            [0.144, 0.289, 0.008, 0.01],
            [0.2, 0.244, 0.006, 0.011],
            [0.256, 0.196, 0.004, 0.006],
          ],
          "#8f98a0",
          { sides: 5 },
        ),
        // The pouch.
        along(
          [
            [0.142, 0.278, 0.008],
            [0.17, 0.244, 0.023, 0.01],
            [0.21, 0.216, 0.014, 0.008],
            [0.248, 0.196, 0.003],
          ],
          "#e0a94a",
          { sides: 6 },
        ),
      ],
      NECK,
      0.085,
      0.15,
    ),
    ...legsOf(-0.01, 0.026, 0.06, 0.009, "#d8926a"),
  ],
  flamingo: () => [
    ...still(
      along(
        [
          [-0.095, 0.2, 0.01],
          [-0.055, 0.22, 0.033, 0.026],
          [0, 0.23, 0.037, 0.031],
          [0.042, 0.244, 0.024, 0.02],
          [0.056, 0.258, 0.011],
        ],
        "#f0cdbd",
        { sides: 7 },
      ),
    ),
    ...folded(0.04, -0.095, 0.232, 0.027, 0.031, "#e8a596", "#7e2f2c"),
    // It feeds with its head upside down, so the neck hangs to the water.
    ...joined(
      [
        along(
          [
            [0.044, 0.25, 0.013],
            [0.086, 0.284, 0.0085],
            [0.12, 0.264, 0.0075],
            [0.124, 0.2, 0.0072],
            [0.112, 0.13, 0.007],
            [0.116, 0.074, 0.0075],
            [0.13, 0.05, 0.0125],
            [0.124, 0.036, 0.009],
          ],
          "#f0cdbd",
        ),
        along(
          [
            [0.128, 0.04, 0.009],
            [0.108, 0.018, 0.0085],
            [0.09, 0.02, 0.003],
          ],
          "#e6b0a0",
          { sides: 5, bands: ["#e6b0a0", BLACK] },
        ),
      ],
      NECK,
      0.05,
      0.25,
    ),
    ...legsOf(-0.008, 0.012, 0.212, 0.0045, "#d98a86"),
  ],
  // The biggest bird there is, hunted for its feathers.
  ostrich: () => [
    ...still(
      along(
        [
          [-0.155, 0.3, 0.02],
          [-0.12, 0.31, 0.06, 0.056],
          [-0.02, 0.312, 0.078, 0.07],
          [0.07, 0.322, 0.056, 0.048],
          [0.1, 0.338, 0.026, 0.022],
        ],
        "#2b2624",
        { sides: 8 },
      ),
      // Plumes on the tail and at the wings.
      along(
        [
          [-0.12, 0.33, 0.03],
          [-0.175, 0.34, 0.038, 0.032],
          [-0.215, 0.305, 0.012],
        ],
        WHITE,
        { sides: 6 },
      ),
      both((side) =>
        body(
          [
            [0.02, 0.315, side * 0.066, 0.02, 0.012],
            [-0.06, 0.3, side * 0.078, 0.03, 0.012],
            [-0.115, 0.27, side * 0.07, 0.014, 0.01],
          ],
          WHITE,
          { sides: 5 },
        ),
      ),
    ),
    ...joined(
      [
        along(
          [
            [0.085, 0.332, 0.026],
            [0.125, 0.385, 0.0135],
            [0.128, 0.46, 0.0115],
            [0.138, 0.52, 0.0115],
            [0.156, 0.544, 0.019],
            [0.176, 0.541, 0.013],
          ],
          "#c49a86",
          { sides: 6 },
        ),
        along(
          [
            [0.174, 0.541, 0.009, 0.012],
            [0.206, 0.534, 0.003, 0.006],
          ],
          "#a07a58",
          { sides: 4 },
        ),
      ],
      NECK,
      0.085,
      0.332,
    ),
    ...both((side) =>
      joined(
        body(
          [
            [-0.01, 0.29, side * 0.036, 0.034, 0.034],
            [0.012, 0.2, side * 0.036, 0.018, 0.018],
            [-0.018, 0.16, side * 0.036, 0.01, 0.01],
            [0, 0.02, side * 0.036, 0.0085, 0.0085],
            [0.03, 0.007, side * 0.036, 0.006, 0.012],
          ],
          "#c49a86",
          { sides: 6 },
        ),
        side > 0 ? LEG : OTHER_LEG,
        -0.01,
        0.29,
      ),
    ),
  ],

  // ---- In the air ----
  ibisFlying: () =>
    flying({
      body: WHITE,
      neck: BLACK,
      reach: 0.13,
      thick: 0.03,
      legs: "#3a3230",
      bill: BLACK,
      curved: true,
      half: 0.21,
      wide: 0.095,
      wing: WHITE,
      tip: BLACK,
    }),
  heronFlying: () =>
    flying({
      body: "#a9b0b1",
      neck: "#d9d8cf",
      reach: 0.075,
      thick: 0.03,
      legs: "#6d6248",
      bill: "#d0a040",
      half: 0.3,
      wide: 0.13,
      wing: "#98a2a6",
      tip: "#343c42",
      long: 0.17,
    }),
  craneFlying: () =>
    flying({
      body: "#a3a49e",
      neck: "#4a4a4a",
      reach: 0.18,
      thick: 0.032,
      legs: "#3a3632",
      bill: "#8b8468",
      half: 0.33,
      wide: 0.115,
      wing: "#a9aaa4",
      tip: "#33302f",
      long: 0.15,
    }),
  storkFlying: () =>
    flying({
      body: WHITE,
      neck: WHITE,
      reach: 0.15,
      thick: 0.034,
      legs: "#c4482e",
      bill: "#c4482e",
      half: 0.32,
      wide: 0.125,
      wing: WHITE,
      tip: BLACK,
      dark: true,
      long: 0.13,
    }),
  duckFlying: () =>
    flying({
      body: "#a49f96",
      neck: "#5f3f2a",
      reach: 0.09,
      thick: 0.026,
      bill: "#59636b",
      half: 0.145,
      wide: 0.055,
      wing: "#8d877d",
      tip: "#4f4a44",
      swept: 0.5,
    }),
  gooseFlying: () =>
    flying({
      body: "#b98d5e",
      neck: "#d3b98a",
      reach: 0.12,
      thick: 0.036,
      bill: "#c4676a",
      half: 0.22,
      wide: 0.09,
      wing: WHITE,
      tip: "#2f3a34",
      dark: true,
      swept: 0.35,
    }),
  pelicanFlying: () =>
    flying({
      body: WHITE,
      neck: WHITE,
      reach: 0.09,
      thick: 0.05,
      bill: "#e0a94a",
      bigBill: true,
      half: 0.42,
      wide: 0.15,
      wing: WHITE,
      tip: BLACK,
      dark: true,
    }),
  flamingoFlying: () =>
    flying({
      body: "#f0cdbd",
      neck: "#f0cdbd",
      reach: 0.2,
      thick: 0.026,
      legs: "#d98a86",
      bill: BLACK,
      half: 0.24,
      wide: 0.08,
      wing: "#d9665c",
      tip: BLACK,
      dark: true,
      long: 0.19,
    }),
  vulture: () =>
    flying({
      body: "#7a5c42",
      neck: "#d9c3aa",
      reach: 0.06,
      thick: 0.042,
      bill: "#4a4038",
      half: 0.4,
      wide: 0.19,
      wing: "#8d6c4c",
      tip: "#33261e",
      dark: true,
      fan: "#33261e",
      square: 0.8,
      swept: 0.1,
    }),
  kite: () =>
    flying({
      body: "#7d5236",
      neck: "#a98a6a",
      reach: 0.045,
      thick: 0.026,
      bill: "#d8b24a",
      half: 0.25,
      wide: 0.1,
      wing: "#8a5c3c",
      tip: "#3a281e",
      fan: "#9a6844",
      forked: true,
      swept: 0.35,
    }),
  // The falcon of Horus: slate blue above, narrow pointed wings.
  falcon: () =>
    flying({
      body: "#e3d4b4",
      neck: "#4b5a68",
      reach: 0.04,
      thick: 0.03,
      bill: "#d8b24a",
      half: 0.23,
      wide: 0.085,
      wing: "#5d7080",
      tip: "#343f4a",
      fan: "#5d7080",
      swept: 0.7,
      square: 0.25,
    }),
  // The pied kingfisher, which hangs in the air over one place and then drops.
  kingfisher: () =>
    flying({
      body: WHITE,
      neck: BLACK,
      reach: 0.032,
      thick: 0.02,
      bill: BLACK,
      half: 0.095,
      wide: 0.05,
      wing: BLACK,
      tip: WHITE,
      fan: BLACK,
    }),
};

function waterBird({ size, body: coat, belly, wing, neck, bill, legs, mask, tail = false }) {
  const s = (points) => points.map(([x, y, ...rest]) => [x * size, y * size, ...rest.map((n) => n * size)]);
  return [
    ...still(
      along(
        s([
          [-0.115, 0.108, 0.008],
          [-0.075, 0.098, 0.034, 0.032],
          [0, 0.09, 0.047, 0.044],
          [0.055, 0.1, 0.036, 0.031],
          [0.075, 0.116, 0.016],
        ]),
        coat,
        { sides: 7, below: belly },
      ),
      tail
        ? along(
            s([
              [-0.1, 0.108, 0.01],
              [-0.18, 0.126, 0.002],
            ]),
            BLACK,
            { sides: 4 },
          )
        : [],
    ),
    ...folded(0.05 * size, -0.115 * size, 0.108 * size, 0.03 * size, 0.043 * size, wing, BLACK),
    ...joined(
      [
        along(
          s([
            [0.058, 0.106, 0.02],
            [0.08, 0.138, 0.0125],
            [0.076, 0.176, 0.0115],
            [0.088, 0.2, 0.0175],
            [0.108, 0.2, 0.0135],
          ]),
          neck,
          { sides: 6, bands: [belly, neck, neck, mask] },
        ),
        along(
          s([
            [0.106, 0.199, 0.009],
            [0.138, 0.191, 0.004, 0.008],
          ]),
          bill,
          { sides: 5 },
        ),
      ],
      NECK,
      0.062 * size,
      0.112 * size,
    ),
    ...legsOf(-0.005 * size, 0.02 * size, 0.062 * size, 0.006 * size, legs),
  ];
}

function flying(bird) {
  const { reach, thick, half, wide, wing, tip } = bird;
  const end = 0.05 + reach;
  const tailAt = -0.07 - thick;
  const parts = still(
    along(
      [
        [tailAt, 0, thick * 0.3],
        [-0.04, 0, thick * 0.85],
        [0.015, 0.002, thick],
        [0.05, 0.004, thick * 0.6],
        [0.05 + reach * 0.5, 0.004, thick * 0.32],
        [end - 0.012, 0.004, thick * 0.4],
        [end + 0.01, 0.002, thick * 0.25],
      ],
      bird.body,
      { sides: 6, bands: [bird.body, bird.body, bird.body, bird.neck, bird.neck, bird.neck] },
    ),
    along(
      bird.bigBill
        ? [
            [end, 0, 0.013, 0.01],
            [end + 0.07, -0.014, 0.014, 0.01],
            [end + 0.13, -0.012, 0.003],
          ]
        : bird.curved
          ? [
              [end, 0.002, 0.006],
              [end + 0.035, -0.004, 0.0045],
              [end + 0.058, -0.026, 0.002],
            ]
          : [
              [end, 0.002, thick * 0.22],
              [end + thick * 1.5, -0.002, 0.0015],
            ],
      bird.bill,
      { sides: 4 },
    ),
  );
  if (bird.legs) {
    parts.push(
      ...still(
        both((side) =>
          body(
            [
              [tailAt + 0.03, -0.006, side * 0.007, 0.0042, 0.0042],
              [tailAt - (bird.long ?? 0.08) * 0.6, -0.004, side * 0.007, 0.0042, 0.0042],
            ],
            bird.legs,
            { sides: 4 },
          ),
        ),
      ),
    );
  }
  const fan = bird.fan ?? tip;
  const long = bird.fan ? wide * 0.62 : wide * 0.36;
  parts.push(
    ...still(
      feathers(
        [
          [0, tailAt + 0.03, tailAt - long * (bird.forked ? 0.6 : 1), 0],
          [thick * (bird.fan ? 1.3 : 0.8), tailAt + 0.01, tailAt - long, 0],
        ],
        bird.fan ?? bird.body,
        fan,
      ),
    ),
  );
  return [
    ...parts,
    ...wings({
      y: thick * 0.45,
      root: thick * 0.7,
      half,
      wide,
      front: wing,
      back: bird.dark ? tip : wing,
      tip,
      swept: bird.swept,
      square: bird.square,
    }),
  ];
}

// ---- The other animals ----

// Legs in pairs across from each other, as an animal trots.
const fourLegs = (front, back, spread, top, thick, colour) =>
  [-1, 1].flatMap((side) => [
    ...joined(leg(front, side * spread, top, thick, colour), side > 0 ? LEG : OTHER_LEG, front, top * 0.92),
    ...joined(
      leg(back, side * spread, top * 1.04, thick, colour, { back: true }),
      side > 0 ? OTHER_LEG : LEG,
      back,
      top * 0.95,
    ),
  ]);
const thin = { sides: 4 };
const ears = (x, y, out, colour, long = 0.035, inside = 0.014) =>
  both((side) =>
    body(
      [
        [x, y, side * inside, 0.008, 0.004],
        [x - long * 0.25, y + long * 0.55, side * (inside + out * 0.6), 0.008, 0.005],
        [x - long * 0.35, y + long, side * (inside + out), 0.001, 0.001],
      ],
      colour,
      thin,
    ),
  );

const SAND = "#c98f58";
const HIPPO = "#7b655f";
const HIPPO_PINK = "#b18378";
const CROCODILE = "#6b6644";

const BEASTS = {
  // The dorcas gazelle of the hunting scenes, with ringed horns bent back and a dark line along its side.
  gazelle: () => [
    ...still(
      body(
        [
          [-0.105, 0.198, 0, 0.018, 0.015],
          [-0.085, 0.196, 0, 0.034, 0.028],
          [-0.03, 0.19, 0, 0.033, 0.029],
          [0.035, 0.188, 0, 0.036, 0.028],
          [0.07, 0.2, 0, 0.026, 0.018],
        ],
        SAND,
        { sides: 8, below: "#f1e4cb" },
      ),
      both((side) =>
        body(
          [
            [-0.07, 0.178, side * 0.0255, 0.0055, 0.004],
            [-0.02, 0.174, side * 0.0275, 0.0065, 0.004],
            [0.045, 0.178, side * 0.0235, 0.0055, 0.004],
          ],
          "#6f4527",
          thin,
        ),
      ),
    ),
    ...joined(
      [
        body(
          [
            [0.062, 0.202, 0, 0.022, 0.015],
            [0.09, 0.248, 0, 0.0125, 0.01],
            [0.1, 0.284, 0, 0.0125, 0.0105],
          ],
          SAND,
          { sides: 6, below: "#f1e4cb" },
        ),
        body(
          [
            [0.09, 0.298, 0, 0.012, 0.012],
            [0.112, 0.294, 0, 0.014, 0.012],
            [0.148, 0.276, 0, 0.0065, 0.006],
          ],
          SAND,
          { sides: 6 },
        ),
        both((side) =>
          body(
            [
              [0.1, 0.306, side * 0.006, 0.0042, 0.0042],
              [0.088, 0.336, side * 0.013, 0.0038, 0.0038],
              [0.07, 0.362, side * 0.016, 0.003, 0.003],
              [0.074, 0.388, side * 0.011, 0.001, 0.001],
            ],
            "#33251d",
            thin,
          ),
        ),
        ears(0.09, 0.302, 0.022, SAND, 0.034, 0.009),
      ],
      NECK,
      0.062,
      0.202,
    ),
    ...joined(
      body(
        [
          [-0.104, 0.206, 0, 0.005, 0.005],
          [-0.122, 0.176, 0, 0.0065, 0.004],
        ],
        "#33251d",
        thin,
      ),
      TAIL,
      -0.104,
      0.206,
    ),
    ...fourLegs(0.052, -0.08, 0.016, 0.178, 0.0062, "#bb8450"),
  ],
  // The Nubian ibex of the hills by the Red Sea.
  ibex: () => [
    ...still(
      body(
        [
          [-0.125, 0.21, 0, 0.022, 0.019],
          [-0.1, 0.206, 0, 0.046, 0.039],
          [-0.02, 0.2, 0, 0.047, 0.041],
          [0.05, 0.204, 0, 0.05, 0.039],
          [0.09, 0.224, 0, 0.034, 0.024],
        ],
        "#a5794e",
        { sides: 8, below: "#e2d0ae" },
      ),
    ),
    ...joined(
      [
        body(
          [
            [0.076, 0.226, 0, 0.034, 0.022],
            [0.108, 0.272, 0, 0.021, 0.017],
            [0.12, 0.304, 0, 0.018, 0.016],
          ],
          "#a5794e",
          { sides: 6 },
        ),
        body(
          [
            [0.108, 0.318, 0, 0.016, 0.016],
            [0.136, 0.312, 0, 0.018, 0.015],
            [0.176, 0.292, 0, 0.009, 0.009],
          ],
          "#8c6440",
          { sides: 6 },
        ),
        // The beard, and the great ridged horns.
        body(
          [
            [0.158, 0.288, 0, 0.007, 0.006],
            [0.15, 0.252, 0, 0.001, 0.001],
          ],
          "#2f221b",
          thin,
        ),
        both((side) =>
          body(
            [
              [0.122, 0.33, side * 0.009, 0.0105, 0.008],
              [0.112, 0.382, side * 0.016, 0.0105, 0.0075],
              [0.074, 0.424, side * 0.023, 0.0095, 0.0068],
              [0.024, 0.43, side * 0.029, 0.0075, 0.0055],
              [-0.014, 0.402, side * 0.033, 0.0045, 0.0035],
              [-0.026, 0.368, side * 0.034, 0.0012, 0.0012],
            ],
            "#54402e",
            { sides: 5, bands: ["#54402e", "#6b533c", "#54402e", "#6b533c", "#54402e"] },
          ),
        ),
        ears(0.108, 0.322, 0.024, "#a5794e", 0.02, 0.012),
      ],
      NECK,
      0.08,
      0.228,
    ),
    ...fourLegs(0.068, -0.095, 0.022, 0.18, 0.0095, "#7a5738"),
  ],
  // The long black dog of the desert's edge, with tall ears and a tail that hangs down. The Egyptians drew Anubis like this.
  jackal: () => [
    ...still(
      body(
        [
          [-0.1, 0.132, 0, 0.016, 0.013],
          [-0.065, 0.13, 0, 0.022, 0.018],
          [0.005, 0.126, 0, 0.024, 0.02],
          [0.06, 0.132, 0, 0.028, 0.02],
          [0.084, 0.148, 0, 0.018, 0.014],
        ],
        "#7a6a50",
        { sides: 7, below: "#b9a27c", bands: ["#5d5342", "#4f4639", "#4f4639", "#6b5d47"] },
      ),
    ),
    ...joined(
      [
        body(
          [
            [0.074, 0.146, 0, 0.018, 0.014],
            [0.1, 0.176, 0, 0.0125, 0.0115],
          ],
          "#8a7450",
          { sides: 6 },
        ),
        body(
          [
            [0.09, 0.188, 0, 0.014, 0.014],
            [0.114, 0.182, 0, 0.0125, 0.011],
            [0.158, 0.168, 0, 0.0055, 0.005],
          ],
          "#8a7450",
          { sides: 6, bands: ["#8a7450", "#5d5342"] },
        ),
        ears(0.098, 0.194, 0.006, "#6b5d47", 0.046, 0.009),
      ],
      NECK,
      0.074,
      0.146,
    ),
    ...joined(
      body(
        [
          [-0.098, 0.136, 0, 0.007, 0.007],
          [-0.124, 0.1, 0, 0.0125, 0.011],
          [-0.132, 0.052, 0, 0.009, 0.008],
          [-0.13, 0.03, 0, 0.002, 0.002],
        ],
        "#3a332b",
        { sides: 5 },
      ),
      TAIL,
      -0.098,
      0.136,
    ),
    ...fourLegs(0.062, -0.076, 0.014, 0.118, 0.0065, "#96805a"),
  ],
  lion: () => lion(true),
  lioness: () => lion(false),
  hippo: () => [
    ...still(
      body(
        [
          [-0.335, 0.2, 0, 0.05, 0.05],
          [-0.29, 0.196, 0, 0.112, 0.108],
          [-0.18, 0.186, 0, 0.14, 0.142],
          [-0.02, 0.182, 0, 0.146, 0.15],
          [0.12, 0.192, 0, 0.138, 0.13],
          [0.21, 0.208, 0, 0.112, 0.104],
          [0.27, 0.214, 0, 0.07, 0.074],
        ],
        HIPPO,
        { sides: 10, below: HIPPO_PINK },
      ),
      body(
        [
          [-0.33, 0.22, 0, 0.012, 0.01],
          [-0.352, 0.16, 0, 0.008, 0.008],
        ],
        HIPPO,
        thin,
      ),
      both((side) => [stump(0.13, side * 0.078), stump(-0.22, side * 0.08)]),
    ),
    ...joined(
      [
        // The upper half of the head: a broad muzzle, with the eyes and ears on top.
        body(
          [
            [0.17, 0.236, 0, 0.076, 0.08],
            [0.25, 0.246, 0, 0.066, 0.078],
            [0.32, 0.23, 0, 0.046, 0.062],
            [0.375, 0.222, 0, 0.05, 0.08],
            [0.43, 0.214, 0, 0.05, 0.09],
            [0.468, 0.204, 0, 0.034, 0.074],
          ],
          HIPPO,
          { sides: 9, bands: [HIPPO, HIPPO, HIPPO, HIPPO, "#87706a"] },
        ),
        both((side) => [
          bump(0.275, 0.296, side * 0.044, 0.017, HIPPO),
          bump(0.283, 0.3, side * 0.053, 0.008, BLACK),
          bump(0.435, 0.262, side * 0.036, 0.0125, "#5f4c48"),
          body(
            [
              [0.212, 0.292, side * 0.048, 0.012, 0.007],
              [0.206, 0.316, side * 0.062, 0.013, 0.007],
              [0.2, 0.334, side * 0.068, 0.003, 0.003],
            ],
            HIPPO_PINK,
            thin,
          ),
        ]),
        both((side) =>
          body(
            [
              [0.425, 0.176, side * 0.056, 0.008, 0.008],
              [0.43, 0.144, side * 0.058, 0.004, 0.004],
            ],
            "#efe3c4",
            thin,
          ),
        ),
      ],
      UPPER_JAW,
      0.21,
      0.19,
    ),
    ...joined(
      [
        body(
          [
            [0.18, 0.156, 0, 0.056, 0.064],
            [0.3, 0.142, 0, 0.034, 0.056],
            [0.4, 0.142, 0, 0.032, 0.068],
            [0.432, 0.148, 0, 0.022, 0.056],
          ],
          HIPPO_PINK,
          { sides: 8 },
        ),
        both((side) =>
          body(
            [
              [0.4, 0.156, side * 0.044, 0.01, 0.01],
              [0.408, 0.208, side * 0.05, 0.004, 0.004],
            ],
            "#efe3c4",
            thin,
          ),
        ),
        body(
          [
            [0.2, 0.172, 0, 0.012, 0.04],
            [0.4, 0.166, 0, 0.012, 0.052],
          ],
          "#b5605c",
          { sides: 6 },
        ),
      ],
      LOWER_JAW,
      0.21,
      0.17,
    ),
  ],
  crocodile: () => [
    ...still(
      body(
        [
          [-0.2, 0.05, 0, 0.026, 0.034],
          [-0.12, 0.052, 0, 0.042, 0.066],
          [0.02, 0.052, 0, 0.046, 0.076],
          [0.13, 0.054, 0, 0.038, 0.056],
          [0.19, 0.056, 0, 0.032, 0.046],
        ],
        CROCODILE,
        { sides: 8, below: "#c9be8a" },
      ),
      // Rows of plates along the back.
      [-0.15, -0.1, -0.05, 0, 0.05, 0.1].flatMap((x) =>
        [-0.026, 0, 0.026].map((z) =>
          body(
            [
              [x - 0.02, 0.09, z, 0.008, 0.007],
              [x, 0.102, z, 0.004, 0.003],
              [x + 0.012, 0.09, z, 0.008, 0.007],
            ],
            "#50492f",
            thin,
          ),
        ),
      ),
      both((side) =>
        [-0.12, 0.1].map((x) =>
          body(
            [
              [x, 0.05, side * 0.05, 0.02, 0.02],
              [x + (x > 0 ? 0.03 : -0.02), 0.03, side * 0.098, 0.014, 0.014],
              [x + 0.04, 0.008, side * 0.122, 0.007, 0.012],
              [x + 0.065, 0.005, side * 0.126, 0.004, 0.016],
            ],
            "#5c573a",
            { sides: 5 },
          ),
        ),
      ),
    ),
    ...joined(
      [
        body(
          [
            [0.18, 0.068, 0, 0.022, 0.046],
            [0.235, 0.074, 0, 0.022, 0.044],
            [0.3, 0.064, 0, 0.012, 0.027],
            [0.38, 0.06, 0, 0.0105, 0.02],
            [0.415, 0.06, 0, 0.008, 0.018],
          ],
          CROCODILE,
          { sides: 6 },
        ),
        both((side) => [
          bump(0.234, 0.096, side * 0.021, 0.011, "#50492f"),
          bump(0.24, 0.099, side * 0.026, 0.0055, "#d9b84a"),
          ...[0.3, 0.33, 0.36, 0.39].map((x) =>
            body(
              [
                [x, 0.054, side * 0.02, 0.004, 0.004],
                [x, 0.042, side * 0.0205, 0.0008, 0.0008],
              ],
              "#f3ead2",
              thin,
            ),
          ),
        ]),
      ],
      UPPER_JAW,
      0.19,
      0.052,
    ),
    ...joined(
      body(
        [
          [0.18, 0.04, 0, 0.018, 0.043],
          [0.25, 0.038, 0, 0.012, 0.035],
          [0.33, 0.04, 0, 0.009, 0.02],
          [0.41, 0.042, 0, 0.007, 0.015],
        ],
        "#c0ac78",
        { sides: 6 },
      ),
      LOWER_JAW,
      0.19,
      0.04,
    ),
    // The tail lies in a bend, and has a comb along the top.
    ...still(
      body(
        [
          [-0.18, 0.05, 0, 0.03, 0.04],
          [-0.27, 0.044, 0.012, 0.026, 0.028],
          [-0.36, 0.036, 0.042, 0.022, 0.017],
          [-0.44, 0.026, 0.09, 0.014, 0.009],
          [-0.49, 0.016, 0.135, 0.003, 0.003],
        ],
        "#5c573a",
        { sides: 7 },
      ),
      [-0.24, -0.29, -0.34, -0.39, -0.43].map((x, i) =>
        body(
          [
            [x + 0.02, 0.066 - i * 0.007, 0.005 + i * 0.018, 0.007, 0.004],
            [x, 0.092 - i * 0.009, 0.01 + i * 0.02, 0.003, 0.002],
            [x - 0.015, 0.062 - i * 0.007, 0.016 + i * 0.02, 0.006, 0.004],
          ],
          "#47412b",
          thin,
        ),
      ),
    ),
  ],
};

const bump = (x, y, z, size, colour) =>
  body(
    [
      [x - size, y, z, size * 0.45, size * 0.45],
      [x, y, z, size, size],
      [x + size, y, z, size * 0.45, size * 0.45],
    ],
    colour,
    { sides: 6 },
  );
// A short thick leg that goes up into the body.
const stump = (x, z) =>
  body(
    [
      [x - 0.01, 0.14, z, 0.055, 0.05],
      [x, 0.06, z, 0.042, 0.04],
      [x + 0.006, 0.012, z, 0.044, 0.042],
      [x + 0.008, 0, z, 0.046, 0.044],
    ],
    HIPPO,
    { sides: 7 },
  );

function lion(maned) {
  const coat = "#c39455";
  return [
    ...still(
      body(
        [
          [-0.175, 0.218, 0, 0.022, 0.022],
          [-0.145, 0.212, 0, 0.044, 0.039],
          [-0.05, 0.2, 0, 0.042, 0.04],
          [0.05, 0.204, 0, 0.05, 0.043],
          [0.11, 0.222, 0, 0.044, 0.036],
        ],
        coat,
        { sides: 8, below: "#e0c593" },
      ),
    ),
    ...joined(
      [
        body(
          maned
            ? [
                [0.03, 0.216, 0, 0.05, 0.043],
                [0.08, 0.226, 0, 0.068, 0.052],
                [0.13, 0.25, 0, 0.068, 0.054],
                [0.165, 0.272, 0, 0.056, 0.05],
                [0.182, 0.278, 0, 0.038, 0.037],
              ]
            : [
                [0.09, 0.222, 0, 0.042, 0.035],
                [0.14, 0.254, 0, 0.031, 0.028],
                [0.166, 0.266, 0, 0.029, 0.028],
              ],
          maned ? "#8a5a30" : coat,
          { sides: 8, bands: maned ? ["#a87a45", "#7d5230", "#6b4527", "#94683c"] : null },
        ),
        body(
          [
            [0.158, 0.276, 0, 0.034, 0.033],
            [0.196, 0.272, 0, 0.03, 0.029],
            [0.234, 0.258, 0, 0.019, 0.02],
            [0.246, 0.254, 0, 0.013, 0.014],
          ],
          coat,
          { sides: 7, bands: [coat, coat, "#7a5433"] },
        ),
        both((side) => bump(0.17, 0.308, side * 0.026, 0.0125, coat)),
      ],
      NECK,
      0.09,
      0.222,
    ),
    ...joined(
      [
        body(
          [
            [-0.17, 0.226, 0, 0.0085, 0.0085],
            [-0.215, 0.17, 0, 0.0065, 0.0065],
            [-0.23, 0.095, 0, 0.0055, 0.0055],
            [-0.25, 0.066, 0, 0.0045, 0.0045],
          ],
          coat,
          thin,
        ),
        bump(-0.256, 0.06, 0, 0.0125, "#4a3020"),
      ],
      TAIL,
      -0.17,
      0.226,
    ),
    ...fourLegs(0.09, -0.13, 0.026, 0.19, 0.0155, coat),
  ];
}

// The animal's parts without anything that moves, for a carved or tame one that keeps still.
export const wildShape = (name) => {
  const shape = mergeGeometries((BIRDS[name] ?? BEASTS[name])());
  shape.deleteAttribute("joint");
  return shape;
};

// ---- Drawing them ----

const pools = {};
const place = new Object3D();
let look;
let shadowLook;

function makePool(name, room) {
  const shape = pools[name]?.shape ?? mergeGeometries((BIRDS[name] ?? BEASTS[name])());
  const own = shape.clone();
  const poses = new InstancedBufferAttribute(new Float32Array(room * 4), 4);
  own.setAttribute("pose", poses);
  const mesh = new InstancedMesh(own, look, room);
  mesh.customDepthMaterial = shadowLook;
  mesh.castShadow = true;
  mesh.receiveShadow = !name.endsWith("Flying");
  mesh.frustumCulled = false;
  mesh.count = 0;
  const old = pools[name];
  if (old) {
    mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array);
    poses.array.set(old.poses.array);
    world.remove(old.mesh);
    old.mesh.geometry.dispose();
    old.mesh.dispose();
  }
  pools[name] = { mesh, shape, poses, room, count: old?.count ?? 0 };
  world.add(mesh);
}

export const WILD_NAMES = [...Object.keys(BIRDS), ...Object.keys(BEASTS)];

export function buildWildAnimals() {
  look = moves(wearDown(material("#ffffff", { vertexColors: true }), { strength: 0.45 }), "wild");
  shadowLook = moves(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), "wildShadow");
  for (const name of WILD_NAMES) {
    makePool(name, 16);
  }
}

export function startWild() {
  for (const name in pools) {
    pools[name].count = 0;
  }
}

export function finishWild() {
  for (const name in pools) {
    const { mesh, poses, count } = pools[name];
    if (count || mesh.count) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      poses.needsUpdate = true;
    }
    mesh.visible = count > 0;
  }
}

// `turn` is the way it looks, `size` a number, `tilt` nose up or down and `lean` over to a side, as a bird does in a bend.
// legs, neck, jaw and tail are how far each of those is turned. For a flying bird `legs` are the wings and `jaw` their tips.
export function putWild(
  name,
  x,
  y,
  z,
  turn = 0,
  size = 1,
  { legs = 0, neck = 0, jaw = 0, tail = 0, tilt = 0, lean = 0 } = {},
) {
  if (size < 0.02) {
    return;
  }
  if (pools[name].count === pools[name].room) {
    makePool(name, pools[name].room * 2);
  }
  const pool = pools[name];
  place.position.set(x, y, z);
  place.rotation.set(lean, turn, tilt, "YZX");
  place.scale.setScalar(size);
  place.updateMatrix();
  pool.poses.setXYZW(pool.count, legs, neck, jaw, tail);
  pool.mesh.setMatrixAt(pool.count++, place.matrix);
}

// Wings that beat: the tips come after the rest of the wing. `strength` from 0, when it glides, to 1.
export const beating = (beat, strength = 1) => ({
  legs: 0.12 + Math.sin(beat) * 0.62 * strength,
  jaw: -0.08 + Math.sin(beat - 1.1) * 0.55 * strength,
});
