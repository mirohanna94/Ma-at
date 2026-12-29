// The rooms of the palace, beside the court and open to the sky, so that you can look down into them. The first is the garden court, which
// you look into from the court between the columns. Each has its real painting
// on the back wall, the same as on the screen once you are inside (public/rooms/). Seen from the court, in the camera's eyes.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CanvasTexture, Mesh, PlaneGeometry, SRGBColorSpace } from "three";
import { ball, CEDAR, column, cornice, GOLD, jar } from "../../../src/art/city-parts.js";
import { plain } from "../../../src/art/court-wall.js";
import { BLUE, RED, ROOF, SANDSTONE } from "../../../src/art/palette.js";
import { addMesh, box, builtMaterial, cylinder, models, paintedMaterial } from "../../../src/art/shapes.js";
import { renderer, stage } from "../../../src/art/stage.js";
import { aged } from "../../../src/art/worn.js";
import { furnish } from "./furnish.js";
import {
  COURT,
  FLOOR,
  GARDEN_MIDDLE,
  HOUSE_FROM,
  ORCHARD,
  PAINTING,
  PALACE_SPOT,
  PLAN,
  ROOMS,
  ROOMS_SIDE,
  SLOTS,
} from "./palace-spot.js";

const STONE = "#ecd2a0";
const PALE = "#e0c592";
const PLASTER = "#f0e2c4";
const FLOOR_CLAY = "#d9b98a";
const EARTH = "#8d6440";
const LEAF = "#5f7a3c";
const WATER = "#2f7f86";
const LILY = "#f6eedb";
const LINEN = "#f3ead6";
const REED = "#c9a55f";
const THICK = 0.12;
const SHARPEST = 1024; // pixels across a painting. The page shows the whole picture once you are there.

const { height: TALL, near: NEAR, far: FAR, from: FROM, to: TO } = ROOMS_SIDE;

// The model is made in the mirrored world, where what is on the right of the stage is on the left.
const block = (x, z, wide, high, deep, colour, y = 0) => box(wide, high, deep, colour, -x, y, z);

// A wall with the rounded, painted top that finishes the court as well.
const wall = (x, z, wide, deep, high = TALL) => [
  block(x, z, wide, high, deep, STONE),
  ...cornice(wide, deep, PALE, -x, high, z, 0.05),
];

// White plaster with a blue and a red line along the foot, on the inside of a wall. `facing` is the side that it is seen from:
// "x" for a wall at the back, and 1 or -1 for one on the left or the right.
function plastered(from, to, at, facing, high = TALL - 0.02) {
  const middle = (from + to) / 2;
  const long = to - from;
  const layer = (thick, y, tall, colour) =>
    facing === "x"
      ? block(at - thick / 2, middle, thick, tall, long, colour, y)
      : block(middle, at + (facing * thick) / 2, long, tall, thick, colour, y);
  return [
    layer(0.008, 0.02, high, PLASTER),
    layer(0.012, 0.012, 0.05, RED),
    layer(0.012, 0.066, 0.016, BLUE),
  ];
}

function walls() {
  const { garden, kitchen } = ROOMS;
  const { left, middle, right, wingBack, wingFront } = SLOTS;
  const middleWall = garden.wall + THICK / 2;
  const across = (FROM + TO) / 2;
  const long = TO - FROM;
  const parts = [
    // A paved foot under all of it, wider than the walls.
    block((NEAR + FAR) / 2 + 0.05, across, FAR - NEAR + 0.4, 0.04, long + 0.5, "#dcc08e", -0.035),
    ...wall(FAR, across, THICK, long + THICK),
    ...wall(middleWall, across, THICK, long - THICK),
    ...wall((NEAR + FAR) / 2, FROM, FAR - NEAR - THICK, THICK),
    ...wall((NEAR + FAR) / 2, TO, FAR - NEAR - THICK, THICK),
    ...wall((NEAR + garden.wall) / 2, garden.left, garden.wall - NEAR, THICK),
    ...wall((NEAR + FAR) / 2, HOUSE_FROM, FAR - NEAR - THICK, THICK),
    ...wall(NEAR + 0.04, (FROM + HOUSE_FROM) / 2, THICK, HOUSE_FROM - FROM - THICK, 0.42),
    // The front of the kitchens is lower, so that you can look in over it.
    ...wall(NEAR + 0.04, (kitchen.left + COURT.back) / 2, THICK, COURT.back - kitchen.left - THICK, 0.42),
  ];
  for (const room of [left, middle]) {
    parts.push(...wall((room.near + room.wall) / 2, room.right, room.wall - room.near, THICK));
  }
  for (const { near, wall: back, left: one, right: other } of [
    kitchen,
    garden,
    left,
    middle,
    right,
    wingBack,
    wingFront,
  ]) {
    parts.push(
      ...plastered(one + THICK / 2, other - THICK / 2, back, "x"),
      ...plastered(near + 0.06, back, one + THICK / 2, 1),
      ...plastered(near + 0.06, back, other - THICK / 2, -1),
    );
  }
  return parts;
}

