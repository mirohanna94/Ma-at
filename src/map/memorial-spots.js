// Where the stone for a city's dead stands: outside the walls, off the road, with room in front of it for people.
import { cityLots, cityMiddle, ISLAND_CITY, LOT_DEPTH, LOT_WIDTH } from "./city-lots.js";
import { CITY_SPOTS, riverZ, workSpot } from "./geography.js";
import { DITCH_SPOTS, FARM_SPOTS, freeLand, reservedAround } from "./land-spots.js";
import { STONE_FOR_THE_DEAD } from "./island.js";
import { mayBeCity } from "./growing-cities.js";
import { PALACE_SPOT } from "./palace-spot.js";
import { PASTURES, YARDS } from "./river-life-spots.js";
import { fieldEdge } from "./river-shape.js";
import { isDry } from "./waters.js";
import { WOODS } from "./wood-spots.js";

const HALF_WIDTH = 0.7;
const IN_FRONT = 1.35;
const BEHIND = 0.35;
const OFF_THE_ROAD = 1.4; // from the edge of the fields
const FURTHEST = 15;
const STEP = 0.3;
// Trees in front of it would hide it from whoever looks at the map.
const CLEAR_BESIDE = 1;
const CLEAR_IN_FRONT = 3.4;
const FROM_ANOTHER_STONE = 4.5;
const OLD_TEMPLE = workSpot("old");
// How far it stays from these, measured from their middle. Whatever is behind one of them can't be seen.
const GREAT_BUILDINGS = [
  { ...PALACE_SPOT, wide: 3.4, behind: 7, inFront: 3 },
  { x: OLD_TEMPLE.x, z: OLD_TEMPLE.z, wide: 3, behind: 5.5, inFront: 4 },
];
// At Elephantine it stands among the palms at the northern end of the island.
const ISLAND_STONE = {
  x: STONE_FOR_THE_DEAD.x,
  z: riverZ(STONE_FOR_THE_DEAD.x) + STONE_FOR_THE_DEAD.d,
  far: 5,
};
const known = {};

const apart = (x, z, spot, wide, deep) =>
  Math.abs(x - spot.x) > HALF_WIDTH + wide || z - BEHIND > spot.z + deep || z + IN_FRONT < spot.z - deep;

const hides = (x, z, tree) =>
  Math.abs(tree.x - x) < CLEAR_BESIDE && tree.z > z - BEHIND && tree.z < z + CLEAR_IN_FRONT;

const behindABuilding = (x, z) =>
  GREAT_BUILDINGS.some(
    (one) => Math.abs(x - one.x) < one.wide && z > one.z - one.behind && z < one.z + one.inFront,
  );

export function memorialSpot(index, at) {
  const key = index + (at ?? "");
  if (key in known) {
    return known[key];
  }
  const { x, z, side } = cityMiddle(index, at);
  if (index === ISLAND_CITY.index && !at) {
    return (known[key] = { ...ISLAND_STONE });
  }
  const own = reservedAround(x, z);
  const lots = cityLots(index, at);
  const near = (spots) => spots.filter((spot) => Math.hypot(spot.x - x, spot.z - z) < FURTHEST * 1.5 + 4);
  const farms = near(Object.values(FARM_SPOTS).flat());
  const woods = near(Object.values(WOODS).flat());
  const yards = near([...YARDS, ...PASTURES]);
  // Two cities that lie close together don't share a place.
  const others = [];
  for (let other = 0; other < index; other++) {
    others.push(memorialSpot(other));
  }
  const isFree = (px, pz, quiet) =>
    !mayBeCity(px, pz) &&
    !mayBeCity(px, pz + IN_FRONT) &&
    !behindABuilding(px, pz) &&
    others.every((other) => !other || Math.hypot(other.x - px, other.z - pz) > FROM_ANOTHER_STONE) &&
    apart(px, pz, { x, z }, 2.1, 1.4) &&
    apart(px, pz, { x, z: z + 2 }, 0.9, 1.6) &&
    apart(px, pz, { x: x + 1.25, z: z + 2 }, 0.8, 1.6) &&
    lots.buildings.every((lot) => apart(px, pz, lot, LOT_WIDTH, LOT_DEPTH)) &&
    lots.statues.every((lot) => apart(px, pz, lot, 0.3, 0.3)) &&
    lots.wall.every((piece) => apart(px, pz, piece, 0.3, 0.3)) &&
    farms.every((farm) => apart(px, pz, farm, 0.9, 0.9)) &&
    woods.every((tree) => !hides(px, pz, tree)) &&
    (!quiet || yards.every((yard) => apart(px, pz, yard, 1.1, 1.3))) &&
    DITCH_SPOTS.every((ditch) => ditch.side !== side || Math.abs(ditch.x - px) > HALF_WIDTH + 0.4) &&
    [-HALF_WIDTH, 0, HALF_WIDTH].every((dx) =>
      [-BEHIND, IN_FRONT].every(
        (dz) => side * (pz + dz - riverZ(px + dx)) > fieldEdge(px + dx) + OFF_THE_ROAD,
      ),
    ) &&
    freeLand(px, pz + 0.55, HALF_WIDTH, 0.9, own) &&
    // Slow to ask, so it comes last.
    [-HALF_WIDTH, 0, HALF_WIDTH].every((dx) =>
      [-BEHIND, IN_FRONT].every((dz) => isDry(px + dx, pz + dz, 0.3)),
    );
  const places = [];
  for (let dx = -FURTHEST; dx <= FURTHEST; dx += STEP) {
    for (let dz = -FURTHEST; dz <= FURTHEST; dz += STEP) {
      places.push({ x: x + dx, z: z + dz, far: Math.hypot(dx, dz) });
    }
  }
  places.sort((one, other) => one.far - other.far);
  // Where there's nowhere quiet, a yard or a pasture makes way for it (src/movement/river-life.js).
  known[key] =
    places.find((place) => isFree(place.x, place.z, true)) ??
    places.find((place) => isFree(place.x, place.z, false)) ??
    null;
  return known[key];
}

// Whether something here would stand among the people who come to one of the stones.
export const byAMemorial = (x, z) =>
  CITY_SPOTS.some((city, index) => {
    const spot = memorialSpot(index);
    return spot && Math.abs(spot.x - x) < 1.5 && z > spot.z - 0.8 && z < spot.z + 2.2;
  });
