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

const TURNS = 2.4; // how far they turn in a second, about half of the way round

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
  // First it turns where it stands, with small steps, and only then it goes. Nothing on legs moves sideways.
  const looked = facing(before, from);
  const ahead = facing(from, to);
  const gap = turnTo(looked, ahead, 1) - looked;
  const turning = Math.min(walk * 0.45, Math.abs(gap) / TURNS);
  const share = clamp((since - turning) / (walk - turning), 0, 1);
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const gone = smooth(share);
  const turned = turning ? clamp(since / turning, 0, 1) : 1;
  const moving = share < 1 ? Math.max(Math.sin(share * Math.PI), turned < 1 ? 0.5 : 0) : 0;
  return {
    x: lerp(from[0], to[0], gone),
    z: lerp(from[1], to[1], gone),
    turn: looked + gap * smooth(turned),
    ...stepping(gone * far + smooth(turned) * Math.abs(gap) * stride * 0.5, stride, Math.min(1, moving * 2)),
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

// Goes after a place that moves about, the way something on four legs does: it turns until it can see where it's going, then
// walks there, and looks the right way once it has come. `was` is what it gave the last time, or nothing at first.
const CATCHES_UP = 2.6;
export function follow(was, goal, stride, seconds = secondsNow) {
  if (!was) {
    return { x: goal.x, z: goal.z, turn: goal.turn, walked: 0, going: 0, off: false };
  }
  const [x, z] = [goal.x - was.x, goal.z - was.z];
  const far = Math.hypot(x, z);
  const off = far > (was.off ? 0.015 : 0.06);
  const gap = turnTo(was.turn, off ? -Math.atan2(z, x) : goal.turn, 1) - was.turn;
  const fast = 2.8 + Math.min(3, far * 2);
  const round = clamp(gap, -fast * seconds, fast * seconds);
  const turn = was.turn + round;
  const straight = off ? clamp((Math.cos(gap - round) - 0.8) / 0.2, 0, 1) : 0;
  const goes = Math.min(far, far * CATCHES_UP * straight * seconds);
  const busy = seconds ? clamp((goes / 0.12 + Math.abs(round) / 0.8) / seconds, 0, 1) : was.going;
  const going = was.going + (busy - was.going) * Math.min(1, seconds * 7);
  return {
    x: was.x + Math.cos(turn) * goes,
    z: was.z - Math.sin(turn) * goes,
    turn,
    walked: was.walked + goes + Math.abs(round) * stride * 0.45,
    going,
    off,
  };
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
    Object.assign(known, { was: known.now, now: season, share: 0, walker: null });
  }
  known.seen = clock;
  known.share = Math.min(1, known.share + secondsNow / WALKS_OVER);
  const to = acts[known.now]();
  const { walker } = known;
  const there =
    !walker ||
    (Math.hypot(to.x - walker.x, to.z - walker.z) < 0.03 && Math.cos(to.turn - walker.turn) > 0.99);
  if (known.share === 1 && there) {
    known.walker = null;
    return to;
  }
  const from = acts[known.was]();
  const share = smooth(known.share);
  const goal = { x: lerp(from.x, to.x, share), z: lerp(from.z, to.z, share), turn: to.turn };
  const now = (known.walker = follow(walker ?? follow(null, from, stride), goal, stride));
  const walking = now.going;
  const mixed = {};
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const none = key === "size" ? 1 : 0;
    mixed[key] = lerp(from[key] ?? none, to[key] ?? none, share);
  }
  const steps = stepping(now.walked, stride, walking);
  return {
    ...mixed,
    x: now.x,
    z: now.z,
    turn: now.turn,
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
