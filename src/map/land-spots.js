// Where farms, ditches and the houses outside a city's walls can stand, nearest and best first.
import {
  CITY_SPOTS,
  GIZA_SHIFT,
  riverZ,
  SITE_SPOTS,
  stretchX,
  VALLEY_MOUTH,
  WORK_SPOTS,
} from "./geography.js";
import { fieldEdge } from "./river-shape.js";
import { isDry, toDryLand } from "./waters.js";

export const FARM_WIDTH = 1.95;
const FARM_ROWS = 4;
const FARM_LANDS = { delta: [-21.5, 26, -14], middle: [26, 48.5, 35.5], thebes: [48.5, 90, 59.7] };

// Rectangles nobody may build on: x, z, half the width, half the depth.
const reserved = [];

const reserve = (x, side, away, halfWidth, halfDepth) =>
  reserved.push([x, riverZ(x) + side * away, halfWidth, halfDepth]);

for (const spot of CITY_SPOTS) {
  reserve(spot.x, spot.s, fieldEdge(spot.x) + 2.6, 4.1, 3);
}
for (const site of Object.values(SITE_SPOTS)) {
  if (site.d !== "ch") {
    const reach = site.k.includes("pyramid") ? 2.1 : site.k.includes("quay") ? 0.9 : 1.9;
    reserve(site.x, site.s, site.d, reach, reach);
  }
}
export const THEBAN_TEMPLE = [62.6, 1, 6.5, 2.6, 3.4]; // x, side, how far from the river, half as wide and as deep
const WORK_ROOM = { barracks: 3.6, ovens: 3.5, vines: 3.9, mine: 4.8, old: 2.4 };
for (const place in WORK_ROOM) {
  const [x, away] = WORK_SPOTS[place];
  reserve(x, Math.sign(away), Math.abs(away) + (place === "old" ? 0 : 1.2), WORK_ROOM[place], 4);
}
// The track to the gold mine. Farms have always kept clear of it, and moving this would move farms in saved games.
reserve(VALLEY_MOUTH[0], 1, VALLEY_MOUTH[1] + 1.2, 4.8, 4);
reserve(WORK_SPOTS.quarry[0] + 1.6, 1, 6, 4.9, 4.2);
// The palace and its stores, the temple at Thebes, and the pyramids at Giza.
reserve(stretchX(-16.6) - 1, -1, 6, 7, 3.4);
reserve(...THEBAN_TEMPLE);
reserve(GIZA_SHIFT - 7, -1, 16.5, 9.5, 8.5);

export function freeLand(x, z, halfWidth, halfDepth = halfWidth, except = null) {
  return !reserved.some(
    (area) =>
      area !== except &&
      Math.abs(x - area[0]) < area[2] + halfWidth &&
      Math.abs(z - area[1]) < area[3] + halfDepth,
  );
}

// The same uneven number every time for the same spot, so that nothing moves between games.
export function unevenness(x, z) {
  const value = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

// The Sphinx, and the road up to it.
reserved.push([GIZA_SHIFT - 4.4, riverZ(GIZA_SHIFT - 11) - 5.6, 2.6, 4]);

// Every third strip of land beyond the fields is left for a ditch, and the farms stand on the others.
export const FARM_SPOTS = {};
// Where they were before the arms of the river were drawn. The woods were laid out around these, and mustn't change.
export const FIRST_FARM_SPOTS = {};
export const DITCH_SPOTS = [];
for (const field in FARM_LANDS) {
  const [fromX, toX, middle] = FARM_LANDS[field];
  const spots = [];
  let strip = 0;
  for (let x = fromX + FARM_WIDTH / 2; x < toX; x += FARM_WIDTH) {
    strip++;
    for (const side of [-1, 1]) {
      const near = fieldEdge(x);
      const river = riverZ(x);
      const uneven = unevenness(x, side);
      if (strip % 3 === (side > 0 ? 2 : 0)) {
        const clear = [1, 2, 3, 4, 5].every((away) => freeLand(x, river + side * (near + away), 0.6, 0.4));
        if (clear) {
          DITCH_SPOTS.push({ x, side, near, far: Math.abs(x - middle) + uneven * 9 });
        }
        continue;
      }
      // The Delta is so wide that farms stand among the fields as well as beyond them.
      const inner = Math.max(0, Math.floor((near - 3.2) / 2));
      for (let row = -inner; row < FARM_ROWS; row++) {
        const z = river + side * (near + 1.7 + row * (row < 0 ? 2 : 2.35));
        if (freeLand(x, z, 0.75, 0.7)) {
          spots.push({
            x: x + (unevenness(z, x) - 0.5) * 0.5,
            z: z + side * (unevenness(x, z) - 0.3) * (row < 0 ? 0.2 : 0.7),
            side,
            row,
            far: Math.abs(x - middle) + Math.max(0, row) * 6 + uneven * 3,
          });
        }
      }
    }
  }
  FIRST_FARM_SPOTS[field] = spots.sort((one, other) => one.far - other.far);
  FARM_SPOTS[field] = FIRST_FARM_SPOTS[field].map((spot) => toDryLand(spot, 0.7));
}
DITCH_SPOTS.sort((one, other) => one.far - other.far);

// The piece of land that was kept free for a city or a building site, so that its own things may stand on it.
export const reservedAround = (x, z) =>
  reserved.find((area) => Math.abs(area[0] - x) < 0.1 && Math.abs(area[1] - z) < 2);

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
      const far = Math.hypot((x - middleX) / 1.15, z - middleZ) + unevenness(x, z) * 0.9;
      if (far < reach) {
        spots.push({ x, z, far, chance: unevenness(z, x) });
      }
    }
  }
  return spots.sort((one, other) => one.far - other.far);
}
