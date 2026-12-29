// The roads that could be laid to a mine: straight from the river, or carried on from another mine. Each has a name of its own,
// so that its line never changes. "mine" is the road to the first gold mine, as saved games have it.
import { lengthOf, neighboursOf, SEAM_IDS, SEAMS, wayBetween } from "./mine-spots.js";

const usual = lengthOf(SEAMS.first.track);
const long = (way) => Math.max(0.35, Math.round((lengthOf(way) / usual) * 100) / 100);

export const directRoad = (seam) => (seam === "first" ? "mine" : "way:" + seam);
export const roadOnward = (from, to) => `on:${from}:${to}`;

export const MINE_ROADS = { mine: { kind: "desert", to: "first" } };
export const MINE_ROAD_LINES = {};
for (const id of SEAM_IDS) {
  if (id !== "first") {
    MINE_ROADS[directRoad(id)] = { kind: "desert", to: id, long: long(SEAMS[id].track) };
    MINE_ROAD_LINES[directRoad(id)] = [...SEAMS[id].track].reverse();
  }
  for (const next of neighboursOf(id)) {
    const way = wayBetween(id, next);
    MINE_ROADS[roadOnward(id, next)] = { kind: "desert", to: next, on: id, long: long(way) };
    MINE_ROAD_LINES[roadOnward(id, next)] = way;
  }
}
