// Where people work and live along the river outside the cities: strips of black land, places on the bank,
// yards beyond the fields, and camps in the desert.
import { levelGround } from "./growing-cities.js";
import {
  BANK_CITY_SPOTS,
  beforeWider,
  CITY_SPOTS,
  GIZA_SHIFT,
  riverZ,
  SITE_SPOTS,
  WIDER,
  WORK_SPOTS,
} from "./geography.js";
import { RIVERSIDE_CITIES } from "./sites.js";
import { DESERT_PLACES, MINE_FAR_WELL, MINE_WELL } from "./desert-spots.js";
import { DITCH_SPOTS, FARM_SPOTS, freeLand, unevenness } from "./land-spots.js";
import { fieldEdge, riverHalfWidth } from "./river-shape.js";
import { HIPPO_POOL, isDry } from "./waters.js";

export const PLOT_LENGTH = 1.9;
// How far from the water a strip of black land begins, and how deep it is.
export const PLOT_START = 0.5;
export const PLOT_DEPTH = 0.98;

// A city's walls, its public buildings and its statues all stay inside this box.
const CITY_HALF_WIDTH = 4.7;
const CITY_HALF_DEPTH = 3.7;
export const YARD_HALF_WIDTH = 1.05;
export const YARD_HALF_DEPTH = 1.6;

// The three great fields have crops of their own (src/art/fields.js).
export const inGreatField = (x) => (x > -21 && x < -8.4) || (x > 30.9 && x < 40.1) || (x > 55.1 && x < 64.3);

// Where boats tie up: the cities' docks, the palace and the quays. Nobody works in the hippos' pool either.
const LANDINGS = [
  ...BANK_CITY_SPOTS.map((city) => [city.x, city.s, 1.5]),
  ...Object.values(SITE_SPOTS)
    .filter((site) => site.k.includes("quay"))
    .map((site) => [site.x, site.s, 1.3]),
  [-6.6, -1, 2.6],
  [HIPPO_POOL.x, HIPPO_POOL.side, HIPPO_POOL.wide + 0.1],
];
export const atLanding = (x, side, room = 0) =>
  LANDINGS.some(([landing, bank, reach]) => bank === side && Math.abs(landing - x) < reach + room);

const nearDitch = (x, side, room) =>
  DITCH_SPOTS.some((ditch) => ditch.side === side && Math.abs(ditch.x - x) < room);

// The side channels that bring water to some of the cities.
const byChannel = (x, side) =>
  RIVERSIDE_CITIES.some((index) => CITY_SPOTS[index].s === side && Math.abs(CITY_SPOTS[index].x - x) < 4.3);

// The farms by the road each have the strip of black land in front of them. The strips between them belong to nobody
// in particular, and are worked when there are enough people.
export const PLOTS = [];
const roadFarms = Object.entries(FARM_SPOTS).flatMap(([field, spots]) =>
  spots.map((spot, index) => ({ ...spot, field, index })).filter((spot) => spot.row === 0),
);
// The ground of a city that may grow is raised, and ends in a steep, uneven edge. Nobody ploughs across that or right beside it.
const EVEN = 0.25;
function onCityEdge(x, side) {
  const raised = [-0.65, -0.35, 0, 0.35, 0.65].flatMap((along) =>
    [-0.35, 0, 0.35, 0.7, 1.05].map((share) => {
      const at = x + along * PLOT_LENGTH;
      return levelGround(at, riverZ(at) + side * (riverHalfWidth(at) + PLOT_START + share * PLOT_DEPTH));
    }),
  );
  return Math.max(...raised) - Math.min(...raised) > EVEN;
}
function addPlot(x, side, farm = null) {
  const room = PLOT_LENGTH / 2;
  const taken = PLOTS.some((plot) => plot.side === side && Math.abs(plot.x - x) < PLOT_LENGTH - 0.05);
  const deepEnough = fieldEdge(x) - riverHalfWidth(x) > PLOT_START + PLOT_DEPTH - 0.02;
  const wet = atLanding(x, side, room) || byChannel(x, side) || nearDitch(x, side, room + 0.3);
  const z = riverZ(x) + side * (riverHalfWidth(x) + PLOT_START + PLOT_DEPTH / 2);
  const inAnArm = [-1, 0, 1].some((end) => !isDry(x + end * room, z, 0.35));
  if (taken || !deepEnough || inGreatField(x) || wet || inAnArm || onCityEdge(x, side)) {
    return;
  }
  PLOTS.push({ x, side, farm, chance: unevenness(x * 3.1, side * 7) });
}
for (const { x, side, field, index } of roadFarms) {
  addPlot(x, side, { field, index });
}
for (let x = -7.8; x < 71; x += 0.35) {
  addPlot(x, -1);
  addPlot(x, 1);
}
export const plotOf = (field, index) =>
  PLOTS.find((plot) => plot.farm?.field === field && plot.farm.index === index);
PLOTS.sort((one, other) => one.x - other.x);

