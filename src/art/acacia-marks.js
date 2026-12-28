// The trees and stumps of the acacia woods, in step with src/rules/acacia.js.
import { WOODS } from "../map/wood-spots.js";
import { unevenness } from "../map/land-spots.js";
import { GROWN, treesAt } from "../rules/acacia.js";

const SMALL = 5; // seasons until a young tree looks like a tree

export function markWoods(mark) {
  for (const city in WOODS) {
    const trees = treesAt(isNaN(city) ? city : +city);
    WOODS[city].forEach(({ x, z }, i) => {
      const age = trees[i];
      if (!(age >= 0)) {
        return;
      }
      const kind = !age ? "stump" : age < SMALL ? "youngAcacia" : "acacia";
      const chance = unevenness(x, z);
      const size = !age ? 1.1 : age < SMALL ? 0.7 + age * 0.12 : 0.4 + (age / GROWN) * (0.85 + chance * 0.35);
      mark(`wood${city}.${i}`, kind, x, z, size, chance * 6.28);
    });
  }
}
