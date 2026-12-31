// Where a statue is at every moment of its way to the place that the pharaoh chose, seen from its plinth: `far` along the way that
// they haul it, with the plinth at 0. It lies on its back on a sledge with its feet in front, a team pulls it to the plinth and
// then upright on to it, and turns it to look where it should. Only numbers: hauling-statue.js draws it.
import { clamp, lerp } from "../lib/maths.js";

export const BEAT = 1.1;
const SETS_OUT = 0.8;
const CHEERS = 3.4;
const GAP = 0.03; // between the sledge and the plinth

export const part = (age, from, to) => clamp((age - from) / (to - from), 0, 1);
const smooth = (share) => share * share * (3 - 2 * share);

/** When each part begins. `giant` takes longer, and what stands right already needs no turning. Where nobody has room to pull,
 * the people `behind` it push it upright, and then they need a moment to walk round to its corners. */
export function timesOf({ giant, turns, behind }) {
  const there = SETS_OUT + (giant ? 13 : 8);
  const lifts = there + 1.2;
  const upright = lifts + (giant ? 7 : 3.6);
  const turning = upright + (behind ? 2.2 : 0.3);
  const turned = turning + (turns ? (giant ? 4.7 : 2.7) : 0.01);
  return {
    setsOut: SETS_OUT,
    there,
    lifts,
    upright,
    turning,
    turned,
    takes: turned + CHEERS + (giant ? 1.5 : 0),
  };
}

// Everybody pulls on the beat, so it goes in short tugs.
function tugs(age, from, to) {
  const share = part(age, from, to);
  const beats = Math.round((to - from) / BEAT);
  return clamp(share - Math.sin(share * beats * Math.PI * 2) / (beats * Math.PI * 2 * 1.15), 0, 1);
}

/** `size` is { way, high, back, front, plinth, sledge }: how far they haul it, how high the statue is, how far its back and its
 * front are from its middle, how high the plinth is and half as deep as it is (`room`), and how high the sledge is. */
export function whereStatueIs({ way, back, room, plinth, sledge }, times, age) {
  const hauled = tugs(age, times.setsOut, times.there);
  const up = part(age, times.lifts, times.upright);
  // It comes away from the sledge slowly, and settles with a sway when it stands.
  const upright = up < 1 ? up ** 1.6 : 1;
  const sway =
    up === 1 ? Math.sin((age - times.upright) * 7) * 0.035 * Math.exp((times.upright - age) * 2.4) : 0;
  const feet = lerp(-way, -room - GAP, hauled); // the edge that it is tipped up over
  const slides = smooth(up);
  const tilt = (upright - 1) * (Math.PI / 2) + sway;
  const edge = { far: lerp(feet, -back, slides), high: lerp(sledge, plinth, Math.min(1, slides * 1.6)) };
  return {
    hauled,
    upright,
    tilt,
    feet,
    turned: smooth(part(age, times.turning, times.turned)),
    // Its middle, at the bottom.
    far: edge.far + back * Math.cos(tilt),
    high: edge.high - back * Math.sin(tilt),
  };
}
