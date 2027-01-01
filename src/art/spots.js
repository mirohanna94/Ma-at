// Turns a workplace, site or city into a point on the 3D map.
import { cityModels } from "./city-models.js";
import { CITY_SPOTS, vec } from "../map/geography.js";

export { lossStoneSpot, siteSpot } from "../map/site-spots.js";

export function citySpot(index) {
  return vec(cityModels[index].x, 0, cityModels[index].z);
}

// The royal barge is as big as a street, so it lies beside a town that you walk into, and not in front of it.
// How far it keeps from the middle of each, so that it isn't in front of the next town either.
const BESIDE_THE_TOWN = { mem: 6.6, bub: 6.6, her: 4.6, hrm: 4.5, sai: 6, abd: 6, edf: -5.6, ele: 6.6 };
export function mooringSpot(index) {
  const spot = citySpot(index);
  spot.x += BESIDE_THE_TOWN[CITY_SPOTS[index].id] ?? 0;
  return spot;
}

export function oldCitySpot(index) {
  return vec(cityModels[index].x0, 0, cityModels[index].z0);
}
