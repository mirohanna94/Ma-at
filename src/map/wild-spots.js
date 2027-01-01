// Where each kind of wild animal lives. Birds that wade or swim are at the water, ibexes on the stony hills of the east,
// ostriches out on the open sand, and jackals near the graves. Everybody keeps clear of people's farms, tracks and towns.
import { farFromTownCanals } from "./canal-lines.js";
import { alongTrack, COPPER_TRACK, DESERT_PLACES, MINE_TRACK, wayToFields } from "./desert-spots.js";
import { GIZA_SHIFT, riverZ } from "./geography.js";
import { farFromWoodRoads } from "./far-woods.js";
import { easternHills } from "./heights.js";
import { NUBIAN_PLACES, RAPIDS } from "./foreign-lands.js";
import { FARM_SPOTS, freeLand, unevenness } from "./land-spots.js";
import { atLanding, BANK_SPOTS, CAMPS, PASTURES, YARDS } from "./river-life-spots.js";
import { fieldEdge } from "./river-shape.js";
import { GROWING_SPOTS } from "./growing-town-spots.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { ARMS, coastAt, FAYUM_LAKE, HIPPO_POOL, isDry, outInRedSea } from "./waters.js";
import { WOODS } from "./wood-spots.js";
import { TAU } from "../lib/maths.js";

// ---- Along the river ----

const FROM = -19;
const TO = 148;
const EGYPT_ENDS = 104;
const FROM_PEOPLE = 1.15;
const CROCODILE_ROOM = 1.75; // they lie down only where nobody comes to the water

const abroad = Object.values(NUBIAN_PLACES).filter(({ z }) => Number.isFinite(z));
const nearAbroad = (x) =>
  RAPIDS.some((rapid) => Math.abs(rapid - x) < 2.2) || abroad.some((place) => Math.abs(place.x - x) < 3.4);

// How far it is to the nearest place where people wash, fetch water or fish.
const toPeople = (x, side) =>
  Math.min(...BANK_SPOTS.filter((spot) => spot.side === side).map((spot) => Math.abs(spot.x - x)));

function whoLivesAt(x, side, chance) {
  if (x > 20 && chance < (x > 78 ? 0.5 : 0.38) && toPeople(x, side) > CROCODILE_ROOM) {
    return "crocodile";
  }
  const other = unevenness(x * 2.3, side * 5);
  return other < 0.36 ? "heron" : other < 0.68 ? "geese" : other < 0.82 ? "kingfisher" : "ibis";
}

// { x, side, kind, chance }
export const BANK_ANIMALS = [];
for (const side of [-1, 1]) {
  let last = -Infinity;
  for (let x = FROM; x < TO; x += 0.25) {
    const chance = unevenness(x, side * 9);
    const apart = x > EGYPT_ENDS ? 5.5 : 2.2 + chance * 1.6;
    if (x - last < apart || atLanding(x, side, 0.8) || toPeople(x, side) < FROM_PEOPLE || nearAbroad(x)) {
      continue;
    }
    BANK_ANIMALS.push({ x, side, chance, kind: whoLivesAt(x, side, unevenness(side, x)) });
    last = x;
  }
}

// The wild hippos far up the river, where few people live.
export const RIVER_HIPPOS = [112.5, 128].map((x, i) => ({ x, side: i % 2 ? 1 : -1 }));

// ---- The pool near Thebes ----

// How far along the river and across from the middle of the pool, where it looks, and how big it is. The first is the big
// one. The second is a mother, and the last is her calf. They lie so that they never touch as they move about.
export const HIPPO_HERD = [
  [0.58, -0.28, 0.15, 0.94],
  [-0.75, 0.28, 2.77, 0.72],
  [-0.34, -0.49, 2.96, 0.74],
  [0.93, 0.19, 3.26, 0.7],
  [0.06, 0.32, 0.24, 0.68],
  [-0.25, -0.04, 3.1, 0.38],
].map(([along, across, looks, size], number) => {
  const x = HIPPO_POOL.x + along;
  const level = HIPPO_POOL.z + riverZ(x) - riverZ(HIPPO_POOL.x);
  // At planting two of them come out to graze, one on each side of the pool.
  const out = { 1: [-2.15, -0.2], 3: [2.05, 0.1] }[number];
  const bank = out && { x: HIPPO_POOL.x + out[0], z: level + out[1] };
  return { home: [x, level + across, looks], size, bank };
});

