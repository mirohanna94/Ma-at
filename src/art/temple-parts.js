// Obelisks, column halls and pylons for building temples from.
import { ConeGeometry, CylinderGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cornice } from "./city-parts.js";
import { BLUE, RED, SANDSTONE } from "./palette.js";
import { aged } from "./worn.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

// A bare one has no paint on it, and no flags.
export function pylon(size = 1, bare = false, sides = [-1, 1]) {
  const tower = (side, x = side * 0.95) => [
    placeShape(paint(new CylinderGeometry(0.62, 0.86, 1.9, 4, 1), "#ecd2a0"), x, 0.95, 0, 0, Math.PI / 4),
    ...cornice(0.92, 0.86, "#e0c592", x, 1.86, 0, 0.11),
    ...(bare
      ? []
      : [box(0.09, 1.5, 0.05, RED, x - 0.25, 0.5, 0.62), box(0.09, 1.5, 0.05, BLUE, x + 0.25, 0.5, 0.62)]),
  ];
  const shape = mergeGeometries([
    ...sides.flatMap((side) => tower(side)),
    box(1, 1, 0.55, "#e2c38c"),
    box(0.5, 0.75, 0.6, "#5a3a22", 0, 0, 0.02),
    ...(bare
      ? []
      : [
          cylinder(0.04, 0.03, 2.6, "#7a4a26", -1.55, 0, 0.75, 6),
          cylinder(0.04, 0.03, 2.6, "#7a4a26", 1.55, 0, 0.75, 6),
          box(0.5, 0.16, 0.03, RED, -1.3, 2.4, 0.75),
          box(0.5, 0.16, 0.03, BLUE, 1.8, 2.4, 0.75),
        ]),
  ]);
  shape.scale(size, size, size);
  return aged(shape);
}

/** One of its towers by itself, standing where it belongs. */
export function pylonTower(size, side) {
  const x = side * 0.95;
  const shape = mergeGeometries([
    placeShape(paint(new CylinderGeometry(0.62, 0.86, 1.9, 4, 1), "#ecd2a0"), x, 0.95, 0, 0, Math.PI / 4),
    ...cornice(0.92, 0.86, "#e0c592", x, 1.86, 0, 0.11),
  ]);
  shape.scale(size, size, size);
  return aged(shape);
}

export function obelisk(height, colour = "#b97f66", tip = "#d6a94e") {
  return mergeGeometries([
    placeShape(
      paint(new CylinderGeometry(height * 0.05, height * 0.08, height, 4), colour),
      0,
      height / 2,
      0,
      0,
      Math.PI / 4,
    ),
    placeShape(
      paint(new ConeGeometry(height * 0.052, height * 0.1, 4), tip),
      0,
      height * 1.05,
      0,
      0,
      Math.PI / 4,
    ),
    box(height * 0.2, height * 0.05, height * 0.2, SANDSTONE),
  ]);
}

// The greater temple that goes up where an older one was destroyed: two towers, an open court with pillars round it, two smaller
// towers and a hall. Where the middle of each part stands is in GREATER.
export const GREATER = { front: [0, 1.1], court: [0, 0.17], inner: [0, -0.62], hall: [0, -1.72] };
export const greaterFront = (sides) => pylon(1.08, true, sides);
export const greaterInner = () => pylon(0.76, true);
export const greaterHall = () => columnHall(5, 1.6);

export function greaterCourt() {
  const deep = 1.04;
  return aged(
    mergeGeometries([
      box(2.7, 0.08, deep, SANDSTONE),
      ...[-1, 1].flatMap((side) => [
        box(0.14, 0.86, deep, "#e2c38c", side * 1.42),
        box(0.42, 0.1, deep, "#ecd2a0", side * 1.2, 0.86),
        ...[-0.36, 0, 0.36].map((z) =>
          cylinder(0.085, 0.07, 0.78, z ? "#e8cf9e" : "#dfbf86", side * 1.05, 0.08, z, 8),
        ),
      ]),
    ]),
  );
}

// Carved blocks from the old temple, set into the front of the new one. They are older, yellower and don't quite match.
export function oldCarvedBlocks() {
  const parts = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const row = Math.floor(i / 3);
      const x = side * (0.62 + (i % 3) * 0.28 + row * 0.04);
      const y = 0.16 + row * 0.25;
      const z = 0.66 - (y + 0.1) * 0.09;
      parts.push(placeShape(box(0.25, 0.21, 0.05, i % 2 ? "#cf9f55" : "#c08f4a", 0, 0, 0), x, y, z, -0.09));
      // A goose, a boat or somebody standing, in what is left of the paint.
      const front = z + 0.028;
      const [paintOne, paintTwo] = i % 2 ? [RED, "#f3e6c4"] : [BLUE, RED];
      if (i % 3 === 0) {
        parts.push(
          box(0.11, 0.045, 0.012, paintTwo, x, y + 0.07, front),
          box(0.02, 0.07, 0.012, paintTwo, x + 0.05, y + 0.1, front),
          box(0.04, 0.016, 0.012, paintOne, x + 0.065, y + 0.16, front),
        );
      } else if (i % 3 === 1) {
        parts.push(
          box(0.17, 0.028, 0.012, paintOne, x, y + 0.05, front),
          box(0.012, 0.1, 0.012, paintTwo, x, y + 0.075, front),
          box(0.07, 0.06, 0.01, "#f3e6c4", x + 0.04, y + 0.1, front),
        );
      } else {
        for (const step of [-0.055, 0.045]) {
          parts.push(
            box(0.035, 0.08, 0.012, "#f3e6c4", x + step, y + 0.03, front),
            box(0.03, 0.045, 0.012, "#9c5530", x + step, y + 0.11, front),
          );
        }
      }
    }
  }
  return mergeGeometries(parts);
}

export function columnHall(columns, depth) {
  return aged(
    mergeGeometries([
      box(columns * 0.5 + 0.3, 0.1, depth, SANDSTONE),
      ...[...Array(columns * 2)].map((item, index) =>
        cylinder(
          0.13,
          0.1,
          0.95,
          index % 2 ? "#e8cf9e" : "#dfbf86",
          ((index % columns) - columns / 2 + 0.5) * 0.5,
          0.1,
          (index < columns ? -1 : 1) * depth * 0.36,
          8,
        ),
      ),
      box(columns * 0.5 + 0.2, 0.14, depth * 0.95, "#ecd2a0", 0, 1.05, 0),
      ...cornice(columns * 0.5 + 0.18, depth * 0.95, "#e0c592", 0, 1.19, 0, 0.08),
    ]),
  );
}
