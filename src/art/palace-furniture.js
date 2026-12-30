// What stands in each room of the palace, for whoever lives there and whatever it's used for. `room` is where it is, and `tools`
// are the shapes of palace-rooms.js.
import { TorusGeometry } from "three";
import { ball, CEDAR, GOLD } from "./city-parts.js";
import { godShapes, goldenLook } from "./gods.js";
import { BLUE, RED } from "./palette.js";
import { addMesh, box, cylinder, paint, placeShape } from "./shapes.js";
import { FLOOR, PALACE_SPOT } from "../map/palace-spot.js";

const LINEN = "#f3ead6";
const REED = "#c9a55f";
const COPPER = "#c0713c";
const HIDE = ["#efe3cb", "#7a4a2b", "#efe3cb", "#3f2a1d"];
const middle = ({ left, right }) => (left + right) / 2;

const spear = (x, z, lean = 0.12) => [
  placeShape(cylinder(0.011, 0.011, 0.74, CEDAR, 0, 0, 0, 5), -x, 0.36, z, lean),
  placeShape(cylinder(0.002, 0.026, 0.11, COPPER, 0, 0, 0, 5), -x, 0.77, z + 0.42 * lean, lean),
];

// Shields of cowhide with a round top, in a row against a wall on the left.
const shield = (x, z, colour) => [
  placeShape(box(0.2, 0.24, 0.022, colour), -x, 0.14, z, 0.16),
  placeShape(cylinder(0.1, 0.1, 0.022, colour, 0, 0, 0, 14), -x, 0.26, z + 0.018, Math.PI / 2 + 0.16),
  placeShape(ball(0.024, COPPER, 0, 0, 0), -x, 0.16, z + 0.018),
];

function chariot(x, z) {
  const wheel = (at) => [
    placeShape(paint(new TorusGeometry(0.155, 0.014, 6, 20), CEDAR), -x, 0.17, at),
    ...[0, 1, 2].map((i) => placeShape(box(0.3, 0.014, 0.014, GOLD), -x, 0.17, at, 0, 0, (i * Math.PI) / 3)),
  ];
  return [
    ...wheel(z - 0.2),
    ...wheel(z + 0.2),
    cylinder(0.014, 0.014, 0.42, CEDAR, -x, -0.04, z, 5),
    box(0.26, 0.02, 0.3, CEDAR, -x + 0.02, 0.17, z),
    box(0.02, 0.2, 0.3, RED, -x + 0.15, 0.18, z),
    box(0.24, 0.12, 0.02, RED, -x + 0.03, 0.18, z - 0.15),
    box(0.24, 0.12, 0.02, RED, -x + 0.03, 0.18, z + 0.15),
    box(0.024, 0.024, 0.31, GOLD, -x + 0.15, 0.38, z),
    placeShape(box(0.62, 0.022, 0.022, CEDAR), -x + 0.44, 0.15, z, 0, 0, -0.12),
    box(0.022, 0.022, 0.36, GOLD, -x + 0.74, 0.1, z),
  ];
}

const scroll = (x, y, z) =>
  placeShape(cylinder(0.02, 0.02, 0.15, "#e6cf96", 0, 0, 0, 7), -x, y, z, Math.PI / 2);

// Shelves against the wall on the left, full of scrolls.
function shelves(x, z, long) {
  const parts = [box(long, 0.5, 0.03, CEDAR, -x, 0, z)];
  for (let row = 0; row < 3; row++) {
    parts.push(box(long, 0.02, 0.17, CEDAR, -x, 0.04 + row * 0.17, z + 0.08));
    for (let i = 0; i * 0.052 < long - 0.06; i++) {
      if ((i * 7 + row * 3) % 9) {
        parts.push(scroll(x - long / 2 + 0.04 + i * 0.052, 0.082 + row * 0.17, z + 0.09));
      }
    }
  }
  return parts;
}

// The gilded Amun, `size` times as tall as in his temple.
function amun(x, y, z, size, group) {
  const { body, head } = godShapes("wst");
  for (const shape of [body, head]) {
    const place = [PALACE_SPOT.x - x, FLOOR + y, PALACE_SPOT.z + z];
    addMesh(shape, goldenLook, ...place, Math.PI / 2, group).scale.setScalar(size);
  }
}

const CLEAN = "#f3dcae"; // where something stood for years

