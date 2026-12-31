// What is left of a cedar cargo boat once the river has broken her in two: the stern with its cabin, the bow, the mast, and
// the sail that lies on the water. Seen from outside and from inside, with the ribs showing where planks are gone.
// The two halves have the same shape as the whole boat in sailing-boats.js, and turn around the place where she broke.
import {
  beamOfCedar,
  block,
  cabin,
  CEDAR_END,
  footOfCedar,
  pole,
  rimOfCedar,
  shapeOf,
} from "./sailing-boats.js";
import { mergeWithSails, sailCloth } from "./sail-cloth.js";

export const BROKE_AT = 0.15; // along the boat, just behind the mast
const PLANKS = ["#8d4a29", "#7c4025", "#99552f", "#6f3920", "#a26036"];
const WET = ["#54301d", "#482817", "#5e3722"]; // below the water line
const INSIDE = ["#4a2a19", "#3d2214", "#553220"];
const FRESH = "#dba873"; // wood that has only just been torn
const RIB = "#5f3820";
const EDGE = "#4d2614";
const DECK = ["#b07c4e", "#a06f44", "#bb8858"];
const ROPE = "#a58a58";
const SPAR = "#6b4527";

const ROWS = 9;
const THICK = 0.055;
const PLANK = 0.62;
// How far each row of planks reaches past the break. What is missing from one half is still on the other.
const TORN = [0.12, -0.2, 0.26, -0.08, 0.38, -0.3, 0.18, -0.24, 0.1];
// Planks that came off when she struck, as [row, plank], on the side that lies uppermost.
const GONE = {
  stern: ["2 -2", "3 -2", "3 -3", "4 -3"],
  bow: ["1 2", "2 2", "2 1", "4 3"],
};

const partOf = (z) => (z + CEDAR_END) / (2 * CEDAR_END);

function skin(row, z, side, inwards = 0) {
  const part = partOf(z);
  const angle = (row / ROWS) * (Math.PI / 2);
  const [low, high] = [footOfCedar(part), rimOfCedar(part)];
  const x = Math.sin(angle) ** 0.8 * beamOfCedar(part);
  return [
    side * Math.max(0, x - inwards * Math.sin(angle)),
    high - (high - low) * Math.cos(angle) + inwards * Math.cos(angle),
    z - BROKE_AT,
  ];
}

function skinPlanks(half) {
  const faces = [];
  const way = half === "bow" ? 1 : -1;
  const quad = (a, b, c, d, colour) => faces.push({ corners: [a, b, c, a, c, d], colour });
  for (const side of [-1, 1]) {
    for (let row = 0; row < ROWS; row++) {
      const cut = BROKE_AT + TORN[row] + side * TORN[(row * 4 + 2) % ROWS] * 0.4;
      const shift = (row % 3) * (PLANK / 3);
      for (let plank = -6; plank <= 6; plank++) {
        let from = Math.max(-CEDAR_END, plank * PLANK + shift);
        let to = Math.min(CEDAR_END, (plank + 1) * PLANK + shift);
        const torn = from < cut && to > cut;
        [from, to] = half === "bow" ? [Math.max(from, cut), to] : [from, Math.min(to, cut)];
        if (to - from < 0.01 || (side < 0 && GONE[half].includes(`${row} ${plank}`))) {
          continue;
        }
        const number = Math.abs(row * 7 + plank * 5);
        const outer = row > ROWS - 2 ? EDGE : (row < 4 ? WET : PLANKS)[number % (row < 4 ? 3 : 5)];
        // Two or three short pieces, so that a plank follows the curve of the hull.
        const pieces = 3;
        for (let i = 0; i < pieces; i++) {
          const [z0, z1] = [from + ((to - from) * i) / pieces, from + ((to - from) * (i + 1)) / pieces];
          const [a, b, c, d] = [
            skin(row, z0, side),
            skin(row + 0.93, z0, side),
            skin(row + 0.93, z1, side),
            skin(row, z1, side),
          ];
          const [e, f, g, h] = [
            skin(row, z0, side, THICK),
            skin(row + 1, z0, side, THICK),
            skin(row + 1, z1, side, THICK),
            skin(row, z1, side, THICK),
          ];
          const inner = INSIDE[number % 3];
          if (side > 0) {
            quad(a, b, c, d, outer);
            quad(h, g, f, e, inner);
          } else {
            quad(d, c, b, a, outer);
            quad(e, f, g, h, inner);
          }
          if (row === ROWS - 1) {
            quad(...(side > 0 ? [b, f, g, c] : [c, g, f, b]), EDGE);
          }
        }
        if (torn) {
          // The torn end is pale, and splinters stand out of it.
          const end = [
            skin(row, cut, side),
            skin(row + 0.93, cut, side),
            skin(row + 1, cut, side, THICK),
            skin(row, cut, side, THICK),
          ];
          quad(...end, FRESH);
          quad(...end.toReversed(), FRESH);
          const point = skin(
            row + 0.3 + (number % 3) * 0.2,
            cut - way * (0.1 + (number % 4) * 0.05),
            side,
            THICK / 2,
          );
          faces.push(
            { corners: [end[0], end[1], point], colour: FRESH },
            { corners: [point, end[1], end[0]], colour: PLANKS[2] },
          );
        }
      }
    }
  }
  return shapeOf(faces);
}

