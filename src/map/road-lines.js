// Where each road that the pharaoh can lay runs, as a line of points, and the shape of what stands beside it. Saved games keep
// only which roads there are and how far they have come, so a line can be moved.
import { alongTrack, MINE_ROAD } from "./desert-spots.js";
import { MINE_ROAD_LINES } from "./mine-road-ids.js";
import { CITY_SPOTS, fromRiver, riverZ, stretchX } from "./geography.js";
import { CANAL_LINES } from "./canal-lines.js";
import { WOOD_ROAD_LINES } from "./far-woods.js";
import { TOWN_CANAL_LINES } from "./town-canal-lines.js";
import { toMap } from "./great-city.js";

const plan = (list) => list.map(([u, v]) => toMap(u, v)).map(({ x, z }) => [x, z]);
const beside = (x, side, away) => [x, riverZ(x) + side * fromRiver(away, x)];
const abydos = CITY_SPOTS.find(({ id }) => id === "abd");

const LINES = {
  // Each begins in a city, where its gate stands, and ends at a place where somebody lives.
  mine: MINE_ROAD,
  ...MINE_ROAD_LINES, // these begin where boats are loaded, or where another road to a mine ends
  libya: [
    [-0.8, -3.8], // Memphis
    [-0.8, -8.4],
    [-1.2, -13],
    [-3, -17],
    [-5.5, -23],
    [-4.5, -30],
    [-7, -37],
    [-6.5, -44],
    [-9, -51],
    [-10.5, -57],
    [-10.2, -60], // the tents of the Libyans
  ],
  coast: [
    [-6.5, 4.5], // Bubastis
    [-6.8, 8.5],
    [-6.8, 13],
    [-6.6, 19],
    [-6.5, 24.5],
    [-11, 29],
    [-13.5, 36],
    [-17, 43],
    [-20, 49],
    [-22.6, 53],
    [-24.4, 55.1],
    [-25.6, 56.4], // the south gate of Gaza
  ],
  kush: [
    beside(78.5, 1, 1.6), // the landing across from Elephantine
    beside(78.6, 1, 8),
    beside(80.8, 1, 10),
    beside(83.6, 1, 8.6),
    ...Array.from({ length: 12 }, (_, i) =>
      beside(stretchX(21.6) + 8 + i * 2.13, 1, 5.4 + Math.sin(i * 1.3) * 0.5),
    ),
    beside(111.1, 1, 4.4),
    beside(111.1, 1, 1.4), // down to the landing opposite the fort at Buhen
  ],
  // From the side gate of Amun's temple, along the widest streets, to his smaller temple in the south.
  thebes: plan([
    [6.3, 9.2],
    [12, 9.2],
    [17.35, 9.2],
    [17.6, 14],
    [17.85, 20],
  ]),
  ...CANAL_LINES,
  // From behind the temple of Osiris at Abydos, out over the desert to the tombs of the first pharaohs.
  abydos: [
    [abydos.x - 2.6, riverZ(abydos.x) - fromRiver(6.4)],
    [abydos.x - 3, riverZ(abydos.x) - fromRiver(10)],
    [abydos.x - 2.2, riverZ(abydos.x) - fromRiver(14)],
    [abydos.x - 1.2, riverZ(abydos.x) - fromRiver(18.4)],
  ],
};
export const ROAD_LINES = LINES;

// Takes the corners off a line. Streets keep theirs.
function rounded(line) {
  const cut = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
    cut.push([x0 + (x1 - x0) * 0.25, z0 + (z1 - z0) * 0.25], [x0 + (x1 - x0) * 0.75, z0 + (z1 - z0) * 0.75]);
  }
  return [...cut, line.at(-1)];
}
const lineOf = (id) =>
  id === "thebes" ? LINES[id] : rounded(rounded(LINES[id] ?? TOWN_CANAL_LINES[id] ?? WOOD_ROAD_LINES[id]));

const CANAL_PIECE = 0.5;
const APART = { mine: 0.95, libya: 1, coast: 1, kush: 1, thebes: 0.62, abydos: 0.86 };
// How big the sphinxes are, and how far each row is from the middle of the road.
export const SPHINX_ROWS = {
  thebes: { apart: 0.42, size: 0.44, out: 0.24 },
  abydos: { apart: 1.05, size: 0.72, out: 0.42 },
};
const withTurn = ({ x, z, dx, dz }) => {
  const length = Math.hypot(dx, dz);
  return { x, z, turn: -Math.atan2(dz, dx), side: [-dz / length, dx / length] };
};

const made = {};
const once = (name, make) => (made[name] ??= make());

// The pieces of the road itself, in the order they are laid.
export const roadPieces = (id) =>
  once(id, () =>
    alongTrack(
      lineOf(id),
      APART[id] ?? (MINE_ROAD_LINES[id] || WOOD_ROAD_LINES[id] ? APART.mine : CANAL_PIECE),
    ).map(withTurn),
  );
export const sphinxPairs = (id) =>
  once(id + "pairs", () => alongTrack(lineOf(id), SPHINX_ROWS[id].apart).slice(1).map(withTurn));

// Forts or wells beside it: how far along each stands, from 0 to 1.
export const STOPS = { desert: [0.3, 0.66], wood: [0.5], army: [0.3, 0.6, 0.87], sphinx: [], canal: [] };
export function roadAt(id, share) {
  const pieces = roadPieces(id);
  return pieces[Math.max(0, Math.min(pieces.length - 1, Math.floor(share * pieces.length)))];
}

// No rock lies where a road could be laid one day. The canals to towns in the desert and the
// roads to the woods aren't counted: whatever is in their way is
// cleared when they are dug.
export const roadMayPass = (x, z, room = 1.3) =>
  Object.keys(LINES).some((id) =>
    roadPieces(id).some((piece) => Math.hypot(piece.x - x, piece.z - z) < room),
  );