const FURNISH = {
  hers: ({ near, left, right }, { block, bed, chest, stool, mat }) => [
    ...mat(near + 0.62, (left + right) / 2, 0.62, 0.62, [BLUE, RED, BLUE, RED, BLUE]),
    ...bed(near + 0.62, left + 0.32, 0.66, LINEN, GOLD),
    ...chest(near + 0.36, right - 0.24),
    ...chest(near + 0.72, right - 0.24, RED),
    ...stool(near + 0.24, (left + right) / 2 + 0.12),
    block(near + 0.72, right - 0.24, 0.05, 0.05, 0.05, GOLD, 0.165),
  ],
  yours: ({ near, left, right }, { bed, chest, stool, mat }) => [
    ...mat(near + 0.62, (left + right) / 2, 0.7, 0.66, [RED, BLUE, GOLD, BLUE, RED]),
    ...bed(near + 0.62, right - 0.34, 0.7, "#e8d6b0", GOLD),
    ...chest(near + 0.72, left + 0.24),
    ...stool(near + 0.36, left + 0.3),
  ],
  children: ({ near, left, right }, { bed, chest, mat }) => [
    ...mat(near + 0.62, (left + right) / 2, 0.5, 0.5, [REED, RED, REED, BLUE, REED]),
    ...bed(near + 0.42, left + 0.28, 0.44),
    ...bed(near + 0.96, left + 0.28, 0.44),
    ...bed(near + 0.42, right - 0.28, 0.44),
    ...chest(near + 0.94, right - 0.24),
    ball(0.045, RED, -(near + 0.5), 0.055, (left + right) / 2 + 0.1),
  ],
  second: ({ near, left, right }, { bed, chest, stool, mat, pot }) => [
    ...mat(near + 0.62, (left + right) / 2, 0.62, 0.5, [LINEN, "#c9782f", LINEN, "#c9782f", LINEN]),
    ...bed(near + 0.62, right - 0.32, 0.66, "#e7c9a0", CEDAR),
    ...chest(near + 0.4, left + 0.24, "#c9782f"),
    ...stool(near + 0.24, (left + right) / 2 - 0.12),
    pot(near + 0.86, left + 0.2, 1.5),
  ],
  // Baskets of lists all along the wall, and one good chair.
  vizier: ({ near, left, right }, { block, bed, mat, stool }) => [
    ...mat(near + 0.56, (left + right) / 2, 0.5, 0.6, [REED, "#5f7a3c", REED, "#5f7a3c", REED]),
    ...bed(near + 0.62, right - 0.32, 0.62, LINEN, CEDAR),
    ...[0.28, 0.48, 0.68, 0.88, 1.08].flatMap((at, i) => [
      cylinder(0.085, 0.065, 0.13, i % 2 ? "#b8934e" : REED, -(near + at), 0, left + 0.2, 10),
      scroll(near + at, 0.14, left + 0.2),
      scroll(near + at + 0.03, 0.165, left + 0.21),
    ]),
    block(near + 0.56, (left + right) / 2 + 0.02, 0.22, 0.12, 0.34, CEDAR),
    scroll(near + 0.52, 0.14, (left + right) / 2),
    ...stool(near + 0.24, (left + right) / 2),
  ],
  // Almost nothing: a bed without a cushion, a stand for incense, and a bowl.
  priest: ({ near, left, right }, { block, mat, pot }) => [
    ...mat(near + 0.66, (left + right) / 2, 0.4, 0.4, [LINEN, REED, LINEN]),
    block(near + 0.62, right - 0.28, 0.6, 0.07, 0.26, LINEN),
    cylinder(0.02, 0.05, 0.28, GOLD, -(near + 0.92), 0, left + 0.24, 8),
    ball(0.045, GOLD, -(near + 0.92), 0.3, left + 0.24, 1, 0.6, 1),
    ball(0.02, "#ffb35c", -(near + 0.92), 0.33, left + 0.24),
    block(near + 0.46, left + 0.24, 0.16, 0.16, 0.24, LINEN),
    ball(0.05, BLUE, -(near + 0.46), 0.18, left + 0.24, 1, 0.5, 1),
    pot(near + 0.24, left + 0.2, 1.5),
  ],
  shrine(room, { block, mat, pot, group }) {
    const x = room.near + 0.86;
    const z = middle(room);
    amun(x, 0.02, z, 0.3, group);
    return [
      block(x, z, 0.42, 0.08, 0.42, LINEN),
      ...mat(room.near + 0.42, z, 0.4, 0.5, [BLUE, GOLD, BLUE]),
      block(room.near + 0.5, z - 0.5, 0.2, 0.2, 0.26, LINEN),
      ball(0.04, "#c98f4e", -(room.near + 0.47), 0.22, z - 0.55),
      ball(0.04, RED, -(room.near + 0.54), 0.22, z - 0.47),
      block(room.near + 0.5, z + 0.5, 0.2, 0.2, 0.26, LINEN),
      ball(0.05, "#5f7a3c", -(room.near + 0.5), 0.23, z + 0.5),
      pot(room.near + 0.2, z - 0.6, 1.4),
      pot(room.near + 0.2, z + 0.6, 1.4),
    ];
  },
  general(room, { block, mat, bed, stool }) {
    const { near, left, right } = room;
    return [
      ...mat(near + 0.6, middle(room), 0.6, 0.5, ["#7a4a2b", "#c9a55f", "#7a4a2b"]),
      ...bed(near + 0.62, right - 0.32, 0.66, "#8a5a36", CEDAR),
      ...[0.34, 0.6, 0.86, 1.12].flatMap((at, i) => shield(near + at, left + 0.12, HIDE[i])),
      ...[0.26, 0.47, 0.73, 0.99].flatMap((at) => spear(near + at, left + 0.17, -0.1)),
      // A low table with a map of the river on it.
      block(near + 0.58, middle(room) - 0.06, 0.4, 0.1, 0.3, CEDAR),
      block(near + 0.58, middle(room) - 0.06, 0.36, 0.008, 0.26, "#e6cf96", 0.1),
      block(near + 0.58, middle(room) - 0.03, 0.36, 0.004, 0.035, BLUE, 0.108),
      ...stool(near + 0.24, middle(room)),
    ];
  },
  eyes(room, { block, mat, bed, chest, stool }) {
    const { near, left, right } = room;
    const door = near + 0.86;
    return [
      ...mat(near + 0.56, middle(room) + 0.1, 0.5, 0.6, ["#5b4a3a", "#8d7a5a", "#5b4a3a"]),
      ...bed(near + 0.62, right - 0.32, 0.62, "#4c5b66", CEDAR),
      ...chest(near + 0.3, left + 0.7, "#5b4a3a"),
      // A little door of its own to the desert, so that nobody sees who comes at night.
      block(door, left + 0.03, 0.34, 0.62, 0.1, RED),
      block(door, left + 0.05, 0.26, 0.56, 0.1, "#3d2719"),
      block(door - 0.09, left + 0.1, 0.03, 0.03, 0.03, GOLD, 0.28),
      // A screen of reeds in front of it.
      ...[0, 1, 2, 3].map((i) =>
        block(
          door - 0.27 + i * 0.18,
          left + 0.42 + (i % 2) * 0.07,
          0.17,
          0.44,
          0.022,
          i % 2 ? "#b8934e" : "#c9a55f",
        ),
      ),
      block(near + 0.56, middle(room) + 0.05, 0.22, 0.12, 0.3, CEDAR),
      scroll(near + 0.52, 0.14, middle(room)),
      scroll(near + 0.6, 0.14, middle(room) + 0.06),
      ball(0.03, "#ffd27a", -(near + 0.5), 0.15, middle(room) + 0.17),
      ...stool(near + 0.24, middle(room) + 0.05),
    ];
  },
  scrolls(room, { block, mat, pot }) {
    const { near, left, right } = room;
    const sit = (x, z) => [
      ...mat(x, z, 0.34, 0.34, ["#c9a55f", BLUE, "#c9a55f"]),
      block(x - 0.02, z, 0.16, 0.012, 0.22, "#efdcae", 0.02),
      block(x + 0.11, z + 0.1, 0.035, 0.03, 0.1, CEDAR, 0.012),
    ];
    return [
      ...shelves(near + 1.12, left + 0.08, 1.5),
      block(near + 1.2, middle(room) + 0.05, 0.62, 0.14, 0.36, "#e0c592"),
      ...[0, 1, 2, 3, 4].map((i) => scroll(near + 0.98 + i * 0.1, 0.165, middle(room) + 0.05)),
      ...sit(near + 0.6, middle(room) - 0.25),
      ...sit(near + 0.6, middle(room) + 0.35),
      ...[0.7, 0.92, 1.14, 1.36].flatMap((at, i) => [
        pot(near + at, right - 0.2, 1.9),
        scroll(near + at, 0.25, right - 0.2 - 0.01 * i),
      ]),
    ];
  },
  guards(room, { block, pot }) {
    const { near, left, right } = room;
    const targets = [0.75, 1.35].flatMap((at) => [
      cylinder(0.022, 0.03, 0.42, CEDAR, -(near + at), 0, right - 0.3, 6),
      block(near + at, right - 0.32, 0.26, 0.3, 0.03, COPPER, 0.22),
      block(near + at, right - 0.345, 0.09, 0.09, 0.02, RED, 0.325),
      placeShape(
        cylinder(0.006, 0.006, 0.26, LINEN, 0, 0, 0, 4),
        -(near + at + 0.03),
        0.37,
        right - 0.46,
        Math.PI / 2,
      ),
    ]);
    return [
      block(
        (near + room.wall) / 2,
        middle(room),
        room.wall - near - 0.1,
        0.01,
        right - left - 0.1,
        "#cfa468",
      ),
      ...chariot(near + 0.98, left + 0.78),
      ...chariot(near + 1.62, left + 0.78),
      ...targets,
      ...[0.5, 0.72, 0.94, 1.16, 1.38, 1.6].flatMap((at, i) => [
        ...shield(near + at, left + 0.12, HIDE[i % 4]),
        ...spear(near + at + 0.1, left + 0.17, -0.1),
      ]),
      pot(near + 0.3, right - 0.24, 2),
      pot(near + 0.3, right - 0.42, 1.7),
    ];
  },
};

