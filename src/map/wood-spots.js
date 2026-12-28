// The four woods of acacia, outside cities at the edge of the farms, and beside each a piece of ground where a grove can be
// planted in rows. This says where each tree stands. The trees nearest the city come first, because they're the first to be cut.
import { alongTrack, COPPER_TRACK, DESERT_PLACES, MINE_TRACK, wayToFields } from "./desert-spots.js";
import { CITY_SPOTS, EAST_EDGE, riverZ, VIEW_MIN_X } from "./geography.js";
import { DITCH_SPOTS, FARM_SPOTS, freeLand, unevenness } from "./land-spots.js";
import { fieldEdge } from "./river-shape.js";
import { DITCHES_MINDED, SETTLEMENT_SPOTS } from "./settlement-spots.js";

export const WILD_TREES = 48; // as many as a wood can ever have. Each stands for about ten real ones.
export const AT_THE_START = 32; // the rest is bare ground on the far side, for the wood to spread into
export const GROVE_TREES = 12;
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
const GROVE_APART = 0.85;

const farms = Object.entries(FARMS_MINDED).flatMap(([field, most]) => FARM_SPOTS[field].slice(0, most));
const ditches = DITCH_SPOTS.slice(0, DITCHES_MINDED);
const tracks = [MINE_TRACK, COPPER_TRACK, ...DESERT_PLACES.map((place) => wayToFields(place))].flatMap(
  (track) => alongTrack(track, 0.6),
);
const clearOf = (things, x, z, far) => things.every((thing) => Math.hypot(thing.x - x, thing.z - z) > far);
const isFree = (x, z, side) =>
  x > VIEW_MIN_X &&
  x < EAST_EDGE &&
  freeLand(x, z, 0.4) &&
  clearOf(farms, x, z, 1.3) &&
  clearOf(tracks, x, z, 0.8) &&
  clearOf(Object.values(SETTLEMENT_SPOTS), x, z, 4.4) &&
  clearOf(DESERT_PLACES, x, z, 4.6) &&
  ditches.every((ditch) => ditch.side !== side || Math.abs(ditch.x - x) > 0.9);

const middleOf = ({ x, s }) => ({ x, z: riverZ(x) + s * (fieldEdge(x) + 2.6) });
const farFrom = (one, other) => Math.hypot(one.x - other.x, one.z - other.z);

function freeSpots(city) {
  const { x: cityX, s: side } = CITY_SPOTS[city];
  const middle = middleOf(CITY_SPOTS[city]);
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
  const middle = middleOf(CITY_SPOTS[city]);
  const spots = freeSpots(city);
  const grove = groveNear(spots, middle);
  const heart = grove[5];
  const wild = spots
    .filter((spot) => clearOf(grove, spot.x, spot.z, 1))
    .sort((one, other) => farFrom(one, heart) - farFrom(other, heart))
    .slice(0, WILD_TREES)
    .sort((one, other) => farFrom(one, middle) - farFrom(other, middle));
  return [...wild, ...grove];
}

// For each city its wild trees, and then the places in its grove.
export const WOODS = Object.fromEntries(WOOD_CITIES.map((city) => [city, woodBeside(city)]));

const centre = (spots) => ({
  x: spots.reduce((sum, { x }) => sum + x, 0) / spots.length,
  z: spots.reduce((sum, { z }) => sum + z, 0) / spots.length,
  side: spots[0].side,
});
export const woodSpot = (city) => centre(WOODS[city].slice(0, WILD_TREES));
export const groveSpot = (city) => centre(WOODS[city].slice(WILD_TREES));

const allTrees = Object.values(WOODS).flat();
export const woodStandsOn = (x, z) =>
  allTrees.some((tree) => Math.abs(tree.x - x) < 1.6 && Math.abs(tree.z - z) < 2.1);