// Doors of cedar in a painted frame, from the garden into the family's rooms.
const door = (z) => {
  const x = ROOMS.garden.wall;
  return [
    block(x - 0.02, z, 0.05, 0.66, 0.36, RED),
    block(x - 0.035, z, 0.05, 0.6, 0.26, CEDAR),
    block(x - 0.05, z, 0.04, 0.6, 0.012, "#3d2719"),
    block(x - 0.05, z, 0.05, 0.02, 0.26, GOLD, 0.14),
    block(x - 0.05, z, 0.05, 0.02, 0.26, GOLD, 0.44),
    block(x - 0.03, z, 0.09, 0.05, 0.42, PALE, 0.66),
    block(x - 0.05, z, 0.09, 0.03, 0.2, BLUE, 0.67),
  ];
};

// A pool with lilies between beds of flowers, and a walk with columns on the left and the right.
function garden() {
  const { near, wall: back, left, right } = ROOMS.garden;
  const x = (near + back) / 2 + 0.05;
  const parts = [
    block(x, GARDEN_MIDDLE, 1.16, 0.05, 1.02, STONE),
    block(x, GARDEN_MIDDLE, 1, 0.012, 0.86, WATER, 0.043),
    ...door(GARDEN_MIDDLE - 0.79),
    ...door(GARDEN_MIDDLE + 0.79),
  ];
  for (const side of [-1, 1]) {
    const bed = GARDEN_MIDDLE + side * 0.66;
    parts.push(block(x, bed, 1.16, 0.035, 0.16, EARTH));
    for (let i = 0; i < 9; i++) {
      parts.push(
        ball(0.05 + 0.012 * (i % 3), LEAF, -(x - 0.52 + i * 0.13), 0.06, bed, 1, 0.9, 1),
        ball(0.016, i % 2 ? LILY : RED, -(x - 0.5 + i * 0.13), 0.115, bed - side * 0.03),
      );
    }
    const edge = side < 0 ? left + THICK / 2 : right - THICK / 2;
    const line = GARDEN_MIDDLE + side * 0.99;
    for (const at of [near + 0.42, near + 0.96, near + 1.5, near + 2.04]) {
      parts.push(...column(-at, 0, line, 0.78, 0.045));
    }
    parts.push(
      block((near + back) / 2 + 0.1, line, back - near - 0.24, 0.07, 0.11, PALE, 0.78),
      block((near + back) / 2 + 0.1, line, back - near - 0.235, 0.022, 0.115, BLUE, 0.8),
      block(
        (near + back) / 2 + 0.1,
        (line + edge) / 2,
        back - near - 0.24,
        0.035,
        Math.abs(edge - line),
        ROOF,
        0.85,
      ),
    );
    for (let at = near + 0.36; at < back - 0.05; at += 0.18) {
      parts.push(block(at, (line + edge) / 2, 0.05, 0.02, Math.abs(edge - line) - 0.02, SANDSTONE, 0.88));
    }
  }
  for (const [atX, atZ] of [
    [-0.3, -0.26],
    [0.16, -0.3],
    [-0.12, 0.27],
    [0.34, 0.2],
    [-0.36, 0.1],
    [0.3, -0.1],
  ]) {
    parts.push(
      block(x + atX, GARDEN_MIDDLE + atZ, 0.09, 0.006, 0.08, LEAF, 0.053),
      ball(0.02, LILY, -(x + atX), 0.07, GARDEN_MIDDLE + atZ, 1, 1.3, 1),
    );
  }
  return parts;
}