// A rib follows the inside of the hull from the keel to a little above the edge.
function rib(z, top = ROWS) {
  const parts = [];
  for (const side of [-1, 1]) {
    for (let row = 0; row < top; row += 2) {
      parts.push(
        pole(
          skin(row, z, side, THICK + 0.02),
          skin(Math.min(top, row + 2), z, side, THICK + 0.02),
          0.045,
          RIB,
          { sides: 5 },
        ),
      );
    }
  }
  return parts;
}

// Deck planks lie across the beams. Near the break most of them are gone or stand on end.
function deck(from, to, missing) {
  const parts = [];
  const step = 0.17;
  for (let i = 0; from + i * step < to; i++) {
    const z = from + i * step + step / 2;
    if (!missing(i, z)) {
      const wide = beamOfCedar(partOf(z)) * 1.8;
      parts.push(
        block(
          wide,
          0.045,
          step * 0.9,
          DECK[(i * 2) % 3],
          ((i % 3) - 1) * 0.02,
          rimOfCedar(partOf(z)) - 0.17,
          z - BROKE_AT,
        ),
      );
    }
  }
  return parts;
}

const beams = (places) =>
  places.map((z) => {
    const part = partOf(z);
    return block(
      beamOfCedar(part) * 2 + 0.1,
      0.09,
      0.11,
      PLANKS[4],
      0,
      rimOfCedar(part) - 0.27,
      z - BROKE_AT,
    );
  });

const local = ([x, y, z]) => [x, y, z - BROKE_AT];

function stern() {
  const oarPost = (side) =>
    pole(local([side * 0.36, 0.95, -2.1]), local([side * 0.36, 1.85, -2.1]), 0.045, EDGE);
  return [
    skinPlanks("stern"),
    ...[-2.2, -1.75, -1.3, -0.85, -0.4, 0].flatMap((z) => rib(z)),
    ...beams([-1.5, -1, -0.5]),
    ...deck(-2.5, 0.1, (i, z) => z > -0.35 || (z > -0.9 && i % 3 === 0)),
    pole(local([0, 1.45, -2.8]), local([0, 2.3, -2.98]), 0.1, EDGE, { thin: 0.07 }),
    ...cabin(-1.45 - BROKE_AT, 0.85, 0.55),
    ...[-1, 1].map(oarPost),
    // One steering oar still hangs from its post.
    pole(local([0.3, 2.05, -1.95]), local([0.62, 0.35, -2.85]), 0.035, SPAR),
    pole(local([0.6, 0.45, -2.8]), local([0.7, -0.1, -3.08]), 0.11, PLANKS[2], { sides: 4 }),
    // Deck planks that the break has pushed up.
    pole(local([-0.3, 0.6, -0.35]), local([-0.42, 1.05, 0.12]), 0.05, DECK[0], { sides: 4 }),
    pole(local([0.25, 0.62, -0.25]), local([0.16, 0.95, 0.3]), 0.05, DECK[2], { sides: 4 }),
  ];
}

