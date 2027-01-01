// All the cities that are drawn at the size a city had, and grow on the map. Thebes becomes by far the greatest (great-city.js).
// The other eight are planned here. Each has its own shape, and stops where the river, the desert, another town or something
// that the pharaoh may build is in the way.
import { cityLots, cityMiddle, ISLAND_CITY } from "./city-lots.js";
import { HOUSE_SIZE, KINDS_OF_HOUSE, LARGEST, planCity } from "./city-plan.js";
import { inAYard, layOutDistricts, shrinesOf, yardsOf } from "./district-ground.js";
import { CITY_SPOTS, riverZ, stretchX, WORK_SPOTS } from "./geography.js";
import { thebes } from "./great-city.js";
import { gardensOf } from "./town-gardens.js";
import { fromIslandShore, ISLAND_PALMS, islandShore, TOWN_FROM } from "./island.js";
import { freeForCity, OSIRIS_SPOT, reservedAround } from "./land-spots.js";
import { roadMayPass } from "./road-lines.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { isDry } from "./waters.js";
import { clouds } from "../lib/chance.js";
import { clamp } from "../lib/maths.js";

const round = (u, v) => Math.hypot(u, v);
const square = (u, v) => Math.max(Math.abs(u), v);

// `wide` is half its length along the river and `deep` how far it goes inland, both in houses, when it's as big as it gets.
// `tint` is the colour that its houses lean towards, next to those of Thebes.
const LOOKS = {
  mem: {
    smallTemples: [[8, 9]],
    squares: [
      [6.4, 3.6, 2.3, 1.4, 20],
      [-7, 4.4, 2, 1.3, 14],
    ],
    wide: 17,
    deep: 21,
    templeShare: 0.66,
    grand: true,
    tint: "#fffdf6",
    edge: 0.3,
  },
  hrm: {
    squares: [[5.4, 4, 2, 1.3, 14]],
    wide: 8.8,
    deep: 13.6,
    shape: square,
    templeShare: 0.52,
    wall: true,
    tint: "#fbf0dc",
    edge: 0,
  },
  her: {
    squares: [[4.6, 3.2, 1.8, 1.1, 12]],
    wide: 10.4,
    deep: 14,
    templeShare: 0.5,
    tint: "#eccfa6",
    edge: 0.45,
  },
  bub: {
    squares: [[4.6, 3.4, 1.9, 1.2, 14]],
    wide: 10.6,
    deep: 13,
    templeShare: 0.5,
    tint: "#ffe9d8",
    edge: 0.4,
  },
  abd: { squares: [[5.9, 3.4, 1.4, 1, 8]], wide: 8, deep: 17, templeShare: 0.5, tint: "#f6e6c6", edge: 0.4 },
  sai: { squares: [[3.8, 2.8, 1.5, 1, 8]], wide: 9, deep: 11, templeShare: 0.44, tint: "#efdcb8", edge: 0.6 },
  edf: {
    squares: [[4.4, 3, 1.7, 1.1, 12]],
    wide: 9.4,
    deep: 12,
    templeShare: 0.52,
    tint: "#f0d3a4",
    edge: 0.2,
  },
  ele: {
    squares: [[-3.8, 2.6, 1.5, 0.9, 10]],
    wide: 12,
    deep: 9.5,
    templeShare: 0.4,
    tint: "#e6bf98",
    edge: 0.4,
  },
};
// A small town is already half as wide as the city it will be.
const START = 1.4;

const TEMPLES = [
  { from: 0, ground: 0.62, size: 0.8, small: true },
  { from: 0.4, ground: 0.8, size: 1.1, small: true },
  { from: 0.6, ground: 1, size: 1.45, small: true },
];
const GRAND_TEMPLES = [
  { from: 0, ground: 0.5, size: 0.8, small: true },
  { from: 0.38, ground: 0.72, size: 1.15, small: true },
  { from: 0.58, ground: 1, size: 1 },
];

const PALACE_GROUND = stretchX(-16.6) - 1;
const plans = [];
plans[thebes.index] = thebes;

