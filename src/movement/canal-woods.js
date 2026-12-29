// The builders cut down the trees in the way of a canal before they dig: two with axes at each tree, one tree after the other,
// and others who carry the wood off to a heap.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { treeTurn } from "../art/acacia-marks.js";
import { COUNTRY } from "../art/small-scenes.js";
import { wayCutSoFar } from "../roads/road-progress.js";
import { GROWN } from "../rules/acacia.js";
import { drawCarrier, peopleShow } from "./river-people.js";
import { chopAt, fallingTree } from "./woodcutters.js";

const NUMBERS = 5600; // the first of the numbers that tell these people apart
const AT_ONCE = 3; // trees
const REMEMBERED = 40; // seconds
const LOGS_IN_HEAP = 3; // trees

const fell = new Map(); // when each tree that is down came down

/** Draws them at work, and tells whether there's still something to cut. */
export function wayIsCut(time) {
  const { down, standing } = wayCutSoFar();
  const nameOf = ({ wood, place }) => wood + "." + place;
  // Whoever comes to look later sees only the stumps of those that fell before.
  const isNew = fell.size || !down.length;
  for (const tree of down) {
    if (!fell.has(nameOf(tree))) {
      fell.set(nameOf(tree), isNew ? time : -Infinity);
    }
  }
  if (!down.length) {
    fell.clear();
  }
  const heapBy = standing[0] ?? down.at(-1);
  if (!heapBy || !peopleShow(heapBy.x, 8)) {
    return standing.length > 0;
  }
  for (const tree of down) {
    const age = time - fell.get(nameOf(tree));
    if (age < REMEMBERED) {
      // Trees are as big as they always were, and only the people are small.
      fallingTree(tree, age, GROWN, 1 / COUNTRY);
      putThing("woodChips", tree.x, groundHeight(tree.x, tree.z) + 0.02, tree.z, treeTurn(tree), 1.6);
    }
  }
  standing.slice(0, AT_ONCE).forEach((tree, i) => chopAt(tree, NUMBERS + i * 2, time * 3 + i * 2, 0.17));
  // The logs lie in a heap beside the last tree that fell.
  const last = down.at(-1) ?? heapBy;
  const heap = [last.x + 1.1, last.z + 0.5];
  const heaps = Math.ceil(down.length / LOGS_IN_HEAP);
  for (let i = 0; i < Math.min(heaps, 4); i++) {
    const [x, z] = [heap[0] + (i % 2) * 0.5, heap[1] + Math.floor(i / 2) * 0.35];
    putThing("logHeap", x, groundHeight(x, z) + 0.02, z, 0.1 * i, 1.6);
  }
  if (standing.length) {
    drawCarrier([last.x, last.z + 0.25], heap, NUMBERS + 10, time, "plank", { speed: 0.42 });
    drawCarrier([heapBy.x + 0.3, heapBy.z + 0.3], heap, NUMBERS + 11, time + 4, "plank", { speed: 0.42 });
  }
  return standing.length > 0;
}
