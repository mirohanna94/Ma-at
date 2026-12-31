// How fast a growing city is seen to grow. The rules count in seasons, but the builders work every day: what a season adds is
// built a little at a time, all through the months that follow, and never in the moment when the season turns.
import { clamp, lerp } from "../lib/maths.js";
import { workAt, workDone } from "../movement/river-clock.js";
import { landHasTurned } from "../movement/season-turn.js";
import { addedLastSeason } from "../rules/great-cities.js";
import { state } from "../rules/state.js";

const MONTH = 40; // seconds that a month's work takes while you watch
const CATCHES_UP = 14; // seconds for what is left, when the season was over sooner than that
const SLOWEST = 0.0003; // in a second

/** A game that has just been opened shows the city in the middle of this season's work. */
export function openCity(city, goal) {
  city.goal = goal;
  city.turn = state.turn;
  city.from = Math.max(0, goal - addedLastSeason(city.plan.index));
  city.size = wantedNow(city);
}

export function newGoal(city, goal) {
  if (goal !== city.goal || state.turn !== city.turn) {
    city.turn = state.turn;
    city.from = city.size;
    city.goal = goal;
    city.pace = 0;
  }
}

// While the barge sails home the season has already been counted, but nobody there has done anything yet.
const wantedNow = ({ from, goal, plan: { middle } }) =>
  landHasTurned(middle.x) ? lerp(from, goal, workDone(workAt(middle.x), MONTH)) : from;

export function growCity(city, seconds) {
  // Somebody who tries out a size in a test copy doesn't want to wait for it.
  const trying = globalThis.maatTrying?.citySize !== undefined;
  const wanted = trying ? city.goal : wantedNow(city);
  city.pace = Math.max(city.pace || 0, Math.abs(wanted - city.size) / CATCHES_UP, SLOWEST);
  const step = (trying ? (globalThis.maatTrying.cityPace ?? 0.2) : city.pace) * seconds;
  city.size += clamp(wanted - city.size, -step, step);
  if (city.size === wanted) {
    city.pace = 0;
  }
}