// How much of the ground around the palace, and around the old temple that the crews take stone from, a city leaves alone.
const [oldX] = WORK_SPOTS.old;
function room([x]) {
  return x === PALACE_GROUND ? [0.7, 2.2] : x === oldX ? [0.62, 0.62] : [1, 1];
}
const BESIDE_A_ROAD = 0.5; // from its middle to the middle of the nearest house
const OTHER_TOWNS = Object.values(SETTLEMENT_SPOTS);
function staysClear(x, z, own, earlier) {
  return (
    !isDry(x, z, 0.35) ||
    !freeForCity(x, z, own, room) ||
    roadMayPass(x, z, BESIDE_A_ROAD) ||
    Math.hypot(x - OSIRIS_SPOT.x, z - OSIRIS_SPOT.z) < 1.5 ||
    OTHER_TOWNS.some((town) => Math.hypot(town.x - x, town.z - z) < 3.4) ||
    earlier.some((city) => city.mayBeCity(x, z))
  );
}

const FROM_THE_SHORE = 0.36; // on the island, whose edge is rock and mud
const isOnIsland = ({ x, z }, room) => fromIslandShore(x, z - riverZ(x)) > room;

// There is less ground on the island than on the bank where Elephantine was, so it has the same number of places, nearest to the
// temple first.
function lotsOnTheIsland(statues, buildings, toMap, T, yards) {
  const taken = [];
  const places = [];
  for (let v = 1.2; v < 9; v += 0.45) {
    for (let u = 0.95 * T + 0.6; u < 12; u += 0.45) {
      places.push([u, v], [-u, v]);
    }
  }
  places.sort((one, other) => Math.hypot(one[0], one[1] - 3) - Math.hypot(other[0], other[1] - 3));
  const next = (room) => {
    const found = places.find(
      ([u, v]) =>
        Math.abs(u) > (v > 3.6 * T ? 3.7 * T + 1 : 0.95 * T + room) &&
        isOnIsland(toMap(u, v), room * HOUSE_SIZE + 0.2) &&
        !inAYard({ yards }, u, v, room - 0.15) &&
        taken.every(([a, b, other]) => Math.abs(a - u) >= room + other || Math.abs(b - v) >= room + other),
    );
    if (!found) {
      throw new Error("There's no room left on the island");
    }
    taken.push([...found, room]);
    return found;
  };
  return {
    buildings: Array.from({ length: buildings }, () => next(0.95)),
    statues: Array.from({ length: statues }, () => next(0.55)),
  };
}

// The places where a city puts up its own buildings are kept as they were, because saved games know them. The ones that the
// temple now stands on move to the side of it.
function keptLots(index, toPlan, toMap, T) {
  const taken = [];
  const yards = yardsOf(CITY_SPOTS[index].id);
  const beside = ({ x, z }, room) => {
    let [u, v] = toPlan(x, z);
    v = Math.max(v, 1.2);
    const way = u < 0 ? -1 : 1;
    const least = v > 3.6 * T ? 3.7 * T + 1 : 0.95 * T + room;
    u = way * Math.max(Math.abs(u), least);
    while (
      inAYard({ yards }, u, v, room - 0.15) ||
      taken.some(([a, b, other]) => Math.abs(a - u) < room + other && Math.abs(b - v) < room + other)
    ) {
      u += way * 0.4;
    }
    taken.push([u, v, room]);
    return [u, v];
  };
  const { buildings, statues } = cityLots(index);
  if (index === ISLAND_CITY.index) {
    return lotsOnTheIsland(statues.length, buildings.length, toMap, T, yards);
  }
  return {
    statues: statues.map((lot) => beside(lot, 0.55)),
    buildings: buildings.map((lot) => beside(lot, 0.95)),
  };
}

