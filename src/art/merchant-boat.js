// The merchants' own boat: cedar planks under a painted band, a green bundle of papyrus at each end, an eye on either side of the
// bow to see the way, and an awning at the back. She has a flat deck, where somebody stands and hands the goods over.
// She points along z. The people in her are as big as in their own yard (small-scenes.js).
import { SphereGeometry } from "three";
import { paint } from "./paint.js";
import { pole } from "./poles.js";
import { block, hull } from "./sailing-boats.js";

const PLANKS = ["#b9783f", "#9c5c2c", "#cb8d50", "#a96834"];
const DECK = ["#e0bd85", "#cda66b"];
const RAIL = "#a23b26";
const BLUE = "#2c6c86";
const CREAM = "#f3e7c6";
const RED = "#b8452c";
const GREEN = "#4f8a4c";
const DARK_GREEN = "#356b43";
const GOLD = "#e0a93a";
const POST = "#6f3f1f";
const BLACK = "#1f1b1c";

const HALF_LONG = 1.5;
const HALF_WIDE = 0.4;
const RIM = 0.2;
const UNDER_THE_RIM = 0.07;
/** How high above the water somebody stands in her, and how long and wide she is on each side of the middle. */
export const MERCHANT_DECK = RIM - UNDER_THE_RIM;
export const MERCHANT_HULL = [HALF_LONG + 0.1, HALF_WIDE];

const ends = (part) => Math.abs(2 * part - 1);
const beam = (part) => HALF_WIDE * Math.max(0.06, 1 - ends(part) ** 2.8);
const rim = (part) => RIM + 0.5 * ends(part) ** 3.6;
const partAt = (z) => (z + HALF_LONG) / (2 * HALF_LONG);

// A stem that bends up and ends in a head of papyrus.
function papyrusEnd(end) {
  const [high, out] = [rim(1), HALF_LONG];
  const lean = end > 0 ? 0.08 : -0.05; // the back one bends in over the boat
  const neck = [0, high + 0.26, end * (out + lean)];
  const tip = [0, high + 0.42, end * (out + lean * 2.4)];
  const above = (up) => [0, tip[1] + up, tip[2] + end * lean * up * 5];
  return [
    pole([0, high - 0.12, end * (out - 0.07)], neck, 0.055, GREEN, { thin: 0.035, sides: 8 }),
    pole([0, high + 0.2, end * (out + lean * 0.8)], [0, high + 0.24, end * (out + lean * 0.95)], 0.05, GOLD, {
      sides: 8,
    }),
    pole(neck, tip, 0.035, DARK_GREEN, { thin: 0.085, sides: 12 }),
    // The head opens: a red ring, a pale one, and the green tuft.
    pole(tip, above(0.022), 0.09, RED, { sides: 12 }),
    pole(above(0.022), above(0.04), 0.088, CREAM, { sides: 12 }),
    pole(above(0.04), above(0.085), 0.084, GREEN, { thin: 0.03, sides: 12 }),
  ];
}

// Wide and flat against the planks, one on each side.
function eye(side) {
  const z = 1.02;
  const x = beam(partAt(z)) * 0.99;
  const y = rim(partAt(z)) - 0.115;
  const taper = side * 0.42;
  const flat = (long, high, colour, ahead, out) =>
    paint(
      new SphereGeometry(1, 10, 6)
        .scale(0.012, high, long)
        .rotateY(-taper)
        .translate(side * (x + out), y, z + ahead),
      colour,
    );
  return [
    flat(0.13, 0.056, BLACK, 0, 0),
    flat(0.112, 0.042, CREAM, 0, 0.006),
    flat(0.036, 0.04, BLACK, 0.01, 0.012),
  ];
}

// Striped cloth on four poles, with a mat behind it.
const AWNING = { from: -1.08, to: -0.62, half: 0.25, high: 0.88 };
function awning() {
  const { from, to, half, high } = AWNING;
  const stripes = [RED, CREAM, BLUE, CREAM, RED, CREAM, BLUE];
  const long = (to - from + 0.1) / stripes.length;
  return [
    ...[from, to].flatMap((z) =>
      [-half, half].map((x) => pole([x, MERCHANT_DECK, z], [x, MERCHANT_DECK + high, z], 0.016, POST)),
    ),
    ...stripes.flatMap((colour, i) => {
      const z = from - 0.05 + (i + 0.5) * long;
      return [
        block(half * 2 + 0.1, 0.022, long, colour, 0, MERCHANT_DECK + high, z),
        ...[-1, 1].map((side) =>
          block(0.016, 0.07, long, colour, side * (half + 0.045), MERCHANT_DECK + high - 0.06, z),
        ),
      ];
    }),
    ...[0, 1, 2].flatMap((row) =>
      [0, 1, 2, 3, 4].map((i) =>
        block(
          0.1,
          0.09,
          0.02,
          (row + i) % 2 ? CREAM : GREEN,
          (i - 2) * 0.1,
          MERCHANT_DECK + row * 0.09,
          from,
        ),
      ),
    ),
  ];
}

const steering = () => [
  pole([0.26, 0.2, -1.26], [0.26, 0.6, -1.26], 0.022, POST),
  pole([0.235, 0.66, -1.19], [0.33, 0.2, -1.5], 0.018, GOLD),
  pole([0.33, 0.2, -1.5], [0.42, -0.08, -1.72], 0.06, CREAM, { sides: 4 }),
  pole([0.352, 0.13, -1.555], [0.372, 0.066, -1.605], 0.063, BLUE, { sides: 4 }),
];

export const merchantBoat = () => [
  hull({
    from: -HALF_LONG,
    to: HALF_LONG,
    steps: 28,
    beam,
    foot: (part) => -0.1 + 0.62 * ends(part) ** 3.3,
    rim,
    planks: PLANKS,
    bands: { 4: [BLUE, CREAM, RED, CREAM] },
    edge: RAIL,
    deck: DECK,
    sink: UNDER_THE_RIM,
  }),
  ...[1, -1].flatMap(papyrusEnd),
  ...[1, -1].flatMap(eye),
  ...awning(),
  ...steering(),
];
