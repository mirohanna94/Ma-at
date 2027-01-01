// Where the towns stand that grow out of what the pharaoh does (src/growing-towns/): beside a city, on a canal, at a mine, beside
// a wood, on a soldiers' road and at the end of it. Worked out so that they keep clear of the river land, the roads, the woods and the hills.
import { MINE_HILLS } from "./desert-spots.js";
import { farFromCanals } from "./canal-lines.js";
import { riverZ } from "./geography.js";
import { freeLand, unevenness } from "./land-spots.js";
import { FAR_WOOD_IDS, FAR_WOODS, farFromWoodRoads } from "./far-woods.js";
import { SEAMS } from "./mine-spots.js";
import { fieldEdge } from "./river-shape.js";
import { roadMayPass } from "./road-lines.js";
import { isDry, outInRedSea } from "./waters.js";
import { WOODS } from "./wood-spots.js";

// x, z, and how far the houses reach. A town beside a city stays small.
const FAR = 3.15;
const NEAR = 2.6;
const BESIDE_TREES = 3.45;
// Where a pool can be dug for a town that isn't on a canal, counted from the middle of it: on level ground beside the houses.
const POOLS = {
  "mine:first": [-4.3, -1.1],
  "mine:copper": [-3.8, 2.2],
  "mine:west": [4, 3],
  "mine:near": [-5.4, 1.4],
  "mine:thebes": [5.4, 1.4],
  "mine:south": [-3.3, 3.3],
  "mine:hills": [-4.6, 1.5],
  "mine:kush": [0, 4.6],
  "mine:far": [4.6, 1.5],
  "stop:libya": [4.8, -1],
  "stop:coast": [-1, 4.6],
  "stop:kush": [-1, 4.6],
  "fort:libya": [1, 4.6],
  "fort:coast": [1, 4.6],
  "fort:kush": [4.6, 1.5],
};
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
  "mine:near": [47.3, 32.1, 3.45],
  "mine:thebes": [66.8, 31.8, 3.5],
  "mine:south": [80, 32.2, FAR],
  "mine:hills": [88.5, 34, FAR],
  "mine:kush": [97.5, 31.5, FAR],
  "mine:far": [106.5, 28, FAR],
  "stop:libya": [-1.5, -27.4, FAR],
  "stop:coast": [-6.3, 28.9, FAR],
  "stop:kush": [88.1, 13.7, FAR],
  "fort:libya": [-3.1, -42.8, FAR],
  "fort:coast": [-12.9, 42.5, FAR],
  "fort:kush": [105, 8.9, FAR],
  ...Object.fromEntries(
    Object.entries(FAR_WOODS).map(([wood, { town }]) => ["wood:" + wood, [...town, BESIDE_TREES]]),
  ),
};
// The middle is kept for what the town is known by, and the street before it stays open.
const MIDDLE = { wide: 0.95, deep: 0.8 };
// A far town keeps ground beside the hall for the temple that its people build, with room to pray in front of it.
const TEMPLE = { away: 1.72, wide: 0.98, back: 1.35, front: 1.5 };

const FROM_THE_SEA = 0.9;

const farTrees = FAR_WOOD_IDS.flatMap((wood) => WOODS[wood]);

const hills = Object.values(SEAMS).flatMap((seam) =>
  MINE_HILLS.map(([along, away, wide]) => ({ x: seam.x + along, z: seam.z + away, wide: wide * 1.2 + 0.3 })),
);
const free = (x, z, atMine) =>
  isDry(x, z, 0.4) &&
  outInRedSea(x, z) < -FROM_THE_SEA &&
  Math.abs(z - riverZ(x)) > fieldEdge(x) + 1 &&
  !roadMayPass(x, z, 0.6) &&
  farFromWoodRoads(x, z) > 0.6 &&
  !farTrees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 0.85) &&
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

// On whichever side of the hall the ground is free, and where it takes the least room from the houses.
function besideTemple(spot, atMine) {
  const isFree = ({ x, z }) =>
    [-0.65, 0, 0.65].every((along) =>
      [-1.2, -0.4, 0.4, 1.2].every((away) => free(x + along, z + away, atMine)),
    );
  const [one, other] = [-1, 1].map((side) => {
    const temple = { x: spot.x + side * TEMPLE.away, z: spot.z, side };
    const houses = spot.houses.filter(
      ({ x, z }) =>
        Math.abs(x - temple.x) > TEMPLE.wide || z < temple.z - TEMPLE.back || z > temple.z + TEMPLE.front,
    );
    return { ...spot, temple, houses };
  });
  const worth = ({ temple, houses }) => houses.length + (isFree(temple) ? 100 : 0);
  return worth(other) > worth(one) ? other : one;
}

// How far in front of the hall the street ends, and how far people go to either side there: never into a canal or a house.
const [FURTHEST_FRONT, NEAREST_FRONT] = [2.85, 1.2];
const [WIDE_FRONT, NARROW_FRONT] = [1.5, 0.3];
const FROM_WATER = 0.55;
function frontOf({ x, z, houses }) {
  for (let front = FURTHEST_FRONT; front > NEAREST_FRONT; front -= 0.15) {
    for (const wide of [WIDE_FRONT, NARROW_FRONT]) {
      const dry = [-1, -0.5, 0, 0.5, 1].every((along) =>
        [0, 0.45].every(
          (on) =>
            farFromCanals(x + along * wide, z + front + on) > FROM_WATER &&
            outInRedSea(x + along * wide, z + front + on) < -FROM_THE_SEA / 2,
        ),
      );
      const open =
        wide === NARROW_FRONT ||
        front === FURTHEST_FRONT ||
        !houses.some((plot) => Math.abs(plot.x - x) < wide + 0.4 && plot.z > z + front - 0.45);
      if (dry && open) {
        return { front, wide };
      }
    }
  }
  return { front: NEAREST_FRONT, wide: NARROW_FRONT };
}

/** By the town's id: { x, z, side, houses, temple, front, wide, pool }, with the houses in the order in which they are built. Only a town far from any
 * city has room for a temple. */
export const GROWING_SPOTS = Object.fromEntries(
  Object.entries(PLACES).map(([id, [x, z, reach]]) => {
    const atMine = id.startsWith("mine:");
    const houses = housesAround(x, z, reach, atMine);
    const spot = { x, z, side: z > riverZ(x) ? 1 : -1, houses };
    const whole = reach >= FAR ? besideTemple(spot, atMine) : spot;
    const pool = POOLS[id] && { x: x + POOLS[id][0], z: z + POOLS[id][1] };
    return [id, { ...whole, ...frontOf(whole), pool }];
  }),
);
export const GROWING_IDS = Object.keys(GROWING_SPOTS);

export function insideGrowingTown(id, size, x, z) {
  const spot = GROWING_SPOTS[id];
  const last = spot.houses[Math.min(Math.ceil(size), spot.houses.length) - 1];
  return Math.hypot(x - spot.x, z - spot.z) < Math.max(1.5, last ? last.far : 0) + 0.7;
}
