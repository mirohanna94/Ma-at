// Turns a workplace, site or city into a point on the 3D map.
import { cityModels } from "./city-models.js";
import { vec } from "../map/geography.js";

export { lossStoneSpot, siteSpot } from "../map/site-spots.js";

export function citySpot(index) {
  return vec(cityModels[index].x, 0, cityModels[index].z);
}

export function oldCitySpot(index) {
  return vec(cityModels[index].x0, 0, cityModels[index].z0);
}
