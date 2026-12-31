// The sailing boats of the Nile. Feluccas are small and quick, with one tall slanted sail, and carry people and light
// goods. Cargo boats are big, built of cedar planks, with a wide linen sail that is only up when they go south with the
// wind. Going north the river carries them, so the sail is down and the crew row.
// Reed boats are what fishermen use.
// Every boat points along z, and its water line is a little above 0.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cedarRig, FELUCCA_MAST, feluccaRig, MAST_AT, PEAK, TACK, wholeSail } from "./boat-sails.js";
import { paint } from "./paint.js";
import { pole } from "./poles.js";
import { mergeWithSails } from "./sail-cloth.js";

const CEDAR = ["#96502c", "#a35a33", "#8a4827", "#ad653b"];
const CEDAR_DECK = ["#c08a58", "#b57f4e"];
const DARK_CEDAR = "#5f3019";
const OLD_WOOD = ["#7c5f42", "#866849", "#735739"];
const OLD_DECK = ["#a5875f", "#997b55"];
const SPAR = "#6b4527";
const MAST = "#4b2f1c"; // darker and thicker than the yards, because it stays up when they come down
const LINEN = "#f5ecd6";
const ROPE = "#8a7145";
const MAT = "#b8975e";
const MAT_EDGE = "#8c6b3d";
const SKIN = "#8f5836";
const HAIR = "#1d1a22";

export { MAST_AT, pole };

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
// `rim` say how wide, how low and how high it is there. `bands` are painted rows: the colours that take turns along each.
export function hull({ from, to, steps, beam, foot, rim, planks, bands = {}, edge, deck, sink }) {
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
      const wood = planks[(row * 3 + plank * 5) % planks.length];
      const colour = row === rows - 1 ? edge : (bands[row]?.[step % bands[row].length] ?? wood);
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

const along = (part) => 2 * part - 1; // from -1 at the back to 1 at the front
const between = (from, to, part) => from.map((value, i) => value + (to[i] - value) * part);

// ---- The felucca ----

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
  pole(FELUCCA_MAST, [0, 3.2, 0.4], 0.085, MAST, { thin: 0.065 }),
  ...[-0.75, -0.1, 1.2].map((z) => block(z > 0.5 ? 0.46 : 0.86, 0.05, 0.16, OLD_WOOD[2], 0, 0.44, z)),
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
    pole(between(TACK, PEAK, 0.06), between(TACK, PEAK, 0.5), 0.07, LINEN, { thin: 0.12, sides: 12 }),
    pole(between(TACK, PEAK, 0.5), between(TACK, PEAK, 0.96), 0.12, LINEN, { thin: 0.04, sides: 12 }),
  ]);

// Without the sail, its yard and its ropes, which are in boat-sails.js.
export const feluccaWithoutSail = () => mergeGeometries([feluccaHull(), ...feluccaFittings()]);
export const felucca = (kind = "poor") => mergeWithSails([feluccaWithoutSail(), feluccaRig(wholeSail(kind))]);

// Tied up, with the sail rolled round its yard.
export const feluccaTiedUp = () =>
  mergeGeometries([
    feluccaHull(),
    ...feluccaFittings(),
    pole(between(TACK, PEAK, -0.05), between(TACK, PEAK, 1.04), 0.045, SPAR, { thin: 0.022 }),
    pole(between(TACK, PEAK, 0.06), between(TACK, PEAK, 0.5), 0.07, LINEN, { thin: 0.12, sides: 12 }),
    pole(between(TACK, PEAK, 0.5), between(TACK, PEAK, 0.96), 0.12, LINEN, { thin: 0.04, sides: 12 }),
  ]);

// ---- The cargo boat ----

export const CARGO_DECK = 0.74; // how high the deck is where the cargo stands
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
  pole([0, 0.6, MAST_AT], [0, 4.2, MAST_AT], 0.1, MAST, { thin: 0.075, sides: 8 }),
  pole([0, 4, MAST_AT], [0, 1.75, 2.9], 0.014, ROPE, { sides: 4 }),
  pole([0, 4, MAST_AT], [0, 1.8, -2.85], 0.014, ROPE, { sides: 4 }),
];

/** How high somebody stands on board, this far forward. */
export const deckOfCedar = (z) => rimOfCedar((z + CEDAR_END) / (2 * CEDAR_END)) - 0.1;

export const cedarWithoutSail = () => mergeGeometries([...cedarHull(), ...cedarFittings()]);
export const cedarBoat = ({ torn = false, kind = "poor" } = {}) =>
  mergeWithSails([cedarWithoutSail(), cedarRig(wholeSail(kind), torn)]);

// The sail is rolled up on the yards, which lie along the boat over the cabin.
const sailDown = () => [
  pole([0.12, 1.72, -1.9], [0.12, 1.72, 1.5], 0.05, SPAR),
  pole([-0.05, 1.7, -1.75], [-0.05, 1.7, 1.35], 0.13, LINEN, { sides: 12 }),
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
