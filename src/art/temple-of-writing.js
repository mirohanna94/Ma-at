// The temple of a god of writing, like Thoth's: no gate with towers, but a deep porch of thick columns with a wall at each end
// where the god is carved, a court, and a house of scrolls behind it. Its front is at +z, and it stands on the same ground as
// the small temple in great-temple.js.
import { ball, column, cornice, GOLD, LIMEWASH, sloping } from "./city-parts.js";
import { box, cylinder, placeShape } from "./shapes.js";

const PAVING = "#ecd5a6";
const BRICK = "#e6c48d";
const RED = "#b5482f";
const BLUE = "#2f5da0";
const SHADE = "#4a3626";
const MOON = "#eef1ea";

const PORCH = { high: 1.5, front: 0.12, back: -1.15 };
const END = { x: 1.82, wide: 0.86, high: 1.72, deep: 0.5 };
const OVER_THE_DOOR = { wide: 1.3, high: 0.9, y: 1.78 };

// A column like a bundle of papyrus: thick, with a closed head and bands under it.
function bundle(x, z, high, radius) {
  return [
    cylinder(radius * 1.35, radius * 1.35, 0.06, "#dcc79c", x, 0.1, z, 12),
    cylinder(radius * 0.86, radius * 1.02, high * 0.2, "#efe0bd", x, 0.14, z, 12),
    cylinder(radius * 1.02, radius * 0.84, high * 0.5, "#f3e6c6", x, 0.14 + high * 0.2, z, 12),
    ...[BLUE, RED, BLUE].map((colour, i) =>
      cylinder(radius * 0.9, radius * 0.9, 0.035, colour, x, high * 0.74 + i * 0.045, z, 12),
    ),
    cylinder(radius * 0.84, radius * 1.16, high * 0.07, "#8fae84", x, high * 0.83, z, 12),
    cylinder(radius * 1.16, radius * 0.8, high * 0.14, "#8fae84", x, high * 0.9, z, 12),
    box(radius * 1.5, 0.07, radius * 1.5, "#efe0bd", x, high * 1.03, z),
  ];
}

// The moon as Thoth wears it: a full one lying in a new one.
const moon = (y, z) => [
  placeShape(cylinder(0.2, 0.2, 0.05, MOON, 0, 0, 0, 20), 0, y + 0.24, z, Math.PI / 2),
  ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
    const turn = i * 0.34;
    const thick = 0.085 - Math.abs(i) * 0.014;
    return placeShape(
      box(0.1, thick, 0.06, GOLD),
      Math.sin(turn) * 0.27,
      y + 0.24 - Math.cos(turn) * 0.27 - thick / 2,
      z,
      0,
      0,
      turn,
    );
  }),
];

// One of the great baboons of hard brown stone that sat before his temple: a heavy mane like a cape, a long muzzle, and the hands
// on the knees.
const QUARTZ = "#b9835a";
const LIGHT = "#cf9d73";
export function greatBaboon(x, z, size) {
  const at = (radius, colour, side, up, forward, ...stretch) =>
    ball(radius * size, colour, x + side * size, up * size, z + forward * size, ...stretch);
  const limb = (from, to, radius, side, up, forward, tilt) =>
    placeShape(
      cylinder(from * size, to * size, radius * size, LIGHT, 0, 0, 0, 10),
      x + side * size,
      up * size,
      z + forward * size,
      tilt,
    );
  return [
    box(0.56 * size, 0.34 * size, 0.66 * size, "#d9c094", x, 0, z),
    box(0.6 * size, 0.05 * size, 0.7 * size, "#c9ad80", x, 0.34 * size, z),
    // the mane, widest at the elbows
    cylinder(0.21 * size, 0.25 * size, 0.2 * size, QUARTZ, x, 0.52 * size, z - 0.05 * size, 14),
    cylinder(0.25 * size, 0.15 * size, 0.28 * size, QUARTZ, x, 0.72 * size, z - 0.05 * size, 14),
    at(0.16, QUARTZ, 0, 1, -0.03, 1.08, 0.72, 1),
    // face
    at(0.105, LIGHT, 0, 1.03, 0.07, 1, 0.95, 0.9),
    box(0.11 * size, 0.085 * size, 0.2 * size, LIGHT, x, 0.945 * size, z + 0.17 * size),
    box(0.17 * size, 0.03 * size, 0.05 * size, "#a06f4b", x, 1.05 * size, z + 0.145 * size),
    ...[-1, 1].flatMap((side) => [
      at(0.14, QUARTZ, side * 0.13, 0.5, 0.02, 0.85, 0.95, 1.35),
      limb(0.05, 0.045, 0.3, side * 0.13, 0.39, 0.2, 0),
      box(0.1 * size, 0.05 * size, 0.17 * size, LIGHT, x + side * 0.13 * size, 0.39 * size, z + 0.24 * size),
      limb(0.05, 0.042, 0.3, side * 0.17, 0.66, 0.2, -0.5),
      at(0.05, LIGHT, side * 0.13, 0.68, 0.22, 1, 0.6, 1.3),
    ]),
    // the moon on his head
    placeShape(
      cylinder(0.13 * size, 0.13 * size, 0.04 * size, GOLD, 0, 0, 0, 18),
      x,
      1.25 * size,
      z,
      Math.PI / 2,
    ),
  ];
}

