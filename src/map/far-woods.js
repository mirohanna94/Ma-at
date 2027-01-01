// The woods in dry valleys that are far enough from everything to live by themselves: where a road to each could run, from the
// edge of the farms, and where its town would stand at the end of that road. Only these woods come up by chance. The trees stand
// where src/map/wood-spots.js puts them, and the names count along its list of valleys.
import { alongTrack } from "./desert-spots.js";

export const FAR_WOODS = {
  valley2: {
    town: [34.5, -21.3],
    road: [
      [30.5, -14.4],
      [31.3, -16.4],
      [33.3, -17.6],
      [34.5, -18.4],
    ],
  },
  valley3: {
    town: [95.1, -15.5],
    road: [
      [95.1, -2.8],
      [95.4, -6.6],
      [94.8, -9.6],
      [95.1, -12.6],
    ],
  },
  valley4: {
    town: [17.9, 21.2],
    road: [
      [13.9, 15.3],
      [14.3, 17.3],
      [14.3, 21.3],
      [15.1, 23.3],
      [17.1, 24.9],
      [17.9, 24.1],
    ],
  },
  valley6: {
    town: [84.1, -21.7],
    road: [
      [85.9, -15.2],
      [84.7, -17.2],
      [84.1, -18.8],
    ],
  },
  valley9: {
    town: [52, -27.3],
    road: [
      [54.8, -20.4],
      [54.4, -22],
      [52.6, -23.4],
      [52, -24.4],
    ],
  },
  valley10: {
    town: [70, -25.9],
    road: [
      [72.9, -15.4],
      [72.7, -17.5],
      [72.4, -19.5],
      [71.4, -21.5],
      [70, -23],
    ],
  },
  valley11: {
    town: [89.5, -31.8],
    road: [
      [85.5, -15.7],
      [87.3, -19.7],
      [89.1, -21.7],
      [89.5, -25.7],
      [89.5, -28.9],
    ],
  },
  valley12: {
    town: [98, -24.9],
    road: [
      [99.6, -3.6],
      [98.8, -7.6],
      [98.8, -13.6],
      [98.4, -17.6],
      [98, -22],
    ],
  },
  valley13: {
    town: [33.5, -33.5],
    road: [
      [31.2, -14.8],
      [31.2, -20],
      [32, -23],
      [33.5, -26.2],
      [33.5, -30.6],
    ],
  },
};
export const FAR_WOOD_IDS = Object.keys(FAR_WOODS);

const USUAL = 12; // the length of a road that takes as long as roads of this kind usually do
export const woodRoad = (wood) => "wood:" + wood;
export const WOOD_ROAD_LINES = Object.fromEntries(
  FAR_WOOD_IDS.map((wood) => [woodRoad(wood), FAR_WOODS[wood].road]),
);
/** The roads that could be laid to them, as src/roads/roads.js wants to know them. `wood` is where each goes. */
export const WOOD_ROADS = Object.fromEntries(
  FAR_WOOD_IDS.map((wood) => {
    const line = FAR_WOODS[wood].road;
    const long = line
      .slice(1)
      .reduce((sum, [x, z], i) => sum + Math.hypot(x - line[i][0], z - line[i][1]), 0);
    return [
      woodRoad(wood),
      { kind: "wood", wood, long: Math.max(0.5, Math.round((long / USUAL) * 100) / 100) },
    ];
  }),
);

const steps = Object.values(WOOD_ROAD_LINES).flatMap((line) => alongTrack(line, 0.6));
export const farFromWoodRoads = (x, z) =>
  Math.min(...steps.map((step) => Math.hypot(step.x - x, step.z - z)));
/** Where nobody may plant, because the houses or the road have to stand there. */
export const keptForTowns = (x, z) =>
  Object.values(FAR_WOODS).some(({ town }) => Math.hypot((x - town[0]) / 1.12, z - town[1]) < 4) ||
  farFromWoodRoads(x, z) < 0.95;