// Fruit trees in rows, each in its own square of black earth with a rim to hold the water.
function orchard() {
  const { near, far, from, to } = ORCHARD;
  const parts = [
    block((near + far) / 2, (from + to) / 2, far - near + 0.3, 0.035, to - from + 0.3, "#d2ad78", -0.03),
    ...wall(near, (from + to) / 2, 0.1, to - from + 0.1, 0.34),
    ...wall((near + far) / 2, from, far - near - 0.1, 0.1, 0.34),
  ];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      const x = near + 0.42 + row * 0.7;
      const z = from + 0.4 + i * 0.66;
      const tall = 0.24 + 0.05 * ((row + i * 2) % 3);
      const fruit = [0, 1, 2, 3, 4].map((k) => k * 1.3 + i);
      parts.push(
        block(x, z, 0.44, 0.045, 0.44, PALE),
        block(x, z, 0.37, 0.012, 0.37, EARTH, 0.038),
        cylinder(0.02, 0.028, tall, CEDAR, -x, 0.04, z, 6),
        ball(0.17, LEAF, -x, tall + 0.12, z, 1, 0.85, 1),
        ball(0.11, "#71893f", -x + 0.09, tall + 0.2, z + 0.05, 1, 0.8, 1),
        ...fruit.map((turn) =>
          ball(0.02, "#a8402c", -x + 0.16 * Math.cos(turn), tall + 0.14, z + 0.16 * Math.sin(turn)),
        ),
      );
    }
  }
  return parts;
}

function plantGarden() {
  const x = (ROOMS.garden.near + ROOMS.garden.wall) / 2 + 0.05;
  [
    [-0.62, -0.67],
    [-0.62, 0.67],
    [0.62, -0.67],
    [0.62, 0.67],
  ].forEach(([atX, atZ], index) => {
    addMesh(
      models[["palmA", "palmB", "palmC"][index % 3]],
      paintedMaterial,
      PALACE_SPOT.x - x - atX,
      FLOOR,
      PALACE_SPOT.z + GARDEN_MIDDLE + atZ,
      index * 2,
    ).scale.setScalar(0.42 + 0.04 * (index % 2));
  });
}

// What stands in the rooms is copied from what was found in tombs and at Amarna: low beds with a board at the foot, chests, folding
// stools, jars on stands and round clay ovens. It stays low and to the sides, because the camera goes up to the painting.
function bed(x, z, long = 0.62, cloth = LINEN, frame = CEDAR) {
  const wide = long * 0.45;
  return [
    ...[-1, 1].flatMap((end) =>
      [-1, 1].map((side) =>
        block(x + (end * (long - 0.05)) / 2, z + (side * (wide - 0.04)) / 2, 0.03, 0.1, 0.03, frame),
      ),
    ),
    block(x, z, long, 0.03, wide, frame, 0.09),
    block(x, z, long - 0.04, 0.03, wide - 0.03, cloth, 0.115),
    block(x - long / 2, z, 0.025, 0.14, wide, frame, 0.1),
    block(x + long * 0.36, z, 0.05, 0.045, wide * 0.5, GOLD, 0.142),
  ];
}

const chest = (x, z, colour = BLUE) => [
  block(x, z, 0.14, 0.12, 0.24, LINEN, 0.02),
  block(x, z, 0.146, 0.02, 0.246, colour, 0.05),
  block(x, z, 0.16, 0.025, 0.26, CEDAR, 0.14),
];

const stool = (x, z) => [
  block(x, z, 0.12, 0.02, 0.12, RED, 0.1),
  ...[-1, 1].flatMap((a) =>
    [-1, 1].map((b) => block(x + a * 0.045, z + b * 0.045, 0.018, 0.1, 0.018, CEDAR)),
  ),
];

// A mat of dyed reeds: bands of colour across it.
const mat = (x, z, wide, deep, colours) => [
  block(x, z, wide, 0.012, deep, REED),
  ...colours.map((colour, i) =>
    block(
      x,
      z - deep / 2 + (deep * (i + 0.5)) / colours.length,
      wide - 0.04,
      0.004,
      (deep / colours.length) * 0.5,
      colour,
      0.012,
    ),
  ),
];

const pot = (x, z, size = 1.4) => jar(-x, 0, z, size);

const oven = (x, z) => [
  ball(0.17, "#b77d52", -x, 0, z, 1, 1.15, 1),
  ball(0.075, "#3d2719", -x + 0.12, 0.07, z, 0.8, 0.9, 1),
  cylinder(0.05, 0.05, 0.02, "#2c1a10", -x, 0.185, z, 8),
];