// Where a hippo floats: x, z and where it looks. Each time it has been under, it comes up a little further on.
export const hippoPlace = ([x, z, looks], number, dive) => [
  x + (unevenness(dive, number) - 0.5) * 0.16,
  z + (unevenness(number, dive) - 0.5) * 0.09,
  looks + (unevenness(dive + 0.3, number) - 0.5) * 0.36,
];

// ---- The still waters: the arms of the Delta, and the lake of the Fayum ----

export const DUCK_WATERS = [];
for (const { line } of ARMS) {
  let walked = 4;
  for (let i = 1; i < line.length - 1; i++) {
    const [x, z] = line[i];
    walked += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    if (walked > 6 && x > coastAt(z) + 2) {
      const [nextX, nextZ] = line[i + 1];
      const length = Math.hypot(nextX - x, nextZ - z);
      DUCK_WATERS.push({
        x,
        z,
        alongX: (nextX - x) / length,
        alongZ: (nextZ - z) / length,
        reach: 0.8,
        wide: 0.16,
      });
      walked = 0;
    }
  }
}
const onLake = (turn, out) => ({
  x: FAYUM_LAKE.x + Math.cos(turn) * FAYUM_LAKE.wide * out,
  z: FAYUM_LAKE.z + Math.sin(turn) * FAYUM_LAKE.deep * out,
});
for (const [turn, out] of [
  [0.5, 0.55],
  [2.2, 0.5],
  [5.2, 0.6],
]) {
  DUCK_WATERS.push({ ...onLake(turn, out), alongX: 1, alongZ: 0, reach: 0.9, wide: 0.4, lake: true });
}

// A line of pelicans goes round the lake, and round the mouths of the river.
export const PELICAN_WATERS = [
  { x: FAYUM_LAKE.x, z: FAYUM_LAKE.z, wide: FAYUM_LAKE.wide * 0.6, deep: FAYUM_LAKE.deep * 0.5, lake: true },
  { x: coastAt(6) - 2.6, z: 6, wide: 1.3, deep: 3.2 },
  { x: coastAt(-10) - 2.4, z: -10, wide: 1.2, deep: 2.8 },
];

// Flamingos stand in the shallows of the coast, and at the western end of the lake.
export const FLAMINGO_WATERS = [
  { z: 12.5, many: 15 },
  { z: 23, many: 13 },
  { z: -12.6, many: 12 },
]
  .map(({ z, many }) => ({
    birds: Array.from({ length: many }, (_, i) => {
      const at = z + (unevenness(i, z) - 0.5) * 3.4;
      return { x: coastAt(at) - 0.75 - unevenness(z, i) * 0.85, z: at };
    }),
  }))
  .concat({
    lake: true,
    birds: Array.from({ length: 12 }, (_, i) =>
      onLake(2.75 + (unevenness(i, 4) - 0.5) * 0.9, 0.86 + unevenness(4, i) * 0.07),
    ),
  });

// Crocodiles on the shore of the lake, whose god is a crocodile.
export const LAKE_CROCODILES = [4.1, 4.75, 0.95].map((turn) => ({ ...onLake(turn, 1.08), turn }));

// ---- The desert ----

const tracks = [MINE_TRACK, COPPER_TRACK, ...DESERT_PLACES.map((place) => wayToFields(place))].flatMap(
  (track) => alongTrack(track, 0.8),
);
const lived = [
  [Object.values(FARM_SPOTS).flat(), 2.2],
  [Object.values(WOODS).flat(), 1.8],
  [Object.values(SETTLEMENT_SPOTS), 5],
  [Object.values(GROWING_SPOTS), 3.3],
  [DESERT_PLACES, 5.4],
  [CAMPS, 4.6],
  [PASTURES, 2.8],
  [YARDS, 3],
  [tracks, 2.2],
];
const besideGiza = (x, z) => Math.abs(x + 7 - GIZA_SHIFT) < 11 && z < riverZ(x) && z > -27;
// How much higher the hills are on one side of a herd than on the other. Only ibexes climb.
const LEVEL = 0.35;
const steepness = (x, z) => {
  const around = [0, 1, 2, 3, 4, 5].map((i) =>
    easternHills(x + Math.cos((i / 6) * TAU) * 1.8, z + Math.sin((i / 6) * TAU) * 1.8),
  );
  return Math.max(...around) - Math.min(...around);
};
const isWild = (x, z) =>
  freeLand(x, z, 2) &&
  isDry(x, z, 2) &&
  outInRedSea(x, z) < -3 &&
  x > coastAt(z) + 5 &&
  !besideGiza(x, z) &&
  Math.abs(z - riverZ(x)) > fieldEdge(x) + 8 &&
  farFromTownCanals(x, z) > 2.8 &&
  farFromWoodRoads(x, z) > 1.6 &&
  lived.every(([things, room]) => things.every((thing) => Math.hypot(thing.x - x, thing.z - z) > room));

