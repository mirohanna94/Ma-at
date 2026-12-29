// The plan of a city that is drawn at the size a city had, on the map itself. Every plot, street and square is fixed here from
// the start, and each has the size that the city must reach before it is built (`from`), so nothing ever moves as it grows.
// Thebes is the first. Sizes go from 0.24, a small town, to 0.8, a great city of about 2,200 houses.
// `u` runs along the river and `v` away from it, counted in houses of the city, not in steps of the map.
import { CITY_SPOTS, riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { clamp, lerp } from "../lib/maths.js";
import { chance, clouds } from "../lib/chance.js";

export const SMALLEST = 0.24;
export const LARGEST = 0.8;
export const GREAT_CITY = CITY_SPOTS.findIndex((city) => city.id === "wst");
const { x: MIDDLE_X, s: SIDE } = CITY_SPOTS[GREAT_CITY];
export const HOUSE_SIZE = 0.48; // one house of the city, next to a house of the other cities
export const TEMPLE_SIZE = 0.76;
const T = TEMPLE_SIZE / HOUSE_SIZE;
export const FACING_RIVER = SIDE > 0 ? Math.PI : 0;

const bank = (x) => riverZ(x) + SIDE * (riverHalfWidth(x) + 0.25);
// The town follows the bend of the river near the water, and straightens out further from it.
function follow(x, away) {
  const near = clamp(1 - Math.max(0, away) / 11, 0, 1);
  return bank(x) * near + bank(MIDDLE_X) * (1 - near);
}
export function toMap(u, v) {
  const x = MIDDLE_X + u * HOUSE_SIZE;
  return { x, z: follow(x, v * HOUSE_SIZE) + SIDE * v * HOUSE_SIZE };
}
function toPlan(x, z) {
  let away = (z - bank(x)) * SIDE;
  for (let i = 0; i < 9; i++) {
    away = (z - follow(x, away)) * SIDE;
  }
  return [(x - MIDDLE_X) / HOUSE_SIZE, away / HOUSE_SIZE];
}

// Towns that were there first keep their ground.
const OTHER_TOWNS = Object.values(SETTLEMENT_SPOTS)
  .filter(({ x, side }) => side === SIDE && Math.abs(x - MIDDLE_X) < 18)
  .map(({ x, z }) => toPlan(x, z));

// How big the city is when it reaches this far. Its edge is uneven, and more so once it is big.
export function reachedAt(u, v) {
  if (v < 0.35) {
    return Infinity;
  }
  const far = Math.hypot(u / 30, v / 40);
  const uneven = (clouds(u * 0.1 + 5, v * 0.1) - 0.5) * 0.42 * Math.min(1, far + 0.2);
  const others = OTHER_TOWNS.reduce((most, [a, b]) => Math.max(most, 1 - Math.hypot(u - a, v - b) / 13), 0);
  return far - uneven + others * 0.6;
}

// The markets: along, away, half as wide, half as deep, and how many stalls.
export const SQUARES = [
  [10.5, 5, 3.4, 2.1, 48],
  [-11, 8, 2.4, 1.5, 22],
  [19, 13, 2.2, 1.5, 18],
  [-22, 21, 2.1, 1.5, 16],
  [4, 31, 2.4, 1.4, 18],
  [-21, 4, 2.1, 1.4, 14],
].map(([u, v, wide, deep, stalls]) => ({ u, v, wide, deep, stalls, from: reachedAt(u, v) + 0.05 }));
export const SMALL_TEMPLES = [
  [-19, 13],
  [16, 23],
  [-14, 32],
].map(([u, v]) => ({ u, v, from: reachedAt(u, v + 2) + 0.06 }));

// The temple is pulled down and built bigger three times. `ground` is its share of the ground that it takes in the end.
export const TEMPLES = [
  { from: 0, ground: 0.36, size: 0.62, small: true },
  { from: 0.36, ground: 0.6, size: 1.05, small: true },
  { from: 0.5, ground: 0.82, size: 0.8 },
  { from: 0.68, ground: 1, size: 1 },
];
export const TEMPLE_FRONT = 4.2 * T;
export const templeAt = (size) => TEMPLES.findLastIndex(({ from }) => size >= from);
const templeGround = (u, v) =>
  TEMPLES.find(({ ground }) => Math.abs(u) < 3.75 * T * ground && v < 4 * T + 9.2 * T * ground);

// Ground that the city keeps for what it builds for itself (src/rules/city-growth.js). Saved games know them by number.
const WORKS = {
  buildings: [
    [-7.6, 1.7],
    [7.9, 1.6],
    [-7.6, 12],
    [7.6, 10.4],
    [-14, 3],
    [14.8, 8.6],
    [-15.6, 9.6],
    [7.8, 15.6],
    [-8, 17],
    [15.4, 17.6],
    [-15.6, 20.4],
    [6.2, 25.4],
    [-7.4, 25],
    [13, 29],
  ],
  statues: [
    [-2.6, 5.2],
    [2.6, 5.2],
    [-2.6, 3],
    [2.6, 3],
    [-10.6, 4.9],
  ],
};
const lot = ([u, v]) => ({ ...toMap(u, v), size: 0.5 });
export const greatCityLots = {
  buildings: WORKS.buildings.map(lot),
  statues: WORKS.statues.map(lot),
  wall: [],
};

const PROCESSION = 0.95 * T; // half as wide as the way from the river to the temple
// The way from the temple to the smaller one in the south is wide enough for a road with sphinxes (src/map/road-lines.js).
const SOUTH_ROAD = 0.78;
const onSouthRoad = (u, v) =>
  (Math.abs(v - 9.2) < SOUTH_ROAD && u > 3.7 * T && u < 18.1) ||
  (Math.abs(u - 17 - v * 0.04) < SOUTH_ROAD && v > 9 && v < 21);
const keptOpen = (u, v) =>
  (Math.abs(u) < PROCESSION && v < 4 * T) ||
  (Math.abs(u) < 0.4 && v > 13 * T) ||
  (Math.abs(v - 9.2) < 0.4 && Math.abs(u) > 3.7 * T) ||
  onSouthRoad(u, v) ||
  Math.abs(u + 18 - v * 0.05) < 0.36 ||
  Math.abs(u - 17 - v * 0.04) < 0.36 ||
  SMALL_TEMPLES.some((temple) => Math.abs(u - temple.u) < 2.5 && v > temple.v - 1 && v < temple.v + 6) ||
  SQUARES.some((square) => Math.hypot((u - square.u) / square.wide, (v - square.v) / square.deep) < 1) ||
  WORKS.buildings.some(([a, b]) => Math.abs(u - a) < 0.95 && Math.abs(v - b) < 0.9) ||
  WORKS.statues.some(([a, b]) => Math.abs(u - a) < 0.5 && Math.abs(v - b) < 0.5);

export const KINDS_OF_HOUSE = 32;
export const plots = []; // { x, z, turn, wide, tall, kind, from, until }
export const trees = []; // { x, z, size, turn, kind, from, until }
export const streets = []; // { u0, v0, u1, v1, from }, where people walk
const dice = chance(8);

// Along the edge the houses stand further apart, with trees between them, until the city has grown past.
const EDGE = 0.13;
function build(u, v, turn, wide, everywhere) {
  const reached = reachedAt(u, v);
  if (reached > LARGEST + 0.05 || keptOpen(u, v)) {
    return;
  }
  const until = everywhere ? (templeGround(u, v)?.from ?? Infinity) : Infinity;
  if (!until) {
    return;
  }
  const luck = dice();
  plots.push({
    ...toMap(u, v),
    turn,
    wide,
    tall: 0.92 + dice() * 0.25,
    kind: Math.floor(dice() * KINDS_OF_HOUSE),
    from: reached + clamp((luck - 0.25) / 5.7, 0, EDGE),
    until,
  });
}
function plant(u, v, size, from, until = Infinity) {
  trees.push({ ...toMap(u, v), size, turn: dice() * 6, kind: Math.floor(dice() * 3), from, until });
}

const FACING = [FACING_RIVER, FACING_RIVER + Math.PI];
const HOUSE = 0.44;
function buildBlock(u0, v0, wide, deep, everywhere) {
  const along = wide > deep;
  const long = along ? wide : deep;
  const short = along ? deep : wide;
  const rows = short > 0.75 ? 2 : 1;
  const count = Math.max(1, Math.round(long / HOUSE));
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < count; i++) {
      const at = ((i + 0.5) / count) * long;
      const across = rows === 1 ? short / 2 : row ? short - 0.22 : 0.22;
      const u = u0 + (along ? at : across);
      const v = v0 + (along ? across : at);
      if (dice() < 0.03) {
        if (!keptOpen(u, v) && !templeGround(u, v)) {
          plant(u - 0.1, v, 0.3 + dice() * 0.12, reachedAt(u, v));
          plant(u + 0.12, v + 0.1, 0.3 + dice() * 0.12, reachedAt(u, v));
        }
        continue;
      }
      build(u, v, along ? FACING[row] : ((row ? 1 : -1) * Math.PI) / 2, (long / count) * 0.97, everywhere);
    }
  }
}

