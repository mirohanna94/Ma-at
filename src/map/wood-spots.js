// The four woods of acacia, beyond the farms on the edge of the desert, and where each tree of them stands. The trees nearest
// the river come first, because they're the first to be cut.
import { alongTrack, COPPER_TRACK, DESERT_PLACES, MINE_TRACK, wayToFields } from "./desert-spots.js";
import { CITY_SPOTS, EAST_EDGE, riverZ, VIEW_MIN_X } from "./geography.js";
import { FARM_SPOTS, freeLand, unevenness } from "./land-spots.js";
import { fieldEdge } from "./river-shape.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";

export const TREES = 24; // each stands for about ten real ones
// Bubastis, Herakleopolis, Abydos and Edfu, with how far along the river from the city the middle of its wood is. Saved games
// keep the trees by city and number, so a wood can be added here, but its trees mustn't change places.
const MIDDLES = { 0: 1.5, 2: -4, 6: 3.5, 7: 3 };
export const WOOD_CITIES = Object.keys(MIDDLES).map(Number);

const NEAREST = 10.4; // beyond the fields, clear of the farms
const ROWS = 5;
const APART = 1.05;

const farms = Object.values(FARM_SPOTS).flat();
const tracks = [MINE_TRACK, COPPER_TRACK, ...DESERT_PLACES.map((place) => wayToFields(place))].flatMap(
  (track) => alongTrack(track, 0.6),
);
const clearOf = (things, x, z, far) => things.every((thing) => Math.hypot(thing.x - x, thing.z - z) > far);
const isFree = (x, z) =>
  x > VIEW_MIN_X &&
  x < EAST_EDGE &&
  freeLand(x, z, 0.4) &&
  clearOf(farms, x, z, 1.3) &&
  clearOf(tracks, x, z, 0.8) &&
  clearOf(Object.values(SETTLEMENT_SPOTS), x, z, 4.4) &&
  clearOf(DESERT_PLACES, x, z, 4.6);

function woodBeside(city) {
  const { x: cityX, s: side } = CITY_SPOTS[city];
  const middle = cityX + MIDDLES[city];
  const spots = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = -9; column <= 9; column++) {
      const along = middle + (column + (row % 2) / 2) * APART;
      const x = along + (unevenness(column, row) - 0.5) * 0.5;
      const away = NEAREST + row * APART + (unevenness(row, column) - 0.5) * 0.5;
      const z = riverZ(x) + side * (fieldEdge(x) + away);
      if (isFree(x, z)) {
        spots.push({ x, z, side, row, far: Math.abs(x - middle) + row * 0.8 });
      }
    }
  }
  return spots
    .sort((one, other) => one.far - other.far)
    .slice(0, TREES)
    .sort((one, other) => one.row - other.row || one.x - other.x);
}

export const WOODS = Object.fromEntries(WOOD_CITIES.map((city) => [city, woodBeside(city)]));
