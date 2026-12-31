// The parts that Egyptian cities are built from: sloping walls, painted cornices, town houses, columns and temple gates.
// Drawn after house fronts and houses painted in the tombs, and after temples that still stand.
import { Color, ConeGeometry, SphereGeometry } from "three";
import { BLUE, RED, ROOF } from "./palette.js";
import { box, cylinder, models, paint, placeShape } from "./shapes.js";
import { TAU } from "../lib/maths.js";

export const GOLD = "#d0a04c";
export const LIMEWASH = "#ebdfc6";
export const GREEN = "#5f7f63";
export const CEDAR = "#6d4629";
const DARK = "#3d2719";
const SHADE = "#a87b48";
const SKIN = "#9c4f2c";

// A box whose top is narrower than its foot by `lean` on every side, or wider when `lean` is negative.
export function sloping(width, height, depth, lean, colour, x = 0, y = 0, z = 0) {
  const shape = box(width, height, depth, colour);
  const place = shape.attributes.position;
  for (let i = 0; i < place.count; i++) {
    if (place.getY(i) > height / 2) {
      place.setX(i, place.getX(i) - Math.sign(place.getX(i)) * lean);
      place.setZ(i, place.getZ(i) - Math.sign(place.getZ(i)) * lean);
    }
  }
  shape.computeVertexNormals();
  return placeShape(shape, x, y, z);
}

// Three-cornered from the side: the hoods on a roof that catch the north wind.
function windCatcher(width, height, depth, colour, x, y, z) {
  const shape = box(width, height, depth, colour);
  const place = shape.attributes.position;
  for (let i = 0; i < place.count; i++) {
    if (place.getY(i) > 0 && place.getZ(i) < 0) {
      place.setY(i, 0.001);
    }
  }
  shape.computeVertexNormals();
  return [
    placeShape(shape, x, y, z),
    box(width * 0.7, height * 0.55, 0.012, DARK, x, y - height * 0.2, z + depth / 2),
  ];
}

export function ball(radius, colour, x, y, z, wide = 1, tall = 1, deep = 1, turnX = 0) {
  const shape = paint(new SphereGeometry(radius, 9, 7), colour);
  shape.scale(wide, tall, deep);
  return placeShape(shape, x, y, z, turnX);
}

export const cone = (radius, height, colour, x, y, z, sides = 7) =>
  placeShape(paint(new ConeGeometry(radius, height, sides), colour), x, y + height / 2, z);

// The roll and the flared top that finish every stone building.
export const cornice = (width, depth, colour, x, y, z, size = 0.07) => [
  box(width + 0.03, size * 0.3, depth + 0.03, RED, x, y, z),
  sloping(width, size, depth, -size * 0.55, colour, x, y + size * 0.3, z),
  box(width + size * 0.7, 0.012, depth + size * 0.7, ROOF, x, y + size * 1.3 - 0.004, z),
];

export function palm(x, z, size, kind = "palmA", turn = 0) {
  const shape = models[kind].clone();
  shape.scale(size, size, size);
  const placed = placeShape(shape, x, 0, z, 0, turn);
  placed.userData.isTree = true; // it grows, and isn't built
  return placed;
}

export const jar = (x, y, z, size = 1) =>
  cylinder(0.025 * size, 0.045 * size, 0.11 * size, "#9e6450", x, y, z, 6);

const lattice = (x, y, z) => [
  box(0.1, 0.13, 0.02, LIMEWASH, x, y, z),
  box(0.07, 0.095, 0.026, DARK, x, y + 0.017, z),
  ...[-1, 0, 1].map((i) => box(0.01, 0.095, 0.032, SHADE, x + i * 0.02, y + 0.017, z)),
];

const plainWindow = (x, y, z) => [
  box(0.075, 0.065, 0.02, DARK, x, y, z),
  box(0.1, 0.018, 0.03, SHADE, x, y + 0.065, z),
];

function door(x, z, fine) {
  const frame = fine ? RED : SHADE;
  return [
    box(0.17, 0.25, 0.02, frame, x, 0, z),
    box(0.1, 0.2, 0.03, fine ? CEDAR : DARK, x, 0, z),
    box(0.2, 0.025, 0.045, fine ? LIMEWASH : frame, x, 0.24, z),
  ];
}

// A reed mat or a striped cloth on thin posts, where people sleep on hot nights.
function shade(x, y, z, width, depth, cloth) {
  const parts = [
    box(width, 0.015, depth, "#b99a62", x, y + 0.17, z),
    ...[-1, 0, 1].map((i) => box(width + 0.02, 0.02, 0.012, "#8f7040", x, y + 0.17, z + i * depth * 0.34)),
    box(width * 0.98, 0.05, 0.012, cloth, x, y + 0.125, z + depth / 2),
  ];
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      parts.push(
        box(0.016, 0.17, 0.016, CEDAR, x + sideX * (width / 2 - 0.02), y, z + sideZ * (depth / 2 - 0.02)),
      );
    }
  }
  return parts;
}

