// Where on the map each building site is, and the stone for a temple that was destroyed there.
import { riverZ, SITE_SPOTS } from "./geography.js";
import { channelOffset } from "./river-shape.js";

export function siteSpot(siteId) {
  const site = SITE_SPOTS[siteId];
  const offset = site.d === "ch" ? channelOffset(site.on, site.x) + 0.38 * 0 : site.d;
  // What is built south of the Sphinx stays clear of its paws. Farms and saved games are laid out around the place it had before.
  const x = site.x + (siteId === "sphinx" ? 1.3 : 0);
  return [x, riverZ(x) + site.s * offset];
}

// The small stone for a temple that was destroyed. It stands beside the way in, clear of a greater temple too.
export function lossStoneSpot(siteId) {
  const [x, z] = siteSpot(siteId);
  return [x + (siteId === "sphinx" ? 2.05 : -2.05), z + 2.35];
}
