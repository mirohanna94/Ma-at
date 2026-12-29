// How wild animals move about: a few steps, a rest and a few more, and up into the air when something comes too close.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { barge } from "./boats.js";
import { workAt } from "./river-clock.js";

const smooth = (share) => share * share * (3 - 2 * share);
const turnTo = (from, to, share) => {
  const gap = ((((to - from) % TAU) + TAU * 1.5) % TAU) - Math.PI;
  return from + gap * share;
};
const facing = ([fromX, fromZ], [toX, toZ]) => -Math.atan2(toZ - fromZ, toX - fromX);

// Legs that have come this far, with `stride` for each two steps.
export const stepping = (far, stride, strength = 1) => ({
  legs: Math.sin((far * TAU) / stride) * 0.5 * strength,
  lift: Math.cos((far * TAU) / stride) * 0.85 * strength,
});

// Where one of a herd is now. It goes from place to place around `spot`, each `every` seconds, and takes `walk` of them for it.
// `reach` is how far from the middle it goes, along the river and across.
export function stroll(spot, number, time, { reach, every = 14, walk = 5, stride = 0.16 }) {
  const seed = spot.x * 1.37 + number * 7.31;
  const [reachX, reachZ] = Array.isArray(reach) ? reach : [reach, reach * 0.7];
  const placeAt = (step) => [
    spot.x + (unevenness(step + 0.5, seed) - 0.5) * 2 * reachX,
    spot.z + (unevenness(seed, step + 0.5) - 0.5) * 2 * reachZ,
  ];
  const now = time / every + unevenness(number, seed);
  const step = Math.floor(now);
  const since = (now - step) * every;
  const [before, from, to] = [placeAt(step - 1), placeAt(step), placeAt(step + 1)];
  const share = clamp(since / walk, 0, 1);
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const gone = smooth(share);
  const moving = share < 1 ? Math.sin(share * Math.PI) : 0;
  return {
    x: lerp(from[0], to[0], gone),
    z: lerp(from[1], to[1], gone),
    turn: turnTo(facing(before, from), facing(from, to), smooth(clamp(since / 0.9, 0, 1))),
    ...stepping(gone * far, stride, Math.min(1, moving * 2)),
    moving,
    step,
    since,
    resting: since - walk,
  };
}

// Anything that changes from one thing to another does it slowly, and never jumps.
const known = new Map();
let secondsNow = 0;
let clock = 0;
export function startSteps(seconds) {
  secondsNow = seconds;
  clock += seconds;
}
export function glide(name, goal, speed = 0.5) {
  const was = known.get(name) ?? goal;
  const now = was + clamp(goal - was, -speed * secondsNow, speed * secondsNow);
  known.set(name, now);
  return now;
}

// What an animal does in the flood, at planting and in the harvest: three ways to say where it is and how it stands. When the
// season turns while it is seen, it walks over from the one to the other.
const seasons = new Map();
const WALKS_OVER = 6;
export function bySeason(name, x, acts, stride = 0.2) {
  const season = workAt(x).season;
  let known = seasons.get(name);
  if (!known || clock - known.seen > 2) {
    seasons.set(name, (known = { now: season, was: season, share: 1 }));
  } else if (known.now !== season && known.share === 1) {
    Object.assign(known, { was: known.now, now: season, share: 0 });
  }
  known.seen = clock;
  known.share = Math.min(1, known.share + secondsNow / WALKS_OVER);
  const to = acts[known.now]();
  if (known.share === 1) {
    return to;
  }
  const from = acts[known.was]();
  const share = smooth(known.share);
  const way = [to.x - from.x, to.z - from.z];
  const far = Math.hypot(...way);
  const walking = Math.min(1, far / 0.3) * Math.min(1, Math.sin(known.share * Math.PI) * 2.5);
  const mixed = {};
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const none = key === "size" ? 1 : 0;
    mixed[key] = lerp(from[key] ?? none, to[key] ?? none, share);
  }
  const steps = stepping(share * far, stride, walking);
  return {
    ...mixed,
    turn: turnTo(turnTo(from.turn, to.turn, share), -Math.atan2(way[1], way[0]), walking),
    legs: lerp(mixed.legs, steps.legs, walking),
    lift: lerp(mixed.lift ?? 0, steps.lift, walking),
    neck: (mixed.neck ?? 0) * (1 - walking),
    lie: (mixed.lie ?? 0) * (1 - walking),
  };
}

export const bargeIsNear = (x, reach = 5) => barge.moving && Math.abs(barge.st.x - x) < reach;

// A bird that stands at one place and circles above it when it is in the air. `up` goes from 0 to 1.
export function inFlight(stand, middle, up, time, number, { reach = 2, high = 1.5, speed = 0.9 } = {}) {
  const share = smooth(up);
  const at = (when) => {
    const angle = when * speed + number * 0.35;
    return [
      lerp(stand[0], middle[0] + Math.cos(angle) * reach, share),
      lerp(stand[1], middle[1] + Math.sin(angle) * reach * 0.7, share),
    ];
  };
  const here = at(time);
  return {
    x: here[0],
    z: here[1],
    y: share * (high + (number % 5) * 0.09),
    turn: facing(here, at(time + 0.05)),
  };
}
