// The mast's ropes, the yards and the sail of a felucca and of a cedar boat, at any moment between an old sail and a new one.
// A `moment` says { kind, raised, wind, flaps, size, down, up }: which sail is on the yard ("poor", "fine", or none), how far
// it's hoisted, how much wind is in it, how far a cedar boat's yards have moved to where a guild's sail needs them, and two rolls of
// linen that go through the hatch, each { kind, share } with 1 on the yard and 0 below. `open` is how far the hatch is.
import { BoxGeometry } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { paint } from "./paint.js";
import { pole } from "./poles.js";
import { mergeWithSails, sailCloth } from "./sail-cloth.js";

const SPAR = "#6b4527";
const ROPE = "#8a7145";
const LID = "#7a5230";
const ROLL = { thick: 0.13, across: 12, round: 8 };
const [ACROSS, UPWARDS] = [14, 9];

const between = (from, to, part) => from.map((value, i) => value + (to[i] - value) * part);
const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};
/** A sail that is up, with the wind in it. */
export const wholeSail = (kind) => ({ kind, raised: 1, wind: 1, flaps: 0, size: kind === "fine" ? 1 : 0 });

// ---- Linen on the yard ----

// As it comes down the cloth hangs in folds, and then it's rolled round its yard.
const rolledUp = (raised) => 1 - smooth(raised / 0.22);
function gather(hanging, onYard, [across, up], { raised, flaps }) {
  const slack = 1 - raised;
  const fold = slack * 0.13 * Math.sin(up * 19 + across * 3) * Math.sin(Math.PI * up);
  const flap = (flaps ? Math.sin(flaps * 7 - up * 5 + across * 6) : 0) * 0.07 * (1 - up) * raised;
  const place = [hanging[0] + fold + flap, hanging[1], hanging[2] + fold * 0.6];
  return between(place, onYard(across, up), rolledUp(raised));
}

// A long bundle of linen, tied in a few places.
const bundled = (across) => {
  const tied = Math.exp(-(((((across * 5) % 1) - 0.5) * 9) ** 2));
  return (
    ROLL.thick *
    (1 - tied * 0.3 + 0.08 * Math.sin(across * 31)) *
    Math.min(1, 0.35 + across * 14, 14.35 - across * 14)
  );
};
// A place on the outside of a bundle that lies from one place to another.
function aroundIt([from, to], across, angle) {
  const [x, y, z] = between(from, to, across);
  const [wayX, wayZ] = [to[0] - from[0], to[2] - from[2]];
  const level = Math.hypot(wayX, wayZ);
  const long = Math.hypot(level, to[1] - from[1]);
  const lean = (to[1] - from[1]) / long;
  const thick = bundled(across);
  const [out, high] = [Math.cos(angle) * thick, Math.sin(angle) * thick];
  return [
    x + (wayZ / level) * out - (wayX / level) * lean * high,
    y + (level / long) * high,
    z - (wayX / level) * out - (wayZ / level) * lean * high,
  ];
}
// It's stood on end over the hatch, folded shorter, and let down through it. What is below the deck isn't there to be seen.
const STANDING = [0, 1.75, -0.95];
function rollOf(roll, onYard, [x, y, z]) {
  const toHatch = smooth((1 - roll.share) / 0.55);
  const sunk = smooth((1 - roll.share - 0.45) / 0.55) * 1.12;
  const upright = [0, 1].map((end) => [x, y, z].map((at, i) => at + STANDING[i] * (end - sunk)));
  const line = [0, 1].map((end) => between(onYard[end], upright[end], toHatch));
  const round = (across, up) => {
    const place = aroundIt(line, across, Math.PI / 2 - up * Math.PI * 2);
    return sunk && place[1] < y - 0.03 ? [x, y - 0.03, z] : place;
  };
  return sailCloth(round, ROLL.across, ROLL.round, roll.kind);
}