function plan(id) {
  const index = CITY_SPOTS.findIndex((city) => city.id === id);
  const { x: middle, s: side } = CITY_SPOTS[index];
  const { wide, deep, shape = round, templeShare, grand, edge, wall } = LOOKS[id];
  const own = reservedAround(middle, cityMiddle(index).z);
  const earlier = plans.filter(Boolean); // those keep their ground
  const seed = index * 7 + 3;
  const reach = (u, v, toMap) => {
    const uneven = (clouds(u * 0.22 + seed, v * 0.22) - 0.5) * edge;
    const far = shape(u / wide, v / deep) - uneven * Math.min(1, Math.hypot(u / wide, v / deep) + 0.2);
    if (far > 1.15) {
      return Infinity;
    }
    const { x, z } = toMap(u, v);
    const offTheIsland = id === "ele" && (x < TOWN_FROM || !isOnIsland({ x, z }, FROM_THE_SHORE));
    return offTheIsland || staysClear(x, z, own, earlier) ? Infinity : LARGEST * Math.max(0, far) ** START;
  };
  const halfWide = wide * HOUSE_SIZE * 1.1;
  const waterfront = id === "ele" ? (x) => FROM_THE_SHORE - 0.1 - islandShore(x, -side) : undefined;
  const planned = planCity({
    index,
    seed,
    edge: waterfront,
    reach,
    open: (u, v) => Math.abs(u + wide * 0.55 - v * 0.05) < 0.34 || Math.abs(u - wide * 0.6 - v * 0.04) < 0.34,
    along: Math.ceil(wide * 1.1),
    deep: Math.ceil(deep * 1.1),
    streets: [Math.min(5.4, deep * 0.4), deep * 0.72],
    squares: LOOKS[id].squares,
    smallTemples: LOOKS[id].smallTemples ?? [],
    temples: grand ? GRAND_TEMPLES : TEMPLES,
    templeShare,
    works: (toPlan, T, toMap) => keptLots(index, toPlan, toMap, T),
    riverside: Math.round(wide * 5),
    grid: { halfWide, across: deep * HOUSE_SIZE * 1.2 + 3 },
    fades: 4,
    apron: 2,
  });
  const laidOut = layOutDistricts(planned, yardsOf(id), KINDS_OF_HOUSE, shrinesOf(id));
  return {
    ...laidOut,
    gardens: gardensOf(id, laidOut),
    tint: LOOKS[id].tint,
    wall: wall && { wide: wide + 0.5, deep: deep + 0.5 },
  };
}
// The palms that stand on the island already, for as long as the town hasn't grown over them.
function keepPalms({ trees, yards, toPlan, mayBeCity: isInside, coveredFrom }) {
  ISLAND_PALMS.forEach(({ x, d, size }, i) => {
    const z = riverZ(x) + d;
    if (isInside(x, z) && !inAYard({ yards }, ...toPlan(x, z), 0.1)) {
      trees.push({ x, z, size: size * 1.8, turn: i, kind: i % 3, from: 0, until: coveredFrom(x, z) - 0.03 });
    }
  });
}

for (const id in LOOKS) {
  const made = plan(id);
  if (id === "ele") {
    keepPalms(made);
  }
  plans[made.index] = made;
}

export const cityPlans = plans;
// How big one of the cities must be to cover this place, and which. Never, for most of Egypt.
export function coveredBy(x, z) {
  let nearest = { from: Infinity };
  for (const { index, coveredFrom } of plans) {
    const from = coveredFrom(x, z);
    if (from < nearest.from) {
      nearest = { index, from };
    }
  }
  return nearest;
}
export const mayBeCity = (x, z) => plans.some((city) => city.mayBeCity(x, z));
export const sizeNear = (x, least) => Math.min(...plans.map((city) => city.sizeNear(x, least)));
export const levelGround = (x, z) =>
  clamp(
    plans.reduce((most, city) => Math.max(most, city.levelGround(x, z)), 0),
    0,
    1,
  );

// Where a growing city puts up its own buildings, in the order that saved games know them by.
const lotsAtHome = plans.map(({ lots }, index) => ({ ...lots, wall: cityLots(index).wall }));
export const lotsOf = (index, at) => (at ? cityLots(index, at) : lotsAtHome[index]);
