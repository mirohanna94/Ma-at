// How far a city (src/map/growing-cities.js) has grown. It takes a city generations of good years
// to become great, and it empties a little faster than it was built.
import { landMemory } from "./land.js";
import { state } from "./state.js";
import { clamp } from "../lib/maths.js";
import { LARGEST, SMALLEST } from "../map/city-plan.js";

const FEWEST_HOUSES = 3; // as in src/rules/land.js, where every city starts and ends
const MOST_HOUSES = 46;
const BUILT_A_SEASON = 0.0065;
const LOST_A_SEASON = 0.01;

const wantedSize = ({ size }) =>
  SMALLEST + (LARGEST - SMALLEST) * clamp((size - FEWEST_HOUSES) / (MOST_HOUSES - FEWEST_HOUSES - 4), 0, 1);

// `trying` is only ever set by a copy of the game that is made for trying out how a city grows.
const trying = () => globalThis.maatTrying?.citySize;

export function greatCityGoal(index) {
  if (state.cities[index].dead || state.cities[index].at) {
    return 0;
  }
  const home = landMemory().cities[index];
  const tried = trying();
  return (typeof tried === "object" ? tried[index] : tried) ?? home.stood ?? home.built ?? wantedSize(home);
}

// How far people still live in it. The houses outside that have been left.
export function livedCitySize(index) {
  const { built, stood = built, tryEmpty = 0 } = landMemory().cities[index];
  return greatCityGoal(index) - (stood - built || 0) - tryEmpty;
}

/** What the builders added in the season that is over, as far as the city still grows. */
export function addedLastSeason(index) {
  const home = landMemory().cities[index];
  const { built, stood } = home;
  const grows = trying() === undefined && built !== undefined && stood === undefined;
  return grows && built > SMALLEST && wantedSize(home) > built ? BUILT_A_SEASON : 0;
}

export function greatCityPassesSeason(home) {
  const wanted = wantedSize(home);
  home.built ??= wanted;
  home.built += clamp(wanted - home.built, -LOST_A_SEASON, BUILT_A_SEASON);
}
