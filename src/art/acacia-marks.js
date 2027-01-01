// The trees and stumps of the acacia woods, in step with src/rules/acacia.js.
import { WOODS } from "../map/wood-spots.js";
import { unevenness } from "../map/land-spots.js";
import { GROWN, treesAt, treesToCut, woodWork } from "../rules/acacia.js";
import { wayCutSoFar } from "../roads/road-progress.js";
import { tendingOf, townAtWood } from "../growing-towns/tending.js";
import { crewsOf } from "../rules/city-crews.js";
import { monthNow } from "../rules/time.js";

const SMALL = 5; // seasons until a young tree looks like a tree

const standing = (age, x, z) => 0.4 + (age / GROWN) * (0.85 + unevenness(x, z) * 0.35);
export const treeTurn = ({ x, z }) => unevenness(x, z) * 6.28;
export const treeSize = (age, { x, z }) => standing(age, x, z);

/** The trees that this season's crews have already brought down, one a month, in the order they came down. */
export function felledSoFar(wood) {
  let cut = crewsOf("wood").reduce((most, crew) => {
    const work = woodWork(crew);
    return work.wood === wood ? Math.max(most, work.cut) : most;
  }, 0);
  const town = townAtWood(wood);
  cut = Math.max(cut, town ? tendingOf(town).cut.length : 0);
  return cut ? treesToCut(wood).slice(0, Math.min(cut, monthNow() - 1)) : [];
}

/** The woods, and in them the stumps of what the builders have cut to make way for a canal. */
export function markWoods(mark) {
  const cutForCanal = wayCutSoFar().down;
  for (const city in WOODS) {
    const wood = isNaN(city) ? city : +city;
    const trees = treesAt(wood);
    const felled = felledSoFar(wood);
    const cleared = new Set(cutForCanal.filter((tree) => tree.wood === wood).map(({ place }) => place));
    WOODS[city].forEach(({ x, z }, i) => {
      const age = felled.includes(i) || cleared.has(i) ? 0 : trees[i];
      if (!(age >= 0)) {
        return;
      }
      const kind = !age ? "stump" : age < SMALL ? "youngAcacia" : "acacia";
      const chance = unevenness(x, z);
      const size = !age ? 1.1 : age < SMALL ? 0.7 + age * 0.12 : standing(age, x, z);
      mark(`wood${city}.${i}`, kind, x, z, size, chance * 6.28);
    });
  }
}
