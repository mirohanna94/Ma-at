// Where the golden god is at every moment of its way from the river to its plinth, in the measurements of the temple. Only numbers:
// raising-gods.js draws it.
import { clamp, lerp } from "../lib/maths.js";

// When each part begins.
export const RISES = 1.6;
export const UPRIGHT = 7.6;
export const HAULED = 10;
export const HALTS = 18;
export const PUSHED = 20.4;
export const STANDS = 26;
export const GODS_TAKE = 32.5;

export const BEAT = 1.15;
export const HALFWAY = 1.1; // where they get behind it, if it goes straight on
const ASHORE = 2.05; // how far in front of its plinth it comes ashore, in the measurements of the temple
export const RAMP = 0.75;
export const FEET = 0.2; // the top of the plinth, in the measurements of the statue
export const ON_SLEDGE = 0.075;

export const part = (age, from, to) => clamp((age - from) / (to - from), 0, 1);
/** How far it has come: `hauled` up the way and `pushed` to its plinth, from 0 to 1, and how upright it is. */
export function godAt(age) {
  const up = part(age, RISES, UPRIGHT);
  // It comes away from the ground slowly, and settles with a sway when it stands.
  const upright = up < 1 ? up ** 1.7 : 1;
  const sway = up === 1 ? Math.sin((age - UPRIGHT) * 7) * 0.05 * Math.exp((UPRIGHT - age) * 2.2) : 0;
  // Everybody pulls on the beat, so it goes in short tugs.
  const tugs = (from, to) => {
    const share = part(age, from, to);
    const beats = Math.round((to - from) / BEAT);
    return clamp(share - Math.sin(share * beats * Math.PI * 2) / (beats * Math.PI * 2 * 1.15), 0, 1);
  };
  return { hauled: tugs(HAULED, HALTS), pushed: tugs(PUSHED, STANDS), upright, sway };
}

// The same in front of its temple. Where a gate and obelisks are in the way, it comes up the middle and goes to the side at the
// end. Otherwise it goes straight on. `last` is which way it is pushed, `left` how far that still is.
export function whereGodIs(at, age) {
  const now = godAt(age);
  const last = Math.abs(at.start - at.lane) || HALFWAY;
  const left = last * (1 - now.pushed);
  const straight = at.start === at.lane;
  const climbed = clamp(1 - left / RAMP, 0, 1);
  const halt = at.front + (straight ? HALFWAY : 0);
  return {
    ...now,
    left,
    climbed,
    high: lerp(ON_SLEDGE, FEET, climbed),
    x: straight ? at.lane : at.lane - Math.sign(at.lane) * left,
    z: now.pushed && straight ? at.front + left : lerp(at.front + ASHORE, halt, now.hauled),
    last: straight ? { x: 0, z: -1 } : { x: Math.sign(at.lane), z: 0 },
    straight,
  };
}