const taken = [];
// The nearest wild ground to where they would like to be, away from the other herds.
function wildNear([x, z], steepest) {
  for (let n = 0; n < 900; n++) {
    const far = 0.3 * Math.sqrt(n);
    const spot = { x: x + Math.cos(n * 2.4) * far, z: z + Math.sin(n * 2.4) * far };
    const alone = taken.every((other) => Math.hypot(other.x - spot.x, other.z - spot.z) > 5);
    if (alone && isWild(spot.x, spot.z) && steepness(spot.x, spot.z) < steepest) {
      taken.push(spot);
      return { ...spot, chance: unevenness(spot.x, spot.z) };
    }
  }
  return null;
}
const herds = (wanted, steepest = LEVEL) => wanted.map((place) => wildNear(place, steepest)).filter(Boolean);

export const IBEXES = herds(
  [
    [29, 26],
    [55, 25],
    [76, 27],
    [66, 28],
    [90, 27],
    [39, 23],
  ],
  1.1,
);
export const OSTRICHES = herds([
  [36, -29],
  [75, -21],
  [4, -37],
  [93, -18],
  [57, -34],
  [110, 14],
]);
export const LIONS = herds([
  [101, 17],
  [88, -27],
]);
export const JACKALS = herds([
  [57, -15],
  [74, -14],
  [9, -23],
  [30, 17],
  [44, -14],
  [96, -13],
]);
export const GAZELLES = herds([
  [21, -31],
  [68, -20],
  [84, -21],
  [42, -21],
  [100, -22],
  [14, 18],
  [118, -14],
]);

export const HYENAS = herds([
  [50, -27],
  [83, 21],
  [12, -40],
]);
export const FOXES = herds([
  [28, -15],
  [64, -15],
  [86, 14],
  [48, 16],
  [108, -20],
  [68, -30],
]);
export const HARES = herds([
  [34, 16],
  [54, -16],
  [80, 15],
  [90, -15],
  [16, 26],
  [70, 17],
]);

// ---- Tame animals with ground of their own, just beyond the farms ----

const crowded = [
  [Object.values(FARM_SPOTS).flat(), 2],
  [Object.values(WOODS).flat(), 1.7],
  [Object.values(SETTLEMENT_SPOTS), 4.6],
  [Object.values(GROWING_SPOTS), 3.8],
  [DESERT_PLACES, 4.6],
  [CAMPS, 3.3],
  [PASTURES, 2.6],
  [YARDS, 2.7],
  [tracks, 1.7],
];
const KEPT = ["sheep", "pigs", "horses"];
// { x, z, side, kind, chance }
export const HERD_GROUNDS = [];
// The land near the river is so full that some of them only find ground farther out.
const OUT = 10;
const FARTHER_OUT = 18;
const MOST_HERDS = 5;
for (let n = 0; n < 3424; n++) {
  const side = n % 2 ? 1 : -1;
  const x = -17 + ((n * 37) % 214) * 0.5;
  const z = riverZ(x) + side * (fieldEdge(x) + 4 + unevenness(n, side) * (n < 1712 ? OUT : FARTHER_OUT));
  const free =
    freeLand(x, z, 1.5) &&
    isDry(x, z, 1.4) &&
    !besideGiza(x, z) &&
    farFromTownCanals(x, z) > 2.7 &&
    crowded.every(([things, room]) => things.every((thing) => Math.hypot(thing.x - x, thing.z - z) > room)) &&
    HERD_GROUNDS.every((other) => Math.hypot(other.x - x, other.z - z) > 7) &&
    // Gazelles run up and down beside the camps.
    CAMPS.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 4.4) &&
    taken.every((other) => Math.hypot(other.x - x, other.z - z) > 4.5);
  if (free && HERD_GROUNDS.length < MOST_HERDS) {
    HERD_GROUNDS.push({ x, z, side, kind: KEPT[HERD_GROUNDS.length % 3], chance: unevenness(z, x) });
  }
}

// Where vultures turn over the cliffs behind Nekheb, the town of the vulture goddess.
const { x: nekhebX, z: nekhebZ } = SETTLEMENT_SPOTS.nekheb;
export const VULTURE_CLIFF = { x: nekhebX + 0.5, z: nekhebZ + 5 };
