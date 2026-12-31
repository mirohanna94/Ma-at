// The plan of Thebes, the greatest of the cities (city-plan.js makes it). Sizes go from 0.24, a small town, to 0.8, a great city
// of about 2,200 houses.
import { HOUSE_SIZE, planCity, TEMPLE_SIZE } from "./city-plan.js";
import { nearMineRoad } from "./desert-spots.js";
import { CITY_SPOTS } from "./geography.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { clouds } from "../lib/chance.js";

export const GREAT_CITY = CITY_SPOTS.findIndex((city) => city.id === "wst");
const { x: MIDDLE_X, s: SIDE } = CITY_SPOTS[GREAT_CITY];
const T = TEMPLE_SIZE / HOUSE_SIZE;

// Towns that were there first keep their ground.
const NEIGHBOURS = Object.values(SETTLEMENT_SPOTS).filter(
  ({ x, side }) => side === SIDE && Math.abs(x - MIDDLE_X) < 18,
);
let otherTowns;

// Its edge is uneven, and more so once it is big.
function reach(u, v, toMap, toPlan) {
  const { x, z } = toMap(u, v);
  if (nearMineRoad(x, z)) {
    return Infinity;
  }
  otherTowns ??= NEIGHBOURS.map(({ x, z }) => toPlan(x, z));
  const far = Math.hypot(u / 30, v / 40);
  const uneven = (clouds(u * 0.1 + 5, v * 0.1) - 0.5) * 0.42 * Math.min(1, far + 0.2);
  const others = otherTowns.reduce((most, [a, b]) => Math.max(most, 1 - Math.hypot(u - a, v - b) / 13), 0);
  return far - uneven + others * 0.6;
}

// Ground that the city keeps for what it builds for itself (src/rules/city-growth.js). Saved games know them by number.
const WORKS = {
  buildings: [
    [-7.6, 1.7],
    [7.9, 1.6],
    [-7.6, 12],
    [7.6, 10.4],
    [-14, 3],
    [14.8, 8.6],
    [-15.6, 9.6],
    [7.8, 15.6],
    [-8, 17],
    [15.4, 17.6],
    [-15.6, 20.4],
    [6.2, 25.4],
    [-7.4, 25],
    [13, 29],
  ],
  statues: [
    [-2.6, 5.2],
    [2.6, 5.2],
    [-2.6, 3],
    [2.6, 3],
    [-10.6, 4.9],
  ],
};

// The way from the temple to the smaller one in the south is wide enough for a road with sphinxes (src/map/road-lines.js).
const SOUTH_ROAD = 0.78;
const open = (u, v) =>
  (Math.abs(v - 9.2) < SOUTH_ROAD && u > 3.7 * T && u < 18.1) ||
  (Math.abs(u - 17 - v * 0.04) < SOUTH_ROAD && v > 9 && v < 21) ||
  Math.abs(u + 18 - v * 0.05) < 0.36 ||
  Math.abs(u - 17 - v * 0.04) < 0.36;

export const thebes = {
  yards: [],
  gardens: [],
  ...planCity({
    index: GREAT_CITY,
    seed: 8,
    reach,
    open,
    along: 34,
    deep: 42,
    streets: [9.2, 26.2],
    // The markets: along, away, half as wide, half as deep, and how many stalls.
    squares: [
      [10.5, 5, 3.4, 2.1, 48],
      [-11, 8, 2.4, 1.5, 22],
      [19, 13, 2.2, 1.5, 18],
      [-22, 21, 2.1, 1.5, 16],
      [4, 31, 2.4, 1.4, 18],
      [-21, 4, 2.1, 1.4, 14],
    ],
    smallTemples: [
      [-19, 13],
      [16, 23],
      [-14, 32],
    ],
    // The temple is pulled down and built bigger three times. `ground` is its share of the ground that it takes in the end.
    temples: [
      { from: 0, ground: 0.36, size: 0.62, small: true },
      { from: 0.36, ground: 0.6, size: 1.05, small: true },
      { from: 0.5, ground: 0.82, size: 0.8 },
      { from: 0.68, ground: 1, size: 1 },
    ],
    templeShare: 1,
    grove: true,
    works: () => WORKS,
    riverside: 260,
    grid: { halfWide: 17, across: 24 },
    fades: 9,
  }),
};

export const {
  toMap,
  coveredFrom,
  facing: FACING_RIVER,
  templeFront: TEMPLE_FRONT,
  lots: greatCityLots,
} = thebes;
