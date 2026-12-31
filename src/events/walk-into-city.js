// What a stay in a city adds once the camera can come down into it (src/ui/city-view.js): signs on its places, and the quarters of
// its guilds, which can be looked into without spending a week. Thebes has more than this, in thebes.js.
import { yardsOf } from "../map/district-ground.js";
import { cityPlans } from "../map/growing-cities.js";
import { greatCityGoal } from "../rules/great-cities.js";
import { guildsInQuarters } from "../rules/city-quarters.js";
import { pick } from "../rules/random.js";
import { godOf } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";
import { SIGNS, STILL_TIME } from "../text/thebes.js";
import { quartersToSee } from "./look-into-quarters.js";
import { playThen } from "./play-then.js";

/** Null for a city that is still a list of places. `scenes` are what every city has, as in city-stay.js. */
export function walkIntoCity(cityIndex, scenes) {
  const { id } = CITIES[cityIndex];
  const plan = cityPlans[cityIndex];
  if (!yardsOf(id).length || !greatCityGoal(cityIndex)) {
    return null;
  }
  const quarters = quartersToSee(cityIndex, () => guildsInQuarters(cityIndex));
  // Nobody has put a wall round an empty yard that the town hasn't reached yet.
  const isThere = ({ side, u, v }) =>
    guildsInQuarters(cityIndex)[side] || greatCityGoal(cityIndex) > plan.reachedAt(u, v);
  return {
    city: id,
    signs: "all",
    weekPasses: () => {},
    places: scenes,
    names: {},
    signFor: (key) =>
      key === "temple" ? SIGNS.temple.replace("Amun", godOf(cityIndex).g) : (SIGNS[key] ?? key),
    needs: () => false,
    stillTime: () => pick(STILL_TIME),
    looks: (next) =>
      plan.yards.filter(isThere).map(({ side }) => {
        const { about, sign, needs, scene } = quarters[side];
        const [t, sub] = about();
        return { at: side, sign: sign(), needs: needs(), t, sub, f: () => playThen(scene(), next) };
      }),
  };
}
