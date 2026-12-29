// The builders cut down the trees in the way of a canal before they dig: two with axes at each tree, one tree after the other.
// Every tree that falls is dragged clear of the canal, chopped up and stacked (src/movement/tree-felling.js).
import { LOGS_IN_TREE } from "../art/acacia-models.js";
import { COUNTRY } from "../art/small-scenes.js";
import { roadPieces } from "../map/road-lines.js";
import { wayCutSoFar } from "../roads/road-progress.js";
import { roadBeingLaid } from "../roads/roads.js";
import { drawCarrier, peopleShow } from "./river-people.js";
import { chopTree, logPlace, TREE_TAKES, treeBecomesLogs } from "./tree-felling.js";

const NUMBERS = 5600; // the first of the numbers that tell these people apart
const AT_ONCE = 3; // trees that they stand at
const CREWS = 6; // crews of four that drag trees
const LIES = 2.3; // seconds after which a tree has come to rest
const TO_A_YARD = 4; // trees that are brought to one place
const CLEAR = 1.7; // from the middle of the canal to where the wood is stacked
const EACH_LOG = 7; // seconds for a log to be carried away in the end

const fell = new Map(); // the trees that came down: when, and where they are dragged to
let yards = [];
let freeFrom = Array(CREWS).fill(-Infinity); // when each crew has finished its tree
let over = null; // since when all of them are down and the digging has begun

function forget() {
  fell.clear();
  yards = [];
  freeFrom = freeFrom.map(() => -Infinity);
  over = null;
}

const nameOf = ({ wood, place }) => wood + "." + place;

// On the same side of the canal as the tree, and far enough away for nobody to dig there.
function yardBeside(id, tree) {
  const pieces = roadPieces(id);
  const near = pieces.reduce((best, piece) =>
    Math.hypot(piece.x - tree.x, piece.z - tree.z) < Math.hypot(best.x - tree.x, best.z - tree.z)
      ? piece
      : best,
  );
  const [dx, dz] = [tree.x - near.x, tree.z - near.z];
  const far = Math.hypot(dx, dz);
  const [awayX, awayZ] = far > 0.1 ? [dx / far, dz / far] : [-Math.sin(near.turn), -Math.cos(near.turn)];
  return { x: near.x + awayX * CLEAR, z: near.z + awayZ * CLEAR, side: Math.sign(awayZ) || 1, trees: 0 };
}

function yardFor(id, tree) {
  const near = yards.find(
    (yard) => yard.trees < TO_A_YARD && Math.hypot(yard.x - tree.x, yard.z - tree.z) < 3.2,
  );
  const yard = near ?? yardBeside(id, tree);
  if (!near) {
    yards.push(yard);
  }
  return { yard, order: yard.trees++ };
}

/** Draws those who cut, and tells whether there's still a tree to cut. */
export function wayIsCut(time) {
  const { down, standing } = wayCutSoFar();
  // Another canal, or the same one from the start.
  if (standing.length && !down.length && fell.size) {
    forget();
  }
  // Whoever comes to look later sees only the wood of those that fell before.
  const isNew = fell.size || down.length < 2;
  for (const tree of down) {
    if (!fell.has(nameOf(tree))) {
      const { id } = roadBeingLaid();
      const since = isNew ? time : -Infinity;
      // It lies there until one of the crews has time for it.
      const crew = freeFrom.indexOf(Math.min(...freeFrom));
      const begins = Math.max(since, freeFrom[crew]);
      if (isNew) {
        freeFrom[crew] = begins + TREE_TAKES;
      }
      fell.set(nameOf(tree), { tree, since, begins, crew, ...yardFor(id, tree) });
    }
  }
  if (standing.length) {
    over = null;
  }
  standing.slice(0, AT_ONCE).forEach((tree, i) => {
    if (peopleShow(tree.x, 3)) {
      chopTree(tree, NUMBERS + i * 2, time * 3 + i * 2, 1 - i * 0.4, 0.17);
    }
  });
  return standing.length > 0;
}

/** What becomes of the trees that are down. This goes on after the digging has begun. */
export function animateFelledTrees(time) {
  if (!fell.size) {
    return;
  }
  const all = [...fell.values()];
  const lastDown = Math.max(...all.map(({ begins }) => begins));
  if (!wayCutSoFar().standing.length) {
    over ??= Math.max(time, lastDown + TREE_TAKES);
  }
  const gone = over === null ? 0 : Math.max(0, Math.floor((time - over) / EACH_LOG));
  let seen = false;
  all.forEach(({ tree, since, begins, crew, yard, order }, i) => {
    if (!peopleShow(tree.x, 8)) {
      return;
    }
    seen = true;
    const waits = time < begins;
    const waited = begins > since;
    const seconds = waits ? Math.min(LIES, time - since) : (waited ? LIES : 0) + time - begins;
    const share = Math.min(1, seconds / TREE_TAKES);
    const taken = Math.min(LOGS_IN_TREE, Math.max(0, gone - i));
    // Trees are as big as they always were, and only the people are small.
    treeBecomesLogs(tree, Math.max(0, share), yard, NUMBERS + 20 + crew * 6, {
      bigger: 1 / COUNTRY,
      order,
      taken,
      alone: share >= 1 || waits,
    });
    // Each log is carried off to the store, away from the canal.
    if (over !== null && time > over && taken < LOGS_IN_TREE && order < 2) {
      const [x, z] = logPlace(yard, order, 0);
      const to = [x + 1.5, z + yard.side * 2.4];
      drawCarrier([x, z + 0.2], to, NUMBERS + 60 + (i % 8), time, "plank", { speed: 0.42 });
    }
  });
  // What is left of them is tidied up while nobody is looking.
  if (!seen && over !== null) {
    forget();
  }
}
