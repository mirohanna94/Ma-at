// Where the water ends and the land begins, for the foam and the shallows.
import { riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { coastAt } from "./waters.js";

// The mud bank goes under the river this far beyond riverHalfWidth.
export const BANK_FOOT = 0.07;

// The land goes under the sea a little way out.
const SEA_STARTS = 0.45;

// How far out in the sea a place is. The mouth of the river is open water.
export function outAtSea(x, z) {
  const out = coastAt(z) - SEA_STARTS - x;
  // The river has cut its bed deep, and gets there in a much shorter way than the sea does.
  const mouth = 6 * (riverHalfWidth(x) + BANK_FOOT - Math.abs(z - riverZ(x)));
  return Math.max(out, mouth);
}