// Cuts the ground in two again and again, with a street at every cut, until the pieces are blocks of houses.
function layOut(u0, v0, u1, v1, cuts = 0, everywhere = false) {
  const wide = u1 - u0;
  const deep = v1 - v0;
  if (wide < 0.35 || deep < 0.35) {
    return;
  }
  if (Math.max(wide, deep) < 3.1 && Math.min(wide, deep) < 1.25) {
    buildBlock(u0, v0, wide, deep, everywhere);
    return;
  }
  const street = cuts < 3 ? 0.42 : cuts < 5 ? 0.3 : 0.2;
  const share = 0.38 + dice() * 0.24;
  if (wide > deep) {
    const at = u0 + wide * share;
    walkAlong(at, v0, at, v1, everywhere);
    layOut(u0, v0, at - street / 2, v1, cuts + 1, everywhere);
    layOut(at + street / 2, v0, u1, v1, cuts + 1, everywhere);
  } else {
    const at = v0 + deep * share;
    walkAlong(u0, at, u1, at, everywhere);
    layOut(u0, v0, u1, at - street / 2, cuts + 1, everywhere);
    layOut(u0, at + street / 2, u1, v1, cuts + 1, everywhere);
  }
}
const inTheWay = (u, v) =>
  SMALL_TEMPLES.some((temple) => Math.abs(u - temple.u) < 2.3 && v > temple.v - 1 && v < temple.v + 5) ||
  WORKS.buildings.some(([a, b]) => Math.abs(u - a) < 0.8 && Math.abs(v - b) < 0.8);
