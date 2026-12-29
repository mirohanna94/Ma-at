// What the cities think of the pharaoh, and what they can't forget. Not every city takes a decision in the same way: in a
// warrior town, soldiers are raised, and it thinks as they do. Each remembers what was done to it, for some years, and for as
// long as it does, it is slower to change its mind. A new pharaoh hears what the last one did.
import { clamp } from "../lib/maths.js";
import { pleaseCity } from "./moods.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { guildsIn } from "../guilds/guilds.js";
import { CITY_MOODS, REMEMBERED, TOWNS_HEAR } from "../text/city-moods.js";

const PULL = 1.2; // how far one point of a memory's weight moves what a city goes back to thinking of the pharaoh
const FURTHEST = 12;
const NOT_MINE = 0.4; // how much of what the last pharaoh did is held against this one, or for them
const EASED = 0.5; // what is left of a memory once the pharaoh has owned up to it
const TEMPLE_TOWNS = ["wst", "abd"]; // half of the people there live by the temple
const RAISES_SOLDIERS = ["edf", "wst"]; // they have always done it, with a guild or without one

export const isWarriorTown = (index) =>
  RAISES_SOLDIERS.includes(CITIES[index].id) || guildsIn(index).some(({ trade }) => trade === "soldiers");
export const isTempleTown = (index) => TEMPLE_TOWNS.includes(CITIES[index].id);

const standing = (index) => !state.cities[index].dead && !state.cities[index].held;
export const standingCities = () => state.cities.map((_, index) => index).filter(standing);

// `why` is one of REMEMBERED, and `men` how many of its people it cost. More of the same is added to it.
export function remembers(index, why, liked, men = 0) {
  const recalls = (state.cities[index].recalls = state.cities[index].recalls || {});
  const before = recalls[why];
  const still = before && before.reign === state.reign && seasonsLeft(why, before) > 0 ? before.men || 0 : 0;
  recalls[why] = { liked: liked ? 1 : 0, turn: state.turn, reign: state.reign };
  if (men + still) {
    recalls[why].men = men + still;
  }
}

export const forgets = (index, why) => delete state.cities[index].recalls?.[why];

export function movesCity(index, change, why) {
  pleaseCity(index, change);
  remembers(index, why, change > 0);
}

export function townsTakeIt(warriors, others, why) {
  for (const index of standingCities()) {
    const change = isWarriorTown(index) ? warriors : others;
    if (change) {
      movesCity(index, change, why);
    }
  }
}

const seasonsLeft = (why, { turn }) => REMEMBERED[why].lasts - (state.turn - turn);

// What a city still remembers, the strongest first. Saves from before cities had `recalls` have at most one, in `why`.
export function memoriesOf({ recalls, why }) {
  const all = Object.entries({ ...(why ? { [why.k]: { reign: state.reign, ...why } } : {}), ...recalls });
  return all
    .filter(
      ([key, memory]) => REMEMBERED[key]?.[memory.liked ? "liked" : "hated"] && seasonsLeft(key, memory) >= 0,
    )
    .map(([key, memory]) => ({
      ...memory,
      key,
      strength:
        REMEMBERED[key].weight *
        (0.5 + (0.5 * seasonsLeft(key, memory)) / REMEMBERED[key].lasts) *
        (memory.reign === state.reign ? 1 : NOT_MINE) *
        (memory.eased ? EASED : 1),
    }))
    .sort((one, other) => other.strength - one.strength);
}

// What the city's opinion of the pharaoh drifts back to by itself, away from 50.
export const memoriesPull = (city) =>
  clamp(
    memoriesOf(city).reduce((sum, { liked, strength }) => sum + (liked ? strength : -strength) * PULL, 0),
    -FURTHEST,
    FURTHEST,
  );

const capital = (text) => text[0].toUpperCase() + text.slice(1);

// The words for a memory: `note`, `says` or `should`.
export function memoryText({ key, liked, reign, men }, kind) {
  const mine = reign === state.reign;
  const words = {
    you: mine ? "you" : "the last pharaoh",
    your: mine ? "your" : "the last pharaoh’s",
    pharaoh: mine ? "the pharaoh" : "the last pharaoh",
    men: men ? `${men} men` : "some of the men",
  };
  const text = REMEMBERED[key][liked ? "liked" : "hated"][kind];
  return text.replace(/\{(\w+)\}/g, (whole, word) =>
    word in words ? words[word] : capital(words[word.toLowerCase()]),
  );
}

export const moodText = (city) => CITY_MOODS.find(([below]) => city.you < below)[1];

// The strongest thing they remember, and the strongest on the other side, if there is one.
export function whyLines(city) {
  const [first, ...rest] = memoriesOf(city);
  const other = first && rest.find(({ liked }) => liked !== first.liked);
  return [first, other].filter(Boolean).map((memory) => memoryText(memory, "note"));
}

// The pharaoh has owned up to it, there in the town.
export function easeMemory(index, key) {
  const { recalls, why } = state.cities[index];
  const memory = recalls?.[key] || (why?.k === key && why);
  if (memory) {
    memory.eased = 1;
  }
}

// What a town says at once, for a scene's `look.towns`. The view goes there afterwards.
export const townHears = (city, why, bad, men) => ({
  city,
  says: TOWNS_HEAR[why].replace("{men}", men ? `${men} of its men` : "some of its men"),
  bad,
});

// The town in a list that minds, or cares, the most: the poorest.
export const poorestOf = (list) =>
  [...list].sort((one, other) => state.cities[one].folk - state.cities[other].folk)[0];
