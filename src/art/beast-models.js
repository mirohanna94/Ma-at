// The animals that walk, wild and tame, each looking along the x axis. Their build follows real animals and the way Egyptians
// painted them: long-horned lean cattle, small grey donkeys, hounds with curled tails, spotted cats that hunt in the reeds.
import {
  along,
  body,
  both,
  bump,
  eyes,
  fourLegs,
  joined,
  LOWER_JAW,
  NECK,
  still,
  TAIL,
  UPPER_JAW,
} from "./animal-body.js";

const DARK = "#1d1613";
const thin = { sides: 4 };

// An ear on each side of the head. `out` is how far it leans to the side, `flop` how far it hangs down.
const ears = (
  x,
  y,
  inside,
  colour,
  { long = 0.035, wide = 0.009, out = 0.02, back = 0.012, flop = 0, lining = null },
) =>
  both((side) => [
    body(
      [
        [x, y, side * inside, wide * 0.7, 0.004],
        [x - back * 0.5, y + long * 0.5 * (1 - flop), side * (inside + out * 0.6), wide, 0.0045],
        [x - back, y + long * (1 - flop * 1.6), side * (inside + out), wide * 0.25, 0.0015],
      ],
      colour,
      { sides: 5 },
    ),
    lining
      ? body(
          [
            [x + 0.003, y + long * 0.18, side * (inside + out * 0.2), wide * 0.4, 0.004],
            [
              x + 0.003 - back * 0.5,
              y + long * 0.5 * (1 - flop),
              side * (inside + out * 0.62),
              wide * 0.55,
              0.0045,
            ],
          ],
          lining,
          thin,
        )
      : [],
  ]);

// A walking animal from its measures. `long` is from hip to shoulder, `high` the height of the back, `deep` and `wide` half of
// the chest. `neck` leads to the back of the skull at [x, y], and the head goes on from there by `head.long`, falling by `drop`.
function beast(made) {
  const {
    coat,
    below = null,
    above = null,
    spots = null,
    patch,
    long,
    high,
    deep,
    wide,
    waist = 0.85,
  } = made;
  const { rump = 1, hump = 0, legs, neck, head, tail } = made;
  const middle = high - deep;
  const hip = -long / 2;
  const shoulder = long / 2;
  const look = { below, above, spots, patch };
  const start = [shoulder - deep * 0.35, middle + deep * 0.15];
  const [headX, headY] = neck.to;
  const { size, drop = 0.5 } = head;
  const muzzle = head.muzzle ?? 0.5;
  const down = (share) => [headX + size * 0.2 + head.long * share, headY - head.long * drop * share];
  const face = (share, tall, broad) => {
    const [x, y] = down(share);
    return [x, y, 0, size * tall, size * broad];
  };
  return [
    ...still(
      body(
        [
          [hip - deep * 0.72, middle + deep * 0.18 * rump, 0, deep * 0.42, wide * 0.42],
          [hip - deep * 0.3, middle + deep * 0.12 * rump, 0, deep * 0.86, wide * 0.86],
          [hip + deep * 0.35, middle + deep * 0.08 * rump, 0, deep * 0.94, wide * 0.98],
          [-long * 0.02, middle + deep * (1 - waist) * 0.5, 0, deep * waist, wide * 0.96],
          [shoulder - deep * 0.7, middle, 0, deep, wide],
          [shoulder - deep * 0.05, middle + deep * (0.06 + hump), 0, deep * (0.98 + hump * 0.4), wide * 0.86],
          [shoulder + deep * 0.5, middle + deep * 0.1, 0, deep * 0.62, wide * 0.55],
        ],
        coat,
        { sides: 10, ...look },
      ),
    ),
    ...joined(
      [
        body(
          [
            [start[0], start[1], 0, deep * (neck.root ?? 0.72), wide * (neck.root ?? 0.72)],
            [
              start[0] + (headX - start[0]) * 0.5 + (neck.arch ?? 0),
              start[1] + (headY - start[1]) * 0.5,
              0,
              neck.thick * 1.25,
              neck.thick * 1.02,
            ],
            [headX, headY, 0, neck.thick * 0.95, neck.thick * 0.86],
          ],
          neck.coat ?? coat,
          { sides: 8, ...look, above: neck.above ?? above },
        ),
        body(
          [
            face(-0.12, 0.72, 0.68),
            face(0.12, 1, 0.94),
            face(0.42, 0.86, 0.74),
            face(0.72, muzzle * 1.12, muzzle * 1.02),
            face(0.95, muzzle, muzzle),
          ],
          head.coat ?? coat,
          { sides: 8, below: head.below ?? below, bands: head.bands ?? null },
        ),
        bump(
          ...[...down(1.03), 0].map((at, i) => (i === 1 ? at + size * muzzle * 0.35 : at)),
          size * muzzle * 0.55,
          head.nose ?? DARK,
        ),
        eyes(down(0.3)[0], down(0.3)[1] + size * 0.38, size * 0.72, head.eye ?? size * 0.17),
        head.ears
          ? ears(
              headX + size * 0.12,
              headY + size * 0.6,
              size * 0.42,
              head.ears.coat ?? head.coat ?? coat,
              head.ears,
            )
          : [],
        head.more ? head.more(headX, headY, size) : [],
      ],
      NECK,
      start[0],
      start[1],
      Math.hypot(headX - start[0], headY - start[1]),
    ),
    ...joined(
      [tail(hip - deep * 0.85, middle + deep * 0.55)],
      TAIL,
      hip - deep * 0.85,
      middle + deep * 0.55,
      made.tailLong ?? 0.06,
    ),
    ...fourLegs({
      front: shoulder - deep * 0.25,
      back: hip - deep * 0.05,
      spread: wide * 0.62,
      top: middle - deep * 0.05,
      coat: legs.coat ?? coat,
      ...legs,
    }),
    ...(made.more ? still(made.more()) : []),
  ];
}

