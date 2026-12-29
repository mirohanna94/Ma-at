// Where wild animals come into the fields: one free piece of land for each farming area.
import { CITY_SPOTS, riverZ, SITE_SPOTS, WORK_SPOTS } from "./geography.js";
import { cityPlans } from "./growing-cities.js";
import { DITCH_SPOTS } from "./land-spots.js";
import { HIPPO_POOL } from "./waters.js";

// The piece of field nearest to a farming area that has no city, canal or building on it.
export const LONG = 3.4; // half of what they need along the river
const found = {};
export function fieldFor(place) {
  if (!found[place]) {
    const [middle] = WORK_SPOTS[place];
    const built = ({ x, side }) =>
      CITY_SPOTS.some((city) => city.s === side && Math.abs(city.x - x) < LONG + 3.5) ||
      [-1.6, 0, 1.6].some((along) =>
        cityPlans.some((plan) => plan.coveredFrom(x + along, riverZ(x + along) + side * 4.5) < 0.85),
      ) ||
      Object.values(SITE_SPOTS).some((site) => site.s === side && Math.abs(site.x - x) < LONG + 1.5) ||
      (side > 0 && Math.abs(HIPPO_POOL.x - x) < LONG + 3);
    const dug = ({ x, side }) =>
      DITCH_SPOTS.some((ditch) => ditch.side === side && Math.abs(ditch.x - x) < LONG + 0.5);
    const spots = Array.from({ length: 160 }, (_, i) => ({
      x: middle + (Math.floor(i / 4) + 1) * 0.4 * (i % 4 < 2 ? 1 : -1),
      side: i % 2 ? 1 : -1,
    }));
    found[place] =
      spots.find((spot) => !built(spot) && !dug(spot)) ?? spots.find((spot) => !built(spot)) ?? spots[0];
  }
  return found[place];
}

// Palms there would hide what happens behind them.
export const hidesAnAttack = (x, side) =>
  ["delta", "middle", "thebes"]
    .map(fieldFor)
    .some((field) => field.side === side && Math.abs(field.x - x) < 2.4);
