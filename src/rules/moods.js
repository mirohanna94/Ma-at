// Cheering or upsetting the cities, and losing an heir.
import { clamp } from "../lib/maths.js";
import { state } from "./state.js";

export function cheerEveryone(change) {
  return state.cities.forEach((city) => {
    city.folk = clamp(city.folk + change * 0.6, 0, 100);
    city.you = clamp(city.you + change * 0.4, 0, 100);
  });
}

export function clearHeir(child) {
  if (state.heir != null && state.kids[state.heir] === child) {
    state.heir = null;
  }
}

export function pleaseCity(cityIndex, change) {
  const city = state.cities[cityIndex];
  city.folk = clamp(city.folk + change * 0.5, 0, 100);
  city.you = clamp(city.you + change * 0.6, 0, 100);
}
