// What people believe that nobody else knows, and how each god has been treated. Kept in state.belief, and made when it's
// first needed, so that older games get it too. Its dice are its own, so that nothing else in a game changes because of it.
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { EVERYWHERE, GOD_FACETS, GOD_OF_HOME } from "../text/god-facets.js";
import { faith } from "./faith.js";

const OF_THE_OLD_TEMPLE = ["osiris", "horus", "ptah", "thoth", "hathor", "anubis"];

function roll(store) {
  store.dice = (store.dice * 16807) % 2147483647;
  return store.dice / 2147483647;
}
export const beliefDice = () => roll(belief());
export const oneOf = (list) => list[Math.floor(beliefDice() * list.length)];

const rollSliders = (store) => Array.from({ length: 5 }, () => Math.floor(roll(store) * 4));

export function belief() {
  if (!state.belief) {
    const store = {
      dice: 1 + Math.floor(Math.random() * 2147483000),
      people: {},
      wrong: {},
      banned: {},
      quiet: 0,
    };
    store.old = OF_THE_OLD_TEMPLE[Math.floor(roll(store) * OF_THE_OLD_TEMPLE.length)];
    store.cities = CITIES.map(() => ({
      tr: rollSliders(store),
      side: 0,
      of: null,
      also: Object.fromEntries(EVERYWHERE.map((god) => [god, Math.round(6 + roll(store) * 30)])),
      quarrel: 0,
    }));
    state.belief = store;
    store.cities.forEach((city, index) => chooseSide(index));
  }
  return state.belief;
}

export const cityBelief = (cityIndex) => belief().cities[cityIndex];
export const godName = (god) => GOD_FACETS[god].g;
export const godOfCity = (cityIndex) => GOD_OF_HOME[faith().cities[cityIndex].god];

// Which side of their god a city's people love. What they are like makes one of them likelier, and never decides it.
export function chooseSide(cityIndex) {
  const city = belief().cities[cityIndex];
  city.of = godOfCity(cityIndex);
  city.side = sideFor(city, city.of);
}

const TOWARDS = 1.6; // how much likelier the side is that suits them, on top of 1
export function sideFor(person, god) {
  const weights = GOD_FACETS[god].sides.map(
    ({ leans }) => 1 + (person.tr && is(person, leans) ? TOWARDS : 0),
  );
  let left = beliefDice() * weights.reduce((sum, weight) => sum + weight, 0);
  const found = weights.findIndex((weight) => (left -= weight) <= 0);
  return Math.max(0, found);
}

// ---- How a god has been treated by this pharaoh, from 0 to 100. Those who love the god know it, whether they say so or not.

export const wrongTo = (god) => belief().wrong[god] || 0;
export function wrongGod(god, amount) {
  const { wrong } = belief();
  wrong[god] = Math.max(0, Math.min(100, (wrong[god] || 0) + amount));
}

export const isBanned = (god) => !!state.belief?.banned[god];
