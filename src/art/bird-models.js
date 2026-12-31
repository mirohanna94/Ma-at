// The birds, each looking along the x axis: standing and swimming ones with folded wings, and flying ones whose wings beat.
import { Color } from "three";
import {
  along,
  body,
  both,
  eyes,
  joined,
  BACK,
  BIRD,
  LEG,
  SHIN,
  NECK,
  OTHER_LEG,
  shapeOf,
  still,
  WING,
  WING_TIP,
} from "./animal-body.js";

const WHITE = "#f4efe2";
const BLACK = "#26211f";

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
  return shapeOf(
    places,
    colours,
    Array.from({ length: places.length / 3 }, (_, at) => at),
  );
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
  fingers = false,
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
        ...(fingers
          ? Array.from({ length: 5 }, (_, i) => {
              const at = lead - wide * (swept * 0.4 + i * 0.19);
              const far = root + half * (1.06 - Math.abs(i - 1.2) * 0.055);
              return feathers(
                [
                  [root + half * 0.74, at + wide * 0.02, at - wide * 0.2, y],
                  [
                    far - half * 0.06,
                    at - wide * (0.02 + i * 0.05),
                    at - wide * (0.13 + i * 0.06),
                    y + 0.004,
                  ],
                  [far, at - wide * (0.07 + i * 0.05), at - wide * (0.1 + i * 0.06), y + 0.008],
                ],
                tip,
                tip,
              );
            })
          : []),
        feathers(
          [
            [root + half * 0.78, lead - wide * swept * 0.4, lead - wide * (0.8 + swept * 0.25), y],
            fingers
              ? [root + half * 0.82, lead - wide * swept * 0.5, lead - wide * (0.8 + swept * 0.25), y]
              : [root + half, lead - wide * swept * 1.6, lead - wide * (swept * 1.6 + square), y],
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

// A bird's leg down to its heel, which looks like a knee that bends backwards, and from there to its toes.
const heelOf = (height) => height * 0.52;
const thighOf = (x, z, height, thick, colour) =>
  body(
    [
      [x, height, z, thick * 1.4, thick * 1.4],
      [x - 0.006, heelOf(height), z, thick * 1.1, thick * 1.1],
    ],
    colour,
    { sides: 4 },
  );
const footOf = (x, z, height, thick, colour) => [
  body(
    [
      [x - 0.006, heelOf(height) * 1.02, z, thick * 1.1, thick * 1.1],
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
  both((side) => {
    const kind = (side > 0 ? LEG : OTHER_LEG) + BACK + BIRD;
    const made = [x, side * spread, height, thick, colour];
    return [
      ...joined(thighOf(...made), kind, x, height, heelOf(height)),
      ...joined(footOf(...made), kind + SHIN, x, height, heelOf(height)),
    ];
  });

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

export const BIRDS = {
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
        eyes(0.084, 0.225, 0.0095, 0.0026, "#c9a24a"),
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
        eyes(0.088, 0.346, 0.0095, 0.0032, "#d8b24a"),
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
  flamingoChick: () =>
    waterBird({
      size: 0.52,
      body: "#b9b3a8",
      belly: "#d6d1c6",
      wing: "#99938a",
      neck: "#c4beb4",
      bill: "#4c4743",
      legs: "#6b635d",
      mask: "#99938a",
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
        eyes(0.136, 0.3, 0.0165, 0.0036),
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
        eyes(0.133, 0.047, 0.0095, 0.0026),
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
        eyes(0.163, 0.551, 0.0145, 0.0046),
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
    ...both((side) => [
      ...joined(
        body(
          [
            [-0.01, 0.29, side * 0.036, 0.034, 0.034],
            [0.012, 0.2, side * 0.036, 0.018, 0.018],
            [-0.016, 0.156, side * 0.036, 0.0105, 0.0105],
          ],
          "#c49a86",
          { sides: 6 },
        ),
        (side > 0 ? LEG : OTHER_LEG) + BACK + BIRD,
        -0.01,
        0.29,
        0.158,
      ),
      ...joined(
        body(
          [
            [-0.018, 0.16, side * 0.036, 0.0105, 0.0105],
            [0, 0.02, side * 0.036, 0.0085, 0.0085],
            [0.03, 0.007, side * 0.036, 0.006, 0.012],
          ],
          "#c49a86",
          { sides: 6 },
        ),
        (side > 0 ? LEG : OTHER_LEG) + BACK + BIRD + SHIN,
        -0.01,
        0.29,
        0.158,
      ),
    ]),
  ],

  // An ostrich's eggs in their hollow, and the mounds of mud that flamingos nest on.
  eggs: () =>
    still(
      Array.from({ length: 9 }, (_, i) => {
        const turn = i * 2.4;
        const out = 0.024 * Math.sqrt(i);
        return body(
          [
            [Math.cos(turn) * out - 0.009, 0.018, Math.sin(turn) * out, 0.0155, 0.0155],
            [Math.cos(turn) * out + 0.009, 0.018, Math.sin(turn) * out, 0.0145, 0.0145],
          ],
          "#efe4c8",
          { sides: 6 },
        );
      }),
    ),
  mudNest: () =>
    still(
      body(
        [
          [0, -0.02, 0, 0.085, 0.085],
          [0, 0.03, 0, 0.066, 0.066],
          [0, 0.075, 0, 0.052, 0.052],
          [0, 0.082, 0, 0.036, 0.036],
        ],
        "#8b7452",
        { sides: 8, spots: "#74603f", patch: 40 },
      ),
    ),

  // ---- In the air ----
  // Only the wings, open, for a bird that is on its feet: just before it takes off and just after it lands.
  ibisWings: () => wings({ y: 0, half: 0.21, wide: 0.095, front: WHITE, back: WHITE, tip: BLACK }),
  heronWings: () => wings({ y: 0, half: 0.3, wide: 0.13, front: "#98a2a6", back: "#98a2a6", tip: "#343c42" }),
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
      fingers: true,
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
      fingers: true,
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
      fingers: true,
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
      fingers: true,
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
      fingers: true,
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
        eyes(0.096 * size, 0.206 * size, 0.0135 * size, 0.0034 * size),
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
      fingers: bird.fingers,
    }),
  ];
}
