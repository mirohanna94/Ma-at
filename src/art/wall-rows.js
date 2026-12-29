// The rows that a wall is built in, and where each brick of a row lies. Used by whoever draws the wall
// (src/art/being-built.js) and by whoever builds it (src/movement/builders-at-work.js), so that the two always agree.
import { clamp } from "../lib/maths.js";

// How long, high and deep one of them is, and how many somebody carries, for somebody who is as tall as a person is here (0.8 or so).
export const KINDS = {
  brick: { thing: "layBrick", long: 0.21, high: 0.08, deep: 0.12, load: 6 },
  stone: { thing: "layStone", long: 0.3, high: 0.16, deep: 0.17, load: 1 },
};
export const HEAPING = 0.06; // the first of the work is to bring the bricks

/** The rows of a wall, and how far it is. `wide`, `deep` and `high` are its size on the map, `size` that of its builders, and
 * `block` makes the bricks bigger, for a building so big that nobody could see them. */
export function wallSoFar({ wide, deep, high, size, of = "brick", block = 1, rows: given }, built) {
  const kind = KINDS[of];
  const rowHigh = kind.high * size * block;
  const rows = given ?? Math.max(1, Math.round(high / rowHigh));
  const share = clamp((built - HEAPING) / (1 - HEAPING), 0, 1);
  const row = Math.min(rows, Math.floor(share * rows + 1e-6));
  return {
    rows,
    row,
    inRow: share * rows - row, // how much of the next row is there
    height: share >= 1 ? high : row * (high / rows),
    rowHigh: high / rows,
    round: 2 * (wide + deep),
    heaped: clamp(built / HEAPING, 0, 1),
  };
}

// Where each brick of a row lies, seen from the middle of the building. One gang goes all the way round, two take half each,
// and four take a side each.
export const SIDES = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const ACROSS = 0.22;
export function placesInRow({ wide, deep, size, of = "brick", block = 1, solid = false }, gang, gangs) {
  if (solid) {
    // Each layer is laid from the corner at the back on the left to the one at the front on the right, along a slanting edge.
    const count = Math.max(6, Math.round((wide + deep) / size / 0.35));
    const aside = gangs > 1 ? ((gang / (gangs - 1)) * 2 - 1) * ACROSS : 0;
    return Array.from({ length: count }, (_, i) => ({
      x: (clamp((i + 0.5) / count + aside, 0.02, 0.98) - 0.5) * wide,
      z: (clamp((i + 0.5) / count - aside, 0.02, 0.98) - 0.5) * deep,
      side: gang % 2 ? 1 : 0,
    }));
  }
  const kind = KINDS[of];
  const inset = (kind.deep * size * block) / 2;
  const [w, d] = [wide - inset * 2, deep - inset * 2];
  const round = 2 * (w + d);
  const from =
    gangs === 4 ? [-w / 2, w / 2, w / 2 + d, w * 1.5 + d][gang] : gangs === 2 ? round * (gang / 2 - 0.25) : 0;
  const long = gangs === 4 ? (gang % 2 ? d : w) : round / gangs;
  const count = Math.max(2, Math.round(long / (kind.long * size * block)));
  return Array.from({ length: count }, (_, i) => {
    // From the middle of the front to the right, and on to the back.
    const s = (((from + ((i + 0.5) / count) * long) % round) + round) % round;
    if (s < w / 2 || s >= w * 1.5 + 2 * d) {
      return { x: s < w / 2 ? s : s - round, z: d / 2, side: 0 };
    }
    if (s < w / 2 + d) {
      return { x: w / 2, z: d / 2 - (s - w / 2), side: 1 };
    }
    if (s < w * 1.5 + d) {
      return { x: w / 2 - (s - w / 2 - d), z: -d / 2, side: 2 };
    }
    return { x: -w / 2, z: s - w * 1.5 - d - d / 2, side: 3 };
  });
}