// What whoever had it last didn't bother to take, and clean squares on the floor where their things stood.
const LEFT_BEHIND = {
  general: ({ near, left, right }, { block, pot }) => [
    ...shield(near + 0.86, left + 0.12, HIDE[1]),
    block(near + 0.62, right - 0.32, 0.66, 0.004, 0.32, CLEAN),
    block(near + 0.58, (left + right) / 2 - 0.06, 0.42, 0.004, 0.32, CLEAN),
    placeShape(box(0.12, 0.02, 0.12, RED), -(near + 0.95), 0.05, right - 0.36, Math.PI / 2 - 0.2),
    pot(near + 0.98, right - 0.16, 1.5),
  ],
  vizier: ({ near, left, right }, { block }) => [
    ...[0.28, 0.48, 0.68, 0.88, 1.08].map((at) => block(near + at, left + 0.2, 0.14, 0.004, 0.14, CLEAN)),
    block(near + 0.62, right - 0.32, 0.62, 0.004, 0.28, CLEAN),
    ball(0.035, "#a4643c", -(near + 0.9), 0.02, right - 0.2, 1.4, 0.7, 1), // the lamp
  ],
  priest: ({ near, left, right }, { block, mat }) => [
    ...mat(near + 0.66, (left + right) / 2, 0.4, 0.4, [LINEN, REED, LINEN]),
    block(near + 0.62, right - 0.28, 0.6, 0.004, 0.26, CLEAN),
    block(near + 0.46, left + 0.24, 0.16, 0.004, 0.24, CLEAN),
  ],
  eyes: ({ near, left, right }, { block }) => [
    block(near + 0.86, left + 0.03, 0.34, 0.62, 0.1, RED),
    block(near + 0.86, left + 0.05, 0.26, 0.56, 0.1, "#c9a578"), // bricked up
    block(near + 0.62, right - 0.32, 0.62, 0.004, 0.28, CLEAN),
    block(near + 0.6, left + 0.42, 0.17, 0.44, 0.022, REED),
  ],
  children: ({ near, left, right }, { block }) => [
    ...[0.42, 0.96].map((at) => block(near + at, left + 0.28, 0.44, 0.004, 0.2, CLEAN)),
    block(near + 0.42, right - 0.28, 0.44, 0.004, 0.2, CLEAN),
    block(near + 0.96, right - 0.2, 0.2, 0.03, 0.05, "#5f7a3c"), // the wooden crocodile
  ],
};