// Cloth from the dyers, hung out on a roof.
export function washing(x, y, z, width, colours) {
  const parts = [box(width, 0.012, 0.012, CEDAR, x, y + 0.24, z)];
  for (const side of [-1, 1]) {
    parts.push(box(0.016, 0.25, 0.016, CEDAR, x + (side * width) / 2, y, z));
  }
  const step = width / colours.length;
  colours.forEach((colour, i) =>
    parts.push(box(step * 0.8, 0.19, 0.012, colour, x - width / 2 + step * (i + 0.5), y + 0.05, z)),
  );
  return parts;
}

const STOREY = 0.29;

// A town house: narrow and tall, because room inside the walls was short, with its life up on the roof.
// `fine` is how well off the owner is, from 0 to 1. `luck(step)` gives the same number from 0 to 1 every time.
// `trade` puts something from the city's own work on the roof.
export function townHouse({ x, z, width, depth, storeys, wall, fine, luck, trade }) {
  const parts = [];
  const front = z + depth / 2;
  let y = 0;
  for (let i = 0; i < storeys; i++) {
    const height = i ? STOREY * 0.92 : STOREY + luck(1) * 0.05;
    const last = i === storeys - 1;
    const narrow = i > 0 && last && luck(2) > 0.4;
    const wide = narrow ? width * 0.58 : width;
    const middle = narrow ? x + (luck(3) > 0.5 ? 1 : -1) * width * 0.21 : x;
    parts.push(sloping(wide, height, depth, 0.008, wall, middle, y, z));
    if (narrow) {
      const open = 2 * x - middle;
      parts.push(
        ...(luck(4) > 0.45
          ? shade(open + (middle - x) * 0.1, y, z, width * 0.36, depth * 0.7, fine > 0.5 ? BLUE : RED)
          : [jar(open, y, z + 0.06), jar(open - 0.05, y, z - 0.02, 0.8)]),
      );
    }
    if (i) {
      const windows = wide > 0.32 ? [-0.24, 0.24] : [0];
      windows.forEach((side) =>
        parts.push(...(fine > 0.45 ? lattice : plainWindow)(middle + side * wide, y + 0.09, front - 0.003)),
      );
      if (fine > 0.6) {
        parts.push(box(wide + 0.012, 0.022, depth + 0.012, i % 2 ? RED : BLUE, middle, y - 0.004, z));
      }
    } else {
      const doorX = x + (luck(5) > 0.5 ? 1 : -1) * width * 0.2;
      parts.push(...door(doorX, front + 0.004, fine > 0.45));
      parts.push(...plainWindow(2 * x - doorX, 0.17, front - 0.001));
    }
    y += height;
    if (last || narrow) {
      const rim = fine > 0.6 ? LIMEWASH : wall;
      parts.push(
        box(wide + 0.02, 0.05, depth + 0.02, rim, middle, y - 0.01, z),
        box(wide - 0.06, 0.012, depth - 0.06, SHADE, middle, y + 0.035, z),
      );
      const roof = y + 0.04;
      const choice = luck(6);
      if (trade) {
        parts.push(...trade(middle, roof, z, wide, depth, luck));
      } else if (choice < 0.3) {
        for (const side of wide > 0.3 ? [-1, 1] : [1]) {
          parts.push(
            ...windCatcher(
              wide * 0.32,
              0.15,
              depth * 0.55,
              wall,
              middle + side * wide * 0.2,
              roof + 0.075,
              z,
            ),
          );
        }
      } else if (choice < 0.62) {
        parts.push(...shade(middle, roof, z, wide * 0.72, depth * 0.62, luck(7) > 0.5 ? RED : BLUE));
      } else if (choice < 0.82) {
        parts.push(
          jar(middle - wide * 0.25, roof, z - depth * 0.2),
          jar(middle - wide * 0.05, roof, z - depth * 0.24, 0.85),
          box(wide * 0.4, 0.02, depth * 0.35, "#b98a4e", middle + wide * 0.18, roof, z + depth * 0.1),
        );
      } else {
        // The head of the stair.
        parts.push(
          box(wide * 0.36, 0.17, depth * 0.4, wall, middle + wide * 0.22, roof, z - depth * 0.2),
          box(0.07, 0.12, 0.01, DARK, middle + wide * 0.22, roof, z + 0.002),
        );
      }
    }
  }
  return parts;
}

// The big round-topped stores that every rich house and temple kept.
export const silo = (x, z, size = 1) => [
  cylinder(0.12 * size, 0.13 * size, 0.2 * size, LIMEWASH, x, 0, z, 9),
  ball(0.12 * size, LIMEWASH, x, 0.2 * size, z, 1, 1.25, 1),
  box(0.06 * size, 0.07 * size, 0.02, DARK, x, 0.17 * size, z + 0.12 * size),
];

