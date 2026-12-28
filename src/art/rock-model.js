// Desert rock, split into ledges by heat and wind.
import { Color, IcosahedronGeometry } from "three";
import { paint } from "./paint.js";

export function rock(radius, colour, seed, flatness = 0.8) {
  const shape = paint(new IcosahedronGeometry(1, 3), colour);
  const place = shape.attributes.position;
  const tint = shape.attributes.color;
  const base = new Color(colour);
  for (let i = 0; i < place.count; i++) {
    const x = place.getX(i);
    const y = place.getY(i);
    const z = place.getZ(i);
    const lumps =
      Math.sin(x * 3.1 + seed) * Math.sin(z * 2.7 + seed * 2) * 0.16 +
      Math.sin(x * 6.3 - z * 5.1 + seed * 3) * 0.07;
    // Layers of stone: the sides step in and out as they rise.
    const layer = y * 4.2 + lumps * 2;
    const ledge = (Math.floor(layer) + Math.min(1, (layer - Math.floor(layer)) * 3)) / 4.2;
    const out = radius * (1 + lumps + 0.07 * Math.sin(layer * Math.PI * 2));
    place.setXYZ(i, x * out, (y * 0.35 + ledge * 0.65) * radius * flatness, z * out);
    const band = 0.88 + 0.12 * Math.sin(Math.floor(layer) * 2.3 + seed);
    tint.setXYZ(i, base.r * band, base.g * band, base.b * band);
  }
  shape.computeVertexNormals();
  return shape;
}
