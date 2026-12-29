// The trees and stumps of the acacia woods, in step with src/rules/acacia.js.
import { WOODS } from "../map/wood-spots.js";
import { unevenness } from "../map/land-spots.js";
import { GROWN, treesAt, treesToCut, woodWork } from "../rules/acacia.js";
import { crewsOf } from "../rules/city-crews.js";
import { monthNow } from "../rules/time.js";

const SMALL = 5; // seasons until a young tree looks like a tree

const standing = (age, x, z) => 0.4 + (age / GROWN) * (0.85 + unevenness(x, z) * 0.35);
export const treeTurn = ({ x, z }) => unevenness(x, z) * 6.28;
export const treeSize = (age, { x, z }) => standing(age, x, z);

/** The trees that this season's crews have already brought down, one a month, in the order they came down. */
export function felledSoFar(wood) {
  const cut = crewsOf("wood").reduce((most, crew) => {
    const work = woodWork(crew);
    return work.wood === wood ? Math.max(most, work.cut) : most;
  }, 0);
  return cut ? treesToCut(wood).slice(0, Math.min(cut, monthNow() - 1)) : [];
}

export function markWoods(mark) {
  for (const city in WOODS) {
    const wood = isNaN(city) ? city : +city;
    const trees = treesAt(wood);
    const felled = felledSoFar(wood);
    WOODS[city].forEach(({ x, z }, i) => {
      const age = felled.includes(i) ? 0 : trees[i];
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
