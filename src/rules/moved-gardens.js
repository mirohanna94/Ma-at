// What the pharaoh has moved in the gardens of a town (src/map/moved-gardens.js), by city. Each move makes a new list, which is how
// the map notices it.
import { state } from "./state.js";

const short = (value) => Math.round(value * 1000) / 1000;

export const movedIn = (city) => state.movedGardens?.[city];

export function rememberMove(city, key, [u, v], turn) {
  const all = (state.movedGardens ??= {});
  all[city] = { ...all[city], [key]: [short(u), short(v), short(turn)] };
}

/** Everything goes back to where it grew. */
export function forgetMoves(city) {
  delete state.movedGardens?.[city];
}