// A column like a bundle of papyrus, in its paint.
export const column = (x, y, z, height, radius) => [
  cylinder(radius * 1.35, radius * 1.35, radius * 0.6, "#dcc79c", x, y, z, 8),
  cylinder(radius, radius * 0.86, height * 0.8, "#efe0bd", x, y, z, 8),
  cylinder(radius * 1.04, radius * 1.02, height * 0.06, BLUE, x, y + height * 0.52, z, 8),
  cylinder(radius * 1.04, radius * 1.02, height * 0.05, RED, x, y + height * 0.6, z, 8),
  cylinder(radius * 0.8, radius * 1.6, height * 0.2, GREEN, x, y + height * 0.8, z, 8),
];

export function obelisk(x, z, height, stone = "#d08a6e") {
  const width = height * 0.09;
  return [
    box(width * 1.8, 0.05, width * 1.8, "#e3cfa4", x, 0, z),
    sloping(width, height, width, width * 0.16, stone, x, 0.05, z),
    placeShape(cone(width * 0.48, width * 1.1, GOLD, 0, 0, 0, 4), x, height + 0.05, z, 0, TAU / 8),
  ];
}

// A mast of cedar with a long streamer. The city's own colours fly from the city gate.
export const mast = (x, z, height, colour) => [
  cylinder(0.022, 0.015, height, "#8d3a22", x, 0, z, 6),
  cylinder(0.018, 0.018, 0.05, GOLD, x, height, z, 6),
  box(0.2, 0.05, 0.012, colour, x - 0.11, height - 0.09, z),
  box(0.16, 0.05, 0.012, colour, x - 0.09, height - 0.17, z),
];

// Paint that has spent a few hundred summers on a sandstone wall.
const faded = (colour) => "#" + new Color(colour).lerp(new Color("#d0b183"), 0.5).getHexString();

// The pharaoh with his arm raised, as he was carved on every temple gate. `side` is the way he faces.
function strikingPharaoh(x, y, z, size, side) {
  const bit = (width, height, colour, offX, offY, turn = 0) =>
    placeShape(
      box(width * size, height * size, 0.007, faded(colour)),
      x + offX * size * side,
      y + offY * size,
      z,
      0,
      0,
      turn * side,
    );
  return [
    bit(0.075, 0.34, SKIN, -0.15, 0.08, -0.3),
    bit(0.075, 0.34, SKIN, 0.16, 0.08, 0.32),
    bit(0.22, 0.2, LIMEWASH, 0, 0.34),
    bit(0.2, 0.26, SKIN, 0, 0.52),
    bit(0.1, 0.12, SKIN, 0.02, 0.76),
    bit(0.13, 0.17, BLUE, 0, 0.88),
    bit(0.065, 0.3, SKIN, -0.07, 0.7, 0.8),
    bit(0.035, 0.34, GOLD, -0.3, 0.86, -0.5),
    bit(0.065, 0.28, SKIN, 0.07, 0.7, -1.35),
  ];
}

// The two great towers in front of a temple, with the door between them. If they are `carved`, temple-carvings.js puts the pictures on.
export function pylon({ z, width, height, depth, stone, fine, carved = false }) {
  const gap = 0.2 + width * 0.03;
  const tower = (width - gap) / 2;
  const lean = height * 0.045;
  const parts = [];
  for (const side of [-1, 1]) {
    const x = side * (gap / 2 + tower / 2);
    parts.push(
      sloping(tower, height, depth, lean, stone, x, 0, z),
      ...cornice(tower - lean * 2, depth - lean * 2, fine > 0.5 ? BLUE : stone, x, height, z),
    );
    const front = z + depth / 2;
    if (fine > 0.35) {
      parts.push(
        ...(carved ? [] : strikingPharaoh(x, height * 0.24, front - lean * 0.42, height * 0.56, -side)),
        box(tower * 0.98, height * 0.05, 0.02, RED, x, height * 0.09, front - lean * 0.08),
        box(tower * 0.98, height * 0.04, 0.02, BLUE, x, height * 0.15, front - lean * 0.13),
      );
    }
  }
  const doorway = height * 0.62;
  parts.push(
    box(gap, height * 0.16, depth * 0.8, stone, 0, doorway, z),
    ...cornice(gap, depth * 0.8, fine > 0.5 ? GREEN : stone, 0, doorway + height * 0.16, z, 0.05),
    box(gap * 0.8, doorway, 0.03, fine > 0.7 ? GOLD : CEDAR, 0, 0, z - depth * 0.1),
    box(0.012, doorway, 0.036, DARK, 0, 0, z - depth * 0.1),
    ball(0.035, GOLD, 0, doorway + height * 0.08, z + depth * 0.4, 1, 1, 0.4),
    box(gap * 0.9, 0.022, 0.012, BLUE, 0, doorway + height * 0.08 - 0.01, z + depth * 0.4 + 0.004),
  );
  return parts;
}