function furniture() {
  const { kitchen, hers, yours, children } = ROOMS;
  const has = (what) => Object.values(PLAN).includes(what);
  const middle = ({ left, right }) => (left + right) / 2;
  const front = kitchen.near;
  return [
    block(
      (front + kitchen.wall) / 2,
      middle(kitchen),
      kitchen.wall - front,
      0.012,
      kitchen.right - kitchen.left,
      FLOOR_CLAY,
    ),
    ...[0.5, 0.92, 1.34].flatMap((at) => oven(front + at, kitchen.left + 0.36)),
    ...[0.42, 0.62, 0.82, 1.02].flatMap((at, i) => [
      pot(front + at, kitchen.right - 0.22, 1.7),
      pot(front + at + 0.1, kitchen.right - 0.36, 1.3 + 0.2 * (i % 2)),
    ]),
    // A low table for kneading, with loaves on it.
    block(front + 0.72, middle(kitchen), 0.3, 0.1, 0.7, PALE),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      ball(
        0.035,
        i % 3 ? "#c98f4e" : "#dfb26a",
        -(front + 0.65 + (i % 2) * 0.13),
        0.115,
        middle(kitchen) - 0.27 + Math.floor(i / 2) * 0.18,
        1.2,
        0.7,
        1,
      ),
    ),

    ...mat(hers.near + 0.62, middle(hers), 0.62, 0.62, [BLUE, RED, BLUE, RED, BLUE]),
    ...bed(hers.near + 0.62, hers.left + 0.32, 0.66, LINEN, GOLD),
    ...chest(hers.near + 0.36, hers.right - 0.24),
    ...chest(hers.near + 0.72, hers.right - 0.24, RED),
    ...stool(hers.near + 0.24, middle(hers) + 0.12),

    ...mat(yours.near + 0.62, middle(yours), 0.7, 0.66, [RED, BLUE, GOLD, BLUE, RED]),
    ...bed(yours.near + 0.62, yours.right - 0.34, 0.7, "#e8d6b0", GOLD),
    ...chest(yours.near + 0.72, yours.left + 0.24),
    ...stool(yours.near + 0.36, yours.left + 0.3),

    ...(has("children")
      ? [
          ...mat(children.near + 0.62, middle(children), 0.5, 0.5, [REED, RED, REED, BLUE, REED]),
          ...bed(children.near + 0.42, children.left + 0.28, 0.44),
          ...bed(children.near + 0.96, children.left + 0.28, 0.44),
          ...bed(children.near + 0.42, children.right - 0.28, 0.44),
          ...chest(children.near + 0.94, children.right - 0.24),
          ball(0.045, RED, -(children.near + 0.5), 0.055, middle(children) + 0.1),
        ]
      : []),
    ...Object.values(PLAN).flatMap((what) =>
      furnish(what, ROOMS[what], { block, mat, chest, stool, bed, pot }),
    ),
  ];
}

const paintings = {};

// How wide the painting is on the wall. One that is too long for the room shows only its beginning.
export const paintingSize = ({ width, height }) => {
  const whole = (PAINTING.height * width) / height;
  return { whole, wide: Math.min(whole, PAINTING.widest) };
};

// Hangs a picture in a room, once it has come. A room without one has a plain wall.
export function hangPainting(name, picture) {
  if ((name === "children" && !Object.values(PLAN).includes("children")) || paintings[name] || !picture) {
    return;
  }
  const { wide, whole } = paintingSize({ width: picture.naturalWidth, height: picture.naturalHeight });
  const canvas = document.createElement("canvas");
  canvas.width = SHARPEST;
  canvas.height = Math.round((SHARPEST * PAINTING.height) / wide);
  canvas
    .getContext("2d")
    .drawImage(
      picture,
      0,
      0,
      (picture.naturalWidth * wide) / whole,
      picture.naturalHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const { wall: back, left, right } = ROOMS[name];
  const painting = new Mesh(
    new PlaneGeometry(wide, PAINTING.height),
    plain({ map: texture, color: "#f4ead8" }),
  );
  painting.position.set(
    -PALACE_SPOT.x + back - 0.018,
    FLOOR + PAINTING.foot + PAINTING.height / 2,
    PALACE_SPOT.z + (left + right) / 2,
  );
  painting.rotation.y = -Math.PI / 2;
  stage.add(painting);
  renderer.initTexture(texture); // now, so that the flight doesn't stutter
  paintings[name] = { wide, whole };
}

export const paintingIn = (name) => paintings[name];

export function buildPalaceRooms() {
  const { x, z } = PALACE_SPOT;
  addMesh(
    aged(mergeGeometries([...walls(), ...garden(), ...orchard(), ...furniture()]), { much: 0 }),
    builtMaterial,
    x,
    FLOOR,
    z,
  );
  plantGarden();
  // The draft hangs its own paintings, which the page has put in window.draftPaintings.
  for (const what of Object.values(PLAN)) {
    const source = globalThis.draftPaintings[what];
    if (source) {
      const picture = new Image();
      picture.onload = () => hangPainting(what, picture);
      picture.src = source;
    }
  }
}
