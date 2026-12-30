// How wide the river is, where the fields end and where the side channels run.
import { clamp, lerp } from "../lib/maths.js";
import { ISLAND, islandShore, onIsland } from "./island.js";
import { CITY_SPOTS, riverZ, unstretchX, WIDER, widerAt } from "./geography.js";

export function riverHalfWidth(x) {
  return widerAt(x) + firstHalfWidth(x);
}

function firstHalfWidth(x) {
  const at = unstretchX(x);
  // Only a little wider towards the sea, because the river has split into its arms by then (waters.js).
  return at < -15 ? 1.15 + (-15 - at) * 0.1 + clamp((-23.5 - x) / 4, 0, 1) * 1.6 : 1.15;
}

// Where the fields would end if there were no island (see besideIsland in geography.js).
export const plainFieldEdge = (x) => WIDER + firstFieldEdge(x);
export function fieldEdge(x) {
  return widerAt(x) + firstFieldEdge(x);
}

function firstFieldEdge(x) {
  const at = unstretchX(x);
  return at < -14
    ? 3 + (-14 - at) * 0.52
    : at > 17
      ? 2.7 - 1.3 * clamp((at - 17) / 7, 0, 1)
      : 2.7 + 0.3 * clamp((-10 - at) / 4, 0, 1);
}

// How far out on the river a place is. Below 0 it's on a bank or on the island, that far from the water.
export const outOnRiver = (x, z) => {
  const d = z - riverZ(x);
  return Math.min(riverHalfWidth(x) - Math.abs(d), -onIsland(x, d));
};
export const standsOnIsland = (x, z) => onIsland(x, z - riverZ(x)) > 0;

// Elephantine's own waterfront is on its island, and everybody else's is on the bank.
export const atIslandQuay = (x, side) => side < 0 && Math.abs(x - ISLAND.x) < 3.8;
// How far the water's edge in front of a city is from the middle of the river, going to the side that the city is on. At the
// island that is less than 0, because the city lies on this side of the middle and its quay on the other.
export const quayEdge = (x, side) => (atIslandQuay(x, side) ? -islandShore(x, -side) : riverHalfWidth(x));
export const floodedQuayEdge = (x, side) =>
  atIslandQuay(x, side) ? -islandShore(x, -side) + 0.22 : fieldEdge(x);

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
