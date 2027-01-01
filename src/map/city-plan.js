// Makes the plan of a city that is drawn at the size a city had, on the map itself. Every plot, street and square is fixed from
// the start, and each has the size that the city must reach before it is built (`from`), so nothing ever moves as it grows.
// Thebes is great-city.js and the others are growing-cities.js.
// `u` runs along the river and `v` away from it, counted in houses of the city, not in steps of the map.
import { CITY_SPOTS, riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { clamp, lerp } from "../lib/maths.js";
import { chance } from "../lib/chance.js";

export const SMALLEST = 0.24;
export const LARGEST = 0.8;
export const HOUSE_SIZE = 0.48; // one house of the city, next to a house of the old small cities
export const CITIZEN_SIZE = 0.4 * HOUSE_SIZE;
export const TEMPLE_SIZE = 0.76;
export const KINDS_OF_HOUSE = 32;
// The land that a city may cover one day is level, and stands above every flood, as their towns did.
export const FLOOR_HEIGHT = 0.2;

// The stalls of the markets, counted in houses from the middle of each.
function stallsOn({ wide, deep, stalls }, number) {
  const dice = chance(21 + number);
  return Array.from({ length: stalls }, () => {
    const angle = dice() * Math.PI * 2;
    const far = Math.sqrt(dice()) * 0.85;
    return {
      x: Math.cos(angle) * wide * far,
      z: Math.sin(angle) * deep * far,
      cloth: dice(),
      jars: Array.from({ length: 3 }, () => [(dice() - 0.5) * 0.4, 0.2 + dice() * 0.05]),
    };
  });
}

// spec: `index` of the city, `seed`, `reach(u, v, toMap, toPlan)` is how big the city is when it gets there, `along` and `deep` are the
// ground that is laid out, `streets` are the two long ones, `open(u, v)` is what else stays clear, `templeShare` is how big its
// temple is next to the one of Thebes, `temples` its stages, `grid` and `fades` how far around it the answers are kept,
// `edge(x)` is how far its waterfront is from the middle of the river, on its own side,
// and `apron` how many squares its floor reaches over the bank.
export function planCity(spec) {
  const { x: MIDDLE_X, s: SIDE } = CITY_SPOTS[spec.index];
  const { temples: TEMPLES } = spec;
  const [crossStreet, backStreet] = spec.streets;
  const templeSize = TEMPLE_SIZE * spec.templeShare;
  const T = templeSize / HOUSE_SIZE;
  const facing = SIDE > 0 ? Math.PI : 0; // towards the river
  const edge = spec.edge ?? ((x) => riverHalfWidth(x) + 0.25);
  const bank = (x) => riverZ(x) + SIDE * edge(x);
  // The town follows the bend of the river near the water, and straightens out further from it.
  function follow(x, away) {
    const near = clamp(1 - Math.max(0, away) / 11, 0, 1);
    return bank(x) * near + bank(MIDDLE_X) * (1 - near);
  }
  function toMap(u, v) {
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

  // How big the city is when it reaches this far.
  function reachedAt(u, v) {
    if (v < 0.35) {
      return Infinity;
    }
    return spec.reach(u, v, toMap, toPlan);
  }

  const SQUARES = spec.squares.map(([u, v, wide, deep, stalls]) => ({
    u,
    v,
    wide,
    deep,
    stalls,
    from: reachedAt(u, v) + 0.05,
  }));
  const SMALL_TEMPLES = spec.smallTemples.map(([u, v]) => ({ u, v, from: reachedAt(u, v + 2) + 0.06 }));

  const TEMPLE_FRONT = 4.2 * T;
  const templeAt = (size) => TEMPLES.findLastIndex(({ from }) => size >= from);
  const templeGround = (u, v) =>
    TEMPLES.find(({ ground }) => Math.abs(u) < 3.75 * T * ground && v < 4 * T + 9.2 * T * ground);

  // Whether the temple of a city this big stands here, with the wall around it.
  const templeStandsOn = (x, z, size) => {
    const { ground } = TEMPLES[Math.max(0, templeAt(size))];
    const [u, v] = toPlan(x, z);
    return Math.abs(u) < 3.75 * T * ground && v > 0 && v < 4 * T + 9.2 * T * ground;
  };

  const WORKS = spec.works(toPlan, T, toMap);
  const lot = ([u, v]) => ({ ...toMap(u, v), size: 0.5 });
  const lots = {
    buildings: WORKS.buildings.map(lot),
    statues: WORKS.statues.map(lot),
    wall: [],
  };

  const PROCESSION = 0.95 * T; // half as wide as the way from the river to the temple
  const keptOpen = (u, v) =>
    (Math.abs(u) < PROCESSION && v < 4 * T) ||
    (Math.abs(u) < 0.4 && v > 13 * T) ||
    (Math.abs(v - crossStreet) < 0.4 && Math.abs(u) > 3.7 * T) ||
    spec.open(u, v) ||
    SMALL_TEMPLES.some((temple) => Math.abs(u - temple.u) < 2.5 && v > temple.v - 1 && v < temple.v + 6) ||
    SQUARES.some((square) => Math.hypot((u - square.u) / square.wide, (v - square.v) / square.deep) < 1) ||
    WORKS.buildings.some(([a, b]) => Math.abs(u - a) < 0.95 && Math.abs(v - b) < 0.9) ||
    WORKS.statues.some(([a, b]) => Math.abs(u - a) < 0.5 && Math.abs(v - b) < 0.5);

  const plots = []; // { x, z, turn, wide, tall, kind, from, until }
  const trees = []; // { x, z, size, turn, kind, from, until }
  const streets = []; // { u0, v0, u1, v1, from }, where people walk
  const dice = chance(spec.seed);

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

  const FACING = [facing, facing + Math.PI];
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

  const { along: ALONG, deep: DEEP } = spec;
  const BESIDE = 3.84 * T;
  for (const [from, to] of [
    [-ALONG, -BESIDE],
    [BESIDE, ALONG],
  ]) {
    layOut(from, 0.3, to, crossStreet - 0.2);
    layOut(from, crossStreet + 0.2, to, backStreet - 0.2);
    layOut(from, backStreet + 0.2, to, DEEP);
    walkAlong(from, crossStreet, to, crossStreet);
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
  if (spec.grove) {
    for (let i = 0; i < 22; i++) {
      const at = 2.5 + (dice() < 0.5 ? -1 : 1) * (0.75 + dice() * 0.12);
      plant(at * T, (10.5 + (dice() - 0.5) * 2) * T, 0.5, TEMPLES.at(-1).from);
    }
  }
  for (let i = 0; i < spec.riverside; i++) {
    const u = (dice() - 0.5) * (ALONG * 2 - 4);
    if (Math.abs(u) > 2) {
      plant(u, 0.05 + dice() * 0.25, 0.26 + dice() * 0.12, reachedAt(u, 0.6));
    }
  }

  // The answer for the whole map, worked out once, because everybody on it asks.
  const STEP = 0.24;
  const { halfWide, across } = spec.grid;
  const FROM_X = MIDDLE_X - halfWide;
  const banks = [bank(MIDDLE_X - halfWide), bank(MIDDLE_X + halfWide), bank(MIDDLE_X)];
  const FROM_Z = SIDE > 0 ? Math.min(...banks) - 1 : Math.max(...banks) + 1 - across;
  const WIDE = Math.ceil((halfWide * 2) / STEP);
  const TALL = Math.ceil(across / STEP);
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
  function coveredFrom(x, z) {
    const column = Math.round((x - FROM_X) / STEP);
    const row = Math.round((z - FROM_Z) / STEP);
    return column < 0 || row < 0 || column >= WIDE || row >= TALL ? Infinity : reached[row * WIDE + column];
  }

  // Whether it could stand here one day, or right beside here.
  const mayBeCity = (x, z) => coveredFrom(x, z) < LARGEST + 0.12;

  // Palms and farms near the city are drawn smaller, so that it looks as big as it is. 1 is as big as everywhere else.
  const sizeNear = (x, least) =>
    lerp(least, 1, clamp((Math.abs(x - MIDDLE_X) - halfWide) / spec.fades, 0, 1));

  // 1 on the land that the city may cover one day, and 0 around it.
  // It runs out gently along the river, also where a channel keeps the houses away.
  const RUNS_OUT = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72];
  const levelGround = (x, z) =>
    RUNS_OUT.reduce(
      (sum, along) => sum + clamp((LARGEST + 0.24 - coveredFrom(x + along, z)) / 0.16, 0, 1),
      0,
    ) / RUNS_OUT.length;

  // Its ground, in small squares: the city's own floor.
  // `reached` can be another answer than that of the houses, for a town with squares outside them.
  function floorSquares(step, reached = reachedAt) {
    const squares = [];
    for (let u = -ALONG - 2; u < ALONG + 2; u += step) {
      for (let v = -(spec.apron ?? 0) * step; v < DEEP + 2; v += step) {
        const from = reached(u + step / 2, Math.max(v + step / 2, 0.4));
        if (from < LARGEST + 0.02) {
          squares.push({ u, v, from });
          if (v <= 0 && v - step < -(spec.apron ?? 0) * step) {
            squares.push({ u, v, from, atRiver: true });
          }
        }
      }
    }
    return squares.sort((one, other) => one.from - other.from);
  }

  const { x: midX, z: midZ } = toMap(0, DEEP * 0.38);
  return {
    index: spec.index,
    side: SIDE,
    facing,
    toMap,
    toPlan,
    squares: SQUARES,
    stalls: SQUARES.map(stallsOn),
    works: WORKS,
    smallTemples: SMALL_TEMPLES,
    temples: TEMPLES,
    templeSize,
    templeFront: TEMPLE_FRONT,
    templeAt,
    templeStandsOn,
    lots,
    plots,
    trees,
    streets,
    coveredFrom,
    reachedAt,
    mayBeCity,
    sizeNear,
    levelGround,
    floorSquares,
    middle: { x: midX, z: midZ, reach: halfWide + 2 },
  };
}
