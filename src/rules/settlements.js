// Towns that nobody ordered. When the cities of a farming area are content and its fields are worked, families settle at
// one of the old places nearby and a town grows there. When people are unhappy or hungry it empties again.
// The pharaoh can't go to these towns. They only show how Egypt is doing (src/art/settlement-marks.js), and now and then
// they send somebody to court (src/events/settlement-visitors.js).
import { clamp } from "../lib/maths.js";
import { townsOf } from "./farmland.js";
import { state } from "./state.js";
import { SETTLEMENTS } from "../text/settlements.js";

export const MOST_SETTLED = 22; // houses
export const LANDMARK_AT = 8; // houses before a town finishes the thing it is known for
const REAL_TOWN = 16;
const FIRST_HOUSES = 1.6;
const HOUSES_FOR_EACH_POINT = 2.4;
const FIELDS_WORKED = 0.5; // the share of an area's farms that must be lived in before its towns can fill up
const GROWS = 1.5;
const SHRINKS = 2;
const SEASONS_BETWEEN = 3; // so that two towns never appear together
const SAND_COVERS_IT = 12;
const CHEER_FOR = 2;

// Games saved before there were any have none.
export function settlementsIn(land) {
  return (land.settlements ??= {});
}

export const settlements = () => settlementsIn(state.land ?? {});

export function livingSettlements() {
  return Object.keys(settlements()).filter((id) => settlements()[id].size > 0);
}

export const isCheering = (town) => town.cheer !== undefined && state.turn - town.cheer < CHEER_FOR;

function fieldsWorked({ age, idle }, most) {
  const lived = age.filter((seasons, index) => idle[index] < 3).length;
  return clamp(lived / most / FIELDS_WORKED, 0, 1);
}

// How many houses a place could fill, as things are now.
export function housesWanted(id, worked) {
  const { land, needs } = SETTLEMENTS[id];
  const cities = townsOf(land).map((index) => state.cities[index]);
  if (!cities.length) {
    return 0;
  }
  const content = cities.reduce((sum, city) => sum + city.folk * 0.6 + city.you * 0.4, 0) / cities.length;
  const hungry = state.hungryYear ? 0.5 : 1;
  return clamp((content - needs) * HOUSES_FOR_EACH_POINT, 0, MOST_SETTLED) * worked * hungry;
}

export function settlementsPassSeason(mostFarms, report) {
  const { land } = state;
  const towns = settlementsIn(land);
  const wanted = Object.fromEntries(
    Object.keys(SETTLEMENTS).map((id) => {
      const field = SETTLEMENTS[id].land;
      return [id, housesWanted(id, fieldsWorked(land.farms[field], mostFarms[field]))];
    }),
  );
  for (const id in towns) {
    townPassesSeason(id, towns[id], wanted[id], report);
    if (towns[id].size === 0 && towns[id].idle > SAND_COVERS_IT) {
      delete towns[id];
    }
  }
  land.sinceSettled = (land.sinceSettled ?? SEASONS_BETWEEN) + 1;
  const [next] = Object.keys(wanted)
    .filter((id) => !towns[id]?.size && wanted[id] >= 6)
    .sort((one, other) => wanted[other] - wanted[one]);
  if (next && land.sinceSettled > SEASONS_BETWEEN) {
    const cameBack = towns[next];
    towns[next] = {
      ...cameBack,
      size: FIRST_HOUSES,
      most: Math.max(cameBack?.most ?? 0, FIRST_HOUSES),
      idle: 0,
    };
    land.sinceSettled = 0;
    report(cameBack ? "resettled" : "settled", ["settlement", next], 13, SETTLEMENTS[next].n);
  }
}

function townPassesSeason(id, town, goal, report) {
  const { n, landmark } = SETTLEMENTS[id];
  const tell = (kind, weight, words = n) => report(kind, ["settlement", id], weight, words);
  if (!town.size) {
    town.idle++;
    return;
  }
  const before = town.size;
  const missing = goal - before;
  // A slightly worse season empties nothing: people don't leave a house they've just built.
  town.size +=
    missing > 0
      ? Math.min(GROWS, missing * 0.3)
      : Math.max(-SHRINKS, Math.min(0, (missing + Math.min(3, goal)) * 0.3));
  town.most = Math.max(town.most, town.size);
  const passed = (step) => before < step && town.size >= step;
  if (town.size < 1) {
    town.size = 0;
    town.idle = 0;
    tell("townEmpty", 11);
  } else if (passed(LANDMARK_AT) && !town.landmark) {
    town.landmark = 1;
    tell("townLandmark", 13, landmark);
  } else if (passed(REAL_TOWN)) {
    tell("townGrows", 11);
  } else if (town.cheer === state.turn) {
    tell("townCheers", 12);
  } else if (town.most - town.size > 3 && Math.floor(before / 4) > Math.floor(town.size / 4)) {
    tell("townFades", 9);
  }
}
