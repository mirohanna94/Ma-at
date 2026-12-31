// Finds a way over the land beside the river that leaves everything standing: farms, trees, towns, rocks, herds and water.
import { ROCK_SPOTS } from "../art/plants.js";
import { DESERT_PLACES } from "../map/desert-spots.js";
import { CITY_SPOTS, riverZ, SITE_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { cityPlans } from "../map/growing-cities.js";
import { FARM_SPOTS } from "../map/land-spots.js";
import { CAMPS, PASTURES, YARDS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { fayumGreen, isDry, oasisGreen } from "../map/waters.js";
import * as wild from "../map/wild-spots.js";
import { WOODS } from "../map/wood-spots.js";

const STEP = 0.8; // along the river
const LANE = 0.7; // and across
const LANES = 43;
const NEAREST = 4.5; // to the fields
const SHIFT = 2; // lanes that it can change by in one step

// People live and plant there, and there are trees.
const green = (x, z) => oasisGreen(x, z) > 0.02 || fayumGreen(x, z) > 0.02;

let things = null;
function standing() {
  const list = (spots, room) => spots.map(({ x, z }) => ({ x, z, room }));
  things ??= [
    ...list(Object.values(FARM_SPOTS).flat(), 1.3),
    ...list(Object.values(WOODS).flat(), 1.3),
    ...list(Object.values(SETTLEMENT_SPOTS), 4.2),
    ...list(Object.values(GROWING_SPOTS), 3.4),
    ...list(Object.values(DESERT_PLACES), 3.6),
    ...list(CAMPS, 2.6),
    ...list(PASTURES, 2.4),
    ...list(YARDS, 2.4),
    ...["GAZELLES", "OSTRICHES", "IBEXES", "LIONS", "JACKALS", "HYENAS", "FOXES", "HERD_GROUNDS"].flatMap(
      (kind) => list(wild[kind], 2.4),
    ),
    ...Object.values(WORK_SPOTS).map(([x, z]) => ({ x, z, room: 3.6 })),
    ...Object.values(SITE_SPOTS).map(({ x, z, s }) => ({ x, z: z ?? riverZ(x) + s * 5, room: 3.6 })),
    ...CITY_SPOTS.map(({ x, s }) => ({ x, z: riverZ(x) + s * 4.2, room: 4 })),
    ...ROCK_SPOTS.map(([x, , z, size]) => ({ x, z, room: 0.7 + size * 0.7 })),
  ];
  return things;
}

// The cheapest line of points [x, z] on one side of the river, that likes to be `away` from the fields.
export function clearWay(side, from, to, away) {
  const columns = Math.round((to - from) / STEP) + 1;
  const spot = (column, lane) => {
    const x = from + column * STEP;
    return [x, riverZ(x) + side * (fieldEdge(x) + NEAREST + lane * LANE)];
  };
  const close = standing().filter(({ x }) => x > from - 5 && x < to + 5);
  const cost = (column, lane) => {
    const [x, z] = spot(column, lane);
    const hit = close.filter((thing) => Math.hypot(thing.x - x, thing.z - z) < thing.room).length;
    return (
      Math.abs(NEAREST + lane * LANE - away) * 0.05 +
      hit * 20 +
      (isDry(x, z, 0.8) ? 0 : 40) +
      // However big the cities get.
      (cityPlans.some((plan) => plan.coveredFrom(x, z) < 0.85) ? 60 : 0) +
      (green(x, z) ? 20 : 0)
    );
  };
  let best = Array.from({ length: LANES }, (_, lane) => cost(0, lane));
  const before = [];
  for (let column = 1; column < columns; column++) {
    const came = [];
    best = best.map((_, lane) => {
      let [least, by] = [Infinity, lane];
      for (let shift = -SHIFT; shift <= SHIFT; shift++) {
        const price = (best[lane + shift] ?? Infinity) + shift * shift * 0.12;
        if (price < least) {
          [least, by] = [price, lane + shift];
        }
      }
      came[lane] = by;
      return least + cost(column, lane);
    });
    before.push(came);
  }
  let lane = best.indexOf(Math.min(...best));
  const way = [spot(columns - 1, lane)];
  for (let column = columns - 1; column > 0; column--) {
    lane = before[column - 1][lane];
    way.unshift(spot(column - 1, lane));
  }
  return rounded(rounded(way));
}

const rounded = (way) =>
  way.map((point, i) => {
    const [last, next] = [way[i - 1] ?? point, way[i + 1] ?? point];
    return [(last[0] + point[0] * 2 + next[0]) / 4, (last[1] + point[1] * 2 + next[1]) / 4];
  });

export const hits = (way) =>
  way.filter(
    ([x, z]) =>
      green(x, z) || standing().some((thing) => Math.hypot(thing.x - x, thing.z - z) < thing.room * 0.8),
  ).length;
