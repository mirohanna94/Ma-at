// The four woods of acacia, outside cities at the edge of the farms, and beside each a piece of ground where a grove can be
// planted in rows. Beside the river near each of them is where a big flood can bring up more, and further out there are dry
// valleys where trees may come up by themselves one day. This says where each tree stands. The trees nearest the city come first, because they're the first to be cut.
import {
  alongTrack,
  COPPER_TRACK,
  DESERT_PLACES,
  MINE_HILLS,
  MINE_TRACK,
  wayToFields,
} from "./desert-spots.js";
import {
  beforeIsland,
  besideIsland,
  CITY_SPOTS,
  EAST_EDGE,
  FIRST_CITY_SPOTS,
  fromRiver,
  riverZ,
  VIEW_MIN_X,
  WIDER,
  workSpot,
} from "./geography.js";
import {
  FIRST_DITCH_SPOTS,
  FIRST_FARM_SPOTS,
  freePlain,
  PLAIN_DITCHES,
  PLAIN_FARMS,
  unevenness,
  wasFreePlain,
} from "./land-spots.js";
import { plainFieldEdge as fieldEdge } from "./river-shape.js";
import { FAR_WOOD_IDS, keptForTowns } from "./far-woods.js";
import { DITCHES_MINDED, SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { isDry, toDryLand } from "./waters.js";

export const WILD_TREES = 48; // as many as a wood can ever have. Each stands for about ten real ones.
export const AT_THE_START = 32; // the rest is bare ground on the far side, for the wood to spread into
export const GROVE_TREES = 12;
export const BANK_TREES = 8;
export const VALLEY_TREES = 12;
export const TENDED_TREES = 40; // as many as a valley can have once a town lives there and plants them
// Bubastis, Herakleopolis, Abydos and Edfu. Saved games keep the trees by city and number, so a wood can be added here, but
// its trees mustn't change places.
export const WOOD_CITIES = [0, 2, 6, 7];

// No more farms than these are ever opened (MOST_FARMS in src/rules/land.js), so the other places for them are free.
export const FARMS_MINDED = { delta: 60, middle: 32, thebes: 40 };

const APART = 0.95;
const ROWS = 14;
const NEAREST = 2.4; // beyond the fields
const CITY_ROOM = 4.9; // for the houses outside the walls
const GROVE_COLUMNS = 4;
const GROVE_APART = 1.1;

const farms = Object.entries(FARMS_MINDED).flatMap(([field, most]) => FIRST_FARM_SPOTS[field].slice(0, most));
const ditches = FIRST_DITCH_SPOTS.slice(0, DITCHES_MINDED);
const tracks = [
  MINE_TRACK,
  COPPER_TRACK,
  ...DESERT_PLACES.map((place) => wayToFields(place, undefined, fieldEdge)),
].flatMap((track) => alongTrack(track, 0.6));
// Shedet has moved out into the Fayum since the woods were laid out around the towns.
const FIRST_TOWNS = Object.values({
  ...SETTLEMENT_SPOTS,
  crocodilopolis: { x: 27.6, z: -8.89882467231501 - WIDER },
}).map(({ x, z }) => ({ x, z: beforeIsland(x, z) }));
const clearOf = (things, x, z, far) => things.every((thing) => Math.hypot(thing.x - x, thing.z - z) > far);
const isFree = (x, z, side, farmRoom = 1.3) =>
  x > VIEW_MIN_X &&
  x < EAST_EDGE &&
  wasFreePlain(x, z, 0.4) &&
  clearOf(farms, x, z, farmRoom) &&
  clearOf(tracks, x, z, 0.8) &&
  clearOf(FIRST_TOWNS, x, z, 4.4) &&
  clearOf(DESERT_PLACES, x, z, 4.6) &&
  ditches.every((ditch) => ditch.side !== side || Math.abs(ditch.x - x) > 0.9);

const middleOf = ({ x, s }) => ({ x, z: riverZ(x) + s * (fieldEdge(x) + 2.6) });
const farFrom = (one, other) => Math.hypot(one.x - other.x, one.z - other.z);

function freeSpots(city) {
  const { x: cityX, s: side } = FIRST_CITY_SPOTS[city];
  const middle = middleOf(FIRST_CITY_SPOTS[city]);
  const spots = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = -12; column <= 12; column++) {
      const x = cityX + (column + (row % 2) / 2) * APART + (unevenness(column, row) - 0.5) * 0.45;
      const away = NEAREST + row * APART + (unevenness(row, column) - 0.5) * 0.45;
      const spot = { x, z: riverZ(x) + side * (fieldEdge(x) + away), side };
      if (isFree(x, spot.z, side) && farFrom(spot, middle) > CITY_ROOM) {
        spots.push(spot);
      }
    }
  }
  return spots;
}