// A hole in the deck with a lid that swings up to one side.
const HATCH = 0.4;
function hatchOf([x, y, z], open) {
  const lid = paint(
    new BoxGeometry(HATCH + 0.05, 0.035, HATCH + 0.05).translate(-HATCH / 2 - 0.025, 0, 0),
    LID,
  )
    .rotateZ(-smooth(open) * 1.85)
    .translate(x + HATCH / 2 + 0.025, y + 0.035, z);
  return [paint(new BoxGeometry(HATCH, 0.02, HATCH).translate(x, y + 0.004, z), "#1c1009"), lid];
}

/** The sail with its yards and ropes, and then the rolls, which are only drawn while somebody is busy with them. */
function rigOf(parts, sail, line, hatch, { down, up, open = 0 }) {
  const rolls = [down, up].filter(Boolean).map((roll) => rollOf(roll, line(roll.kind), hatch));
  return mergeWithSails([...parts, ...hatchOf(hatch, open), ...(sail ? [sail] : []), ...rolls]);
}

// ---- The felucca ----

export const FELUCCA_MAST = [0, 0, 0.55];
export const TACK = [0, 0.72, 1.62]; // the low front corner of the sail
export const PEAK = [0, 4.7, -0.95];
const SHEET = [0, 1, -1.3]; // the low back corner
const LONG = 5.4; // the yard
const STANDS = Math.atan2(PEAK[1] - TACK[1], TACK[2] - PEAK[2]);
const SLANTED = {
  poor: { peak: 0.74, sheet: 0.84, belly: 0.3 },
  fine: { peak: 1.14, sheet: 1.1, belly: 0.56 },
};
const FELUCCA_HATCH = [0, 0.4, 0.82];

const GATHERED = 0.36; // how much of the yard, from its foot, a sail takes up that has been let down

const beside = ([x, y, z]) => [x + 0.05, y, z];
const onYard = (far) => [0, TACK[1] + Math.sin(STANDS) * LONG * far, TACK[2] - Math.cos(STANDS) * LONG * far];

/** The yard and the mast stay where they are. The sail slides down along the yard to its foot, and a new one is hauled up it. */
export function feluccaRig(moment) {
  const { kind, raised, wind } = moment;
  const reach = (which) => (SLANTED[which].peak * Math.hypot(PEAK[1] - TACK[1], PEAK[2] - TACK[2])) / LONG;
  const line = () => [onYard(0.03), onYard(GATHERED)];
  const head = kind ? lerp(GATHERED, reach(kind), raised) : GATHERED;
  let corner = onYard(GATHERED * 0.8);
  let sail = null;
  if (kind) {
    const { sheet, belly } = SLANTED[kind];
    corner = between(corner, between(TACK, SHEET, sheet), smooth(raised));
    const at = (across, up) => {
      const top = onYard(head * across);
      const [x, y, z] = between(between(TACK, corner, across), top, up);
      const full =
        belly * wind * raised * Math.sin(across * Math.PI * 0.85) * Math.sin(up * Math.PI * 0.9 + 0.15);
      const round = (a, u) => aroundIt(line(), a, Math.PI / 2 - u * Math.PI * 2);
      const clear = 0.2 * (1 - raised) * Math.sin(Math.PI * up); // of the mast, while it hangs in folds
      return gather([x + full + clear, y, z], round, [across, up], moment);
    };
    sail = sailCloth(at, ACROSS, UPWARDS, kind);
  }
  const parts = [
    pole(onYard(-0.04), onYard(1.02), 0.045, SPAR, { thin: 0.022 }),
    pole(corner, [0.1, 0.55, -1.5], 0.012, ROPE, { sides: 4 }),
    // What the yard hangs from, what the head of the sail hangs from, and the end that is hauled on.
    pole([0, 3.06, 0.42], onYard(1.12 / LONG / Math.cos(STANDS)), 0.012, ROPE, { sides: 4 }),
    pole(beside(onYard(head)), beside(onYard(1)), 0.012, ROPE, { sides: 4 }),
    pole([0, 3.06, 0.42], [0, 0.42, 0.36], 0.012, ROPE, { sides: 4 }),
  ];
  return rigOf(parts, sail, line, FELUCCA_HATCH, moment);
}

