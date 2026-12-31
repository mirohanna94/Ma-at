// What happens when in a smithy and in a sawyers' yard, in seconds. They are drawn in smiths.js and sawyers.js. Each month
// begins where the one before it ended.
import { clamp } from "../lib/maths.js";

export const A_MONTH = 72;
export const worked = ({ month, age }) => (month - 1) * A_MONTH + clamp(age, 0, A_MONTH);

// ---- Smiths: one piece after another ----

export const PIECE_TAKES = 36;
export const PIECES_A_SEASON = (A_MONTH * 4) / PIECE_TAKES;
// From the moment the metal goes to the fire.
export const SMITHY = {
  inTheFire: 5,
  molten: 14,
  lifted: 16,
  atTheMould: 19,
  poured: 22,
  backAtFire: 25,
  onTheAnvil: 31,
  toTheCoals: 35.4,
  offTheCoals: 39.8,
  shaped: 43.5, // from here on the lump turns into what it is going to be
  finished: 46,
  putAway: 49,
};
export const smithyAt = (seconds) => ({
  piece: Math.floor(seconds / PIECE_TAKES),
  into: seconds % PIECE_TAKES,
});
export const piecesMade = (seconds) =>
  clamp(Math.floor((seconds - SMITHY.putAway) / PIECE_TAKES) + 1, 0, PIECES_A_SEASON);

// ---- Sawyers: one log after another ----

export const LOG_TAKES = 36;
export const BOARDS = 4; // from each log
export const LOGS_A_SEASON = (A_MONTH * 4) / LOG_TAKES;
export const LOG_STANDS = 6;
export const CUT_TAKES = 8;
export const BOARD_TAKES = LOG_TAKES / BOARDS;
export const FIRST_BOARD = LOG_STANDS + CUT_TAKES + 0.5;
export const STACKED_BEFORE = 9;
export const TRIPS_START = 8.6;
export const TRIP_TAKES = 6.2;
export const LOADED_BY = 0.45; // the part of a trip after which the board is on the donkey
// The donkey takes the boards of each log down the road, and is back before the next ones are ready.
export const DONKEY = { leaves: 33.5, arrives: 38.5, unloaded: 41, back: 46 };

const LIFTS_SAW = 0.12; // the part of a cut in which the saw is lifted out of the one before it

// How far down the saw is in this cut, and how many boards it has cut free. The last cut frees two.
export function sawAt(into) {
  const cuts = clamp((into - LOG_STANDS) / CUT_TAKES, 0, BOARDS - 1);
  const cut = Math.min(Math.floor(cuts), BOARDS - 2);
  return {
    cut,
    depth: clamp((cuts - cut - LIFTS_SAW) / (1 - LIFTS_SAW), 0, 1),
    lifting: clamp((cuts - cut) / LIFTS_SAW, 0, 1),
    free: cuts === BOARDS - 1 ? BOARDS : Math.floor(cuts),
  };
}

// Boards that somebody has smoothed and put on the stack, and boards that have gone to the donkey.
export const boardsSmoothed = (seconds) =>
  Math.max(0, Math.floor((seconds - FIRST_BOARD + 0.5) / BOARD_TAKES));
export function boardsTaken(seconds) {
  const logs = Math.floor(seconds / LOG_TAKES);
  const trips = Math.ceil(((seconds % LOG_TAKES) - TRIPS_START) / TRIP_TAKES);
  return logs * BOARDS + clamp(trips, 0, BOARDS);
}
export const boardsStacked = (seconds) => STACKED_BEFORE + boardsSmoothed(seconds) - boardsTaken(seconds);

export function donkeyAt(seconds) {
  const into = seconds % LOG_TAKES;
  const late = into + LOG_TAKES;
  const away = seconds >= LOG_TAKES && late < DONKEY.back ? late : into;
  const out = clamp((away - DONKEY.leaves) / (DONKEY.arrives - DONKEY.leaves), 0, 1);
  const home = clamp((away - DONKEY.unloaded) / (DONKEY.back - DONKEY.unloaded), 0, 1);
  const unloading = clamp((away - DONKEY.arrives) / (DONKEY.unloaded - DONKEY.arrives), 0, 1);
  const loaded = clamp(Math.floor((away - TRIPS_START - TRIP_TAKES * LOADED_BY) / TRIP_TAKES) + 1, 0, BOARDS);
  return { far: out - home, returns: home > 0, unloading, load: loaded - Math.floor(unloading * BOARDS) };
}
