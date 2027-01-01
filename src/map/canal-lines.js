// Where each canal runs that the pharaoh's builders can dig, from the river to where its water ends. Saved games keep only how
// far each one has come, so a line can be moved.
import { fromRiver, riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { clamp } from "../lib/maths.js";
import { levelByDitch } from "./ditch-lines.js";
import { TOWN_CANAL_LINES } from "./town-canal-lines.js";

const fromBank = (x, side) => [x, riverZ(x) + side * (riverHalfWidth(x) - 0.2)];
const beside = (x, side, away) => [x, riverZ(x) + side * fromRiver(away, x)];

export const CANAL_LINES = {
  // An arm that the Nile once had: behind Abydos, Hermopolis and Herakleopolis, and into the water that runs to the Fayum.
  arm: [
    fromBank(59.3, -1),
    beside(59.1, -1, 5.33),
    beside(58.5, -1, 9.11),
    beside(57, -1, 11.53),
    beside(53, -1, 11.14),
    beside(49.4, -1, 9.51),
    beside(45, -1, 9.71),
    beside(41.4, -1, 9.78),
    beside(37.6, -1, 9.91),
    beside(34.8, -1, 9.76),
    beside(32.4, -1, 9.44),
  ],
  edfu: [
    fromBank(74.7, -1),
    beside(74.8, -1, 3.63),
    beside(74.6, -1, 7.29),
    beside(73, -1, 9.81),
    beside(70, -1, 11.2),
    beside(67.4, -1, 10.86),
    beside(66.6, -1, 9.42),
  ],
  // Out of the arm of the river behind Bubastis, down the dry valley that leads to the Red Sea.
  wadi: [
    beside(-2.05, 1, 13.92),
    beside(0.5, 1, 14.07),
    beside(2.3, 1, 16.6),
    beside(2.1, 1, 20.14),
    beside(3.3, 1, 22.72),
    beside(5.4, 1, 23.76),
  ],
  // Out of the arm behind Sais, along the edge of the Libyan desert.
  sais: [
    beside(-15.4, -1, 15.81),
    beside(-13.2, -1, 17.58),
    beside(-11.6, -1, 20.81),
    beside(-12.3, -1, 24.87),
    beside(-15.5, -1, 28.03),
    beside(-19.5, -1, 29.98),
  ],
  // On the bank opposite Memphis, past Heliopolis, and into the long arm. The track from the copper mine keeps the ground beside it.
  memphis: [
    fromBank(13.7, 1),
    beside(13.9, 1, 5.6),
    beside(13.2, 1, 8.6),
    beside(11, 1, 9.9),
    beside(8, 1, 10.0),
    beside(3, 1, 10.27),
    beside(-1.6, 1, 11.66),
  ],
  // Round the back of Thebes, below the hills.
  karnak: [
    fromBank(71.6, 1),
    beside(72, 1, 6.47),
    beside(71.6, 1, 11.35),
    beside(69.6, 1, 15.31),
    beside(66, 1, 17.67),
    beside(62.5, 1, 18.9),
    beside(60, 1, 19.5),
  ],
  // From the water that runs into the Fayum, round the far side of the green land there.
  fayum: [
    beside(29.4, -1, 14.41),
    beside(31.7, -1, 17.42),
    beside(32.6, -1, 21.07),
    beside(30.8, -1, 24.24),
    beside(27, -1, 25.6),
    beside(22.5, -1, 25.76),
    beside(18, -1, 25.57),
  ],
};
// The bank on which a canal encloses land between itself and the river: -1 in the west and 1 in the east. The others only
// have green land along them.
const ENCLOSES = { arm: -1, edfu: -1, memphis: 1, karnak: 1 };
export const CANAL_HALF = 0.34;

function farFrom(line, x, z) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [fromX, fromZ] = line[i - 1];
    const dx = line[i][0] - fromX;
    const dz = line[i][1] - fromZ;
    const share = clamp(((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - fromX - dx * share, z - fromZ - dz * share));
  }
  return best;
}
/** How far a place is from the middle of the nearest canal, dug or not. */
export const farFromCanals = (x, z) =>
  Math.min(...Object.values(CANAL_LINES).map((line) => farFrom(line, x, z)));
/** The same for the canals that could run to towns in the desert. */
export const farFromTownCanals = (x, z) =>
  Math.min(...Object.values(TOWN_CANAL_LINES).map((line) => farFrom(line, x, z)));
/** How far up or down the river a place is from where the canal ends, whose fields don't stop in a straight line there. */
export const fromCanalEnd = (id, x) => Math.abs(x - (CANAL_LINES[id] ?? TOWN_CANAL_LINES[id]).at(-1)[0]);
// Whether a place lies between a canal and the river.
export function insideCanal(id, x, z) {
  const side = ENCLOSES[id];
  if (!side) {
    return false;
  }
  const line = CANAL_LINES[id];
  const corners = [...line, [line.at(-1)[0], riverZ(line.at(-1)[0])], [line[0][0], riverZ(line[0][0])]];
  let inside = false;
  corners.forEach(([x1, z1], i) => {
    const [x0, z0] = corners.at(i - 1);
    if (z1 > z !== z0 > z && x < ((x0 - x1) * (z - z1)) / (z0 - z1) + x1) {
      inside = !inside;
    }
  });
  return inside && side * (z - riverZ(x)) > riverHalfWidth(x) + 0.3;
}

// The land along them is level: 1 beside the water and as far as the river, and 0 from four steps away on the other side.
const REACH = 4;
// For each, the lines that come near and what a place is worth beside them. Most places are far from all of them.
const boxes = Object.entries({ ...CANAL_LINES, ...TOWN_CANAL_LINES }).map(([id, line]) => {
  const [xs, zs] = [0, 1].map((way) => line.map((point) => point[way]));
  const side = ENCLOSES[id];
  // As far as the river, where one encloses the land.
  const banks = side ? xs.map((x) => riverZ(x)) : [];
  return {
    id,
    line,
    x: [Math.min(...xs) - REACH, Math.max(...xs) + REACH],
    z: [Math.min(...zs, ...banks) - REACH, Math.max(...zs, ...banks) + REACH],
  };
});
const canalsNear = (x, z) =>
  boxes.filter((box) => x > box.x[0] && x < box.x[1] && z > box.z[0] && z < box.z[1]);

export const besideCanal = (x, z) =>
  canalsNear(x, z).reduce(
    (most, { id, line }) =>
      insideCanal(id, x, z) ? 1 : Math.max(most, clamp((REACH - farFrom(line, x, z)) / 0.7, 0, 1)),
    levelByDitch(x, z),
  );

// And right beside the water no city raises it.
export const canalBed = (x, z) =>
  canalsNear(x, z).reduce(
    (most, { line }) => Math.max(most, clamp((1.65 - farFrom(line, x, z)) / 0.7, 0, 1)),
    0,
  );
