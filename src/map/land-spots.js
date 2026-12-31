// Where farms, ditches and the houses outside a city's walls can stand, nearest and best first.
import { ISLAND, islandRoom } from "./island.js";
import {
  BANK_CITY_SPOTS,
  beforeIsland,
  beforeWider,
  besideIsland,
  CITY_SPOTS,
  FIRST_CITY_SPOTS,
  FIRST_SITE_SPOTS,
  fromRiver,
  GIZA_SHIFT,
  riverZ,
  SITE_SPOTS,
  stretchX,
  VALLEY_MOUTH,
  WIDER,
  WORK_SPOTS,
} from "./geography.js";
import { HOUSE_FROM, ORCHARD, PALACE_SPOT, ROOMS_SIDE } from "./palace-spot.js";
import { fieldEdge, plainFieldEdge } from "./river-shape.js";
import { isDry, toDryLand } from "./waters.js";

export const FARM_WIDTH = 1.95;
const FARM_ROWS = 4;
const FARM_LANDS = { delta: [-21.5, 26, -14], middle: [26, 48.5, 35.5], thebes: [48.5, 90, 59.7] };

// Rectangles nobody may build on: x, z, half the width, half the depth.
const reserved = [];

const around = (x, side, away, halfWidth, halfDepth) => [x, riverZ(x) + side * away, halfWidth, halfDepth];
const reserve = (...area) => reserved.push(around(...area));

const forCities = (cities) => cities.map(({ x, s }) => around(x, s, plainFieldEdge(x) + 2.6, 4.1, 3));
const forSites = (sites) =>
  Object.values(sites)
    .filter((site) => site.d !== "ch")
    .map((site) => {
      const reach = site.k.includes("pyramid") ? 2.1 : site.k.includes("quay") ? 0.9 : 1.9;
      return around(site.x, site.s, site.d - islandRoom(site.x), reach, reach);
    });
reserved.push(...forCities(BANK_CITY_SPOTS), ...forSites(SITE_SPOTS));
// The island. What was kept for Elephantine on the bank before that is still kept, because farms were laid out around it.
reserve(ISLAND.x, 1, 0, ISLAND.long + 0.1, 0.9);
const nowKept = reserved.length;
export const THEBAN_TEMPLE = [62.6, 1, fromRiver(6.5), 2.6, 3.4]; // x, side, how far from the river, half as wide and as deep
const WORK_ROOM = { barracks: 3.6, ovens: 3.5, vines: 3.9, mine: 4.8, old: 2.4 };
for (const place in WORK_ROOM) {
  const [x, away] = WORK_SPOTS[place];
  reserve(x, Math.sign(away), Math.abs(away) + (place === "old" ? 0 : 1.2), WORK_ROOM[place], 4);
}
// The track to the gold mine. Farms have always kept clear of it, and moving this would move farms in saved games.
reserve(VALLEY_MOUTH[0], 1, VALLEY_MOUTH[1] + 1.2, 4.8, 4);
reserve(WORK_SPOTS.quarry[0] + 1.6, 1, fromRiver(6), 4.9, 4.2);
// The palace and its stores, the temple at Thebes, and the pyramids at Giza.
reserve(stretchX(-16.6) - 1, -1, fromRiver(6), 7, 3.4);
reserve(...THEBAN_TEMPLE);
reserve(GIZA_SHIFT - 7, -1, fromRiver(16.5), 9.5, 8.5);

const outsideOf = (areas, x, z, halfWidth, halfDepth, except) =>
  !areas.some(
    (area) =>
      area !== except &&
      Math.abs(x - area[0]) < area[2] + halfWidth &&
      Math.abs(z - area[1]) < area[3] + halfDepth,
  );
export const freePlain = (x, z, halfWidth, halfDepth = halfWidth, except = null) =>
  outsideOf(reserved, x, z, halfWidth, halfDepth, except);
export const freeLand = (x, z, halfWidth, halfDepth = halfWidth, except = null) =>
  freePlain(x, beforeIsland(x, z), halfWidth, halfDepth, except);

// The same, for a city that may come closer to some places than a farm may: `room` says how much of
// it is kept, along the river and away from it.
export const freeForCity = (x, onMap, except, room) => {
  const z = beforeIsland(x, onMap);
  return !reserved.some((area) => {
    const [along, away] = room(area);
    return (
      area !== except && Math.abs(x - area[0]) < area[2] * along && Math.abs(z - area[1]) < area[3] * away
    );
  });
};

