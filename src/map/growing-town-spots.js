// Where the towns stand that grow out of what the pharaoh does (src/growing-towns/): beside a city, on a canal, at a mine, on a
// soldiers' road and at the end of it. Worked out so that they keep clear of the river land, the roads, the woods and the hills.
import { MINE_HILLS } from "./desert-spots.js";
import { riverZ } from "./geography.js";
import { freeLand, unevenness } from "./land-spots.js";
import { SEAMS } from "./mine-spots.js";
import { fieldEdge } from "./river-shape.js";
import { roadMayPass } from "./road-lines.js";
import { isDry } from "./waters.js";

// x, z, and how far the houses reach. A town beside a city stays small.
const FAR = 2.9;
const NEAR = 2.6;
const PLACES = {
  "helper:0": [-9.8, 13.3, NEAR],
  "helper:1": [18.2, -8.5, NEAR],
  "helper:2": [34.9, -12.7, NEAR],
  "helper:3": [44.1, -21.5, NEAR],
  "helper:4": [65.3, 18.7, NEAR],
  "helper:5": [-19.1, -16, NEAR],
  "helper:6": [60.7, -10.9, NEAR],
  "helper:7": [76.9, -10, NEAR],
  "helper:8": [82.2, -13.6, NEAR],
  "canal:arm": [44.8, -14.8, NEAR],
  "canal:edfu": [67.7, -19.1, NEAR],
  "canal:memphis": [6.3, 17.2, NEAR],
  "canal:wadi": [-1.1, 25.9, FAR],
  "canal:sais": [-15.7, -33.9, FAR],
  "canal:fayum": [19.9, -32.4, FAR],
  "mine:first": [41.6, 29.2, FAR],
  "mine:copper": [22, 27.1, FAR],
  "mine:west": [32.9, 30, FAR],
  "mine:near": [57.9, 33.7, FAR],
  "mine:thebes": [65.5, 32.8, FAR],
  "mine:south": [72.5, 33.6, FAR],
  "mine:hills": [88.5, 34, FAR],
  "mine:kush": [97.5, 31.5, FAR],
  "mine:far": [106.5, 28, FAR],
  "stop:libya": [-1.5, -27.4, FAR],
  "stop:coast": [-6.3, 28.9, FAR],
  "stop:kush": [88.1, 13.7, FAR],
  "fort:libya": [-3.1, -42.8, FAR],
  "fort:coast": [-12.9, 42.5, FAR],
  "fort:kush": [105, 8.9, FAR],
};
// The middle is kept for what the town is known by, and the street before it stays open.
const MIDDLE = { wide: 0.95, deep: 0.8 };

const hills = Object.values(SEAMS).flatMap((seam) =>
  MINE_HILLS.map(([along, away, wide]) => ({ x: seam.x + along, z: seam.z + away, wide: wide * 1.2 + 0.3 })),
);
const free = (x, z, atMine) =>
  isDry(x, z, 0.4) &&
  Math.abs(z - riverZ(x)) > fieldEdge(x) + 1 &&
  !roadMayPass(x, z, 0.6) &&
  (atMine ? !hills.some((hill) => Math.hypot(hill.x - x, hill.z - z) < hill.wide) : freeLand(x, z, 0.3));

function housesAround(middleX, middleZ, reach, atMine) {
  const houses = [];
  for (let column = -5; column <= 5; column++) {
    for (let row = -5; row <= 5; row++) {
      const x = middleX + column * 0.7 + Math.trunc(column / 2) * 0.16;
      const z = middleZ + row * 0.66 + Math.trunc(row / 2) * 0.14;
      const far = Math.hypot((x - middleX) / 1.12, z - middleZ) + unevenness(x, z) * 0.7;
      const inMiddle = Math.abs(x - middleX) < MIDDLE.wide && Math.abs(z - middleZ) < MIDDLE.deep;
      const inStreet = z > middleZ && Math.abs(x - middleX) < 0.6;
      if (far < reach && !inMiddle && !inStreet && free(x, z, atMine)) {
        houses.push({ x, z, far, chance: unevenness(z, x) });
      }
    }
  }
  return houses.sort((one, other) => one.far - other.far);
}

/** By the town's id: { x, z, side, houses }, with the houses in the order in which they are built. */
export const GROWING_SPOTS = Object.fromEntries(
  Object.entries(PLACES).map(([id, [x, z, reach]]) => [
    id,
    { x, z, side: z > riverZ(x) ? 1 : -1, houses: housesAround(x, z, reach, id.startsWith("mine:")) },
  ]),
);
export const GROWING_IDS = Object.keys(GROWING_SPOTS);

export function insideGrowingTown(id, size, x, z) {
  const spot = GROWING_SPOTS[id];
  const last = spot.houses[Math.min(Math.ceil(size), spot.houses.length) - 1];
  return Math.hypot(x - spot.x, z - spot.z) < Math.max(1.5, last ? last.far : 0) + 0.7;
}