// ---- The cedar boat ----

export const MAST_AT = 0.35;
const WIDE = 3.55; // the yards
const SQUARE = {
  poor: { width: 2.35, low: 1.62, high: 3.2, belly: 0.36 },
  fine: { width: 3.55, low: 1.42, high: 3.85, belly: 0.66 },
};
const CEDAR_HATCH = [0, 0.745, 1.05];
const BRACED = 0.62; // the yards are turned a little, to catch the wind
const turned = ([x, y, z]) => [
  x * Math.cos(BRACED) + z * Math.sin(BRACED),
  y,
  MAST_AT + 0.1 - x * Math.sin(BRACED) + z * Math.cos(BRACED),
];

// Holes in a torn sail: [across, up, how wide, how high]. The corners around a hole are pulled to its edge.
const HOLES = [
  [0.06, -0.02, 0.17, 0.3],
  [0.43, -0.03, 0.07, 0.17],
  [0.76, 0.62, 0.055, 0.14],
  [0.97, 0.05, 0.09, 0.28],
];
function besideHoles(across, up) {
  for (const [middle, high, wide, tall] of HOLES) {
    const [x, y] = [(across - middle) / wide, (up - high) / tall];
    const far = Math.hypot(x, y);
    if (far < 1) {
      const angle = far ? Math.atan2(y, x) : Math.PI / 2;
      const ragged = 1 + 0.14 * Math.sin(angle * 7 + middle * 9);
      const place = [middle + Math.cos(angle) * wide * ragged, high + Math.sin(angle) * tall * ragged];
      return place.map((value) => clamp(value, 0, 1));
    }
  }
  return [across, up];
}
const inHole = (i, j) =>
  [0, 1].every((right) =>
    [0, 1].every((above) => {
      const [across, up] = [(i + right) / ACROSS, (j + above) / UPWARDS];
      return HOLES.some(
        ([middle, high, wide, tall]) => Math.hypot((across - middle) / wide, (up - high) / tall) < 1,
      );
    }),
  );

// Wider than it is high, between two yards, as in the tomb paintings.
export function cedarRig(moment, torn = false) {
  const { kind, raised, wind, size } = moment;
  const low = lerp(SQUARE.poor.low, SQUARE.fine.low, size);
  const high = lerp(low + 0.14, lerp(SQUARE.poor.high, SQUARE.fine.high, size), raised);
  const line = (which) => [-0.5, 0.5].map((end) => turned([end * SQUARE[which].width, high, 0]));
  let sail = null;
  if (kind) {
    const { width, belly } = SQUARE[kind];
    const whole = (across, up) => {
      const full = belly * wind * raised * Math.sin(across * Math.PI) * Math.sin(up * Math.PI * 0.92 + 0.1);
      const place = turned([(across - 0.5) * width, lerp(low, high, up), full]);
      const round = (a, u) => aroundIt(line(kind), a, Math.PI / 2 - u * Math.PI * 2);
      return gather(place, round, [across, up], moment);
    };
    sail = torn
      ? sailCloth((across, up) => whole(...besideHoles(across, up)), ACROSS, UPWARDS, kind, {
          patternAt: besideHoles,
          gone: inHole,
        })
      : sailCloth(whole, ACROSS, UPWARDS, kind);
  }
  const yard = (height, thick) =>
    pole(turned([-WIDE / 2 - 0.15, height, 0]), turned([WIDE / 2 + 0.15, height, 0]), thick, SPAR);
  const parts = [
    yard(high, 0.05),
    yard(low, 0.045),
    ...[-0.42, -0.21, 0.21, 0.42].map((share) =>
      pole([0, 4.05, MAST_AT], turned([share * WIDE, high, 0]), 0.01, ROPE, { sides: 4 }),
    ),
    // The end that is hauled on.
    pole([0, 4.05, MAST_AT], [0, 0.8, -0.42], 0.014, ROPE, { sides: 4 }),
  ];
  return rigOf(parts, sail, line, CEDAR_HATCH, moment);
}
