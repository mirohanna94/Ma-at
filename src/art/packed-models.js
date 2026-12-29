// Goods as they travel: finished, folded or bundled, and tied. The same shapes lie in the yards, ride on heads and shoulders
// and fill the boats. Cloth is folded and knotted into bundles as in the laundry scenes of Beni Hasan. Gold went in small bags.
import { ball, cone, dome } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const CORD = "#8d6a3c";
const CLOTH = "#f7f0dc";
const CLOTH_SHADE = "#ded1b2";
const COPPER = "#c9743f";
const HANDLE = "#b98a55";
const STRAW = "#d9b65c";
const REED = "#c9a868";
const REED_DARK = "#8a5a34";
const POT = "#c06238";

const lying = (x, y, thick, parts) => parts.map((part) => placeShape(part, x * thick, y * thick, 0));
const spear = () => [
  placeShape(cone(0.03, 0.15, COPPER, 0, 0, 0, 4), 0, 0.014, 0.21, Math.PI / 2),
  box(0.016, 0.016, 0.42, HANDLE, 0, 0.006, 0),
];
const adze = () => [box(0.045, 0.014, 0.12, COPPER, 0, 0.014, 0.16), box(0.022, 0.022, 0.32, HANDLE)];
// Three together, two below and one on top.
const three = (parts) => [
  ...lying(-1, 0, 0.018, parts()),
  ...lying(1, 0, 0.018, parts()),
  ...lying(0, 1, 0.024, parts()),
];
const cordsAlong = (wide, high, places) => places.map((z) => box(wide, high, 0.018, CORD, 0, -0.002, z));

const pot = (x, y, z) => [
  cylinder(0.026, 0.046, 0.08, POT, x, y, z, 8),
  cylinder(0.046, 0.024, 0.04, POT, x, y + 0.08, z, 8),
  cylinder(0.026, 0.035, 0.016, "#dd8a58", x, y + 0.12, z, 8),
];
export const PLACES_IN_BASKET = [
  [-0.075, 0.045],
  [0.075, 0.045],
  [0, 0.055],
  [-0.075, -0.05],
  [0.075, -0.05],
  [0, -0.045],
];

export const PACKED_BUILDERS = {
  // Folded cloth, held by a cord that crosses over and is knotted on top.
  linenBale: {
    parts: () => [
      box(0.26, 0.036, 0.19, CLOTH_SHADE),
      box(0.268, 0.036, 0.196, CLOTH, 0, 0.036, 0),
      box(0.262, 0.036, 0.19, CLOTH_SHADE, 0, 0.072, 0),
      box(0.25, 0.034, 0.18, CLOTH, 0, 0.108, 0),
      box(0.018, 0.15, 0.204, CORD),
      box(0.276, 0.15, 0.018, CORD),
      ball(0.02, CORD, 0, 0.155, 0),
      ...[-0.5, 0.6].map((turn) => box(0.07, 0.008, 0.01, CORD, 0.03, 0.146, 0.02 * Math.sign(turn), turn)),
    ],
  },
  // One wide, high and deep about the middle of its foot, to be laid out, folded and wound.
  looseCloth: {
    parts: () => [box(1, 0.5, 1, CLOTH_SHADE), box(0.985, 0.5, 0.97, CLOTH, 0, 0.5, 0)],
  },
  cordAcross: { parts: () => [box(1, 1, 1, CORD)] },
  looseSheet: { parts: () => [box(1, 1, 1, "#efe2b4")], flat: true },
  // Lies on its side along z, one thick.
  looseRoll: {
    parts: () => [
      placeShape(cylinder(0.5, 0.5, 1, "#efe2b4", 0, -0.5, 0, 10), 0, 0.5, 0, Math.PI / 2),
      placeShape(cylinder(0.3, 0.3, 1.01, "#d8c68c", 0, -0.505, 0, 10), 0, 0.5, 0, Math.PI / 2),
    ],
  },
  // Three sheets of papyrus rolled up together, with two cords round them.
  tiedRoll: {
    parts: () => [
      placeShape(cylinder(0.0425, 0.0425, 0.24, "#efe2b4", 0, -0.12, 0, 10), 0, 0.0425, 0, Math.PI / 2),
      placeShape(cylinder(0.0255, 0.0255, 0.2424, "#d8c68c", 0, -0.1212, 0, 10), 0, 0.0425, 0, Math.PI / 2),
      ...[-0.055, 0.055].map((z) =>
        placeShape(cylinder(0.045, 0.045, 0.014, CORD, 0, -0.007, 0, 10), 0, 0.0425, z, Math.PI / 2),
      ),
    ],
  },
  spearBundle: { parts: () => [...three(spear), ...cordsAlong(0.062, 0.05, [-0.13, 0.08])] },
  adzeBundle: { parts: () => [...three(adze), ...cordsAlong(0.07, 0.056, [-0.09, 0.05])] },
  oneSpear: { parts: spear },
  oneAdze: { parts: adze },
  bowlStack: {
    parts: () => [
      ...[0, 0.028, 0.056].map((y) => cylinder(0.08, 0.04, 0.05, COPPER, 0, y, 0, 12)),
      box(0.17, 0.112, 0.014, CORD),
      box(0.014, 0.112, 0.17, CORD),
    ],
  },
  goldBag: {
    parts: () => [
      ball(0.075, CLOTH_SHADE, 0, 0.055, 0, 1, 0.78, 1),
      cylinder(0.018, 0.022, 0.02, "#a5442c", 0, 0.108, 0, 8),
      cone(0.042, 0.045, CLOTH, 0, 0.125, 0, 8).rotateX(Math.PI).translate(0, 0.295, 0),
    ],
  },
  // Pots stand in straw, so that they don't knock against each other.
  strawBasket: {
    parts: () => [
      cylinder(0.14, 0.11, 0.1, REED_DARK, 0, 0, 0, 12),
      cylinder(0.146, 0.146, 0.018, REED, 0, 0.09, 0, 12),
      dome(0.13, 0.03, STRAW, 0, 0.1, 0, 10),
    ],
  },
  potBasket: {
    parts: () => [
      cylinder(0.14, 0.11, 0.1, REED_DARK, 0, 0, 0, 12),
      cylinder(0.146, 0.146, 0.018, REED, 0, 0.09, 0, 12),
      dome(0.13, 0.03, STRAW, 0, 0.1, 0, 10),
      ...PLACES_IN_BASKET.flatMap(([x, z]) => pot(x, 0.08, z)),
      box(0.27, 0.012, 0.012, CORD, 0, 0.176, 0),
      box(0.012, 0.012, 0.27, CORD, 0, 0.182, 0),
      ...[-0.135, 0.135].flatMap((far) => [
        box(0.01, 0.17, 0.01, CORD, far, 0.015, 0),
        box(0.01, 0.17, 0.01, CORD, 0, 0.015, far),
      ]),
    ],
  },
};
