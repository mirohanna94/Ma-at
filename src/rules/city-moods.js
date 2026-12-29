// Not every city takes a decision in the same way. In a warrior town, soldiers are raised, and it thinks as they do. A city
// remembers the last thing that moved it, so that the pharaoh can be told why people there feel as they do.
import { pleaseCity } from "./moods.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { guildsIn } from "../guilds/guilds.js";
import { CITY_MOODS, REMEMBERED } from "../text/city-moods.js";

const RAISES_SOLDIERS = ["edf", "wst"]; // they have always done it, with a guild or without one
const REMEMBERS = 9; // seasons

export const isWarriorTown = (index) =>
  RAISES_SOLDIERS.includes(CITIES[index].id) || guildsIn(index).some(({ trade }) => trade === "soldiers");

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
