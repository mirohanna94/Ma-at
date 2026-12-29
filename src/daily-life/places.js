// Where there's room outside a city for a market, a meal or a game. Cities grow and build, so the room is looked for on the
// land as it is now, once a season, and a place is kept for as long as nothing else needs the ground.
import { cityModels } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { standingMarks } from "../art/land-marks.js";
import { COUNTRY } from "../art/small-scenes.js";
import { cityPlans } from "../map/growing-cities.js";
import { wildThings } from "../map/wild-things.js";
import { GIZA_SHIFT, riverZ, WORK_SPOTS, workSpot } from "../map/geography.js";
import { freeLand, reservedAround, THEBAN_TEMPLE } from "../map/land-spots.js";
import { memorialSpot } from "../map/memorial-spots.js";
import { PALACE_SPOT } from "../map/palace-spot.js";
import { prayingSpot } from "../map/praying-spots.js";
import { PASTURES, YARDS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { memorials } from "../rules/memorials.js";
import { state } from "../rules/state.js";
import { standingHeight, waterTop } from "../movement/river-people.js";
import { roadZ } from "../movement/road.js";
import { campsNow } from "../movement/soldiers-camps.js";
import { alsoStands, blockedAround } from "../movement/town-ways.js";

// On both sides of the city, between the river and the desert behind it.
const FURTHEST = { x: 3, back: 4.5, front: 4.5 };
const FROM_THE_HOUSES = 0.06; // the city grows a little in a season
const STEP = 0.35;
const BETWEEN = 0.45; // points that are tried on the ground
const OFF_THE_FIELDS = 0.12;
const FROM_THE_ROAD = 0.25;
const FROM_THE_NEXT = 3; // between the markets, or the feasts, of two cities that lie close together
const ABOVE_THE_WATER = 0.055;
// How much further away a place may be if that keeps the road, or somebody's yard, as it is.
const A_DETOUR = 6;
const FOR_A_YARD = 2;
const BEHIND = -1.2;
const FOR_BEING_SEEN = 2.5;
// The trees on the side of the viewer would cover it.
const FOR_EACH_TREE = 3;
const isTree = ({ kind }) => /^(palm|acacia)/.test(kind);
export const treesNear = (x, z) =>
  [...wildThings, ...standingMarks()].filter(
    (tree) => isTree(tree) && Math.abs(tree.x - x) < 12 && Math.abs(tree.z - z) < 9,
  );
// Trees between a place and whoever looks at it from the south.
export const treesBefore = ({ x, z, halfWide, halfDeep }, trees) =>
  trees.filter(
    (tree) => Math.abs(tree.x - x) < halfWide + 0.45 && tree.z > z - halfDeep && tree.z < z + halfDeep + 1.5,
  ).length;

// What the pharaohs have built, and the places where his crews work: x, z, half as wide and half as deep.
const [templeX, , templeAway, templeWide, templeDeep] = THEBAN_TEMPLE;
const GIZA_Z = riverZ(GIZA_SHIFT - 11);
const BUILDINGS = [
  // The pyramids of Giza, and the Sphinx with the road up to it.
  [GIZA_SHIFT - 12.6, GIZA_Z - 10, 2.8, 2.8],
  [GIZA_SHIFT - 7, GIZA_Z - 11.2, 2.6, 2.6],
  [GIZA_SHIFT - 2.7, GIZA_Z - 10.8, 1.7, 2.1],
  [GIZA_SHIFT - 4.4, GIZA_Z - 5.6, 1.5, 4],
  [PALACE_SPOT.x - 1, PALACE_SPOT.z, 6, 3.4],
  [templeX, riverZ(templeX) + templeAway, templeWide, templeDeep],
  ...Object.keys(WORK_SPOTS).map((name) => [workSpot(name).x, workSpot(name).z, 1.7, 1.7]),
];
const onABuilding = ({ x, z, halfWide, halfDeep }) =>
  BUILDINGS.some(
    ([bx, bz, wide, deep]) => Math.abs(x - bx) < wide + halfWide && Math.abs(z - bz) < deep + halfDeep,
  );

// Looking for room and for ways through a town is slow, so only so much of it is done in one picture. The rest waits.
const MOST_LOOKING = 5; // thousandths of a second
let lookedSince = 0;
export function startLooking() {
  lookedSince = performance.now();
}
export const mayLook = () => performance.now() - lookedSince < MOST_LOOKING;

const found = new Map(); // name → { x, z, halfWide, halfDeep, turn, size, scene }
const PART = 5.6;
const onTheGround = (size) => ({
  size,
  halfWide: size.halfWide * COUNTRY,
  halfDeep: size.halfDeep * COUNTRY,
});
// The middle of the city as it is now, or of one that hasn't grown over the land.
export const middleOf = (index) =>
  cityPlans[index] && !state.cities[index].at ? cityPlans[index].middle : cityModels[index];

const overlaps = (one, other, room = 0.15) =>
  Math.abs(one.x - other.x) < one.halfWide + other.halfWide + room &&
  Math.abs(one.z - other.z) < one.halfDeep + other.halfDeep + room;

// Ground near a city that belongs to something else, or where people already walk.
function kept(index) {
  const { x, z, st0 } = cityModels[index];
  const praying = prayingSpot(index, state.cities[index].at);
  const camps = campsNow().filter(({ place }) => Math.abs(place.x - x) < 12);
  return [
    // The way in and out of the gate, and the street in front of the walls.
    { x, z: z + 1.7, halfWide: 2.2, halfDeep: 0.55 },
    { x, z: z + 3, halfWide: 0.45, halfDeep: 0.9 },
    ...(st0.visible ? [{ x: praying.x, z: praying.z, halfWide: 1.3, halfDeep: 1.4 }] : []),
    ...memorials()
      .map(({ city, at }) => memorialSpot(city, at))
      .filter(Boolean)
      .map((stone) => ({ x: stone.x, z: stone.z + 0.6, halfWide: 0.9, halfDeep: 1.2 })),
    ...camps.map(({ place }) => ({ x: place.x, z: place.z, halfWide: 1.5, halfDeep: 1.5 })),
  ];
}

function isFree(spot, index, belongs, blocked, keptClear) {
  const { x, z, halfWide, halfDeep } = spot;
  const side = cityModels[index].z > riverZ(cityModels[index].x) ? 1 : -1;
  for (const px of [x - halfWide, x, x + halfWide]) {
    if (side * (z - riverZ(px)) - halfDeep < fieldEdge(px) + OFF_THE_FIELDS) {
      return false;
    }
  }
  for (const px of [x - halfWide, x, x + halfWide]) {
    for (const pz of [z - halfDeep, z, z + halfDeep]) {
      if (cityCovers(px, pz, FROM_THE_HOUSES)) {
        return false;
      }
    }
  }
  if (
    onABuilding(spot) ||
    (belongs.keepsSites && !freeLand(x, z, halfWide, halfDeep, belongs.own)) ||
    belongs.some((other) => overlaps(spot, other)) ||
    keptClear({ x, z, side })
  ) {
    return false;
  }
  for (const [name, other] of found) {
    const theSame = name.slice(0, -1) === spot.name.slice(0, -1) ? FROM_THE_NEXT : 0.15;
    if (name !== spot.name && other.turn >= state.turn - 1 && overlaps(spot, other, theSame)) {
      return false;
    }
  }
  const across = Math.ceil((halfWide * 2) / BETWEEN);
  const deep = Math.ceil((halfDeep * 2) / BETWEEN);
  for (let i = 0; i <= across; i++) {
    for (let j = 0; j <= deep; j++) {
      const [px, pz] = [x - halfWide + (i / across) * halfWide * 2, z - halfDeep + (j / deep) * halfDeep * 2];
      if (standingHeight(px, pz) < waterTop() + ABOVE_THE_WATER || blocked(px, pz)) {
        return false;
      }
    }
  }
  return true;
}

// The place nearest to the houses that is large enough, or null. `sizes` are tried in turn, and `from` says on which side it
// would rather be. Everything in it is drawn as small as people are out in the country, around its middle (drawScene in
// src/art/small-scenes.js), so `sizes` and what comes back say how much room there is at the size of the scene.
export function placeFor(what, index, sizes, from, keptClear) {
  const name = what + index;
  const last = found.get(name);
  if (last?.turn === state.turn && last.at === state.cities[index].at) {
    return last.nowhere ? null : last.scene;
  }
  if (!mayLook()) {
    return last && !last.nowhere && last.at === state.cities[index].at ? last.scene : null;
  }
  const { x, z } = middleOf(index);
  const side = z > riverZ(x) ? 1 : -1;
  const belongs = kept(index);
  const trees = treesNear(x, z);
  belongs.own = reservedAround(x, z);
  alsoStands(name, null);
  const parts = new Map();
  const blocked = (px, pz) => {
    const part = Math.round((px - x) / PART);
    if (!parts.has(part)) {
      parts.set(part, blockedAround({ x: x + part * PART, z }));
    }
    return parts.get(part)(px, pz);
  };
  const stamp = { name, turn: state.turn, at: state.cities[index].at };
  let place = null;
  if (last && !last.nowhere && last.at === stamp.at && isFree(last, index, belongs, blocked, keptClear)) {
    place = { ...last, ...stamp };
  }
  found.delete(name);
  // Where the pharaoh could still build, only when there's nowhere else.
  const tries = [1, 9].flatMap((mostTrees) =>
    sizes.flatMap((size) => [true, false].map((keepsSites) => ({ size, keepsSites, mostTrees }))),
  );
  for (const { size, keepsSites, mostTrees } of place ? [] : tries) {
    belongs.keepsSites = keepsSites;
    const spots = [];
    const reach = (cityPlans[index]?.middle.reach ?? 0) + FURTHEST.x;
    for (let dx = -reach; dx <= reach; dx += STEP) {
      for (let dz = -FURTHEST.back; dz <= FURTHEST.front; dz += STEP) {
        if (cityCovers(x + dx, z + dz, FROM_THE_HOUSES)) {
          continue;
        }
        const spot = { ...onTheGround(size), ...stamp, x: x + dx, z: z + dz };
        const onTheRoad =
          Math.abs(spot.z - roadZ(spot.x, side)) < size.halfDeep + FROM_THE_ROAD ? A_DETOUR : 0;
        const inAYard = [...YARDS, ...PASTURES].some((yard) =>
          overlaps(spot, { x: yard.x, z: yard.z, halfWide: 1, halfDeep: 1.3 }),
        );
        const hidden = treesBefore(spot, trees);
        if (hidden > mostTrees) {
          continue;
        }
        spot.far =
          Math.hypot(spot.x - x - from.x, spot.z - z - from.z) +
          onTheRoad +
          (inAYard ? FOR_A_YARD : 0) +
          (dz < BEHIND ? FOR_BEING_SEEN : 0) +
          hidden * FOR_EACH_TREE;
        spots.push(spot);
      }
    }
    spots.sort((one, other) => one.far - other.far);
    place = spots.find((spot) => isFree(spot, index, belongs, blocked, keptClear)) ?? null;
    if (place) {
      break;
    }
  }
  found.set(name, place ?? { ...stamp, nowhere: true, x: 1e6, z: 1e6, halfWide: 0, halfDeep: 0 });
  if (!place) {
    return null;
  }
  alsoStands(name, place);
  const { x: placeX, z: placeZ, size } = place;
  const theSame = last?.scene?.x === placeX && last.scene.z === placeZ && last.size === size;
  place.scene = theSame ? last.scene : { ...size, x: placeX, z: placeZ };
  return place.scene;
}

// Lets go of the places that nobody has asked for since the last season.
export function clearOldPlaces() {
  for (const [name, place] of found) {
    if (place.turn < state.turn - 1 || place.turn > state.turn) {
      alsoStands(name, null);
      found.delete(name);
    }
  }
}

// Whether a yard or a herd would stand in one of the places.
export const inDailyPlace = ({ x, z }) =>
  [...found.values()].some((place) => overlaps(place, { x, z, halfWide: 1, halfDeep: 1.3 }));

// Where everything is, for trying things out.
export const placesNow = () => Object.fromEntries(found);
