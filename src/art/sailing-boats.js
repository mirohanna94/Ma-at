// The sailing boats of the Nile. Feluccas are small and quick, with one tall slanted sail, and carry people and light
// goods. Cargo boats are big, built of cedar planks, with a wide linen sail that is only up when they go south with the
// wind. Going north the river carries them, so the sail is down and the crew row.
// Reed boats are what fishermen use.
// Every boat points along z, and its water line is a little above 0.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Quaternion,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint } from "./paint.js";

const CEDAR = ["#96502c", "#a35a33", "#8a4827", "#ad653b"];
const CEDAR_DECK = ["#c08a58", "#b57f4e"];
const DARK_CEDAR = "#5f3019";
const OLD_WOOD = ["#7c5f42", "#866849", "#735739"];
const OLD_DECK = ["#a5875f", "#997b55"];
const SPAR = "#6b4527";
const LINEN = "#f5ecd6";
const SEAM = "#e3d6b4";
const ROPE = "#8a7145";
const MAT = "#b8975e";
const MAT_EDGE = "#8c6b3d";
const SKIN = "#8f5836";
const HAIR = "#1d1a22";

const UP = new Vector3(0, 1, 0);

// A round pole or a rope from one place to another.
export function pole(
  [fromX, fromY, fromZ],
  [toX, toY, toZ],
  thick,
  colour,
  { thin = thick, sides = 6 } = {},
) {
  const from = new Vector3(fromX, fromY, fromZ);
  const way = new Vector3(toX, toY, toZ).sub(from);
  const shape = new CylinderGeometry(thin, thick, way.length(), sides);
  shape.applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.clone().normalize()));
  const middle = from.addScaledVector(way, 0.5);
  return paint(shape.translate(middle.x, middle.y, middle.z), colour);
}

export const block = (width, height, depth, colour, x, y, z) =>
  paint(new BoxGeometry(width, height, depth).translate(x, y + height / 2, z), colour);

