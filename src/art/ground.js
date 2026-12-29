// The desert, the hills and the edge of the map.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { addCopies, material, paint, paintedMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { EAST_EDGE, GIZA_SHIFT, riverZ, unstretchX } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { COURT, FLOOR, PALACE_SPOT } from "../map/palace-spot.js";
import { scatter } from "../map/scatter.js";

// How high the land is at a point, river bed and dunes included.
export function groundHeight(x, z) {
  const gap = Math.abs(z - riverZ(x));
  const gizaKeep =
    clamp(1 - Math.max(0, Math.abs(x + 7 - GIZA_SHIFT) - 8.5) / 3, 0, 1) * (z < riverZ(x) && z > -17 ? 1 : 0);
  const dunes = clamp((gap - 8.5) / 5, 0, 1) * (1 - gizaKeep);
  const ripple = Math.sin(x * 1.3 + z * 0.7) * 0.12 + Math.sin(x * 0.45 - z * 0.9) * 0.22;
  let y =
    gap < riverHalfWidth(x) + 0.25
      ? -0.5
      : clamp((gap - riverHalfWidth(x) - 0.25) * 0.5, 0, 1) * 0.06 +
        (gap > fieldEdge(x) + 1 ? ripple * 0.35 + 0.05 : 0);
  if (unstretchX(x) > -16) {
    y +=
      dunes *
      dunes *
      (z > riverZ(x) ? 0.3 : 1) *
      (1.7 + 1.5 * Math.sin(x * 0.8 + Math.sign(z)) * Math.sin(x * 0.31 + 2) + ripple);
  }
  {
    const coast = -24.5 + Math.sin(z * 0.55) * 1.1 + Math.sin(z * 0.23 + 1) * 1.6 - Math.abs(z) * 0.1;
    if (x < coast) {
      y = Math.min(y, -0.02 - (coast - x) * 0.14);
    }
  }
  {
    const endFade = clamp((Math.abs(z) - 18) / 4.5, 0, 1);
    const eastFade = clamp((x - EAST_EDGE + 7) / 6, 0, 1);
    const keep = 1 - Math.max(endFade * endFade * (3 - 2 * endFade), eastFade);
    if (x > -26) {
      y = y > 0 ? y * keep : y;
    }
  }
  return Math.min(y, highestInPalace(x, z));
}

// The palace stands on level ground, so that no sand lies in its court.
function highestInPalace(x, z) {
  const middle = PALACE_SPOT.z + COURT.back / 2;
  const outside = Math.max(
    Math.abs(x - PALACE_SPOT.x) - COURT.halfWidth - 0.6,
    Math.abs(z - middle) + COURT.back / 2 - 0.6,
  );
  return FLOOR - 0.05 + Math.max(0, outside) * 1.5;
}

export function buildGround() {
  const shape = new PlaneGeometry(EAST_EDGE + 46, 46, Math.round((EAST_EDGE + 46) * 1.9), 88);
  shape.rotateX(-Math.PI / 2);
  shape.translate((EAST_EDGE - 46) / 2, 0, 0);
  const position = shape.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    position.setY(i, groundHeight(x, z));
  }
  const flat = shape.toNonIndexed();
  flat.computeVertexNormals();
  const position2 = flat.attributes.position;
  const numbers = new Float32Array(position2.count * 3);
  const colour = new Color("#ecca92");
  const colour2 = new Color("#e2b878");
  const colour3 = new Color("#d9a272");
  const colour4 = new Color("#a98a5c");
  const colour5 = new Color();
  for (let i = 0; i < position2.count; i += 3) {
    const midX = (position2.getX(i) + position2.getX(i + 1) + position2.getX(i + 2)) / 3;
    const midZ = (position2.getZ(i) + position2.getZ(i + 1) + position2.getZ(i + 2)) / 3;
    const midY = (position2.getY(i) + position2.getY(i + 1) + position2.getY(i + 2)) / 3;
    const gap = Math.abs(midZ - riverZ(midX));
    colour5.copy(colour).lerp(colour2, clamp(Math.sin(midX * 2.1 + midZ * 3.7) * 0.2 + 0.15, 0, 0.3));
    if (midY > 0.7) {
      colour5.lerp(colour3, clamp((midY - 0.7) * 0.8, 0, 1));
    }
    if (gap < riverHalfWidth(midX) + 0.5 || midX < -26) {
      colour5.lerp(colour4, 0.7);
    }
    for (let j = 0; j < 3; j++) {
      numbers.set([colour5.r, colour5.g, colour5.b], (i + j) * 3);
    }
  }
  flat.setAttribute("color", new BufferAttribute(numbers, 3));
  const mesh = new Mesh(flat, paintedMaterial);
  mesh.receiveShadow = true;
  world.add(mesh);
}

export function buildDesertEdge() {
  const look = material("#e9c78f", {
    side: DoubleSide,
    flatShading: false,
  });
  const coastAt = (z) => -24.5 + Math.sin(z * 0.55) * 1.1 + Math.sin(z * 0.23 + 1) * 1.6 - Math.abs(z) * 0.1;
  const parts = [];
  const parts2 = [];
  const strip = (fromZ, toZ, steps, farX) => {
    const first = parts.length / 3;
    for (let i = 0; i <= steps; i++) {
      const z = lerp(fromZ, toZ, i / steps);
      parts.push(farX(z), -0.05, z, 1300, -0.05, z);
      if (i < steps) {
        const at = first + i * 2;
        parts2.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
      }
    }
  };
  strip(-1250, -21.8, 420, coastAt);
  strip(-22, 22, 2, () => EAST_EDGE - 0.6);
  strip(21.8, 1250, 420, coastAt);
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
  shape.setIndex(parts2);
  shape.computeVertexNormals();
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
  const parts3 = [];
  for (let i = 0; i < 260; i++) {
    const angle = scatter() * TAU;
    const distance = 27 + scatter() * 120;
    const x = 40 + Math.cos(angle) * distance * 1.7;
    const z = Math.sin(angle) * distance;
    if (!(
      x < -24 - Math.abs(z) * 0.1 ||
      (Math.abs(z) < 23 && x < EAST_EDGE + 2) ||
      Math.abs(z - riverZ(x)) < 4
    )) {
      parts3.push([x, -0.2, z, 1.2 + scatter() * 3.4, scatter() * 6]);
    }
  }
  const shape2 = paint(new SphereGeometry(1, 7, 4, 0, TAU, 0, Math.PI / 2), "#e6c188");
  shape2.scale(1.7, 0.2, 0.8);
  shape2.computeVertexNormals();
  addCopies(shape2, paintedMaterial, parts3);
}
