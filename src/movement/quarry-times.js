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

// ---- Each team at its own pace, with its four men taking turns ----

// Two men work and two sit down to eat and drink. Twice they change places, each team at another time.
const SLOTS = A_LOAD + 3; // one for every block, one for each change, and one to carry the last block
const PACES = [
  { starts: 0, takes: 4.55, changes: [6, 13] },
  { starts: 3.1, takes: 4.2, changes: [4, 11] },
  { starts: 1.5, takes: 4.4, changes: [8, 15] },
];
export const TIED_FROM = SPLIT.done + 97;
export const TIED = TIED_FROM + 7;

const isBlock = (team, slot) => slot >= 0 && slot < SLOTS - 1 && !PACES[team].changes.includes(slot);
const changesBefore = (team, slot) => PACES[team].changes.filter((change) => change < slot).length;
const blocksBefore = (team, slot) => clamp(slot - changesBefore(team, slot), 0, A_LOAD);
// No two blocks take equally long.
const slotStarts = (team, slot) =>
  PACES[team].starts + PACES[team].takes * (slot + (slot ? 0.24 * Math.sin(slot * 2.1 + team * 2) : 0));

// What a team is doing. `into` goes from 0 to BLOCK_TAKES in the time of one block, however long that is. `block` is the one that
// the mason is squaring, `changing` is true while others take over, and `carrying` while there is a block to bring to the sledge.
export function teamAt(seconds, team) {
  const since = Math.max(0, seconds - SPLIT.done);
  let slot = 0;
  while (slot < SLOTS && slotStarts(team, slot + 1) <= since) {
    slot++;
  }
  const [start, end] = [slotStarts(team, slot), slotStarts(team, slot + 1)];
  return {
    block: blocksBefore(team, slot),
    into: slot === SLOTS ? BLOCK_TAKES : clamp((since - start) / (end - start), 0, 1) * BLOCK_TAKES,
    shift: changesBefore(team, slot),
    squaring: isBlock(team, slot),
    changing: slot < SLOTS - 1 && !isBlock(team, slot),
    carrying: isBlock(team, slot - 1),
  };
}
// Who squares the blocks and who carries them. The other two rest.
export const AT_WORK = [
  [0, 1],
  [2, 3],
  [1, 0],
];
export function blocksCutOff(seconds, team) {
  if (seconds < SPLIT.done) {
    return 0;
  }
  const { block, squaring } = teamAt(seconds, team);
  return block + (squaring ? 1 : 0);
}
export function blocksOnSledge(seconds, team) {
  const { block, carrying, into } = teamAt(seconds, team);
  return seconds < SPLIT.done ? 0 : block - (carrying && into < LAID_DOWN ? 1 : 0);
}

// ---- The empty sledges ----

const EMPTIES = { starts: SPLIT.second - 4, apart: 3, takes: 13 };
export const emptySledgeAt = (seconds, team) =>
  clamp((seconds - EMPTIES.starts - team * EMPTIES.apart) / EMPTIES.takes, 0, 1);
export const EMPTIES_LEFT_AT = (team) => EMPTIES.starts + team * EMPTIES.apart + EMPTIES.takes;

// ---- The way to the river ----

const HEAVE = 1.5; // seconds from one pull to the next
const HEAVES = 18;
const BREATHER = 3.6;
const BREATHERS = [
  [5, 12],
  [7, 13],
  [4, 11],
];
const HAUL_TAKES = HEAVES * HEAVE + BREATHER * 2;
const smooth = (share) => share * share * (3 - 2 * share);
// The stone hardly moves at the first pull after a stop.
const givesWay = (heave, stops) => (heave === 0 || stops.includes(heave) ? 0.25 : 1);

// They pull all together, again and again, and stop twice to get their breath back. `way` is how far the sledge has come, and
// `effort` how hard they pull: 0 while they rest.
export function heavesAt(since, team) {
  const stops = BREATHERS[team];
  let left = clamp(since, 0, HAUL_TAKES);
  let gone = 0;
  let effort = 0;
  let all = 0;
  for (let heave = 0; heave < HEAVES; heave++) {
    const gives = givesWay(heave, stops);
    all += gives;
    if (stops.includes(heave)) {
      if (left > 0 && left < BREATHER) {
        effort = 0.5 * Math.max(0, 1 - left / 0.5, 1 - (BREATHER - left) / 0.5);
      }
      left -= BREATHER;
    }
    if (left > 0) {
      const share = Math.min(1, left / HEAVE);
      gone += gives * smooth(clamp((share - 0.2) / 0.75, 0, 1));
      if (left <= HEAVE) {
        effort =
          0.5 + 0.5 * smooth(clamp(share / 0.25, 0, 1)) * (1 - smooth(clamp((share - 0.75) / 0.25, 0, 1)));
      }
    }
    left -= HEAVE;
  }
  return { way: since >= HAUL_TAKES ? 1 : gone / all, effort };
}

const HAUL = { starts: A_MONTH * 3 + 1, apart: 8, takes: HAUL_TAKES, lineUp: 2.5 };
export const HANDED_EVERY = 0.55;
export const IN_THE_LINE = 1.8; // how long one block is passed from hand to hand
// One sledge after another goes down to the water, and its blocks are handed over to the raft.
export function haulAt(seconds, sledge) {
  const since = seconds - HAUL.starts - sledge * HAUL.apart;
  const handing = since - HAUL.takes - HAUL.lineUp;
  const picked = clamp(Math.floor(handing / HANDED_EVERY) + 1, 0, A_LOAD);
  const landed = clamp(Math.floor((handing - IN_THE_LINE) / HANDED_EVERY) + 1, 0, A_LOAD);
  return {
    ...heavesAt(since, sledge),
    linedUp: clamp((since - HAUL.takes) / HAUL.lineUp, 0, 1),
    handing,
    onSledge: A_LOAD - picked,
    onRaft: landed,
  };
}
