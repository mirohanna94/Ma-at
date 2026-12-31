// The lines of a mouth, where a canal, a channel or an arm leaves the Nile: how its middle runs and how wide it is there. What it
// looks like is in src/art/river-mouths.js.
import { riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";
import { farFromStreams, STREAMS } from "./waters.js";
import { clamp, lerp } from "../lib/maths.js";

export const smooth = (from, to, value) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};
/** How far a place is from the edge of the river, on the land side of it. */
export const pastEdge = ([x, z]) => Math.abs(z - riverZ(x)) - riverHalfWidth(x);

// What a mouth is like at the river, and where a canal leaves an arm of it, which lies as high as the canal does.
// `past(place)` is how far a place is from the edge of that water, `join` how far from it the usual strip takes over, `out` how
// far out in it the water can still be told apart, and `curves` how far the banks swing out, and over what distance.
export const AT_RIVER = {
  past: pastEdge,
  join: 1.3,
  out: 2.3,
  bends: 0.3, // the water comes from up the river and turns in
  curves: [
    [0.32, 0.42],
    [0.42, 0.1],
  ],
};
export const atArm = (itself) => {
  const others = STREAMS.filter((stream) => stream.line !== itself);
  return {
    past: ([x, z]) => farFromStreams(x, z, others),
    join: 0.75,
    out: 0.34,
    curves: [
      [0.13, 0.22],
      [0.16, 0.06],
    ],
    arm: true,
  };
};

/** Where the middle of the line is, this far from the edge of the water it leaves, and which way it goes there. */
export function axisOf(line, { past: pastOf, join }) {
  const inland = Math.max(
    1,
    line.findIndex((at) => pastOf(at) > join * 0.35),
  );
  return (past) => {
    let i = line.findIndex((at) => pastOf(at) > past);
    i = i < 0 ? line.length - 1 : Math.max(i, inland);
    const from = i === inland ? line[0] : line[i - 1];
    const to = line[i];
    const share = (past - pastOf(from)) / (pastOf(to) - pastOf(from));
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return {
      x: lerp(from[0], to[0], share),
      z: lerp(from[1], to[1], share),
      side: [-(to[1] - from[1]) / long, (to[0] - from[0]) / long],
    };
  };
}

const STILL_RIVER = 8;
const SHALLOWS = 0.24;
/** What the water of a canal or an arm is like this far along it: like the river's at first, and shallower the further it has come.
 * `wide` is how far its bank is, `out` which side of its middle this is and how far, both for the look (water-look.js). */
export function currentAt(along, out, wide, fromRiver) {
  const river = fromRiver ? 1 - smooth(0, STILL_RIVER, along) : 0;
  return [along, out, river, lerp(SHALLOWS, Math.min(0.5, wide * 0.4), river)];
}
/** How far along a line each of its points is, counted from the edge of the river if it begins there. */
export function lengthsOf(line, begins = 0) {
  let sum = begins;
  return line.map(([x, z], i) => (sum += i ? Math.hypot(x - line[i - 1][0], z - line[i - 1][1]) : 0));
}

/** The same for the mouth at the first (0) or the last (1) end of a line, whose water goes on in the same direction. */
export const alongFrom = (line, end) => {
  const all = lengthsOf(line).at(-1);
  return (past) => (end ? all - past : past);
};

/** How wide the water and its mud are to each side, this far from the river. */
export const mouthReach = (x, z, half) => {
  const past = pastEdge([x, z]);
  return past < AT_RIVER.join ? opensTo(past, half, AT_RIVER) + 0.2 : half;
};
/** Whether a place is in the river or on its bare bank. */
export const byRiverEdge = (x, z) => pastEdge([x, z]) < 0.42;
/** Whether a line begins in the river. */
export const leavesRiver = (line) => pastEdge(line[0]) <= 0;

/** The line without its mouth, which `makeMouth` draws. */
export function withoutMouth(line) {
  if (!leavesRiver(line)) {
    return line;
  }
  const { x, z } = axisOf(line, AT_RIVER)(AT_RIVER.join);
  return [[x, z], ...line.slice(line.findIndex((at) => pastEdge(at) > AT_RIVER.join + 0.02))];
}

/** How wide the water is to each side. The curve is steepest at the edge, so that its banks run into the other ones. */
export function opensTo(past, half, { join, curves }) {
  const inland = Math.max(0, past);
  const curve = curves.reduce((sum, [wide, over]) => sum + wide * Math.exp(-inland / over), 0);
  return half + curve * (1 - smooth(join * 0.55, join, past)) + Math.max(0, -past) * 0.75;
}

/** The ends of a line that lie in an arm of the river, or touch one: the line seen from each of them. Where two arms part at a
 * narrow angle there is no mouth, and the one only goes over into the other. */
export const joinsArms = (line, itself) => {
  const { past, join } = atArm(itself);
  return [line, [...line].reverse()].map((one) => {
    if (leavesRiver(one) || past(one[0]) > 0.2) {
      return null;
    }
    const inland = one.find((at) => past(at) > join);
    const straight = inland && Math.hypot(inland[0] - one[0][0], inland[1] - one[0][1]);
    return inland && past(inland) - past(one[0]) > straight * 0.75 ? one : null;
  });
};

/** How solid the water of a line is at each of its points. Where it begins or ends inside another arm, it goes over into the water
 * that is there. `itself` is the line of a stream that isn't to be counted. */
export function fadesFrom(line, itself) {
  const others = STREAMS.filter((stream) => stream.line !== itself);
  const solid = line.map(() => 1);
  const mouths = joinsArms(line, itself);
  for (const way of [1, -1]) {
    // Under a mouth it can end sooner, and by itself it has to reach over the foam of the other.
    const [none, all] = mouths[way > 0 ? 0 : 1] ? [-0.05, 0.15] : [-0.4, -0.1];
    for (let i = way > 0 ? 0 : line.length - 1; i >= 0 && i < line.length; i += way) {
      const out = farFromStreams(...line[i], others, 1);
      if (out > 0.2) {
        break;
      }
      solid[i] = smooth(none, all, out);
    }
  }
  return solid;
}