// The same uneven number every time for the same spot, so that nothing moves between games.
export function unevenness(x, z) {
  const value = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

// The Sphinx, and the road up to it.
reserved.push([GIZA_SHIFT - 4.4, riverZ(GIZA_SHIFT - 11) - fromRiver(5.6), 2.6, 4]);

// What was free before Abydos and its neighbours moved. The farms and woods are laid out on this, so that each keeps its number.
const firstReserved = [
  ...forCities(FIRST_CITY_SPOTS),
  ...forSites(FIRST_SITE_SPOTS),
  ...reserved.slice(nowKept),
];
// Everything from here to where the banks move apart is laid out without the island (see geography.js).
export const wasFreePlain = (x, z, halfWidth, halfDepth = halfWidth) =>
  outsideOf(firstReserved, x, z, halfWidth, halfDepth);

// The great statue of Osiris at Abydos, between the city's walls and Hermopolis. Nothing else is put on its ground.
const abydos = CITY_SPOTS.find((city) => city.id === "abd");
export const OSIRIS_SPOT = {
  x: abydos.x - 2.8,
  z: riverZ(abydos.x) + abydos.s * (plainFieldEdge(abydos.x) + 1.25),
};
reserved.push([OSIRIS_SPOT.x, OSIRIS_SPOT.z, 0.75, 0.85]);
// The rooms of the palace and its orchard. Farms keep some distance, or their animals would stand in the kitchens.
const NEXT_TO_ROOMS = 0.7;
const BESIDE_WING = 0.3; // the farms behind it were there first
const palaceGround = (near, far, from, to, more) =>
  reserved.push([
    PALACE_SPOT.x - (near + far) / 2,
    PALACE_SPOT.z + (from + to) / 2,
    (far - near) / 2 + more,
    (to - from) / 2 + more,
  ]);
palaceGround(ORCHARD.near, ROOMS_SIDE.far, HOUSE_FROM, ROOMS_SIDE.to, NEXT_TO_ROOMS);
palaceGround(ROOMS_SIDE.near, ROOMS_SIDE.far, ROOMS_SIDE.from, HOUSE_FROM, BESIDE_WING);

// Every third strip of land beyond the fields is left for a ditch, and the farms stand on the others.
export const PLAIN_FARMS = {};
// Where they were before the arms of the river were drawn. The woods were laid out around these, and mustn't change.
export const FIRST_FARM_SPOTS = {};
export const PLAIN_DITCHES = [];
for (const field in FARM_LANDS) {
  const [fromX, toX, middle] = FARM_LANDS[field];
  const spots = [];
  let strip = 0;
  for (let x = fromX + FARM_WIDTH / 2; x < toX; x += FARM_WIDTH) {
    strip++;
    for (const side of [-1, 1]) {
      const near = plainFieldEdge(x);
      const river = riverZ(x);
      const uneven = unevenness(x, side);
      if (strip % 3 === (side > 0 ? 2 : 0)) {
        const clear = [1, 2, 3, 4, 5].every((away) =>
          wasFreePlain(x, river + side * (near + away), 0.6, 0.4),
        );
        if (clear) {
          PLAIN_DITCHES.push({ x, side, near, far: Math.abs(x - middle) + uneven * 9 });
        }
        continue;
      }
      // The Delta is so wide that farms stand among the fields as well as beyond them.
      const inner = Math.max(0, Math.floor((near - WIDER - 3.2) / 2));
      for (let row = -inner; row < FARM_ROWS; row++) {
        const z = river + side * (near + 1.7 + row * (row < 0 ? 2 : 2.35));
        if (wasFreePlain(x, z, 0.75, 0.7)) {
          const before = z - Math.sign(z - riverZ(x)) * WIDER;
          spots.push({
            x: x + (unevenness(before, x) - 0.5) * 0.5,
            z: z + side * (unevenness(x, before) - 0.3) * (row < 0 ? 0.2 : 0.7),
            side,
            row,
            far: Math.abs(x - middle) + Math.max(0, row) * 6 + uneven * 3,
          });
        }
      }
    }
  }
  FIRST_FARM_SPOTS[field] = spots.sort((one, other) => one.far - other.far);
  PLAIN_FARMS[field] = FIRST_FARM_SPOTS[field].map((spot) => ({ ...toDryLand(spot, 0.7) }));
}
PLAIN_DITCHES.sort((one, other) => one.far - other.far);
export const FIRST_DITCH_SPOTS = PLAIN_DITCHES.map((ditch) => ({ ...ditch }));

// Farms and ditches where a city or a site stands now have moved to the nearest free ground on the same bank.
const OTHER_ROWS = [...Array(FARM_ROWS).keys()].map((row) => 1.7 + row * 2.35);
function nearestGround(spot, aways, isGood) {
  const places = [];
  for (const away of aways) {
    for (let step = -100; step <= 100; step++) {
      const x = spot.x + step * 0.2;
      const z = riverZ(x) + spot.side * (plainFieldEdge(x) + away);
      places.push({ x, z, away, far: Math.abs(step * 0.2) + Math.abs(away - aways[0]) * 2 });
    }
  }
  const ground = places.sort((one, other) => one.far - other.far).find(({ x, z }) => isGood(x, z));
  if (!ground) {
    throw new Error("There's no room left along the river");
  }
  return ground;
}
const canDig = (x, side) =>
  [1, 2, 3, 4, 5].every((away) => freePlain(x, riverZ(x) + side * (plainFieldEdge(x) + away), 0.6, 0.4));
const movedDitches = PLAIN_DITCHES.filter((ditch) => !canDig(ditch.x, ditch.side));
for (const ditch of movedDitches) {
  const alone = (x) =>
    PLAIN_DITCHES.every(
      (other) => other === ditch || other.side !== ditch.side || Math.abs(other.x - x) > FARM_WIDTH + 0.6,
    );
  ditch.x = nearestGround(ditch, [1], (x) => canDig(x, ditch.side) && alone(x)).x;
  ditch.near = plainFieldEdge(ditch.x);
}
const byDitch = (ditches, x, side) =>
  ditches.some((ditch) => ditch.side === side && Math.abs(ditch.x - x) < 1.1);
const farms = Object.values(PLAIN_FARMS).flat();
for (const farm of farms) {
  const { x, z, side } = farm;
  const builtOn = !freePlain(x, z, 0.5) && wasFreePlain(x, z, 0.5);
  if (!builtOn && !byDitch(movedDitches, x, side)) {
    continue;
  }
  const away = side * (z - riverZ(x)) - plainFieldEdge(x);
  const alone = (atX, atZ) =>
    farms.every(
      (other) => other === farm || Math.abs(other.x - atX) > 1.75 || Math.abs(other.z - atZ) > 1.75,
    );
  const ground = nearestGround(
    farm,
    [away, ...OTHER_ROWS],
    (atX, atZ) =>
      freePlain(atX, atZ, 0.75, 0.7) &&
      isDry(atX, atZ, 0.7) &&
      !byDitch(PLAIN_DITCHES, atX, side) &&
      alone(atX, atZ),
  );
  Object.assign(farm, { x: ground.x, z: ground.z, moved: true });
  farm.row = farm.row === 0 && ground.away !== away ? 1 : farm.row;
}

// Now the banks move apart for the island.
export const FARM_SPOTS = Object.fromEntries(
  Object.entries(PLAIN_FARMS).map(([field, spots]) => [
    field,
    spots.map((spot) => ({ ...spot, z: besideIsland(spot.x, spot.z) })),
  ]),
);
export const DITCH_SPOTS = PLAIN_DITCHES.map((ditch) => ({ ...ditch, near: fieldEdge(ditch.x) }));

// The piece of land that was kept free for a city or a building site, so that its own things may stand on it.
export const plainAround = (x, z) =>
  reserved.find((area) => Math.abs(area[0] - x) < 0.1 && Math.abs(area[1] - z) < 2);
export const reservedAround = (x, z) =>
  reserved.find((area) => Math.abs(area[0] - x) < 0.1 && Math.abs(area[1] - beforeIsland(x, z)) < 2);

// Streets of houses around a walled place, filling from the walls outwards.
export function houseSpots(middleX, middleZ, side, wallX, wallZ, reach) {
  const own = reservedAround(middleX, middleZ);
  const spots = [];
  for (let column = -7; column <= 7; column++) {
    for (let row = -6; row <= 6; row++) {
      const x = middleX + column * 0.7 + Math.trunc(column / 2) * 0.2;
      const z = middleZ + row * 0.66 + Math.trunc(row / 2) * 0.16;
      const away = side * (z - riverZ(x));
      const inWalls = Math.abs(x - middleX) < wallX && Math.abs(z - middleZ) < wallZ;
      const atGate = z > middleZ && Math.abs(x - middleX) < 0.6;
      const byStatue = Math.abs(x - middleX - 1.25) < 0.7 && z > middleZ && z < middleZ + 2.5;
      if (
        inWalls ||
        atGate ||
        byStatue ||
        away < fieldEdge(x) + 1 ||
        !freeLand(x, z, 0.3, 0.3, own) ||
        !isDry(x, z, 0.4)
      ) {
        continue;
      }
      const before = beforeWider(x, z);
      const far = Math.hypot((x - middleX) / 1.15, z - middleZ) + unevenness(x, before) * 0.9;
      if (far < reach) {
        spots.push({ x, z, far, chance: unevenness(before, x) });
      }
    }
  }
  return spots.sort((one, other) => one.far - other.far);
}