// Streets are kept as short pieces, so that each is there as soon as the houses beside it are.
function walkAlong(u0, v0, u1, v1, everywhere) {
  const pieces = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 3));
  for (let i = 0; i < pieces; i++) {
    const at = (share) => [u0 + (u1 - u0) * share, v0 + (v1 - v0) * share];
    const [a, b] = at(i / pieces);
    const [c, d] = at((i + 1) / pieces);
    const from = Math.max(reachedAt(a, b), reachedAt(c, d)) + 0.02;
    const blocked = [0, 0.25, 0.5, 0.75, 1].some((share) =>
      inTheWay(a + (c - a) * share, b + (d - b) * share),
    );
    if (from < LARGEST && !blocked) {
      const until = everywhere ? (templeGround((a + c) / 2, (b + d) / 2)?.from ?? Infinity) : Infinity;
      streets.push({ u0: a, v0: b, u1: c, v1: d, from, until });
    }
  }
}

const ALONG = 34;
const DEEP = 42;
const BESIDE = 3.84 * T;
for (const [from, to] of [
  [-ALONG, -BESIDE],
  [BESIDE, ALONG],
]) {
  layOut(from, 0.3, to, 9);
  layOut(from, 9.4, to, 26);
  layOut(from, 26.4, to, DEEP);
  walkAlong(from, 9.2, to, 9.2);
}
layOut(-3.7 * T, 0.3, -T, 3.45 * T);
layOut(T, 0.3, 3.7 * T, 3.45 * T);
layOut(-3.7 * T, 13.35 * T, 3.7 * T, DEEP);
layOut(-3.7 * T, 3.55 * T, 3.7 * T, 13.2 * T, 2, true);
for (let i = 0; i < 8; i++) {
  for (const side of [-1, 1]) {
    plant(side * 0.75 * T, (0.6 + i * 0.36) * T, 0.42, SMALLEST - 1);
  }
}
for (let i = 0; i < 22; i++) {
  const at = 2.5 + (dice() < 0.5 ? -1 : 1) * (0.75 + dice() * 0.12);
  plant(at * T, (10.5 + (dice() - 0.5) * 2) * T, 0.5, TEMPLES[3].from);
}
for (let i = 0; i < 260; i++) {
  const u = (dice() - 0.5) * 64;
  if (Math.abs(u) > 2) {
    plant(u, 0.05 + dice() * 0.25, 0.26 + dice() * 0.12, reachedAt(u, 0.6));
  }
}

