// A round pole or a rope from one place to another.
import { CylinderGeometry, Quaternion, Vector3 } from "three";
import { paint } from "./paint.js";

const UP = new Vector3(0, 1, 0);

export function pole(
  [fromX, fromY, fromZ],
  [toX, toY, toZ],
  thick,
  colour,
  { thin = thick, sides = 6 } = {},
) {
  const from = new Vector3(fromX, fromY, fromZ);
  const way = new Vector3(toX, toY, toZ).sub(from);
  const shape = new CylinderGeometry(thin, thick, way.length(), sides);
  shape.applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.clone().normalize()));
  const middle = from.addScaledVector(way, 0.5);
  return paint(shape.translate(middle.x, middle.y, middle.z), colour);
}
