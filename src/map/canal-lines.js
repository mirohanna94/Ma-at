// Where each canal runs that the pharaoh's builders can dig, from the river to where its water ends. Saved games keep only how
// far each one has come, so a line can be moved.
import { riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { clamp } from "../lib/maths.js";

const fromBank = (x, side) => [x, riverZ(x) + side * (riverHalfWidth(x) - 0.2)];

export const CANAL_LINES = {
  // An arm that the Nile once had: behind Abydos, Hermopolis and Herakleopolis, and into the water that runs to the Fayum.
  arm: [
    fromBank(59.3, -1),
    [59.1, -5.6],
    [58.5, -9.6],
    [57, -12.6],
    [53, -13.5],
    [49.4, -12.3],
    [45, -11.9],
    [41.4, -11],
    [37.6, -10.3],
    [34.8, -10],
    [32.4, -9.9],
  ],
  edfu: [fromBank(74.7, -1), [74.8, -4.4], [74.6, -8], [73, -10], [70, -10.5], [67.4, -9.7], [66.6, -8.2]],
};
export const CANAL_HALF = 0.34;

function farFrom(line, x, z) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [fromX, fromZ] = line[i - 1];
    const dx = line[i][0] - fromX;
    const dz = line[i][1] - fromZ;
    const share = clamp(((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - fromX - dx * share, z - fromZ - dz * share));
  }
  return best;
}
// Whether a place lies between a canal and the river.
export function insideCanal(id, x, z) {
  const line = CANAL_LINES[id];
  const corners = [...line, [line.at(-1)[0], riverZ(line.at(-1)[0])], [line[0][0], riverZ(line[0][0])]];
  let inside = false;
  corners.forEach(([x1, z1], i) => {
    const [x0, z0] = corners.at(i - 1);
    if (z1 > z !== z0 > z && x < ((x0 - x1) * (z - z1)) / (z0 - z1) + x1) {
      inside = !inside;
    }
  });
  return inside && z < riverZ(x) - riverHalfWidth(x) - 0.3;
}

// The land along them is level: 1 beside the water and as far as the river, and 0 from four steps away on the other side.
const REACH = 4;
export function besideCanal(x, z) {
  if (x < 29 || x > 79 || z > 2 || z < -18) {
    return 0;
  }
  return Math.max(
    ...Object.entries(CANAL_LINES).map(([id, line]) =>
      insideCanal(id, x, z) ? 1 : clamp((REACH - farFrom(line, x, z)) / 0.7, 0, 1),
    ),
  );
}

// And right beside the water no city raises it.
export const canalBed = (x, z) =>
  x < 29 || x > 79 || z > 2 || z < -18
    ? 0
    : Math.max(...Object.values(CANAL_LINES).map((line) => clamp((1.5 - farFrom(line, x, z)) / 0.4, 0, 1)));
