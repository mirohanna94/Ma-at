// How wide the river is, where the fields end and where the side channels run.
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, unstretchX } from "./geography.js";

export function riverHalfWidth(x) {
  const at = unstretchX(x);
  // Only a little wider towards the sea, because the river has split into its arms by then (waters.js).
  return at < -15 ? 1.15 + (-15 - at) * 0.1 + clamp((-23.5 - x) / 4, 0, 1) * 1.6 : 1.15;
}

export function fieldEdge(x) {
  const at = unstretchX(x);
  return at < -14
    ? 3 + (-14 - at) * 0.52
    : at > 17
      ? 2.7 - 1.3 * clamp((at - 17) / 7, 0, 1)
      : 2.7 + 0.3 * clamp((-10 - at) / 4, 0, 1);
}

// How far the water comes from the edge of the fields in the season of the flood. The boats that wait at the edge of the
// fields count on a fair flood, and one that is too high stands against the walls of the cities.
const PAST_THE_FIELDS = { low: -0.75, fair: 0.4, good: 0.6, over: 1.75 };
export const floodEdge = (x, flood) =>
  Math.max(riverHalfWidth(x) + 0.45, fieldEdge(x) + PAST_THE_FIELDS[flood]);

export function channelOffset(cityIndex, x) {
  const spot = CITY_SPOTS[cityIndex];
  const amount = clamp((3.4 - Math.abs(x - spot.x)) / 2.3, 0, 1);
  const eased = amount * amount * (3 - 2 * amount);
  return lerp(riverHalfWidth(x) + 0.1, fieldEdge(spot.x) - 0.32, eased);
}