// Rows of trees, in the nearest place where there is room for all of them.
function groveNear(spots, middle) {
  for (const spot of [...spots].sort((one, other) => farFrom(one, middle) - farFrom(other, middle))) {
    const { side } = spot;
    const trees = Array.from({ length: GROVE_TREES }, (_, i) => ({
      x: spot.x + ((i % GROVE_COLUMNS) - (GROVE_COLUMNS - 1) / 2) * GROVE_APART,
      z: spot.z + side * Math.floor(i / GROVE_COLUMNS) * GROVE_APART,
      side,
      grove: true,
    }));
    if (trees.every(({ x, z }) => isFree(x, z, side) && farFrom({ x, z }, middle) > CITY_ROOM)) {
      return trees;
    }
  }
  throw new Error("There's no room for a grove");
}

function woodBeside(city) {
  const middle = middleOf(FIRST_CITY_SPOTS[city]);
  const spots = freeSpots(city);
  const grove = groveNear(spots, middle);
  const heart = grove[5];
  const wild = spots
    .filter((spot) => clearOf(grove, spot.x, spot.z, 1.9))
    .sort((one, other) => farFrom(one, heart) - farFrom(other, heart))
    .slice(0, WILD_TREES)
    .sort((one, other) => farFrom(one, middle) - farFrom(other, middle));
  return [...wild, ...grove];
}

// Along the edge of the fields, on both sides of the river.
function banksNear(city) {
  const cityX = FIRST_CITY_SPOTS[city].x;
  const spots = [];
  for (let i = -48; i <= 48; i++) {
    const x = cityX + i * 0.65 + (unevenness(i, city) - 0.5) * 0.5;
    const side = i % 2 ? 1 : -1;
    const spot = { x, z: riverZ(x) + side * (fieldEdge(x) + 0.2), side };
    if (
      isFree(x, spot.z, side, 0.75) &&
      farFrom(spot, middleOf(FIRST_CITY_SPOTS[city])) > CITY_ROOM &&
      clearOf(spots, x, spot.z, 1.1)
    ) {
      spots.push(spot);
    }
  }
  return spots.sort((one, other) => unevenness(one.x, 1) - unevenness(other.x, 1)).slice(0, BANK_TREES);
}

// For each city its wild trees, then the places in its grove, and then those on the river banks. The dry valleys follow.
export const WOODS = Object.fromEntries(
  WOOD_CITIES.map((city) => [city, [...woodBeside(city), ...banksNear(city)]]),
);

// Low ground between the hills on both sides, clear of farms, tracks and towns: x, side, and how far from the river. In the
// order in which trees come up in them. Later ones are only added at the end, because saved games count along this list.
const VALLEYS = [
  [50, -1, 14.5],
  [71.5, 1, 14.5],
  [26.5, -1, 15.5],
  [89.5, -1, 15],
  [20, 1, 15],
  [59.5, 1, 15],
  [77.5, -1, 15.5],
  [43.5, 1, 15.5],
  [3.5, 1, 14.5],
  [53.5, -1, 30],
  [70, -1, 30],
  [84, -1, 30],
  [98, -1, 28],
  [28, -1, 32],
];

function valleyWood([middleX, side, away]) {
  const z = riverZ(middleX) + side * fromRiver(away);
  return Array.from({ length: VALLEY_TREES }, (_, i) => {
    const turn = i * 2.4;
    const far = 0.75 * Math.sqrt(i);
    return { x: middleX + Math.cos(turn) * far * 1.35, z: z + Math.sin(turn) * far, side };
  });
}
VALLEYS.forEach((valley, i) => (WOODS["valley" + i] = valleyWood(valley)));
// The arms of the river were drawn later, so the trees that stood there have moved to their banks. The trees where Abydos and
// its neighbours, or the farms that made way for them, stand now have moved to the nearest free ground, and so have those that
// would have stood in a cliff.
const farmsNow = Object.entries(FARMS_MINDED).flatMap(([field, most]) => PLAIN_FARMS[field].slice(0, most));
const movedFarms = farmsNow.filter(({ moved }) => moved);
// No tree stands in the rock of the cliffs beside the mines.
const CLIFFS = ["mine", "copper"].map(workSpot).flatMap((mine) =>
  MINE_HILLS.map(([along, away, width]) => ({
    x: mine.x + along,
    z: mine.z + away,
    wide: width * 1.2 + 0.4,
  })),
);
const onACliff = ({ x, z }) => CLIFFS.some((cliff) => Math.hypot(cliff.x - x, cliff.z - z) < cliff.wide);
const inTheWay = ({ x, z }) =>
  onACliff({ x, z }) || (!freePlain(x, z, 0.4) && wasFreePlain(x, z, 0.4)) || !clearOf(movedFarms, x, z, 1.2);
