// A date palm: a trunk rough with the stumps of old leaves, a crown of long feathered leaves, and dates under it.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint } from "./paint.js";
import { TAU } from "../lib/maths.js";

const TRUNK = "#8a6a48";
const STUMPS = "#6f5236";
const YOUNG = new Color("#7d8a45");
const OLD = new Color("#5a6c37");
const DRY = new Color("#a08a52");

// One leaf: a rib that rises and then hangs over, with narrow blades along both sides.
function leaf(out, up, droop, turn, colour, blades = 9) {
  const places = [];
  const colours = [];
  const along = (part) => [out * (part - 0.12 * part * part), up * part - droop * part * part];
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const point = (part, aside, sink) => {
    const [far, high] = along(part);
    places.push(far * cos - aside * sin, high - sink, far * sin + aside * cos);
  };
  const shade = (much) => {
    for (let i = 0; i < 3; i++) {
      colours.push(colour.r * much, colour.g * much, colour.b * much);
    }
  };
  for (let i = 0; i < blades; i++) {
    const part = 0.1 + (i / blades) * 0.9;
    const next = Math.min(1, part + 1.25 / blades);
    const long = 0.17 * Math.sin(Math.PI * Math.min(0.97, 0.16 + part * 0.8));
    for (const side of [-1, 1]) {
      const corners = [
        [part, 0, 0],
        [next, 0, 0],
        [Math.min(1.12, part + 0.24), side * long, long * 0.55],
      ];
      // Once for each face, since leaves are seen from above and from below.
      const other = [corners[1], corners[0], corners[2]];
      [...(side > 0 ? other : corners), ...(side > 0 ? corners : other)].forEach((corner) =>
        point(...corner),
      );
      shade(0.86 + ((i * 7) % 5) * 0.06);
      shade(0.7);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

// `height` is where the leaves begin. `lean` bends the trunk to one side.
export function palmShape(height, lean, seed) {
  const chance = (step) => {
    const value = Math.sin(seed * 12.9 + step * 78.2) * 43758.5;
    return value - Math.floor(value);
  };
  const bent = (y) => lean * (y / height) ** 2;
  const parts = [];
  const rings = 7;
  for (let i = 0; i < rings; i++) {
    const y = (height * i) / rings;
    const thick = 0.052 - 0.014 * (i / rings) + (i ? 0 : 0.014);
    const ring = paint(
      new CylinderGeometry(thick * 1.12, thick * 0.86, height / rings + 0.012, 7, 1, true),
      i % 2 ? STUMPS : TRUNK,
    );
    parts.push(ring.rotateY(i).translate(bent(y + height / rings / 2), y + height / rings / 2 - 0.05, 0));
  }
  const leaves = [];
  const count = 15;
  for (let i = 0; i < count; i++) {
    const young = i / count;
    const colour = OLD.clone().lerp(YOUNG, young);
    if (i === 0) {
      colour.lerp(DRY, 0.8);
    }
    leaves.push(
      leaf(
        0.6 - young * 0.14 + chance(i) * 0.06,
        0.12 + young * 0.52,
        0.42 - young * 0.12 + chance(i + 40) * 0.08,
        i * 2.4 + chance(i + 80) * 0.3,
        colour,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    const angle = i * 2.1 + seed;
    const dates = paint(new SphereGeometry(0.035, 5, 4), i % 2 ? "#7a4526" : "#8d5a2a");
    dates.scale(1, 1.7, 1).translate(Math.cos(angle) * 0.075, -0.075, Math.sin(angle) * 0.075);
    parts.push(dates.translate(bent(height), height - 0.05, 0));
  }
  parts.push(...leaves.map((shape) => shape.translate(bent(height), height - 0.05, 0)));
  parts.forEach((shape) => shape.computeVertexNormals());
  return mergeGeometries(parts);
}
