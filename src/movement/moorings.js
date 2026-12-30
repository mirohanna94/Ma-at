// How far from the middle of the river a boat lies when it's tied up at the bank. A city that has grown has a quay of its own along
// the river, which reaches a little over the water, and in the season of the flood it still stands above it.
import { cityCovers } from "../art/great-city.js";
import { riverZ } from "../map/geography.js";
import { floodedQuayEdge, quayEdge, riverHalfWidth } from "../map/river-shape.js";

const QUAY_REACHES = 0.1; // over the water
const ON_LAND = 0.3;

export const hasGrownQuay = (x, side) =>
  cityCovers(x, riverZ(x) + side * (riverHalfWidth(x) + ON_LAND)) ||
  cityCovers(x, riverZ(x) + side * (quayEdge(x, side) + ON_LAND));

/** `wide` is half as wide as the boat. */
export function mooredAt(x, side, wide, season) {
  if (hasGrownQuay(x, side)) {
    return quayEdge(x, side) - QUAY_REACHES - wide - 0.03;
  }
  return season === 0 ? floodedQuayEdge(x, side) - 0.3 : quayEdge(x, side) - 0.08;
}
