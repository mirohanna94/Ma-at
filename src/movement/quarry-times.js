// What happens when in the quarry, in seconds of the season's work. It is drawn in jobs/quarry.js. The first month frees one big
// stone from the rock, the second splits it, the third squares the last of the small blocks, and the fourth takes them away.
import { clamp } from "../lib/maths.js";
import { A_MONTH } from "./trade-times.js";

export const TEAMS = 3; // each fills one sledge
export const ROCK = { outlined: 9, freed: 58, raised: 68 };
export const SPLIT = {
  first: A_MONTH + 1,
  second: A_MONTH + 10,
  apart: A_MONTH + 19,
  spread: A_MONTH + 26,
  inTwo: A_MONTH + 29,
  done: A_MONTH + 36,
};
export const SPLIT_TAKES = 8;
export const BLOCK_TAKES = 5;
export const A_LOAD = 18;
export const HALF_A_LOAD = A_LOAD / 2; // from the front piece of each team, and then from the one behind it
export const SQUARED = 3.6; // in the time of one block
export const CARRIED = 1.7;
export const LAID_DOWN = 2.1;
export const TIED_FROM = SPLIT.done + BLOCK_TAKES * (A_LOAD + 1) - 1;
export const TIED = TIED_FROM + 7;

// Which block a team is squaring, and how far. The one before it is on its way to the sledge meanwhile.
export function squaringAt(seconds) {
  const since = Math.max(0, seconds - SPLIT.done);
  return { block: Math.floor(since / BLOCK_TAKES), into: since % BLOCK_TAKES };
}
export const blocksCutOff = (seconds) =>
  seconds < SPLIT.done ? 0 : Math.min(A_LOAD, squaringAt(seconds).block + 1);
export const blocksOnSledge = (seconds) =>
  clamp(Math.floor((seconds - SPLIT.done - LAID_DOWN) / BLOCK_TAKES), 0, A_LOAD);

const HAUL = { starts: A_MONTH * 3 + 1, apart: 8, takes: 24, lineUp: 2.5 };
export const HANDED_EVERY = 0.55;
export const IN_THE_LINE = 1.8; // how long one block is passed from hand to hand
// One sledge after another goes down to the water, and its blocks are handed over to the raft.
export function haulAt(seconds, sledge) {
  const since = seconds - HAUL.starts - sledge * HAUL.apart;
  const handing = since - HAUL.takes - HAUL.lineUp;
  const picked = clamp(Math.floor(handing / HANDED_EVERY) + 1, 0, A_LOAD);
  const landed = clamp(Math.floor((handing - IN_THE_LINE) / HANDED_EVERY) + 1, 0, A_LOAD);
  return {
    way: clamp(since / HAUL.takes, 0, 1),
    linedUp: clamp((since - HAUL.takes) / HAUL.lineUp, 0, 1),
    handing,
    onSledge: A_LOAD - picked,
    onRaft: landed,
  };
}