// Tails, from where they begin.
const tuft =
  (coat, tip, far, thick = 0.005) =>
  (x, y) => [
    along(
      [
        [x + thick, y, thick * 1.4],
        [x - far * 0.22, y - far * 0.4, thick],
        [x - far * 0.24, y - far * 0.82, thick * 0.8],
      ],
      coat,
    ),
    along(
      [
        [x - far * 0.24, y - far * 0.78, thick * 1.1],
        [x - far * 0.24, y - far * 0.94, thick * 2.2],
        [x - far * 0.22, y - far * 1.12, thick * 0.6],
      ],
      tip,
    ),
  ];
const brush = (coat, tip, far, thick) => (x, y) =>
  along(
    [
      [x + thick * 0.5, y, thick * 0.6],
      [x - far * 0.32, y - far * 0.42, thick],
      [x - far * 0.42, y - far * 0.78, thick * 0.95],
      [x - far * 0.4, y - far * 1.05, thick * 0.35],
    ],
    coat,
    { sides: 6, bands: [coat, coat, tip] },
  );
const stub =
  (coat, far, thick, up = -1) =>
  (x, y) =>
    along(
      [
        [x + thick, y, thick],
        [x - far * 0.4, y + far * 0.7 * up, thick * 0.9],
        [x - far * 0.4, y + far * 1.1 * up, thick * 0.3],
      ],
      coat,
    );

const horns = (points, colour, options = {}) =>
  both((side) =>
    body(
      points.map(([x, y, z, thick]) => [x, y, side * z, thick, thick * 0.8]),
      colour,
      { sides: 5, ...options },
    ),
  );

const SAND = "#cb9560";
const HIPPO = "#74605c";
const HIPPO_PINK = "#b98a80";
const CROCODILE = "#66623f";

const cattle = (coat, spots) =>
  beast({
    coat,
    spots,
    patch: 13,
    below: spots ? null : "#a98163",
    long: 0.235,
    high: 0.255,
    deep: 0.066,
    wide: 0.058,
    waist: 0.94,
    hump: 0.08,
    legs: { thick: 0.0128, foot: "hoof" },
    neck: { to: [0.186, 0.264], thick: 0.036, root: 0.82 },
    head: {
      size: 0.032,
      long: 0.082,
      drop: 0.72,
      muzzle: 0.58,
      nose: "#3a2b27",
      below: "#c9b49a",
      ears: { long: 0.012, wide: 0.011, out: 0.042, back: 0.014, flop: 0.6 },
      // The long horns of the cattle in the tombs, shaped like a lyre.
      more: (x, y) =>
        horns(
          [
            [x + 0.004, y + 0.024, 0.014, 0.0082],
            [x + 0.008, y + 0.044, 0.046, 0.0076],
            [x + 0.012, y + 0.084, 0.064, 0.0058],
            [x + 0.006, y + 0.122, 0.052, 0.0022],
          ],
          "#dccfb2",
          { bands: ["#cfc0a0", "#dccfb2", "#4a3b30"] },
        ),
    },
    tail: tuft(coat, DARK, 0.13),
    tailLong: 0.13,
  });

const dogLike = ({ size: s = 1, ...made }) => {
  const scaled = (points) => points.map((value) => value * s);
  return beast({
    long: 0.125 * s,
    high: 0.152 * s,
    deep: 0.027 * s,
    wide: 0.021 * s,
    waist: 0.72,
    ...made,
    legs: { thick: 0.0066 * s, foot: "paw", behind: 1.02, ...made.legs },
    neck: { thick: 0.0145 * s, root: 0.8, ...made.neck, to: scaled(made.neck?.to ?? [0.098, 0.184]) },
    head: { size: 0.0172 * s, long: 0.056 * s, drop: 0.34, muzzle: 0.46, ...made.head },
  });
};

