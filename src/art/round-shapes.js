// Cones, balls and domes, already painted and in place.
import { ConeGeometry, IcosahedronGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint, placeShape } from "./shapes.js";
import { TAU } from "../lib/maths.js";

export const cone = (radius, height, colour, x = 0, y = 0, z = 0, sides = 7) =>
  placeShape(paint(new ConeGeometry(radius, height, sides), colour), x, y + height / 2, z);

export function ball(radius, colour, x, y, z, flatness = 1) {
  const shape = paint(new IcosahedronGeometry(radius, 1), colour);
  shape.scale(1, flatness, 1);
  return placeShape(shape, x, y, z);
}

// Uneven little clouds of smoke, so that a puff doesn't look like a ball.
export function smokePuff(size = 1) {
  const clouds = [
    [0, 0, 0, 0.075],
    [0.07, 0.035, 0.03, 0.055],
    [-0.065, 0.02, -0.03, 0.06],
    [0.02, 0.08, -0.03, 0.05],
  ];
  return mergeGeometries(
    clouds.map(([x, y, z, radius]) =>
      paint(new IcosahedronGeometry(radius * size, 1).translate(x * size, y * size, z * size), "#efe2cc"),
    ),
  );
}

export function dome(radius, height, colour, x = 0, y = 0, z = 0, sides = 9) {
  const shape = paint(new SphereGeometry(radius, sides, 4, 0, TAU, 0, Math.PI / 2), colour);
  shape.scale(1, height / radius, 1);
  return placeShape(shape, x, y, z);
}
