// Not every city takes a decision in the same way. In a warrior town, soldiers are raised, and it thinks as they do. A city
// remembers the last thing that moved it, so that the pharaoh can be told why people there feel as they do.
import { pleaseCity } from "./moods.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { CREW_TRADES } from "../text/city-crews.js";
import { CITY_MOODS, REMEMBERED } from "../text/city-moods.js";

const REMEMBERS = 9; // seasons

export const isWarriorTown = (index) =>
  CREW_TRADES[CITIES[index].id].some(({ best }) => best.includes("barracks"));

const standing = (index) => !state.cities[index].dead && !state.cities[index].held;
export const standingCities = () => state.cities.map((_, index) => index).filter(standing);

// `why` is one of REMEMBERED.
export function movesCity(index, change, why) {
  pleaseCity(index, change);
  state.cities[index].why = { k: why, liked: change > 0 ? 1 : 0, turn: state.turn };
}

export function townsTakeIt(warriors, others, why) {
  for (const index of standingCities()) {
    const change = isWarriorTown(index) ? warriors : others;
    if (change) {
      movesCity(index, change, why);
    }
  }
}

export const moodText = (city) => CITY_MOODS.find(([below]) => city.you < below)[1];

export function whyText({ why }) {
  return why && state.turn - why.turn <= REMEMBERS
    ? (REMEMBERED[why.k]?.[why.liked ? "liked" : "hated"] ?? "")
    : "";
}