const bow = () => [
  skinPlanks("bow"),
  ...[0.35, 0.8, 1.25, 1.7, 2.15].flatMap((z) => rib(z)),
  // Ribs that have lost their planks reach out past the break.
  ...rib(0.02, 6),
  ...beams([1, 1.5]),
  ...deck(0.1, 2.5, (i, z) => z < 0.75 || (z < 1.3 && i % 3 === 1)),
  pole(local([0, 1.45, 2.8]), local([0, 2.15, 3.08]), 0.1, EDGE, { thin: 0.07 }),
  pole([0, 0.55, 0.2], [0, 1.25, 0.2], 0.075, SPAR, { sides: 8 }), // the stump of the mast
  pole([0.03, 1.2, 0.22], [0.07, 1.42, 0.2], 0.03, FRESH, { thin: 0.004, sides: 4 }),
  pole(local([0, 2.1, 3.05]), local([0.7, 0.55, 1.9]), 0.016, ROPE, { sides: 4 }),
];

// ---- The mast ----

export const MAST = 2.95; // what breaks off, from its lower end up
const YARD = 1.7;

const spars = () => [
  pole([0, 0, 0], [0, MAST, 0], 0.075, SPAR, { thin: 0.05, sides: 8 }),
  pole([0, 0.02, 0], [0.05, -0.2, 0.02], 0.045, FRESH, { thin: 0.004, sides: 4 }),
  pole([-YARD, 2.45, 0.1], [YARD, 2.45, 0.1], 0.05, SPAR),
  pole([0, 2.9, 0], [YARD * 0.8, 2.45, 0.1], 0.01, ROPE, { sides: 4 }),
  pole([0, 2.9, 0], [-YARD * 0.8, 2.45, 0.1], 0.01, ROPE, { sides: 4 }),
];

const sailAt = (across, up) => [
  (across - 0.5) * 3.1,
  0.3 + 2.15 * up,
  0.1 + 0.5 * Math.sin(across * Math.PI) * Math.sin(up * Math.PI * 0.92 + 0.1),
];

// Linen on the water: creased, with ragged edges, split from one side, and sinking at the far corners.
function floating(across, up) {
  const ragged = 0.07 * Math.sin(across * 19) + 0.05 * Math.sin(across * 43 + 1);
  const x = (across - 0.5) * 2.7 + 0.08 * Math.sin(up * 13);
  const z = up * (1.6 + ragged) + 0.12 * Math.sin(across * 6);
  const far = Math.max(0, Math.hypot(across - 0.5, up * 0.7) - 0.42);
  return [x, 0.05 + 0.055 * Math.sin(across * 17 + up * 5) * Math.cos(up * 11 - across * 4) - far * 0.5, z];
}

const tornSail = () => [
  sailCloth((across, up) => floating(across * 0.56, up), 22, 14, "poor"),
  sailCloth(
    (across, up) => {
      const [x, y, z] = floating(0.6 + across * 0.4 + 0.06 * up, up * (0.8 - 0.25 * across));
      return [x + 0.14 * up, y, z + 0.1];
    },
    12,
    12,
    "poor",
  ),
];

// Goods and pieces of the boat that the river carries off.
const brokenPlank = () => [
  block(0.9, 0.05, 0.13, PLANKS[2], 0, -0.025, 0),
  pole([0.45, 0, 0.03], [0.62, 0.01, 0.05], 0.035, FRESH, { thin: 0.004, sides: 4 }),
  pole([-0.45, 0, -0.03], [-0.58, 0, -0.01], 0.035, FRESH, { thin: 0.004, sides: 4 }),
];

export const WRECK_MODELS = {
  wreckStern: { parts: stern },
  wreckBow: { parts: bow },
  fallingMast: { parts: () => [mergeWithSails([...spars(), sailCloth(sailAt, 14, 9, "poor")])] },
  fallenMast: { parts: spars },
  tornSail: { parts: tornSail, flat: true },
  brokenPlank: { parts: brokenPlank, flat: true },
  floatingJar: {
    parts: () => [
      pole([0, 0, -0.12], [0, 0, 0.08], 0.07, "#a8694f", { thin: 0.055, sides: 9 }),
      pole([0, 0, 0.08], [0, 0, 0.14], 0.03, "#8b523c", { thin: 0.035, sides: 9 }),
    ],
    flat: true,
  },
  foamPiece: { parts: () => [block(0.03, 0.028, 0.03, "#eaf3f0", 0, -0.014, 0)], flat: true },
};
