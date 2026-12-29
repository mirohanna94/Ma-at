// The pyramids, old and new.
import { Color, ConeGeometry, CylinderGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LIMESTONE, SANDSTONE } from "./palette.js";
import { addMesh, box, material, paint, builtMaterial, placeShape } from "./shapes.js";
import { GIZA_SHIFT, riverZ, WIDER } from "../map/geography.js";

export const goldLook = material("#ffc23a", {
  roughness: 0.38,
  metalness: 0.25,
  emissive: "#8a5200",
  emissiveIntensity: 0.55,
});

export const GIZA_Z = riverZ(-11 + GIZA_SHIFT) - WIDER;

function steppedPyramid(height, width, colour = LIMESTONE, steps = 14, cap) {
  const parts = [];
  for (let i = 0; i < steps; i++) {
    const share = 1 - i / steps;
    parts.push(
      box(
        width * share,
        (height / steps) * 1.02,
        width * share,
        i % 2 ? colour : new Color(colour).multiplyScalar(0.94),
        0,
        (height / steps) * i,
        0,
      ),
    );
  }
  if (cap) {
    parts.push(
      placeShape(
        paint(new ConeGeometry(width * 0.24, height * 0.28, 4), "#f6e7c4"),
        0,
        height * 0.88,
        0,
        0,
        Math.PI / 4,
      ),
    );
  }
  return mergeGeometries(parts);
}

export function smoothPyramid(height, width, baseColour, baseRows = 0, rows = 14) {
  const parts = [];
  const halfWidth = width / Math.SQRT2;
  const taper = 0.885;
  for (let i = 0; i < rows; i++) {
    const low = (i / rows) * taper;
    const high = ((i + 1) / rows) * taper;
    parts.push(
      placeShape(
        paint(
          new CylinderGeometry(
            halfWidth * (1 - high),
            halfWidth * (1 - low),
            height * (high - low),
            4,
            1,
            true,
          ),
          i < baseRows ? baseColour : new Color("#f1e2c2").multiplyScalar(i % 2 ? 1 : 0.955),
        ),
        0,
        (height * (low + high)) / 2,
        0,
        0,
        Math.PI / 4,
      ),
    );
  }
  return mergeGeometries(parts);
}

export function goldTip(height, width) {
  const shape = new ConeGeometry((width / Math.SQRT2) * 0.13, height * 0.13, 4);
  shape.rotateY(Math.PI / 4);
  shape.translate(0, height * 0.937, 0);
  return shape;
}

function addPyramid(height, width, x, z, baseColour, baseRows) {
  x += GIZA_SHIFT;
  addMesh(smoothPyramid(height, width, baseColour, baseRows), builtMaterial, x, 0.05, z, 0.02);
  addMesh(goldTip(height, width), goldLook, x, 0.05, z, 0.02);
}

export function buildPyramids() {
  addPyramid(3.5, 5, -12.6, GIZA_Z - 10);
  addPyramid(3.3, 4.7, -7, GIZA_Z - 11.2, "#c98a6a", 1);
  addPyramid(1.75, 2.6, -2.7, GIZA_Z - 11.2, "#b8674a", 4);
  for (let i = 0; i < 3; i++) {
    addMesh(
      steppedPyramid(0.5, 0.75, SANDSTONE, 5),
      builtMaterial,
      -3.7 + GIZA_SHIFT + i * 0.95,
      0.05,
      GIZA_Z - 9.2,
      0.02,
    );
  }
}
