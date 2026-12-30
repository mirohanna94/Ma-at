// The small building blocks that the quarry cuts, about half a metre long, so that one man can carry one. They're the size of
// Akhenaten's talatat. A stack of eighteen fills a sledge, and the same stack goes on a boat.
import { box } from "./shapes.js";

export const SMALL_BLOCK = [0.22, 0.1, 0.11]; // long, high, deep
export const IN_A_STACK = 18;
const GAP = 0.008;
const SIDES = ["#b5735d", "#bb7a64", "#ad6c57"];
const TOP = "#cd9079";

// Where the blocks of a stack lie, from the first one put down to the last: two long, three deep, three high.
export function blockInStack(i) {
  const layer = Math.floor(i / 6);
  const place = i % 6;
  return [
    ((place % 2) - 0.5) * (SMALL_BLOCK[0] + GAP),
    layer * (SMALL_BLOCK[1] + 0.003),
    (Math.floor(place / 2) - 1) * (SMALL_BLOCK[2] + GAP),
  ];
}

export function smallBlock(x = 0, y = 0, z = 0, i = 0) {
  const [long, high, deep] = SMALL_BLOCK;
  return [
    box(long, high, deep, SIDES[i % SIDES.length], x, y, z),
    box(long - 0.02, 0.004, deep - 0.02, TOP, x, y + high, z),
  ];
}

export const BLOCK_BUILDERS = {
  smallBlock: { parts: () => smallBlock() },
  // Long side along x, resting on 0.
  blockStack: {
    parts: () => Array.from({ length: IN_A_STACK }, (_, i) => smallBlock(...blockInStack(i), i)).flat(),
  },
};