export function shapeOf(faces) {
  const places = [];
  const colours = [];
  for (const { corners, colour } of faces) {
    const { r, g, b } = new Color(colour);
    for (const corner of corners) {
      places.push(...corner);
      colours.push(r, g, b);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

const mirrored = ([x, y, z]) => [-x, y, z];

// A hull from cross-sections. Along the boat `part` goes from 0 at the back to 1 at the front, and `beam`, `foot` and
// `rim` say how wide, how low and how high it is there.
function hull({ from, to, steps, beam, foot, rim, planks, edge, deck, sink }) {
  const rows = 6;
  const faces = [];
  const section = (step) => {
    const part = step / steps;
    const low = foot(part);
    const high = rim(part);
    return Array.from({ length: rows + 1 }, (_, row) => {
      const angle = (row / rows) * (Math.PI / 2);
      return [
        Math.sin(angle) ** 0.8 * beam(part),
        high - (high - low) * Math.cos(angle),
        from + (to - from) * part,
      ];
    });
  };
  const add = (corners, colour) => faces.push({ corners, colour });
  for (let step = 0; step < steps; step++) {
    const here = section(step);
    const next = section(step + 1);
    for (let row = 0; row < rows; row++) {
      // Short planks laid like bricks, as Herodotus saw it done.
      const plank = Math.floor((step + (row % 2)) / 2);
      const colour = row === rows - 1 ? edge : planks[(row * 3 + plank * 5) % planks.length];
      const side = [here[row], here[row + 1], next[row + 1], here[row], next[row + 1], next[row]];
      add(side, colour);
      add(side.map(mirrored).toReversed(), colour);
    }
    const [back, front] = [here[rows], next[rows]].map(([x, y, z]) => [x * 0.94, y - sink, z]);
    add([back, mirrored(back), front, mirrored(back), mirrored(front), front], deck[step % 2]);
    // The inside of the rim, so that you can't see through it.
    const rail = [here[rows], back, front, here[rows], front, next[rows]];
    add(rail, edge);
    add(rail.map(mirrored).toReversed(), edge);
  }
  // A flat back, on boats that have one.
  const last = section(0);
  for (let row = 0; row < rows; row++) {
    const across = [last[row], mirrored(last[row]), mirrored(last[row + 1]), last[row + 1]];
    add([across[0], across[1], across[2], across[0], across[2], across[3]], planks[row % planks.length]);
  }
  return shapeOf(faces);
}

// Cloth that shows from both sides. `at` gives the place for `across` and `up`, both from 0 to 1.
// `look` gives another colour for a piece of it, or null where there's a hole.
export function cloth(at, acrossSteps, upSteps, look = () => undefined) {
  const faces = [];
  for (let i = 0; i < acrossSteps; i++) {
    for (let j = 0; j < upSteps; j++) {
      const corner = (moreAcross, moreUp) => at((i + moreAcross) / acrossSteps, (j + moreUp) / upSteps);
      const corners = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 0), corner(1, 1), corner(0, 1)];
      const own = look(i, j);
      if (own === null) {
        continue;
      }
      const colour = own ?? (i % 2 ? SEAM : LINEN);
      faces.push({ corners, colour }, { corners: corners.toReversed(), colour });
    }
  }
  return shapeOf(faces);
}

const along = (part) => 2 * part - 1; // from -1 at the back to 1 at the front
const between = (from, to, part) => from.map((value, i) => value + (to[i] - value) * part);

// ---- The felucca ----

const FELUCCA_MAST = [0, 0, 0.55];
const TACK = [0, 0.72, 1.62]; // the low front corner of the sail
const PEAK = [0, 4.7, -0.95];
const SHEET = [0, 1, -1.3]; // the low back corner

// Without a weavers' guild people sew their sails from whatever they have: small, brown and full of patches. A guild's are
// big, whole and white, with a coloured edge. Both are made of the same number of pieces, so that one can turn into the
// other (sails.js).
const POOR_LINEN = ["#d9c79d", "#cdb98b"];
const PATCHES = ["#8a6a3f", "#e6dcc0", "#6f5a3c", "#a5763f"];
const FINE_LINEN = ["#fffaf0", "#f6eedb"];
const EDGES = ["#b23a2a", "#2f6f9e"];
const SAILS = {
  poor: {
    felucca: { peak: 0.74, sheet: 0.84, belly: 0.3 },
    cedar: { width: 2.35, low: 1.62, high: 3.2, belly: 0.36 },
    colour: (i, j) => ((i * 5 + j * 7) % 6 === 1 ? PATCHES[(i + j * 3) % 4] : POOR_LINEN[i % 2]),
  },
  fine: {
    felucca: { peak: 1.14, sheet: 1.1, belly: 0.56 },
    cedar: { width: 3.55, low: 1.42, high: 3.85, belly: 0.66 },
    colour: (i, j, tall) => EDGES[[0, tall - 1].indexOf(j)] ?? FINE_LINEN[i % 2],
  },
};

const feluccaHull = () =>
  hull({
    from: -1.7,
    to: 1.95,
    steps: 12,
    beam: (part) => 0.6 * Math.max(0.03, 1 - Math.max(0, along(part)) ** 2.3 - 0.42 * (1 - part) ** 3),
    foot: (part) => 0.5 * Math.max(0, along(part)) ** 3,
    rim: (part) => 0.5 + 0.34 * Math.max(0, along(part)) ** 2 + 0.08 * (1 - part) ** 2,
    planks: OLD_WOOD,
    edge: "#e4d9bd",
    deck: OLD_DECK,
    sink: 0.14,
  });

const feluccaFittings = () => [
  pole(FELUCCA_MAST, [0, 3.1, 0.4], 0.055, SPAR, { thin: 0.04 }),
  ...[-0.75, -0.1, 0.95].map((z) => block(z > 0.5 ? 0.6 : 0.86, 0.05, 0.16, OLD_WOOD[2], 0, 0.44, z)),
  // The rudder and the man who holds it.
  block(0.05, 0.62, 0.3, OLD_WOOD[2], 0, 0.02, -1.84),
  pole([0, 0.66, -1.8], [0.08, 0.76, -1.2], 0.025, SPAR),
  ...sailor(0.2, 0.46, -1.15),
];

// Tied up to be loaded or emptied: nobody at the rudder, and room for goods in the middle.
export const goodsBoat = () =>
  mergeGeometries([
    feluccaHull(),
    ...feluccaFittings()
      .slice(0, -sailor(0, 0, 0).length)
      .filter((_, i) => i !== 2),
    pole(between(TACK, PEAK, -0.05), between(TACK, PEAK, 1.04), 0.045, SPAR, { thin: 0.022 }),
    pole(between(TACK, PEAK, 0.06), between(TACK, PEAK, 0.5), 0.07, LINEN, { thin: 0.12 }),
    pole(between(TACK, PEAK, 0.5), between(TACK, PEAK, 0.96), 0.12, LINEN, { thin: 0.04 }),
  ]);

// The sail and the long yard that carries it.
export function felucca(kind = "poor") {
  const { felucca: size, colour } = SAILS[kind];
  const peak = between(TACK, PEAK, size.peak);
  const sheet = between(TACK, SHEET, size.sheet);
  const sail = cloth(
    (across, up) => {
      const top = between(TACK, peak, across);
      const foot = between(TACK, sheet, across);
      const [x, y, z] = between(foot, top, up);
      return [x + size.belly * Math.sin(across * Math.PI * 0.85) * Math.sin(up * Math.PI * 0.9 + 0.15), y, z];
    },
    8,
    6,
    (i, j) => colour(i, j, 6),
  );
  return mergeGeometries([
    feluccaHull(),
    ...feluccaFittings(),
    sail,
    pole(between(TACK, peak, -0.05), between(TACK, peak, 1.04), 0.045, SPAR, { thin: 0.022 }),
    pole(sheet, [0.1, 0.55, -1.5], 0.012, ROPE, { sides: 4 }),
  ]);
}

// Tied up, with the sail rolled round its yard.
export const feluccaTiedUp = () =>
  mergeGeometries([
    feluccaHull(),
    ...feluccaFittings(),
    pole(between(TACK, PEAK, -0.05), between(TACK, PEAK, 1.04), 0.045, SPAR, { thin: 0.022 }),
    pole(between(TACK, PEAK, 0.06), between(TACK, PEAK, 0.5), 0.07, LINEN, { thin: 0.12 }),
    pole(between(TACK, PEAK, 0.5), between(TACK, PEAK, 0.96), 0.12, LINEN, { thin: 0.04 }),
  ]);

// ---- The cargo boat ----

export const CARGO_DECK = 0.74; // how high the deck is where the cargo stands
export const MAST_AT = 0.35;
export const CEDAR_END = 2.95;
export const rimOfCedar = (part) => 0.82 + 0.95 * Math.abs(along(part)) ** 3.4;
export const beamOfCedar = (part) => 0.84 * Math.max(0.04, 1 - Math.abs(along(part)) ** 2.7);
export const footOfCedar = (part) => 1.5 * Math.abs(along(part)) ** 3.1;

function cedarHull() {
  const ends = [-CEDAR_END, CEDAR_END];
  return [
    hull({
      from: ends[0],
      to: ends[1],
      steps: 20,
      beam: beamOfCedar,
      foot: footOfCedar,
      rim: rimOfCedar,
      planks: CEDAR,
      edge: DARK_CEDAR,
      deck: CEDAR_DECK,
      sink: 0.1,
    }),
    // The beams that hold her sides together stick out through the planks.
    ...[-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((z) => {
      const part = (z - ends[0]) / (ends[1] - ends[0]);
      return block(beamOfCedar(part) * 2 + 0.1, 0.09, 0.11, CEDAR[3], 0, rimOfCedar(part) - 0.24, z);
    }),
    // The posts at both ends.
    pole([0, 1.45, 2.8], [0, 2.15, 3.08], 0.1, DARK_CEDAR, { thin: 0.07 }),
    pole([0, 1.45, -2.8], [0, 2.3, -2.98], 0.1, DARK_CEDAR, { thin: 0.07 }),
  ];
}

// A cabin of matting on a wooden frame.
export const cabin = (z, long, high) => [
  block(0.92, high, long, MAT, 0, 0.72, z),
  block(1.02, 0.06, long + 0.1, MAT_EDGE, 0, 0.72 + high, z),
  ...[-0.5, 0, 0.5].flatMap((at) =>
    [-1, 1].map((side) => block(0.05, high, 0.05, MAT_EDGE, side * 0.46, 0.72, z + at * long)),
  ),
];

const cedarFittings = () => [
  ...cabin(-1.45, 0.85, 0.55),
  // Two steering oars on their posts, and the man who holds them.
  ...[-1, 1].flatMap((side) => [
    pole([side * 0.36, 0.95, -2.1], [side * 0.36, 1.85, -2.1], 0.045, DARK_CEDAR),
    pole([side * 0.3, 2.05, -1.95], [side * 0.62, 0.35, -2.85], 0.035, SPAR),
    pole([side * 0.6, 0.45, -2.8], [side * 0.7, -0.1, -3.08], 0.11, CEDAR[1], { sides: 4 }),
  ]),
  ...sailor(0, 1.0, -2.3, 1.15),
  pole([0, 0.6, MAST_AT], [0, 4.1, MAST_AT], 0.075, SPAR, { thin: 0.05, sides: 8 }),
  pole([0, 4, MAST_AT], [0, 1.75, 2.9], 0.014, ROPE, { sides: 4 }),
  pole([0, 4, MAST_AT], [0, 1.8, -2.85], 0.014, ROPE, { sides: 4 }),
];

const BRACED = 0.62; // the yards are turned a little, to catch the wind
const turned = ([x, y, z]) => [
  x * Math.cos(BRACED) + z * Math.sin(BRACED),
  y,
  MAST_AT + 0.1 - x * Math.sin(BRACED) + z * Math.cos(BRACED),
];

// Holes and patches in an old sail, by how far across and how far up they are.
const [HOLE, OLD_PATCH, NEW_PATCH] = [null, "#a88d5f", "#c4ab7c"];
const RAGS = {
  "0 0": HOLE,
  "1 0": HOLE,
  "0 1": HOLE,
  "4 0": HOLE,
  "7 3": HOLE,
  "7 4": HOLE,
  "9 0": HOLE,
  "9 1": HOLE,
  "2 3": OLD_PATCH,
  "3 3": OLD_PATCH,
  "2 4": OLD_PATCH,
  "5 2": NEW_PATCH,
  "6 1": OLD_PATCH,
  "8 4": NEW_PATCH,
};

// Wider than it is high, between two yards, as in the tomb paintings.
export function cedarBoat({ torn = false, kind = "poor" } = {}) {
  const { cedar, colour } = SAILS[kind];
  const { width, low, high, belly } = cedar;
  const sail = cloth(
    (across, up) =>
      turned([
        (across - 0.5) * width,
        low + (high - low) * up,
        belly * Math.sin(across * Math.PI) * Math.sin(up * Math.PI * 0.92 + 0.1),
      ]),
    10,
    6,
    (i, j) => {
      const rag = torn ? RAGS[`${i} ${j}`] : undefined;
      return rag === undefined ? colour(i, j, 6) : rag;
    },
  );
  const yard = (height, thick) =>
    pole(turned([-width / 2 - 0.15, height, 0]), turned([width / 2 + 0.15, height, 0]), thick, SPAR);
  const lifts = [-0.42, -0.21, 0.21, 0.42].map((share) =>
    pole([0, 4.05, MAST_AT], turned([share * width, high, 0]), 0.01, ROPE, { sides: 4 }),
  );
  return mergeGeometries([
    ...cedarHull(),
    ...cedarFittings(),
    sail,
    yard(high, 0.05),
    yard(low, 0.045),
    ...lifts,
  ]);
}

// The sail is rolled up on the yards, which lie along the boat over the cabin.
const sailDown = () => [
  pole([0.12, 1.72, -1.9], [0.12, 1.72, 1.5], 0.05, SPAR),
  pole([-0.05, 1.7, -1.75], [-0.05, 1.7, 1.35], 0.13, LINEN, { sides: 7 }),
  ...[-1.4, -0.7, 0, 0.7].map((z) => pole([-0.05, 1.7, z], [-0.05, 1.7, z + 0.07], 0.14, ROPE, { sides: 7 })),
  pole([0, 0.7, 1.3], [0, 1.65, 1.3], 0.04, DARK_CEDAR),
];

export const cedarBoatTiedUp = () => mergeGeometries([...cedarHull(), ...cedarFittings(), ...sailDown()]);

const ROWERS = [-0.75, -0.25, 0.85, 1.35];

export const cedarBoatRowing = () =>
  mergeGeometries([
    ...cedarHull(),
    ...cedarFittings(),
    ...sailDown(),
    ...ROWERS.flatMap((z) => [-1, 1].flatMap((side) => sailor(side * 0.52, CARGO_DECK - 0.06, z, 0.9))),
  ]);

// Where each oar goes over the side, and one oar, which reaches out along x.
export const OARS = ROWERS.flatMap((z) => [-1, 1].map((side) => ({ x: side * 0.62, y: 0.86, z, side })));
export const oar = () =>
  mergeGeometries([
    pole([-0.25, 0.1, 0], [1.05, -0.62, 0], 0.028, SPAR, { sides: 5 }),
    pole([1, -0.59, 0], [1.38, -0.8, 0], 0.075, CEDAR[1], { sides: 4 }),
  ]);

// ---- The reed boat ----

const REEDS = ["#a99a5c", "#9a8c50", "#b5a566", "#8b7c45"];

// Bundles of papyrus tied together, long and low, with both ends curling up.
export const reedBoat = () =>
  hull({
    from: -0.64,
    to: 0.64,
    steps: 16,
    beam: (part) => 0.16 * Math.max(0.12, 1 - Math.abs(along(part)) ** 2.6),
    foot: (part) => -0.05 + 0.26 * Math.abs(along(part)) ** 3.4,
    rim: (part) => 0.08 + 0.25 * Math.abs(along(part)) ** 3.4,
    planks: REEDS,
    edge: REEDS[2],
    deck: ["#a5965a", "#998a50"],
    sink: 0.015,
  });

// ---- The people on board, simple enough to be seen only from far off ----

function sailor(x, y, z, size = 1) {
  return [
    block(0.17 * size, 0.2 * size, 0.2 * size, LINEN, x, y, z),
    block(0.15 * size, 0.24 * size, 0.13 * size, SKIN, x, y + 0.2 * size, z),
    block(0.12 * size, 0.13 * size, 0.12 * size, SKIN, x, y + 0.45 * size, z),
    block(0.14 * size, 0.07 * size, 0.14 * size, HAIR, x, y + 0.56 * size, z),
  ];
}
