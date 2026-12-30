// Where a city that has outgrown its walls can put up its own buildings and statues, and where its new wall runs.
// The order of these lists is part of the saved game: src/rules/city-growth.js keeps their numbers. Don't change it.
import { BANK_CITY_SPOTS, besideIsland, CITY_SPOTS, riverZ, SITE_SPOTS } from "./geography.js";
import { islandRoom } from "./island.js";
import { GREAT_CITY, greatCityLots } from "./great-city.js";
import { freePlain, PLAIN_DITCHES, PLAIN_FARMS, plainAround } from "./land-spots.js";
import { fieldEdge, plainFieldEdge } from "./river-shape.js";

// A building needs this much on each side of its middle.
export const LOT_WIDTH = 0.62;
export const LOT_DEPTH = 0.55;
// Half the size of the ground inside the new wall.
export const NEW_WALL_X = 3.57;
export const NEW_WALL_Z = 3.3;
const WALL_STEP = 0.72;

// Elephantine's front is on the eastern arm of the river, with the island behind it.
const elephantine = CITY_SPOTS.findIndex(({ id }) => id === "ele");
export const ISLAND_CITY = { index: elephantine, x: CITY_SPOTS[elephantine].x, d: -0.2 };

// The same, laid out as if the river had no island in it (see besideIsland in geography.js).
function plainMiddle(index, at) {
  const { x, s, d } = at ? SITE_SPOTS[at] : BANK_CITY_SPOTS[index];
  const away = at ? d - islandRoom(x) : plainFieldEdge(x) + (s > 0 ? 2 : 2.1);
  return { x, z: riverZ(x) + s * away, side: s };
}

// The middle of a city, at home or on the site that it has moved to.
export function cityMiddle(index, at) {
  if (at) {
    const site = SITE_SPOTS[at];
    return { x: site.x, z: riverZ(site.x) + site.s * site.d, side: site.s };
  }
  const { x, s } = CITY_SPOTS[index];
  if (x === ISLAND_CITY.x) {
    return { x, z: riverZ(x) + ISLAND_CITY.d, side: s };
  }
  return { x, z: riverZ(x) + s * (fieldEdge(x) + (s > 0 ? 2 : 2.1)), side: s };
}

// Off the river and its fields, by at least `margin`, and not on land kept for something else.
function dry(x, z, side, halfWidth, halfDepth, own, margin = 0.1) {
  const corners = [-halfWidth, halfWidth].every(
    (dx) => side * (z - riverZ(x + dx)) - halfDepth >= plainFieldEdge(x + dx) + margin,
  );
  return corners && freePlain(x, z, halfWidth, halfDepth, own);
}

// Nearest to the old walls first. The way out of the gate stays open, and nothing stands in front of the god.
const BUILDINGS = [
  [-2.85, 0.5],
  [2.85, 0.5],
  [-2.85, -0.7],
  [2.85, -0.7],
  [-1.45, 2.55],
  [2.85, 1.75],
  [-1.5, -2.35],
  [-2.85, 1.75],
  [1.45, -2.35],
  [2.85, -2.35],
  [-2.85, -2.35],
  [0, -2.35],
  [-2.85, 2.95],
  [2.85, 2.95],
];
const STATUES = [
  [-1.05, 1.58],
  [2.02, 1.52],
  [-1.75, 1.58],
  [-0.85, 3.05],
  [0.85, 3.05],
];

const known = {};

export function cityLots(index, at) {
  if (index === GREAT_CITY && !at) {
    return greatCityLots;
  }
  const key = index + (at ?? "");
  if (!known[key]) {
    const { x, z, side } = plainMiddle(index, at);
    const own = plainAround(x, z);
    const fits = (list, halfWidth, halfDepth) =>
      list
        .filter(([dx, dz]) => dry(x + dx, z + dz, side, halfWidth, halfDepth, own))
        .map(([dx, dz]) => ({ x: x + dx, z: z + dz }));
    const lots = {
      buildings: fits(BUILDINGS, LOT_WIDTH, LOT_DEPTH),
      statues: fits(STATUES, 0.2, 0.2),
      wall: newWall(x, z, side, own),
    };
    lookFurther(lots, "buildings", FEWEST_BUILDINGS, LOT_WIDTH, LOT_DEPTH, { x, z, side, own });
    lookFurther(lots, "statues", FEWEST_STATUES, 0.25, 0.25, { x, z, side, own });
    const { x: cityX, z: cityZ } = cityMiddle(index, at);
    const onIsland = cityX === ISLAND_CITY.x;
    for (const list of Object.values(lots)) {
      for (const lot of list) {
        lot.z = onIsland ? lot.z + cityZ - z : besideIsland(lot.x, lot.z);
      }
    }
    known[key] = lots;
  }
  return known[key];
}