// The answer for the whole map, worked out once, because everybody on it asks.
const STEP = 0.24;
const FROM_X = MIDDLE_X - 17;
const FROM_Z = Math.min(bank(MIDDLE_X - 17), bank(MIDDLE_X + 17), bank(MIDDLE_X)) - 1;
const WIDE = Math.ceil(34 / STEP);
const TALL = Math.ceil(24 / STEP);
const reached = new Float32Array(WIDE * TALL).fill(Infinity);
for (let row = 0; row < TALL; row++) {
  for (let column = 0; column < WIDE; column++) {
    const [u, v] = toPlan(FROM_X + column * STEP, FROM_Z + row * STEP);
    // As far as the water's edge, so that nobody works where the wall along the river is.
    if (v > -0.9) {
      reached[row * WIDE + column] = reachedAt(u, Math.max(v, 0.4));
    }
  }
}
// How big the city must be to cover this place. Never, for most of Egypt.
export function coveredFrom(x, z) {
  const column = Math.round((x - FROM_X) / STEP);
  const row = Math.round((z - FROM_Z) / STEP);
  return column < 0 || row < 0 || column >= WIDE || row >= TALL ? Infinity : reached[row * WIDE + column];
}

// Whether it could stand here one day, or right beside here.
export const mayBeCity = (x, z) => coveredFrom(x, z) < LARGEST + 0.12;

// Palms and farms near the city are drawn smaller, so that it looks as big as it is. 1 is as big as everywhere else.
export const sizeNear = (x, least) => lerp(least, 1, clamp((Math.abs(x - MIDDLE_X) - 17) / 9, 0, 1));

// The land that the city may cover one day is level, from 0 around it to 1 inside.
// It stands above every flood, as their towns did.
export const FLOOR_HEIGHT = 0.2;
export const levelGround = (x, z) => clamp((LARGEST + 0.24 - coveredFrom(x, z)) / 0.16, 0, 1);

// Its ground, in small squares: the city's own floor.
export function floorSquares(step) {
  const squares = [];
  for (let u = -36; u < 36; u += step) {
    for (let v = 0; v < 44; v += step) {
      const from = reachedAt(u + step / 2, Math.max(v + step / 2, 0.4));
      if (from < LARGEST + 0.02) {
        squares.push({ u, v, from });
        if (!v) {
          squares.push({ u, v, from, atRiver: true });
        }
      }
    }
  }
  return squares.sort((one, other) => one.from - other.from);
}
