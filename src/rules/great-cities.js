// How far a city that is drawn at its true size (src/map/great-city.js) has grown. It takes a city generations of good years
// to become great, and it empties a little faster than it was built.
import { landMemory } from "./land.js";
import { state } from "./state.js";
import { clamp } from "../lib/maths.js";
import { GREAT_CITY, LARGEST, SMALLEST } from "../map/great-city.js";
import { CITIES } from "../text/cities.js";

const FEWEST_HOUSES = 3; // as in src/rules/land.js, where every city starts and ends
const MOST_HOUSES = 46;
const BUILT_A_SEASON = 0.0065;
const LOST_A_SEASON = 0.01;

const wantedSize = ({ size }) =>
  SMALLEST + (LARGEST - SMALLEST) * clamp((size - FEWEST_HOUSES) / (MOST_HOUSES - FEWEST_HOUSES - 4), 0, 1);

// `trying` is only ever set by a copy of the game that is made for trying out how a city grows.
const trying = () => globalThis.maatTrying?.citySize;

export function greatCityGoal(id) {
  const index = CITIES.findIndex((city) => city.id === id);
  if (state.cities[index].dead || state.cities[index].at) {
    return 0;
  }
  const home = landMemory().cities[index];
  return trying() ?? home.built ?? wantedSize(home);
}

export function greatCityPassesSeason(index, home) {
  if (index !== GREAT_CITY) {
    return;
  }
  const wanted = wantedSize(home);
  home.built ??= wanted;
  home.built += clamp(wanted - home.built, -LOST_A_SEASON, BUILT_A_SEASON);
}