// Some cities are hemmed in by the river, the hills or the pyramids. They build a little further off, wherever there's room.
const FEWEST_BUILDINGS = 7;
const FEWEST_STATUES = 3;

function lookFurther(lots, list, fewest, halfWidth, halfDepth, { x, z, side, own }) {
  const places = [];
  for (let dx = -7; dx <= 7; dx += 0.35) {
    for (let dz = -5; dz <= 5; dz += 0.35) {
      places.push([x + dx, z + dz, Math.hypot(dx, dz * 1.2)]);
    }
  }
  const apart = (px, pz, spot, wide, deep) =>
    Math.abs(px - spot.x) > halfWidth + wide || Math.abs(pz - spot.z) > halfDepth + deep;
  const farms = Object.values(PLAIN_FARMS).flat();
  for (const [px, pz] of places.sort((one, other) => one[2] - other[2])) {
    if (lots[list].length >= fewest) {
      return;
    }
    const clear =
      apart(px, pz, { x, z }, 2, 1.4) &&
      apart(px, pz, { x, z: z + 2.9 }, 0.6, 2.9) &&
      apart(px, pz, { x: x + 1.25, z: z + 2.3 }, 0.55, 0.9) &&
      dry(px, pz, side, halfWidth, halfDepth, own, -0.05) &&
      lots.buildings.every((lot) => apart(px, pz, lot, LOT_WIDTH + 0.05, LOT_DEPTH + 0.05)) &&
      lots.statues.every((lot) => apart(px, pz, lot, 0.3, 0.35)) &&
      lots.wall.every((piece) => apart(px, pz, piece, 0.25, 0.25)) &&
      farms.every((farm) => apart(px, pz, farm, 0.85, 0.8)) &&
      PLAIN_DITCHES.every((ditch) => ditch.side !== side || Math.abs(ditch.x - px) > halfWidth + 0.6);
    if (clear) {
      lots[list].push({ x: px, z: pz });
    }
  }
}

// Three sides of a square, open towards the river. It is built outwards from the middle of the side furthest from it.
function newWall(x, z, side, own) {
  const pieces = [];
  const add = (px, pz, turn, kind, order) => {
    if (dry(px, pz, side, 0.2, 0.2, own)) {
      pieces.push({ x: px, z: pz, turn, kind, order });
    }
  };
  const across = Math.round((NEW_WALL_X * 2) / WALL_STEP);
  const far = z + side * NEW_WALL_Z;
  for (let i = 0; i < across; i++) {
    const dx = ((i + 0.5) / across - 0.5) * NEW_WALL_X * 2;
    add(x + dx, far, 0, "cityWall", Math.abs(dx));
  }
  // Where the road goes through. A city whose own gate faces this way has its new gate straight in front of it.
  add(x, far + 0.02, 0, "cityWallGate", 0.1);
  for (const end of [-1, 1]) {
    add(x + end * NEW_WALL_X, far, 0, "cityWallTower", NEW_WALL_X + 0.1);
    add(x + (end * NEW_WALL_X) / 2, far, 0, "cityWallTower", NEW_WALL_X / 2);
    const down = Math.round((NEW_WALL_Z * 2) / WALL_STEP);
    for (let i = 0; i < down; i++) {
      const away = NEW_WALL_Z - ((i + 0.5) / down) * NEW_WALL_Z * 2;
      const order = NEW_WALL_X + NEW_WALL_Z - away;
      add(x + end * NEW_WALL_X, z + side * away, Math.PI / 2, "cityWall", order);
      if (i % 3 === 2) {
        const edge = away - NEW_WALL_Z / down;
        add(x + end * NEW_WALL_X, z + side * edge, 0, "cityWallTower", order + 0.1);
      }
    }
  }
  const gate = pieces.find((piece) => piece.kind === "cityWallGate");
  const near = (one, other, reach) => Math.hypot(one.x - other.x, one.z - other.z) < reach;
  return pieces
    .filter((piece) => piece === gate || !gate || !near(piece, gate, 0.5))
    .filter((piece) =>
      pieces.some((other) => other !== piece && other.kind === "cityWall" && near(piece, other, 0.8)),
    )
    .sort((one, other) => one.order - other.order);
}
