// Which roads go to which mine, what is left of a road that is being torn up, and which of them an enemy could walk along.
import { directRoad, MINE_ROADS, roadOnward } from "../map/mine-road-ids.js";
import { neighboursOf } from "../map/mine-spots.js";
import { allRoads, isFinished, roadOf, roadStore, ROAD_KINDS } from "../roads/roads.js";
import { copperFound } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { isDry, minesNow, roadTo } from "./mines.js";

const isMineRoad = ({ id }) => !!MINE_ROADS[id];
const lengthOfRoad = (id) => MINE_ROADS[id].long ?? 1;

// The road that people use to get to the mine they dig now: `used` is every piece of it.
export const roadFor = (metal) => {
  const used = roadTo(minesNow().at[metal])?.pieces ?? [];
  return { used, there: used.length > 0 };
};
// Whether people walk along it to dig, or nobody has a reason to any more.
export const leadsToWork = (id) =>
  Object.keys(minesNow().at).some((metal) => !isDry(metal) && roadFor(metal).used.includes(id));
export const startsAt = (id, parent) =>
  MINE_ROADS[id]?.on !== undefined && MINE_ROADS[id].on === MINE_ROADS[parent]?.to;

// A road that could be carried on to this place from one that is there already. The shortest, if there are several.
function onwardTo(seam) {
  return neighboursOf(seam)
    .filter((from) => roadTo(from))
    .map((from) => roadOnward(from, seam))
    .sort((one, other) => lengthOfRoad(one) - lengthOfRoad(other))[0];
}
export const goesOnFrom = (metal, seam) => (roadTo(seam) ? undefined : onwardTo(seam));

// The road that the builders would lay to each mine that is being dug, if it has none.
export function roadsWanted() {
  return ["gold", "copper"].flatMap((metal) => {
    const seam = minesNow().at[metal];
    if (!seam || isDry(metal) || (metal === "copper" && !copperFound()) || roadTo(seam)) {
      return [];
    }
    const begun = allRoads().find(
      (road) => !isFinished(road) && MINE_ROADS[road.id]?.to === seam && !road.going,
    );
    return [begun?.id ?? onwardTo(seam) ?? directRoad(seam)];
  });
}

export const stoneBack = (id) =>
  Math.max(1, Math.round((ROAD_KINDS.desert.each.stone * 4 * lengthOfRoad(id)) / 2));
export function tearUp(id) {
  roadOf(id).going = 1;
  if (roadStore().now === id) {
    roadStore().now = null;
  }
}
// As the season ends. Returns the roads that are gone.
export function roadsGo() {
  const gone = allRoads().filter((road) => road.going);
  if (gone.length) {
    state.roads.list = state.roads.list.filter((road) => !road.going);
    gone.forEach(({ id }) => (state.stone += stoneBack(id)));
  }
  return gone;
}

const OPEN = 0.4; // how clear of sand it must be
// Roads that come out at the river, and that somebody could walk down without dying of thirst.
export const waysIn = () =>
  allRoads().filter(
    (road) =>
      isMineRoad(road) &&
      isFinished(road) &&
      !road.going &&
      road.sand < 1 - OPEN &&
      MINE_ROADS[road.id].on === undefined,
  );
