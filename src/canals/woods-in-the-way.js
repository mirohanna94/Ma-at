// The acacias that stand where a canal will run. The builders cut every one of them down before anybody digs, the wood goes
// into the store, and no tree comes up again where the water is.
import { roadPieces } from "../map/road-lines.js";
import { WOODS } from "../map/wood-spots.js";
import { roadBeingLaid, ROADS, roadOf } from "../roads/roads.js";
import { GROWN, treesAt, woods } from "../rules/acacia.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";

const ROOM = 1.45; // between the middle of the canal and a tree, so that its banks are clear too
const NOTHING = -1; // bare ground

const known = {};
/** Every place for a tree in the way of a canal, in the order in which the builders come to it. */
export function placesInTheWay(id) {
  return (known[id] ??= Object.entries(WOODS)
    .flatMap(([city, spots]) =>
      spots.map(({ x, z }, place) => {
        const far = roadPieces(id).map((piece) => Math.hypot(piece.x - x, piece.z - z));
        const nearest = Math.min(...far);
        return { wood: isNaN(city) ? city : +city, place, x, z, nearest, along: far.indexOf(nearest) };
      }),
    )
    .filter(({ nearest }) => nearest < ROOM)
    .sort((one, other) => one.along - other.along));
}

/** Whether a tree could never grow here, because a canal has been begun. */
export const isUnderCanal = (wood, place) =>
  !!state.roads &&
  Object.keys(ROADS).some(
    (id) =>
      ROADS[id].kind === "canal" &&
      roadOf(id) &&
      placesInTheWay(id).some((spot) => spot.wood === wood && spot.place === place),
  );

/** The trees that still stand there. */
export const treesInTheWay = (id) =>
  ROADS[id].kind === "canal" ? placesInTheWay(id).filter(({ wood, place }) => treesAt(wood)[place] > 0) : [];

/** How much of a season's work the cutting takes, from 0 to 1. The digging only begins after that. */
export function cuttingTakes(id) {
  const { length } = treesInTheWay(id);
  return length ? Math.min(0.75, 0.2 + length / 24) : 0;
}

/** Cuts them all down, with their roots, and returns how much wood goes into the store. Young ones are only good for baskets. */
export function cutTheWay(id) {
  const trees = treesInTheWay(id);
  const wood = trees.filter(({ wood: city, place }) => treesAt(city)[place] >= GROWN).length;
  if (trees.length) {
    const { trees: all } = woods();
    trees.forEach(({ wood: city, place }) => (all[city][place] = NOTHING));
    // Old stumps go as well.
    placesInTheWay(id).forEach(({ wood: city, place }) => {
      if (all[city]) {
        all[city][place] = NOTHING;
      }
    });
    state.acacia = Math.round(((state.acacia || 0) + wood) * 10) / 10;
  }
  return { trees: trees.length, wood };
}

/** The trees that are down when this share of the season's work is done, and those that still stand. */
export function cutSoFar(share) {
  const road = roadBeingLaid();
  const trees = road ? treesInTheWay(road.id) : [];
  const down = trees.length ? Math.floor(trees.length * clamp(share / cuttingTakes(road.id), 0, 1)) : 0;
  return { down: trees.slice(0, down), standing: trees.slice(down) };
}
