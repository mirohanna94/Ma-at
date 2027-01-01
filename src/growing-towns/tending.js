// What the people of a wood town do with their trees, every season: they cut what the wood can spare, put in more young ones than
// they took, and saw the trunks where they fell. So a valley with ten trees becomes a wood of forty.
import { TENDED_TREES, WOODS } from "../map/wood-spots.js";
import {
  canSpare,
  cutAt,
  FROM_EACH,
  placesToPlant,
  plantAt,
  treesAt,
  treesToCut,
  woods,
} from "../rules/acacia.js";
import { FULL_TOWN, governorBrings, growingTown, livingGrowingTowns, townSaws, wayOf } from "./store.js";

const CUT = 2.5; // trees that a full town takes down in a season, if there are enough
const MORE = 1; // young ones that even a few families plant beyond what they cut
const MORE_WHEN_FULL = 3;

export const woodOfTown = (id) => id.split(":")[1];
export const townAtWood = (wood) =>
  livingGrowingTowns().find((id) => wayOf(id) === "wood" && woodOfTown(id) === wood);

// Bare ground all around the first trees, for them to plant.
function makeRoom(wood) {
  const trees = woods().trees[wood];
  while (trees.length < Math.min(TENDED_TREES, WOODS[wood].length)) {
    trees.push(-1);
  }
}

/** What they'll do this season: the places of the trees that they cut, and those where they plant. */
export function tendingOf(id) {
  const wood = woodOfTown(id);
  const share = Math.min(1, growingTown(id).size / FULL_TOWN);
  const cut = treesToCut(wood).slice(0, Math.min(canSpare(wood), Math.round(CUT * share)));
  const free = placesToPlant(wood, "few");
  const planted = free.slice(0, cut.length + Math.round(MORE + (MORE_WHEN_FULL - MORE) * share));
  return { wood, cut, planted };
}

/** As a season ends. Gives back how much sawn wood comes to the palace. */
export function townTendsWood(id) {
  const wood = woodOfTown(id);
  if (!treesAt(wood).length) {
    return 0;
  }
  makeRoom(wood);
  const { cut, planted } = tendingOf(id);
  cutAt(wood, cut);
  plantAt(wood, planted);
  return Math.round(cut.length * FROM_EACH * townSaws(wood) * governorBrings(id) * 10) / 10;
}