/** What stands in front of it, in the measures of the temple. */
export const beforeWriting = () => [
  ...greatBaboon(-0.7, 1.32, 1.05),
  ...greatBaboon(0.7, 1.32, 1.05),
  // The black pillar of the scribes: a pen case set on end, with its two cakes of ink.
  box(0.14, 0.95, 0.08, "#2b211c", 1.62, 0, 1.1),
  ball(0.042, RED, 1.59, 0.8, 1.145, 1, 1, 0.4),
  ball(0.042, "#0d0a08", 1.65, 0.8, 1.145, 1, 1, 0.4),
];

/** What stands of it: boxes and columns, as in great-temple.js. */
export function templeOfWriting(stone) {
  const roof = PORCH.high + 0.16;
  const middle = (PORCH.front + PORCH.back) / 2;
  const deep = PORCH.front - PORCH.back;
  const parts = [
    box(4.6, 0.02, 6, PAVING, 0, 0, -2.2),
    box(4.5, 0.1, deep + 0.5, "#e3cfa4", 0, 0, middle + 0.06),
    // The roof of the porch, and what the columns carry.
    box(2.9, 0.24, deep, stone, 0, roof, middle),
    ...cornice(2.95, deep + 0.05, BLUE, 0, roof + 0.24, middle),
    box(OVER_THE_DOOR.wide, OVER_THE_DOOR.high, 0.3, stone, 0, OVER_THE_DOOR.y, PORCH.front - 0.08),
    ...cornice(OVER_THE_DOOR.wide, 0.3, RED, 0, OVER_THE_DOOR.y + OVER_THE_DOOR.high, PORCH.front - 0.08),
    ...moon(OVER_THE_DOOR.y + OVER_THE_DOOR.high + 0.17, PORCH.front - 0.08),
    // The wall at the back of the porch, in the shade, with the door to the court.
    box(3, roof, 0.14, "#d9c396", 0, 0.1, PORCH.back),
    box(0.6, 1.2, 0.16, SHADE, 0, 0.1, PORCH.back + 0.02),
    box(0.76, 0.1, 0.2, GOLD, 0, 1.3, PORCH.back + 0.02),
    // The house of scrolls.
    box(3.3, 1.05, 1.5, stone, 0, 0, -3.3),
    ...cornice(3.3, 1.5, BLUE, 0, 1.05, -3.3),
    box(2, 0.42, 0.9, LIMEWASH, 0, 1.1, -3.3),
    ...cornice(2, 0.9, RED, 0, 1.52, -3.3),
    box(1.7, 0.7, 0.8, stone, 0, 0, -4.5),
    sloping(4.6, 0.55, 0.18, 0.02, BRICK, 0, 0, -5.2),
  ];
  for (const x of [-1.16, -0.66, 0.66, 1.16]) {
    parts.push(...bundle(x, PORCH.front - 0.17, PORCH.high, 0.15), ...bundle(x, -0.6, PORCH.high, 0.14));
  }
  for (const side of [-1, 1]) {
    parts.push(
      sloping(END.wide, END.high, deep + 0.1, 0.05, stone, side * END.x, 0.1, middle + 0.04),
      ...cornice(END.wide - 0.1, deep, BLUE, side * END.x, END.high + 0.1, middle + 0.04),
      box(END.wide * 0.99, 0.07, 0.02, RED, side * END.x, 0.16, PORCH.front + 0.09),
      sloping(0.18, 0.55, 4, 0.02, BRICK, side * 2.25, 0, -3.2),
    );
    // Pillars round the court, and the high narrow windows that the scrolls get their air from.
    for (let i = 0; i < 4; i++) {
      parts.push(...column(side * 1.35, 0.02, -1.45 - i * 0.32, 0.8, 0.06));
    }
    parts.push(box(0.4, 0.07, 1.3, "#ead5a8", side * 1.45, 0.82, -1.9));
    for (let i = 0; i < 5; i++) {
      parts.push(box(0.02, 0.34, 0.09, SHADE, side * 1.652, 0.5, -2.8 - i * 0.25));
    }
  }
  return parts;
}

// Where he, the baboons and the frieze are in thoth-temple.webp.
const THOTH = [20, 270, 387, 1014];
const BABOONS = [450, 280, 1010, 665];
const FRIEZE = [44, 14, 976, 250];

/** The god on both ends of the porch, looking at the door, and his baboons greeting the sun over it. */
export function carvingsOfWriting() {
  const front = PORCH.front + 0.1;
  const high = 1.22;
  const wide = (high * (THOTH[2] - THOTH[0])) / (THOTH[3] - THOTH[1]);
  const over = (OVER_THE_DOOR.wide - 0.1) / 2;
  const [left, top, right, bottom] = THOTH;
  return [
    ...[-1, 1].map((side) => ({
      at: [side * END.x - wide / 2, 0.28, side * END.x + wide / 2, 0.28 + high],
      z: front,
      from: side > 0 ? THOTH : [right, top, left, bottom],
    })),
    {
      at: [-over, OVER_THE_DOOR.y + 0.05, over, OVER_THE_DOOR.y + OVER_THE_DOOR.high - 0.03],
      z: PORCH.front + 0.08,
      from: BABOONS,
    },
    ...[-1, 1].map((side) => ({
      at: [side * 1.05 - 0.38, PORCH.high + 0.18, side * 1.05 + 0.38, PORCH.high + 0.38],
      z: PORCH.front + 0.008,
      from: FRIEZE,
    })),
  ];
}
