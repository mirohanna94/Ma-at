// Obelisks, column halls and pylons for building temples from.
import { ConeGeometry, CylinderGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cornice } from "./city-parts.js";
import { BLUE, RED, SANDSTONE } from "./palette.js";
import { aged } from "./worn.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

// A bare one has no paint on it, and no flags.
export function pylon(size = 1, bare = false) {
  const tower = (x) => [
    placeShape(paint(new CylinderGeometry(0.62, 0.86, 1.9, 4, 1), "#ecd2a0"), x, 0.95, 0, 0, Math.PI / 4),
    ...cornice(0.92, 0.86, "#e0c592", x, 1.86, 0, 0.11),
    ...(bare
      ? []
      : [box(0.09, 1.5, 0.05, RED, x - 0.25, 0.5, 0.62), box(0.09, 1.5, 0.05, BLUE, x + 0.25, 0.5, 0.62)]),
  ];
  const shape = mergeGeometries([
    ...tower(-0.95),
    ...tower(0.95),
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
