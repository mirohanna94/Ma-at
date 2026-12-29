// Where the water ends and the land begins, for the foam and the shallows.
import { riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";

// The mud bank goes under the river this far beyond riverHalfWidth.
export const BANK_FOOT = 0.07;

// The northern coast, the same line that src/art/ground.js follows.
export const coastAt = (z) =>
  -24.5 + Math.sin(z * 0.55) * 1.1 + Math.sin(z * 0.23 + 1) * 1.6 - Math.abs(z) * 0.1;
// The land goes under the sea a little way out.
const SEA_STARTS = 0.45;

// How far out in the sea a place is. The mouth of the river is open water.
export function outAtSea(x, z) {
  const out = coastAt(z) - SEA_STARTS - x;
  // The river has cut its bed deep, and gets there in a much shorter way than the sea does.
  const mouth = 6 * (riverHalfWidth(x) + BANK_FOOT - Math.abs(z - riverZ(x)));
  return Math.max(out, mouth);
}