function lion(maned) {
  const coat = "#c79a5c";
  return beast({
    coat,
    below: "#e6cf9f",
    long: 0.215,
    high: 0.252,
    deep: 0.046,
    wide: 0.04,
    waist: 0.86,
    legs: { thick: 0.0148, foot: "paw", behind: 1.02, strong: 1.05 },
    neck: { to: [0.166, 0.27], thick: 0.032, root: 0.95 },
    head: {
      size: 0.034,
      long: 0.06,
      drop: 0.36,
      muzzle: 0.56,
      nose: "#4b2f26",
      below: "#efdfba",
      eye: 0.0052,
      ears: { long: 0.017, wide: 0.012, out: 0.012, back: 0.006, coat: "#a87c48", lining: "#e6cf9f" },
      more: (x, y) =>
        maned
          ? [
              body(
                [
                  [x - 0.108, y - 0.066, 0, 0.044, 0.034],
                  [x - 0.066, y - 0.046, 0, 0.066, 0.052],
                  [x - 0.034, y - 0.018, 0, 0.066, 0.056],
                  [x - 0.014, y - 0.002, 0, 0.05, 0.047],
                ],
                "#7d4f2a",
                { sides: 12, bands: ["#a87440", "#6d4224", "#8f5f33"] },
              ),
              // Locks that hang from it.
              ...[-0.11, -0.088, -0.066, -0.044, -0.022].flatMap((far, i) =>
                both((side) =>
                  body(
                    [
                      [x + far, y - 0.05 - (i % 2) * 0.01, side * 0.026, 0.017, 0.016],
                      [x + far - 0.004, y - 0.088 - (i % 2) * 0.008, side * 0.018, 0.009, 0.009],
                    ],
                    i % 2 ? "#5d381f" : "#74492a",
                    { sides: 5 },
                  ),
                ),
              ),
            ]
          : [],
    },
    tail: (x, y) => [
      along(
        [
          [x + 0.008, y, 0.0095],
          [x - 0.036, y - 0.05, 0.007],
          [x - 0.05, y - 0.118, 0.006],
          [x - 0.076, y - 0.142, 0.0055],
        ],
        coat,
      ),
      bump(x - 0.084, y - 0.146, 0, 0.0135, "#3f281a", 1.6),
    ],
    tailLong: 0.15,
  });
}

function hippoLegs() {
  return fourLegs({
    front: 0.13,
    back: -0.21,
    spread: 0.078,
    top: 0.125,
    thick: 0.036,
    coat: HIPPO,
    foot: "pad",
    behind: 1,
    hock: 0.3,
    strong: 0.8,
  });
}

