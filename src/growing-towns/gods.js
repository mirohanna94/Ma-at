// The god of a town that grew far from any city, and the temple that its people build for that god by themselves. Settlers bring the
// god of the city they come from. If they had stopped loving that god at home, or the pharaoh has banned him, they turn to a god of
// their own, whom people really prayed to in such places. A town keeps its god, even if the old city turns to another one.
import { isBanned } from "../gods/belief-store.js";
import { homeOfGod } from "../gods/faith.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { PLACE_OF } from "../mines/mines.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { GOD_FACETS, GOD_OF_HOME } from "../text/god-facets.js";
import { canBecomeCity, growingTown, wayOf } from "./store.js";
import { metalOfTown } from "./ways.js";

/** Houses at which the shrine is built, then the hall before it, and then the gate, so that it's a whole temple by the time that the
 * town needs a governor. */
export const TEMPLE_GROWS_AT = [5, 9, 13];
export const WHOLE_TEMPLE = TEMPLE_GROWS_AT.length;
const LOVED = 45; // out of 100. Below it, those who leave a city don't take its god along

const OF_THEIR_OWN = { mine: "hathor", stop: "anubis", fort: "horus", canal: "khnum", wood: "hathor" };

const lives = (city) => !state.cities[city].dead && !state.cities[city].held;

/** The city that most of a town's people come from: that of the crews who work there, or else the nearest. */
export function cityOfSettlers(id) {
  const way = wayOf(id);
  const place = way === "mine" ? PLACE_OF[metalOfTown(id)] : way === "fort" ? "border" : null;
  const crew = place && crewsOf(place).find(({ city }) => lives(city));
  if (crew) {
    return crew.city;
  }
  const { x, z } = GROWING_SPOTS[id];
  const far = (city) => Math.hypot(CITY_SPOTS[city].x - x, riverZ(CITY_SPOTS[city].x) - z);
  return CITIES.map((place, city) => city)
    .filter(lives)
    .sort((one, other) => far(one) - far(other))[0];
}

/** Settled once, when the first houses go up. `from` is the city they brought the god from, and missing if they found their own. */
export function chooseGod(id) {
  const own = OF_THEIR_OWN[wayOf(id)];
  const city = cityOfSettlers(id);
  const god = city === undefined ? own : GOD_OF_HOME[homeOfGod(city)];
  const loved = city !== undefined && (state.faith?.cities[city].follow ?? 100) >= LOVED && !isBanned(god);
  return loved || (isBanned(own) && city !== undefined) ? { name: god, from: city } : { name: own };
}

export const godOfTown = (id) => growingTown(id)?.god;
export const nameOfTownGod = (id) => GOD_FACETS[godOfTown(id).name].g;
/** Nobody says it out loud, or builds for that god, while the pharaoh forbids it. */
export const isHiddenGod = (id) => isBanned(godOfTown(id).name);

/** Builds one part of the temple a season, once there are people enough. Gives back what is new: "growingShrine", "growingTemple", or
 * nothing worth telling. */
export function templeGrows(id) {
  const town = growingTown(id);
  if (!canBecomeCity(id)) {
    return null;
  }
  town.god ??= chooseGod(id);
  const parts = town.temple ?? 0;
  if (parts === WHOLE_TEMPLE || town.size < TEMPLE_GROWS_AT[parts] || isHiddenGod(id)) {
    return null;
  }
  town.temple = parts + 1;
  return { 1: "growingShrine", [WHOLE_TEMPLE]: "growingTemple" }[town.temple] ?? null;
}
