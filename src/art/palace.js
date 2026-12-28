// The palace and its quay.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addMesh, box, paintedMaterial } from "./shapes.js";
import { columnHall, pylon } from "./temple-parts.js";
import { PALACE_QUAY_X, riverZ, stretchX } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";

const palaceX = stretchX(-16.6);
export const PALACE_SPOT = { x: palaceX, z: riverZ(palaceX) - 6.2 };

export function buildPalace() {
  const { x, z } = PALACE_SPOT;
  addMesh(columnHall(6, 1.9), paintedMaterial, x, 0.05, z - 1.4);
  addMesh(pylon(0.95), paintedMaterial, x, 0.05, z);
  addMesh(box(4.6, 0.5, 0.14, "#dcbb84"), paintedMaterial, x, 0.05, z - 2.7);
  addMesh(box(0.14, 0.5, 2.8, "#dcbb84"), paintedMaterial, x - 2.3, 0.05, z - 1.3);
  addMesh(box(0.14, 0.5, 2.8, "#dcbb84"), paintedMaterial, x + 2.3, 0.05, z - 1.3);
}

export function buildPalaceQuay() {
  const riverMiddle = riverZ(PALACE_QUAY_X);
  const halfWidth = riverHalfWidth(PALACE_QUAY_X);
  addMesh(
    mergeGeometries([
      box(1, 0.1, 4.6 - halfWidth + 0.2, "#e6cb95", 0, 0.03, -halfWidth - (4.6 - halfWidth) / 2 + 0.1),
      box(2.5, 0.17, 0.5, "#dcbb84", 0, -0.06, -halfWidth + 0.02),
      ...[-1.12, 1.12].flatMap((item) => [
        box(0.16, 0.5, 0.16, "#dcbb84", item, 0.1, -halfWidth - 0.05),
        box(0.2, 0.05, 0.2, "#2b5da6", item, 0.6, -halfWidth - 0.05),
        box(0.11, 0.09, 0.11, "#eeb63f", item, 0.65, -halfWidth - 0.05),
      ]),
      ...[0, 1, 2, 3].flatMap((item) =>
        [-0.66, 0.66].map((item2) =>
          box(0.2, 0.16, 0.34, "#d8b077", item2, 0.05, -halfWidth - 0.75 - item * 0.72),
        ),
      ),
    ]),
    paintedMaterial,
    PALACE_QUAY_X,
    0,
    riverMiddle,
  );
}
