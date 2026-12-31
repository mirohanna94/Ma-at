// The pharaoh's time. A season is four months, and each one is spent at court, with the workers or in a city.
import { clamp } from "../lib/maths.js";
import { state } from "./state.js";

export const MONTHS = 4;
const FIRST_CITY = 1; // Memphis, the only city the pharaoh’s son sails to

const atWar = () => !!(state.away && state.away.king);

export function monthsLeft() {
  return atWar() ? 0 : state.aud;
}

// Which month of the season it is, from 1 to 4.
export function monthNow() {
  return clamp(MONTHS + 1 - state.aud, 1, MONTHS);
}

// A resting pharaoh stays at home, even with time to spare.
export function boatReady() {
  return state.barge > 0 && monthsLeft() > 0;
}

export function seenThisSeason(cityIndex) {
  return state.cities[cityIndex].seen === state.turn;
}

export function canSailTo(cityIndex) {
  return (
    boatReady() &&
    !state.opening &&
    !seenThisSeason(cityIndex) &&
    !state.cities[cityIndex].held &&
    !(state.childhood && cityIndex !== FIRST_CITY)
  );
}

export function spendMonth() {
  state.aud = Math.max(0, state.aud - 1);
}

export function spendWholeSeason() {
  state.aud = 0;
  state.q = state.q.filter((scene) => scene.kind !== "matters");
}

// How many months of this season have been used. Games start without a record of how many there were.
export function monthsSpent() {
  return clamp((state.audM ?? MONTHS) - state.aud, 0, MONTHS);
}

// How many months of the coming season the pharaoh is fit to use.
export function monthsNextSeason() {
  const king = state.king;
  return clamp(
    MONTHS -
      (king.ill ? 1 : 0) -
      (state.grief > 1 ? 1 : 0) -
      (state.tired ? 1 : 0) -
      (king.wine === "drink" && (state.wine < 1 || king.drying) ? 1 : 0) -
      (king.age > 60 ? 1 : 0),
    2,
    MONTHS,
  );
}