// Yards beyond the road. A farm, a town or a building may take the land later, so whoever draws them asks first.
export const YARDS = [];
function freeYard(x, z) {
  const inCity = BANK_CITY_SPOTS.some((city) => {
    const middle = riverZ(city.x) + city.s * (fieldEdge(city.x) + 2);
    return (
      Math.abs(city.x - x) < CITY_HALF_WIDTH + YARD_HALF_WIDTH &&
      Math.abs(middle - z) < CITY_HALF_DEPTH + YARD_HALF_DEPTH
    );
  });
  const crowded = YARDS.some(
    (yard) =>
      Math.abs(yard.x - x) < YARD_HALF_WIDTH * 2 + 0.5 && Math.abs(yard.z - z) < YARD_HALF_DEPTH * 2 + 0.4,
  );
  return !inCity && !crowded && isDry(x, z, 1.35) && freeLand(x, z, YARD_HALF_WIDTH, YARD_HALF_DEPTH);
}
// The canals and the building site have no place of their own in freeLand, because farms may stand near them.
const nearWork = (x, side) =>
  [WORK_SPOTS.canals, WORK_SPOTS.site].some(
    ([workX, away]) => Math.sign(away) === side && Math.abs(workX - x) < 3.4,
  );
for (const beyond of [2.95, 7]) {
  for (const side of [-1, 1]) {
    for (let x = -16 + side + beyond / 5; x < 88; x += 0.5) {
      const z =
        riverZ(x) + side * (fieldEdge(x) + beyond + (beyond > 5 ? unevenness(Math.round(x), side) : 0));
      if (!nearWork(x, side) && !nearDitch(x, side, YARD_HALF_WIDTH + 0.5) && freeYard(x, z)) {
        YARDS.push({ x, z, side, chance: unevenness(x, beforeWider(x, z)), order: YARDS.length });
      }
    }
  }
}

// What each yard is for. Boats and hauled stone need a clear way down to the river, so they are beside the road.
const ROAD_TRADES = ["bricks", "pots", "stone", "boats", "timber"];
const FAR_TRADES = ["pots", "bricks", "masons"];
for (const yard of YARDS) {
  const byTheRoad = Math.abs(yard.z - riverZ(yard.x)) < fieldEdge(yard.x) + 3.6;
  const trades = byTheRoad ? ROAD_TRADES : FAR_TRADES;
  yard.trade = trades[yard.order % trades.length];
}
const stoneLanding = (x, side) =>
  YARDS.some((yard) => yard.trade === "stone" && yard.side === side && Math.abs(yard.x - x) < 1.9);

// Places on the bank where people fetch water, wash linen and fish, between the strips where that is possible.
export const BANK_SPOTS = [];
for (const side of [-1, 1]) {
  for (let x = -18.4 + (side > 0 ? 1.4 : 0); x < 86; x += 2.6 + unevenness(x, side) * 1.7) {
    if (!atLanding(x, side, 0.7) && !nearDitch(x, side, 0.8) && !stoneLanding(x, side)) {
      BANK_SPOTS.push({ x, side, chance: unevenness(x, side * 3) });
    }
  }
}

// Open ground between the yards, where herds graze and people look for firewood. Farms take it over in time.
export const PASTURES = [];
export const PASTURE_REACH = 1.1;
for (const side of [-1, 1]) {
  for (let x = -12; x < 90; x += 0.5) {
    const z = riverZ(x) + side * (fieldEdge(x) + 4.2 + unevenness(Math.round(x), side * 5) * 4.4);
    const byYard = YARDS.some((yard) => Math.abs(yard.x - x) < 2.3 && Math.abs(yard.z - z) < 2.8);
    const alone = PASTURES.every((spot) => Math.hypot(spot.x - x, spot.z - z) > 3.6);
    if (!byYard && alone && !nearWork(x, side) && isDry(x, z, 1.2) && freeLand(x, z, PASTURE_REACH, 0.9)) {
      PASTURES.push({ x, z, side, chance: unevenness(beforeWider(x, z), x) });
    }
  }
}

// Out in the desert, beyond the last row of farms.
export const CAMPS = [];
const nearSettled = (x, z) =>
  [...DESERT_PLACES, MINE_WELL, MINE_FAR_WELL].some((place) => Math.hypot(place.x - x, place.z - z) < 5);
const besideGiza = (x, side) => side < 0 && Math.abs(x + 7 - GIZA_SHIFT) < 12;
for (const side of [-1, 1]) {
  for (let x = -18; x < 94; x += 0.5) {
    const z = riverZ(x) + side * (fieldEdge(x) + 10.8 + unevenness(side, Math.round(x)) * 1.2);
    const alone = CAMPS.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 6.8);
    const open = Math.abs(z) < 17 + WIDER && isDry(x, z, 1.8) && freeLand(x, z, 1.7, 1.3);
    if (alone && open && !besideGiza(x, side) && !nearSettled(x, z)) {
      CAMPS.push({ x, z, side, chance: unevenness(x, beforeWider(x, z)) });
    }
  }
}
