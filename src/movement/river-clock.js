// How far the year's work has come. Each month has its own share of the work, and people do it while you watch.
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { monthNow, MONTHS } from "../rules/time.js";
import { landHasTurned } from "./season-turn.js";

const ALREADY_BUSY = 14;
let monthShown = null;
let age = 0;
let turnedNow = false;

export function passRiverTime(seconds) {
  const month = state.turn + "." + monthNow();
  turnedNow = monthShown !== null && month !== monthShown;
  // A saved game opens in the middle of the work.
  age = monthShown === null ? ALREADY_BUSY : turnedNow ? 0 : age + seconds;
  monthShown = month;
}

// Whether the month has turned since the last frame.
export const monthHasTurned = () => turnedNow;

// The season as the land at x shows it, the month, and how many seconds the people there have worked this month.
export function workAt(x) {
  return landHasTurned(x)
    ? { season: state.season, month: monthNow(), age }
    : { season: (state.season + 2) % 3, month: MONTHS, age: 1000 };
}

// How much of the season's work is done, from 0 to 1, when a month's work takes this many seconds.
export function workDone({ month, age: worked }, secondsAMonth) {
  return (month - 1 + clamp(worked / secondsAMonth, 0, 1)) / MONTHS;
}
