// The lands around Egypt: Nubia up the river, Libya along the coast to the west, and Canaan along the coast to the
// north-east. They lie nearer than they really are, and their rivers, hills and towns are in the right order.
import { clamp } from "../lib/maths.js";
import { fromRiver, riverZ, WIDER } from "./geography.js";
import { canaanCoastZ, coastAt } from "./waters.js";

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};
const ridge = (value) => 1 - Math.abs(Math.sin(value));

// Where the view goes when you tap the name of a land, and where its name stands on the map.
export const FOREIGN_LANDS = {
  nubia: { x: 134, z: 0, d: 44, name: { x: 131, z: 9 } },
  libya: { x: -8, z: -68, d: 40, name: { x: 2, z: -61 } },
  canaan: { x: -40, z: 67, d: 48, name: { x: -39, z: 81 } },
};

// ---- Nubia. `side` is the bank, -1 for the west, and `away` how far from the river.
const beside = (x, side, away) => ({ x, side, z: riverZ(x) + side * fromRiver(away) });
export const NUBIAN_PLACES = {
  buhen: beside(112, -1, 3.4),
  kerma: beside(129, 1, 5),
  napata: beside(147, -1, 3.7),
};
// The soldiers' road to Kush ends on the east bank, where the ferry crosses to the old fort.
export const KUSH_LANDING = beside(110.9, 1, 3.3);
// The flat-topped mountain where Amun was believed to live, behind his temple at Napata.
export const HOLY_MOUNTAIN = beside(147.5, -1, 9.6);
// Where the river breaks over rocks: the second, third and fourth cataracts.
export const RAPIDS = [107.5, 122, 156];

// A narrow strip of fields that comes and goes. The desert is never far off.
export function nubiaGreen(x, z) {
  if (x < 88 || x > 176) {
    return 0;
  }
  const wide = WIDER + 2.5 + 0.9 * Math.sin(x * 0.31 + (z > riverZ(x) ? 2 : 0)) + 0.8 * Math.sin(x * 0.083);
  const rocky = Math.min(...RAPIDS.map((at) => smooth((Math.abs(x - at) - 2) / 3)));
  return smooth((wide - Math.abs(z - riverZ(x))) / 0.8) * rocky;
}

// ---- Libya: thin grass near the sea, where the herds are, and a low green hill further along the coast.
export function libyaGreen(x, z) {
  if (z > -48 || x > 16) {
    return 0;
  }
  const nearSea = smooth(1 - (x - coastAt(z)) / 30);
  const patches = 0.6 + 0.4 * Math.sin(x * 0.5 + z * 0.23) * Math.sin(z * 0.41 - x * 0.13);
  return nearSea * patches * smooth((-z - 48) / 10) * 0.95;
}
export const LIBYA_HILLS = (x, z) =>
  z < -72 && x < 8
    ? smooth((-z - 72) / 6) * smooth((x + 21) / 6) * smooth((8 - x) / 8) * (1 + ridge(x * 0.4 + z * 0.2))
    : 0;
// The first camp stands where the soldiers' road from Sais ends (src/map/road-lines.js), and the chief's is the big one.
export const LIBYAN_CAMPS = [
  { x: -12.4, z: -59.4, tents: 9 },
  { x: -3, z: -70, tents: 12, chief: true },
  { x: -15, z: -75, tents: 6 },
];
// Where they pray to Ash, a walk from the chief's camp.
export const STONES_OF_ASH = { x: 1.6, z: -74.2 };

// ---- Canaan: a plain beside the sea, hills behind it, the valley of the Jordan, and in the north the mountains where the
// cedars grow.
export const CANAAN_LAND = { fromX: -84, fromZ: 50 };
// The coast road from Egypt ends at the south gate of Gaza.
export const GAZA_GATE = { x: -25.6, z: 56.4 };
export const CANAAN_TOWNS = {
  gaza: { x: -27.25, z: 58.6 },
  jerusalem: { x: -32, z: 68.3 },
  byblos: { x: -61, z: 67 },
};
// Where each enemy puts up a stone after beating Egypt: beside the river road below Napata, at the well near the chief's camp,
// and outside the gate of Gaza.
export const ENEMY_STONE_SPOTS = {
  kush: beside(139.4, -1, 2.3),
  libya: { x: 2.6, z: -65 },
  coast: { x: -22.2, z: 60 },
};
const JORDAN_Z = 77;
export const DEAD_SEA = { x: -26, z: JORDAN_Z, wide: 5, deep: 1.5 };
export const SEA_OF_GALILEE = { x: -47, z: JORDAN_Z + 0.6, wide: 1.8, deep: 1.2 };
export const JORDAN = {
  half: 0.24,
  line: Array.from({ length: 34 }, (_, i) => {
    const x = -46 + i * 0.5;
    return [x, JORDAN_Z + 0.3 * Math.sin(i * 0.9) + 0.5 * (1 - i / 33)];
  }),
};
const inValley = (x, z) => (x < -53 || x > -14 ? 0 : smooth((3.4 - Math.abs(z - JORDAN_Z)) / 2.4));
const townRoom = (x, z) =>
  Math.min(
    1,
    ...Object.values(CANAAN_TOWNS).map((town) => smooth((Math.hypot(town.x - x, town.z - z) - 2.6) / 2)),
  );

export function canaanHills(x, z) {
  const inland = z - canaanCoastZ(x);
  if (z < 55 || inland < 3 || x > 6) {
    return 0;
  }
  // The desert of the Negev is in the south, and Lebanon in the north.
  const north = smooth((6 - x) / 26);
  const lebanon = smooth((-50 - x) / 8);
  const rise = smooth((inland - 3.2) / (lebanon ? 5 : 6));
  const bumps = 0.55 + 0.45 * ridge(x * 0.31 + z * 0.23) + 0.3 * ridge(z * 0.52 - x * 0.17);
  const high = 1.25 + 3.2 * lebanon;
  const edge = clamp((94 - z) / 9, 0, 1);
  return bumps * high * rise * north * (1 - inValley(x, z)) * townRoom(x, z) * edge;
}

export function canaanGreen(x, z) {
  const inland = z - canaanCoastZ(x);
  if (z < 52 || inland < 0) {
    return 0;
  }
  const north = smooth((-12 - x) / 16);
  const patches = 0.72 + 0.28 * Math.sin(x * 0.43 + z * 0.31) * Math.sin(z * 0.57);
  return north * patches * smooth((90 - z) / 9);
}

// The floor of the two lakes, which lie lower than the land.
export function canaanLakes(x, z) {
  if (z < 70 || x < -52 || x > -18) {
    return Infinity;
  }
  const inside = Math.min(
    ...[DEAD_SEA, SEA_OF_GALILEE].map((lake) =>
      Math.hypot((x - lake.x) / lake.wide, (z - lake.z) / lake.deep),
    ),
  );
  return inside < 1.3 ? (inside - 1) * 0.9 : Infinity;
}
