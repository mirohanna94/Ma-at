// How every boat comes in to the bank and leaves it: bow first, never sideways. A boat goes where her bow points, so somebody who
// moves one along a way of her own works out which way she points from that way, with `bowAlong`.
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";

/** Along the river, how far from her berth a boat begins to turn in to the bank. */
export const TURNS_IN = 5;
const LOOKS = 0.05;
const EASES = 1.6; // how much faster she is when she begins than she would be on average
const SHORTEST = 2.5; // seconds
const LONGEST = 9;
const AT_THE_BANK = 0.5;

export const smooth = (share) => share * share * (3 - 2 * share);

/** Which way a boat points at x that goes along the river by `way` (1 or -1), if `out` tells how far from its middle she is. */
export function bowAlong(out, x, way) {
  const at = (place) => riverZ(place) + out(place);
  return Math.atan2(way, (at(x + LOOKS) - at(x - LOOKS)) * way * (0.5 / LOOKS));
}

/**
 * One bend from where a boat is to her berth, or from her berth out on the river, both { x, d }. It ends along the bank. Gives back
 * what tells where she is at a share of it: { x, d, turn }. If both ends are at the bank she goes around whatever lies between.
 */
export function bend(from, to) {
  const long = to.x - from.x;
  const alongTheBank = Math.max(0, 1 - Math.abs(to.d - from.d) / AT_THE_BANK);
  const around = -Math.sign(to.d) * alongTheBank * Math.min(1.1, Math.abs(long) * 0.25);
  const out = (x) => {
    const share = long ? clamp((x - from.x) / long, 0, 1) : 1;
    return lerp(from.d, to.d, smooth(share)) + around * 16 * (share * (1 - share)) ** 2;
  };
  const still = from.turn ?? Math.PI / 2;
  return (share) => {
    const x = lerp(from.x, to.x, share);
    return { x, d: out(x), turn: Math.abs(long) < 0.01 ? still : bowAlong(out, x, Math.sign(long)) };
  };
}

/** A boat that comes in from where she is, at the speed that she has: { x, d, turn }. She goes slower and slower. */
export function beginLanding(from, to, speed) {
  const lasts = (EASES * Math.abs(to.x - from.x)) / Math.max(0.1, Math.abs(speed));
  return { from, to, seconds: 0, lasts: clamp(lasts, SHORTEST, LONGEST) };
}

/** Moves her on. Gives back where she is, as `sail` does in river-traffic.js, with `turn`, and `done` once she's at her berth. */
export function land(landing, seconds) {
  const { from, to, lasts } = landing;
  landing.seconds += seconds;
  const time = clamp(landing.seconds / lasts, 0, 1);
  const share = 1 - (1 - time) ** EASES;
  const at = bend(from, to)(share);
  // She was already steering when she began.
  const turn = from.turn === undefined ? at.turn : lerp(from.turn, at.turn, Math.min(1, share * 5));
  const before = landing.at ?? from;
  const speed = (now, then) => (seconds > 0 ? (now - then) / seconds : 0);
  landing.at = { ...at, turn, vx: speed(at.x, before.x), vd: speed(at.d, before.d), done: time >= 1 };
  return landing.at;
}