export const BEASTS = {
  // The dorcas gazelle of the hunting scenes, with ringed horns bent back and a dark line along its side.
  gazelle: () =>
    beast({
      coat: SAND,
      below: "#f6ecd6",
      long: 0.142,
      high: 0.228,
      deep: 0.035,
      wide: 0.0265,
      waist: 0.84,
      legs: { thick: 0.0058, foot: "hoof", stocking: "#d9ad7c" },
      neck: { to: [0.112, 0.291], thick: 0.0122, root: 0.72 },
      head: {
        size: 0.0165,
        long: 0.049,
        drop: 0.62,
        muzzle: 0.46,
        below: "#f6ecd6",
        eye: 0.0036,
        ears: { long: 0.027, wide: 0.0075, out: 0.021, back: 0.014, lining: "#f3dfc4" },
        more: (x, y) => [
          horns(
            [
              [x + 0.007, y + 0.01, 0.0055, 0.0046],
              [x - 0.002, y + 0.036, 0.012, 0.0042],
              [x - 0.02, y + 0.062, 0.017, 0.0034],
              [x - 0.018, y + 0.09, 0.011, 0.001],
            ],
            "#33251d",
          ),
          // The brown stripe down the cheek.
          both((side) =>
            body(
              [
                [x + 0.02, y - 0.002, side * 0.0135, 0.0034, 0.002],
                [x + 0.044, y - 0.022, side * 0.0085, 0.0026, 0.002],
              ],
              "#6f4527",
              thin,
            ),
          ),
        ],
      },
      tail: stub("#33251d", 0.03, 0.0055),
      tailLong: 0.03,
      more: () =>
        both((side) =>
          body(
            [
              [-0.072, 0.186, side * 0.0235, 0.006, 0.0032],
              [-0.02, 0.1845, side * 0.0252, 0.0068, 0.0032],
              [0.048, 0.184, side * 0.0252, 0.006, 0.0032],
            ],
            "#74482a",
            thin,
          ),
        ),
    }),
  // The Nubian ibex of the hills by the Red Sea.
  ibex: () =>
    beast({
      coat: "#a87c52",
      below: "#ead9b8",
      above: "#6d4c33",
      long: 0.158,
      high: 0.246,
      deep: 0.048,
      wide: 0.039,
      waist: 0.92,
      legs: { thick: 0.0086, foot: "hoof", stocking: "#4a3527" },
      neck: { to: [0.128, 0.31], thick: 0.0195, root: 0.8 },
      head: {
        size: 0.0215,
        long: 0.06,
        drop: 0.58,
        muzzle: 0.5,
        coat: "#93693f",
        ears: { long: 0.014, wide: 0.0075, out: 0.027, back: 0.012, flop: 0.3 },
        more: (x, y) => [
          along(
            [
              [x + 0.052, y - 0.034, 0.0065],
              [x + 0.044, y - 0.062, 0.006],
              [x + 0.038, y - 0.082, 0.0012],
            ],
            "#2f221b",
          ),
          horns(
            [
              [x + 0.012, y + 0.014, 0.0085, 0.0112],
              [x + 0.006, y + 0.07, 0.017, 0.0108],
              [x - 0.03, y + 0.116, 0.026, 0.0096],
              [x - 0.082, y + 0.122, 0.034, 0.0078],
              [x - 0.124, y + 0.092, 0.039, 0.0052],
              [x - 0.138, y + 0.054, 0.04, 0.0014],
            ],
            "#5b4634",
            { bands: ["#5b4634", "#7b6248", "#5b4634", "#7b6248", "#5b4634"] },
          ),
          // The ridges on the horns.
          Array.from({ length: 6 }, (_, i) => {
            const turn = 0.25 + i * 0.36;
            return both((side) =>
              bump(
                x - 0.052 + Math.cos(turn) * 0.071,
                y + 0.048 + Math.sin(turn) * 0.084,
                side * (0.012 + i * 0.004),
                0.0078 - i * 0.0006,
                "#4a3829",
                0.5,
              ),
            );
          }),
        ],
      },
      tail: stub("#3d2c21", 0.028, 0.007),
      tailLong: 0.03,
    }),
  // The lean dog of the desert's edge, with tall ears. The Egyptians drew Anubis like this.
  jackal: () =>
    dogLike({
      coat: "#a88a5b",
      below: "#dcc79d",
      above: "#4c4337",
      legs: { coat: "#b08f5d" },
      head: {
        coat: "#a3834f",
        below: "#e2cfa8",
        long: 0.06,
        ears: { long: 0.04, wide: 0.0095, out: 0.009, back: 0.004, lining: "#d8bf95" },
      },
      tail: brush("#8a7350", "#2c2621", 0.085, 0.0125),
      tailLong: 0.08,
    }),
  // The small fox of the edge of the fields, with a tail as long as the rest of it.
  fox: () =>
    dogLike({
      size: 0.78,
      coat: "#b8794a",
      below: "#f0e2c6",
      above: "#9a5f38",
      high: 0.112,
      legs: { stocking: "#4d3527", thick: 0.0048 },
      neck: { to: [0.098, 0.172] },
      head: {
        coat: "#bb7c4c",
        below: "#f5ead2",
        long: 0.044,
        muzzle: 0.36,
        ears: { long: 0.036, wide: 0.011, out: 0.011, back: 0.004, coat: "#8f5a37", lining: "#ecd3b4" },
      },
      tail: brush("#b07246", "#f3e8d0", 0.092, 0.0165),
      tailLong: 0.09,
    }),
  // The striped hyena, high in front and low behind, with a mane along its back.
  hyena: () =>
    dogLike({
      size: 1.42,
      coat: "#b3a184",
      spots: null,
      below: "#cdbd9f",
      high: 0.222,
      deep: 0.041,
      waist: 0.82,
      hump: 0.16,
      rump: -1.4,
      legs: { thick: 0.0098, behind: 0.88, stocking: "#6e6152" },
      neck: { to: [0.108, 0.178], thick: 0.0215, root: 0.85, above: "#4b4138" },
      head: {
        coat: "#8f8069",
        below: "#4b4138",
        size: 0.0275,
        long: 0.062,
        muzzle: 0.56,
        ears: { long: 0.042, wide: 0.013, out: 0.013, back: 0.006, coat: "#6e6152", lining: "#c4b394" },
      },
      tail: brush("#8f8069", "#3f362f", 0.095, 0.018),
      tailLong: 0.09,
      more: () => [
        along(
          [
            [-0.11, 0.187, 0.009, 0.007],
            [-0.03, 0.209, 0.012, 0.007],
            [0.06, 0.234, 0.015, 0.008],
            [0.11, 0.254, 0.012, 0.007],
          ],
          "#4b4138",
          { sides: 6 },
        ),
        [-0.075, -0.035, 0.005, 0.045].flatMap((x) =>
          both((side) =>
            body(
              [
                [x + 0.012, 0.212, side * 0.021, 0.0045, 0.004],
                [x + 0.002, 0.188, side * 0.0305, 0.005, 0.0035],
                [x - 0.004, 0.16, side * 0.026, 0.0035, 0.0035],
              ],
              "#4b4138",
              thin,
            ),
          ),
        ),
      ],
    }),
  lion: () => lion(true),
  lioness: () => lion(false),
  // The hare that stands for the sound "un" in the picture writing: all ears.
  hare: () => [
    ...still(
      body(
        [
          [-0.052, 0.036, 0, 0.018, 0.016],
          [-0.03, 0.043, 0, 0.03, 0.025],
          [0.004, 0.046, 0, 0.026, 0.021],
          [0.036, 0.052, 0, 0.017, 0.014],
        ],
        "#b09468",
        { below: "#efe4cb", above: "#8a7150" },
      ),
      bump(-0.066, 0.05, 0, 0.0095, "#f3ead6"),
    ),
    ...joined(
      [
        along(
          [
            [0.03, 0.056, 0.0125],
            [0.046, 0.072, 0.0135, 0.0115],
            [0.066, 0.069, 0.0085],
          ],
          "#b09468",
          { sides: 7, below: "#efe4cb" },
        ),
        bump(0.0725, 0.069, 0, 0.0032, "#4a3a30"),
        eyes(0.054, 0.076, 0.0096, 0.0032),
        ears(0.044, 0.08, 0.005, "#a4875b", {
          long: 0.058,
          wide: 0.0088,
          out: 0.012,
          back: 0.022,
          lining: "#e5c6a8",
        }),
      ],
      NECK,
      0.026,
      0.05,
      0.04,
    ),
    ...fourLegs({
      front: 0.032,
      back: -0.028,
      spread: 0.0115,
      top: 0.036,
      thick: 0.0048,
      coat: "#b09468",
      foot: "paw",
      strong: 1.3,
    }),
  ],
  hippo: () => [
    ...still(
      body(
        [
          [-0.33, 0.196, 0, 0.072, 0.07],
          [-0.27, 0.192, 0, 0.122, 0.12],
          [-0.17, 0.182, 0, 0.14, 0.146],
          [-0.02, 0.176, 0, 0.144, 0.155],
          [0.11, 0.19, 0, 0.136, 0.134],
          [0.19, 0.206, 0, 0.114, 0.108],
          [0.25, 0.212, 0, 0.084, 0.086],
        ],
        HIPPO,
        { sides: 13, below: HIPPO_PINK, above: "#5f4d4a" },
      ),
      along(
        [
          [-0.352, 0.23, 0.014],
          [-0.375, 0.18, 0.009],
          [-0.372, 0.15, 0.011],
        ],
        "#5f4d4a",
      ),
    ),
    ...hippoLegs(),
    ...joined(
      [
        // The upper half of the head: a broad muzzle with bristles, and the eyes and ears on top.
        body(
          [
            [0.17, 0.236, 0, 0.082, 0.086],
            [0.245, 0.244, 0, 0.068, 0.08],
            [0.315, 0.23, 0, 0.049, 0.064],
            [0.375, 0.222, 0, 0.05, 0.08],
            [0.43, 0.216, 0, 0.049, 0.092],
            [0.462, 0.208, 0, 0.036, 0.078],
          ],
          HIPPO,
          { sides: 12, below: HIPPO_PINK, bands: [HIPPO, HIPPO, HIPPO, HIPPO, "#8a726b"] },
        ),
        both((side) => [
          bump(0.268, 0.297, side * 0.047, 0.02, HIPPO, 1.3),
          bump(0.279, 0.303, side * 0.059, 0.0095, "#191210"),
          bump(0.286, 0.309, side * 0.066, 0.003, "#fff6e0"),
          bump(0.444, 0.256, side * 0.036, 0.0125, "#8a726b", 1.3),
          bump(0.454, 0.262, side * 0.036, 0.0065, "#33241f"),
          body(
            [
              [0.212, 0.296, side * 0.056, 0.012, 0.008],
              [0.206, 0.317, side * 0.07, 0.0165, 0.009],
              [0.2, 0.336, side * 0.076, 0.007, 0.005],
            ],
            HIPPO_PINK,
            { sides: 6 },
          ),
          body(
            [
              [0.42, 0.184, side * 0.058, 0.0095, 0.0095],
              [0.428, 0.144, side * 0.06, 0.0045, 0.0045],
            ],
            "#efe3c4",
            { sides: 5 },
          ),
        ]),
      ],
      UPPER_JAW,
      0.21,
      0.19,
    ),
    ...joined(
      [
        body(
          [
            [0.18, 0.156, 0, 0.06, 0.07],
            [0.3, 0.143, 0, 0.036, 0.06],
            [0.4, 0.144, 0, 0.033, 0.074],
            [0.436, 0.15, 0, 0.024, 0.062],
          ],
          HIPPO_PINK,
          { sides: 10 },
        ),
        both((side) =>
          body(
            [
              [0.4, 0.158, side * 0.046, 0.011, 0.011],
              [0.41, 0.21, side * 0.053, 0.0045, 0.0045],
            ],
            "#efe3c4",
            { sides: 5 },
          ),
        ),
        body(
          [
            [0.2, 0.174, 0, 0.012, 0.043],
            [0.41, 0.17, 0, 0.012, 0.056],
          ],
          "#b5605c",
          { sides: 8 },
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
          [-0.22, 0.05, 0, 0.026, 0.034],
          [-0.13, 0.05, 0, 0.041, 0.066],
          [-0.02, 0.05, 0, 0.046, 0.08],
          [0.1, 0.052, 0, 0.04, 0.066],
          [0.19, 0.056, 0, 0.033, 0.05],
        ],
        CROCODILE,
        { sides: 11, below: "#cfc494", spots: "#4d4a2f", patch: 34 },
      ),
      // Rows of plates along the back.
      Array.from({ length: 9 }, (_, i) => -0.18 + i * 0.038).flatMap((x, i) =>
        [-0.036, -0.013, 0.013, 0.036].map((z) =>
          body(
            [
              [x - 0.015, 0.089 - Math.abs(z) * 0.28, z, 0.006, 0.0075],
              [x - 0.002, 0.101 - Math.abs(z) * 0.3, z, 0.004, 0.0035],
              [x + 0.011, 0.089 - Math.abs(z) * 0.28, z, 0.006, 0.0075],
            ],
            i % 2 ? "#4b452d" : "#575035",
            thin,
          ),
        ),
      ),
      both((side) =>
        [-0.14, 0.11].map((x) => [
          body(
            [
              [x, 0.052, side * 0.05, 0.022, 0.022],
              [x + (x > 0 ? 0.022 : -0.022), 0.036, side * 0.094, 0.0165, 0.0165],
              [x + 0.02, 0.012, side * 0.122, 0.0095, 0.0115],
            ],
            "#5c573a",
            { sides: 6 },
          ),
          [-0.008, 0.003, 0.014].map((z) =>
            body(
              [
                [x + 0.018, 0.009, side * (0.121 + z * 0.4), 0.006, 0.006],
                [x + 0.052, 0.004, side * (0.124 + z), 0.0028, 0.0034],
              ],
              "#5c573a",
              thin,
            ),
          ),
        ]),
      ),
    ),
    ...joined(
      [
        body(
          [
            [0.17, 0.068, 0, 0.025, 0.05],
            [0.235, 0.073, 0, 0.0235, 0.047],
            [0.29, 0.065, 0, 0.0135, 0.0295],
            [0.36, 0.061, 0, 0.0105, 0.0225],
            [0.412, 0.063, 0, 0.0115, 0.0215],
          ],
          CROCODILE,
          { sides: 9, below: "#cfc494", spots: "#4d4a2f", patch: 40 },
        ),
        both((side) => [
          bump(0.232, 0.095, side * 0.0225, 0.0125, "#50492f", 1.4),
          bump(0.238, 0.098, side * 0.0305, 0.006, "#d9b84a"),
          bump(0.241, 0.098, side * 0.0345, 0.0028, "#17110e"),
          bump(0.416, 0.073, side * 0.0085, 0.005, "#3f3a27"),
          ...[0.285, 0.31, 0.335, 0.36, 0.385, 0.405].map((x) =>
            body(
              [
                [x, 0.056, side * 0.0205, 0.0042, 0.0036],
                [x, 0.041, side * 0.022, 0.0008, 0.0008],
              ],
              "#f7f0dc",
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
      [
        body(
          [
            [0.17, 0.04, 0, 0.02, 0.047],
            [0.25, 0.038, 0, 0.0125, 0.037],
            [0.33, 0.04, 0, 0.0095, 0.021],
            [0.405, 0.042, 0, 0.0075, 0.0165],
          ],
          "#c3b27f",
          { sides: 8 },
        ),
        both((side) =>
          [0.3, 0.34, 0.38].map((x) =>
            body(
              [
                [x, 0.045, side * 0.017, 0.0036, 0.0032],
                [x, 0.058, side * 0.018, 0.0008, 0.0008],
              ],
              "#f7f0dc",
              thin,
            ),
          ),
        ),
      ],
      LOWER_JAW,
      0.19,
      0.04,
    ),
    // The tail lies in a bend, and has a comb along the top.
    ...still(
      body(
        [
          [-0.18, 0.05, 0, 0.034, 0.046],
          [-0.27, 0.045, 0.012, 0.028, 0.03],
          [-0.36, 0.037, 0.042, 0.024, 0.018],
          [-0.44, 0.026, 0.09, 0.016, 0.0095],
          [-0.5, 0.015, 0.14, 0.004, 0.0035],
        ],
        "#5f5a3b",
        { sides: 9, below: "#b9ae80", spots: "#474229", patch: 26 },
      ),
      Array.from({ length: 9 }, (_, i) => {
        const x = -0.21 - i * 0.03;
        // Where the top of the tail is at this place: [x, y, z].
        const ridge = [
          [-0.18, 0.082, 0],
          [-0.27, 0.071, 0.012],
          [-0.36, 0.059, 0.042],
          [-0.44, 0.04, 0.09],
          [-0.5, 0.018, 0.14],
        ];
        const after = Math.max(
          1,
          ridge.findIndex((point) => point[0] <= x),
        );
        const share = (ridge[after - 1][0] - x) / (ridge[after - 1][0] - ridge[after][0]);
        const [top, across] = [1, 2].map(
          (k) => ridge[after - 1][k] + (ridge[after][k] - ridge[after - 1][k]) * share,
        );
        return body(
          [
            [x + 0.013, top - 0.008, across, 0.007, 0.0036],
            [x - 0.004, top + 0.013, across + 0.003, 0.003, 0.0014],
            [x - 0.013, top - 0.012, across + 0.006, 0.006, 0.0036],
          ],
          "#403b26",
          thin,
        );
      }),
    ),
  ],

  // ---- Tame ones ----
  cow: () => cattle("#8a5233", null),
  spottedCow: () => cattle("#eadfca", "#33261f"),
  goat: () =>
    beast({
      coat: "#d6c3a2",
      spots: "#6f4c33",
      patch: 24,
      long: 0.112,
      high: 0.158,
      deep: 0.037,
      wide: 0.031,
      waist: 1,
      legs: { thick: 0.0072, foot: "hoof", stocking: "#5a4030" },
      neck: { to: [0.09, 0.19], thick: 0.0155, root: 0.75 },
      head: {
        size: 0.0165,
        long: 0.046,
        drop: 0.66,
        muzzle: 0.52,
        coat: "#73503a",
        ears: { long: 0.012, wide: 0.008, out: 0.021, back: 0.004, flop: 1.6 },
        more: (x, y) => [
          horns(
            [
              [x + 0.006, y + 0.012, 0.007, 0.0052],
              [x - 0.006, y + 0.036, 0.016, 0.0046],
              [x - 0.03, y + 0.045, 0.028, 0.0034],
              [x - 0.046, y + 0.034, 0.038, 0.001],
            ],
            "#7d6a50",
          ),
          along(
            [
              [x + 0.04, y - 0.028, 0.005],
              [x + 0.033, y - 0.054, 0.0012],
            ],
            "#4a3428",
          ),
        ],
      },
      tail: stub("#6f4c33", 0.024, 0.006, 1),
      tailLong: 0.03,
    }),
  sheep: () =>
    beast({
      coat: "#e9dcc2",
      spots: "#d9c8a8",
      patch: 46,
      long: 0.118,
      high: 0.17,
      deep: 0.047,
      wide: 0.044,
      waist: 1.04,
      legs: { thick: 0.0074, foot: "hoof", coat: "#d2c0a0", stocking: "#6b5240", strong: 0.8 },
      neck: { to: [0.098, 0.182], thick: 0.022, root: 0.86 },
      head: {
        size: 0.0185,
        long: 0.048,
        drop: 0.72,
        muzzle: 0.56,
        coat: "#7d5f48",
        spots: null,
        ears: { long: 0.01, wide: 0.0085, out: 0.023, back: 0.002, flop: 1.5 },
        // The ram of Amun, whose horns curl down round its ears.
        more: (x, y) =>
          horns(
            [
              [x + 0.006, y + 0.013, 0.01, 0.0075],
              [x - 0.014, y + 0.018, 0.021, 0.0078],
              [x - 0.024, y - 0.004, 0.028, 0.0068],
              [x - 0.008, y - 0.02, 0.032, 0.005],
              [x + 0.01, y - 0.014, 0.036, 0.0016],
            ],
            "#c9b48c",
          ),
      },
      tail: stub("#e0d2b4", 0.05, 0.0105),
      tailLong: 0.05,
    }),
  donkey: () =>
    beast({
      coat: "#978b7e",
      below: "#e6dccb",
      above: "#6f655a",
      long: 0.192,
      high: 0.242,
      deep: 0.05,
      wide: 0.044,
      waist: 0.94,
      legs: { thick: 0.0104, foot: "hoof" },
      neck: { to: [0.158, 0.31], thick: 0.0225, root: 0.78, above: "#3c332d" },
      head: {
        size: 0.0255,
        long: 0.075,
        drop: 0.78,
        muzzle: 0.58,
        below: "#e6dccb",
        bands: ["#978b7e", "#978b7e", "#c9beae", "#ece3d4"],
        nose: "#8a7d70",
        ears: { long: 0.078, wide: 0.0125, out: 0.02, back: 0.018, lining: "#d8ccba" },
      },
      tail: tuft("#8b8073", DARK, 0.12, 0.0046),
      tailLong: 0.12,
      // The baskets it carries, and the blanket under them.
      more: () => [
        both((side) => [
          body(
            [
              [-0.078, 0.187, side * 0.074, 0.042, 0.024],
              [-0.058, 0.18, side * 0.078, 0.058, 0.036],
              [0.03, 0.18, side * 0.078, 0.058, 0.036],
              [0.05, 0.187, side * 0.074, 0.042, 0.024],
            ],
            "#b08d55",
            { sides: 8, spots: "#8f6f3c", patch: 60 },
          ),
          body(
            [
              [-0.06, 0.236, side * 0.076, 0.007, 0.036],
              [0.034, 0.236, side * 0.076, 0.007, 0.036],
            ],
            "#d8bf8a",
            { sides: 6 },
          ),
        ]),
        body(
          [
            [-0.066, 0.24, 0, 0.007, 0.062],
            [0.042, 0.242, 0, 0.007, 0.06],
          ],
          "#8f4a36",
          { sides: 8 },
        ),
      ],
    }),
  // The horse that pulls the chariots: small, fine and high-spirited.
  horse: () => horse("#80513a", "#261a15"),
  greyHorse: () => horse("#d9d0c2", "#8c8378"),
  // The hound of the hunts, with a tail curled over its back.
  dog: () =>
    dogLike({
      coat: "#c08d55",
      below: "#ecd9b4",
      head: {
        long: 0.055,
        ears: { long: 0.034, wide: 0.009, out: 0.009, back: 0.002, lining: "#e6c49c" },
      },
      tail: (x, y) =>
        along(
          [
            [x + 0.008, y - 0.002, 0.0068],
            [x - 0.016, y + 0.02, 0.0056],
            [x - 0.004, y + 0.046, 0.005],
            [x + 0.018, y + 0.04, 0.0046],
            [x + 0.018, y + 0.022, 0.0024],
          ],
          "#c08d55",
        ),
      tailLong: 0.03,
      more: () => collar(0.075, 0.156, 0.0185),
    }),
  // A short-legged dog with patches, as they lie under the chairs in the tombs.
  houseDog: () =>
    dogLike({
      size: 0.92,
      coat: "#efe2c8",
      spots: "#4a3327",
      patch: 24,
      high: 0.118,
      deep: 0.026,
      wide: 0.022,
      waist: 0.92,
      legs: { thick: 0.0068 },
      neck: { to: [0.094, 0.166], thick: 0.0155 },
      head: {
        coat: "#5b3f30",
        below: "#efe2c8",
        long: 0.042,
        muzzle: 0.52,
        ears: { long: 0.016, wide: 0.0105, out: 0.014, back: 0.008, flop: 1.2 },
      },
      tail: stub("#efe2c8", 0.05, 0.0055, 1),
      tailLong: 0.05,
    }),
  cat: () =>
    beast({
      coat: "#bf9560",
      below: "#ecdab4",
      spots: "#7d5a37",
      patch: 70,
      long: 0.084,
      high: 0.092,
      deep: 0.018,
      wide: 0.0155,
      waist: 0.96,
      legs: { thick: 0.0048, foot: "paw", behind: 1.02 },
      neck: { to: [0.063, 0.103], thick: 0.0105, root: 0.8 },
      head: {
        size: 0.0145,
        long: 0.02,
        drop: 0.25,
        muzzle: 0.5,
        nose: "#a5655a",
        below: "#f3e6c8",
        eye: 0.0026,
        ears: { long: 0.0165, wide: 0.0068, out: 0.004, back: 0.001, lining: "#e3b196" },
      },
      tail: (x, y) =>
        along(
          [
            [x + 0.006, y - 0.002, 0.0052],
            [x - 0.028, y - 0.008, 0.0046],
            [x - 0.056, y + 0.012, 0.0044],
            [x - 0.062, y + 0.038, 0.0036],
          ],
          "#bf9560",
          { bands: ["#bf9560", "#8a6640", "#4d3524"] },
        ),
      tailLong: 0.06,
    }),
  pig: () =>
    beast({
      coat: "#6e5348",
      spots: "#4c3831",
      patch: 20,
      below: "#a37f70",
      long: 0.122,
      high: 0.14,
      deep: 0.041,
      wide: 0.037,
      waist: 1.02,
      hump: 0.12,
      legs: { thick: 0.0082, foot: "hoof", hock: 0.7 },
      neck: { to: [0.092, 0.112], thick: 0.0275, root: 0.9 },
      head: {
        size: 0.0255,
        long: 0.062,
        drop: 0.42,
        muzzle: 0.44,
        nose: "#b98476",
        eye: 0.003,
        ears: { long: 0.026, wide: 0.0115, out: 0.013, back: -0.006, flop: 0.15 },
      },
      tail: (x, y) =>
        along(
          [
            [x + 0.006, y - 0.004, 0.0042],
            [x - 0.014, y + 0.004, 0.0034],
            [x - 0.018, y - 0.012, 0.0028],
            [x - 0.026, y - 0.004, 0.0014],
          ],
          "#6e5348",
        ),
      tailLong: 0.03,
      // Bristles along the back.
      more: () =>
        along(
          [
            [-0.05, 0.135, 0.004, 0.004],
            [0.01, 0.139, 0.007, 0.004],
            [0.07, 0.139, 0.007, 0.004],
          ],
          "#33251f",
        ),
    }),
};

const collar = (x, y, size) =>
  body(
    [
      [x - 0.0035, y - 0.0035, 0, size, size * 0.9],
      [x + 0.0035, y + 0.0035, 0, size, size * 0.9],
    ],
    "#a8402e",
    { sides: 8 },
  );

function horse(coat, mane) {
  return beast({
    coat,
    long: 0.216,
    high: 0.312,
    deep: 0.059,
    wide: 0.05,
    waist: 0.88,
    legs: { thick: 0.0118, foot: "hoof", stocking: mane, strong: 1.05 },
    neck: { to: [0.172, 0.424], thick: 0.0265, root: 0.86, arch: 0.004 },
    head: {
      size: 0.0285,
      long: 0.092,
      drop: 0.95,
      muzzle: 0.5,
      nose: "#2a1d18",
      ears: { long: 0.032, wide: 0.008, out: 0.007, back: 0.001 },
      more: (x, y) => [
        // The mane stands up, cut short, with a lock between the ears.
        along(
          [
            [x - 0.095, y - 0.128, 0.014, 0.006],
            [x - 0.048, y - 0.052, 0.02, 0.0072],
            [x - 0.018, y + 0.004, 0.0205, 0.0072],
            [x + 0.012, y + 0.03, 0.013, 0.007],
            [x + 0.032, y + 0.004, 0.005, 0.005],
          ],
          mane,
          { sides: 6 },
        ),
      ],
    },
    tail: (x, y) =>
      along(
        [
          [x + 0.012, y + 0.004, 0.012],
          [x - 0.026, y - 0.012, 0.0145],
          [x - 0.046, y - 0.09, 0.0175],
          [x - 0.04, y - 0.18, 0.006],
        ],
        mane,
        { sides: 7 },
      ),
    tailLong: 0.18,
  });
}