for (const wood in WOODS) {
  WOODS[wood].forEach((tree, i, trees) => {
    if (inTheWay(tree)) {
      const free = [...Array(1200).keys()].map((n) => {
        const far = 0.22 * Math.sqrt(n);
        return { ...tree, x: tree.x + Math.cos(n * 2.4) * far, z: tree.z + Math.sin(n * 2.4) * far };
      });
      const everyOther = Object.values(WOODS)
        .flat()
        .filter((other) => other !== tree);
      trees[i] = free.find(
        ({ x, z, side }) =>
          freePlain(x, z, 0.4) &&
          !onACliff({ x, z }) &&
          isDry(x, z, 0.35) &&
          side * (z - riverZ(x)) > fieldEdge(x) &&
          clearOf(farmsNow, x, z, 1.2) &&
          clearOf(everyOther, x, z, 0.7),
      );
      return;
    }
    if (isDry(tree.x, tree.z, 0.35)) {
      return;
    }
    // The nearest place on the bank where no other tree stands.
    const others = trees.filter((other) => other !== tree);
    const places = [...Array(150).keys()].map((n) => {
      const far = 0.2 * Math.sqrt(n);
      return toDryLand({ ...tree, x: tree.x + Math.cos(n * 2.4) * far, z: tree.z + Math.sin(n * 2.4) * far });
    });
    trees[i] = places.find(({ x, z }) => clearOf(others, x, z, 0.62));
  });
}
// The banks move apart for the island at Elephantine, and the trees with them.
for (const wood in WOODS) {
  WOODS[wood] = WOODS[wood].map((tree) => ({ ...tree, z: besideIsland(tree.x, tree.z) }));
}
// Around the first trees of a valley there is room for those that a town plants there, nearest to the middle first.
for (const wood of FAR_WOOD_IDS) {
  const { x: middleX, z: middleZ, side } = WOODS[wood][0];
  const others = Object.values(WOODS).flat();
  for (let n = 1; WOODS[wood].length < TENDED_TREES && n < 900; n++) {
    const far = 0.34 * Math.sqrt(n);
    const tree = {
      x: middleX + Math.cos(n * 2.4) * far * 1.35,
      z: middleZ + Math.sin(n * 2.4) * far,
      side,
    };
    const { x, z } = tree;
    const isOpen =
      isDry(x, z, 0.35) &&
      freePlain(x, z, 0.3) &&
      !onACliff(tree) &&
      side * (z - riverZ(x)) > fieldEdge(x) + 1 &&
      !keptForTowns(x, z) &&
      clearOf(farmsNow, x, z, 1.2) &&
      clearOf(tracks, x, z, 0.6) &&
      clearOf(FIRST_TOWNS, x, z, 3.4) &&
      clearOf(DESERT_PLACES, x, z, 3.4) &&
      clearOf(others, x, z, 0.74);
    if (isOpen) {
      WOODS[wood].push(tree);
      others.push(tree);
    }
  }
}
export const VALLEY_IDS = VALLEYS.map((valley, i) => "valley" + i);
// The city that people name when they say where a valley is.
export const cityNear = (id) =>
  typeof id === "number"
    ? id
    : CITY_SPOTS.map((spot, city) => city).sort(
        (one, other) =>
          Math.abs(CITY_SPOTS[one].x - WOODS[id][0].x) - Math.abs(CITY_SPOTS[other].x - WOODS[id][0].x),
      )[0];

const centre = (spots) => ({
  x: spots.reduce((sum, { x }) => sum + x, 0) / spots.length,
  z: spots.reduce((sum, { z }) => sum + z, 0) / spots.length,
  side: spots[0].side,
  edge: Math.max(...spots.map(({ z }) => z)), // nearest to the bottom of the screen
  left: Math.min(...spots.map(({ x }) => x)),
  right: Math.max(...spots.map(({ x }) => x)),
});
export const woodSpot = (city) => centre(WOODS[city].slice(0, WILD_TREES));
export const groveSpot = (city) => centre(WOODS[city].slice(WILD_TREES, WILD_TREES + GROVE_TREES));

const allTrees = Object.values(WOODS).flatMap((trees) => trees.slice(0, WILD_TREES + GROVE_TREES));
export const woodStandsOn = (x, z) =>
  allTrees.some((tree) => Math.abs(tree.x - x) < 1.6 && Math.abs(tree.z - z) < 2.1);
