// When the last people of each trade finish and tie up what the others have made, in seconds. They are drawn in packing.js,
// papyrus-rolls.js, smiths.js and stone-and-clay.js.
import { clamp } from "../lib/maths.js";
import { PIECE_TAKES, PIECES_A_SEASON, SMITHY } from "./trade-times.js";

// ---- Cloth: one bundle after another, in the last month of a season ----

export const BUNDLES = 5;
export const BUNDLE_TAKES = 13;
// Within the time of one bundle: brought to the mat, laid down flat, folded, tied, picked up and handed on.
export const LAID = 3.2;
export const FOLDS = [3.9, 5, 6.1]; // when each fold begins
export const FOLD_TAKES = 1;
export const TIED_FROM = 7.2;
export const TIED = 9.2;
export const HANDED_ON = 10.8;
// People who know less have fewer bundles, and take longer over each.
export const bundleAt = (seconds, bundles = BUNDLES, every = BUNDLE_TAKES) => ({
  bundle: Math.min(bundles, Math.floor(seconds / every)),
  into: seconds < bundles * every ? seconds % every : 0,
});
// ---- Papyrus: one thick roll after another, each from three sheets ----

export const PAPYRUS = {
  ROLLS: 6,
  ROLL_TAKES: 11.5,
  // Within the time of one roll: three sheets are taken from the pile, laid end to end, rolled up and tied, and the roll goes
  // from hand to hand.
  TAKES: [0.1, 0.9, 1.7],
  TAKING: 0.7,
  ROLL_FROM: 2.5,
  ROLLED: 5.2,
  TIED_FROM: 5.5,
  TIED: 7.4,
  LIFTED: 8.6,
  HANDED_FROM: 9.1,
  HANDED: 9.6,
};

// ---- Metal: each finished piece is rubbed bright and tied to the ones before it ----

export const PIECES_TOGETHER = 3;
export const RUBBED = 12; // after it was put down
export const TIED_ON = 19;
export function metalPacked(seconds) {
  const since = seconds - SMITHY.putAway;
  const begun = clamp(Math.floor(since / PIECE_TAKES) + 1, 0, PIECES_A_SEASON);
  const into = begun ? since - (begun - 1) * PIECE_TAKES : 0;
  const tied = begun - (begun && into < TIED_ON ? 1 : 0);
  return { begun, into, tied };
}

// ---- Pots: when all are sold, the basket is tied up and goes down the road ----

export const POTS_GO = {
  tiedFrom: 45.5,
  tied: 50,
  onDonkey: 53,
  leaves: 54,
  arrives: 60,
  unloaded: 62,
  back: 68,
};
export function potDonkeyAt(seconds) {
  const { leaves, arrives, unloaded, back } = POTS_GO;
  const out = clamp((seconds - leaves) / (arrives - leaves), 0, 1);
  const home = clamp((seconds - unloaded) / (back - unloaded), 0, 1);
  return { far: out - home, returns: seconds >= unloaded };
}
