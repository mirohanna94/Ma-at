// Turns a workplace, site or city into a point on the 3D map.
import { cityModels } from "./city-models.js";
import { yardsOf } from "../map/district-ground.js";
import { CITY_SPOTS, vec } from "../map/geography.js";

export { lossStoneSpot, siteSpot } from "../map/site-spots.js";

export function citySpot(index) {
  return vec(cityModels[index].x, 0, cityModels[index].z);
}

// The royal barge is as big as a street, so it lies beside a town that you walk into, and not in front of it.
const BESIDE_THE_TOWN = 6.6;
export function mooringSpot(index) {
  const spot = citySpot(index);
  spot.x += yardsOf(CITY_SPOTS[index].id).length ? BESIDE_THE_TOWN : 0;
  return spot;
}

export function oldCitySpot(index) {
  return vec(cityModels[index].x0, 0, cityModels[index].z0);
}