export const furnish = (what, room, tools, last) =>
  (what === "empty" ? LEFT_BEHIND[last] : FURNISH[what])?.(room, tools) ?? [];

// A gift that still stands in the pharaoh's own room. It has grown by the second `stage`.
export function furnishCorner({ is: gift, stage }, { near, left, right }, { block, pot, group }) {
  const x = near + 1.08;
  const z = left + 0.24;
  const grown = stage > 1;
  if (gift === "shrine") {
    amun(x, 0.1, z, 0.19, group);
    const offered = grown ? [-0.34, -0.22, -0.1, 0.02, 0.14] : [];
    return [
      block(x, z, 0.18, 0.1, 0.18, LINEN),
      ...offered.flatMap((by, i) => [
        cylinder(0.035, 0.022, 0.03, "#b77d52", -(x - 0.2 - 0.07 * (i % 2)), 0, z + 0.2 + by, 8),
        ball(0.02, i % 2 ? RED : "#5f7a3c", -(x - 0.2 - 0.07 * (i % 2)), 0.035, z + 0.2 + by),
      ]),
    ];
  }
  if (gift === "scrolls") {
    const pile = grown ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [];
    return [
      pot(x - 0.02, z, 1.9),
      ...[0, 1, 2].map((i) => scroll(x - 0.04 + i * 0.02, 0.24 + 0.02 * i, z)),
      ...pile.map((i) => scroll(near + 0.3 + (i % 5) * 0.05, 0.02 + (i > 4 ? 0.038 : 0), right - 0.7)),
      ...pile.map((i) => scroll(x - 0.12 - (i % 3) * 0.045, 0.02 + Math.floor(i / 3) * 0.038, z + 0.24)),
    ];
  }
  const arms = grown ? [0, 1, 2, 3] : [];
  return [
    ...spear(x, left + 0.17, -0.1),
    ...arms.flatMap((i) => [
      ...shield(near + 0.2 + i * 0.24, left + 0.12, HIDE[i]),
      ...spear(near + 0.32 + i * 0.24, left + 0.17, -0.1),
    ]),
  ];
}
