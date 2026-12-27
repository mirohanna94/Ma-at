// Turns a workplace, site or city into a point on the 3D map.
import { cityModels } from "./city-models.js";
import { riverZ, SITE_SPOTS, vec } from "../map/geography.js";
import { channelOffset } from "../map/river-shape.js";

export function siteSpot(siteId) {
  const site = SITE_SPOTS[siteId];
  const offset = site.d === "ch" ? channelOffset(site.on, site.x) + 0.38 * 0 : site.d;
  return [site.x, riverZ(site.x) + site.s * offset];
}

export function citySpot(index) {
  return vec(cityModels[index].x, 0, cityModels[index].z);
}

export function oldCitySpot(index) {
  return vec(cityModels[index].x0, 0, cityModels[index].z0);
}
