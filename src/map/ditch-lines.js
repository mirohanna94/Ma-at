// Where people dig side ditches off a canal, from its edge out into the desert. Saved games keep only how far each one has
// come, so a line can be moved. All of them so far leave the canal behind Edfu.
import { clamp } from "../lib/maths.js";

export const DITCH_CANAL = "edfu";
const CORNERS = [
  [
    [74.75, -9.2],
    [76, -9.9],
    [77.2, -11.3],
    [78.3, -12.1],
  ],
  [
    [73.1, -12.75],
    [73.9, -13.9],
    [73.7, -15.2],
    [74.6, -16.3],
  ],
  [
    [70.1, -13.3],
    [70.5, -14.6],
    [69.7, -15.9],
    [69.9, -17.3],
  ],
];
const STEP = 0.1;
export const DITCH_STARTS = 0.36; // from the middle of the canal

// A smooth line through the corners, as points that lie evenly along it: { x, z, side }, where `side` points to one bank.
function smoothLine(corners) {
  const at = (i) => corners[clamp(i, 0, corners.length - 1)];
  const close = [];
  for (let i = 0; i < corners.length - 1; i++) {
    for (let j = 0; j < 60; j++) {
      const t = j / 60;
      close.push(
        [0, 1].map((way) => {
          const [a, b, c, d] = [-1, 0, 1, 2].map((step) => at(i + step)[way]);
          return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
        }),
      );
    }
  }
  close.push(corners.at(-1));
  const points = [];
  let along = 0;
  let next = DITCH_STARTS;
  for (let i = 1; i < close.length; i++) {
    const [[fromX, fromZ], [toX, toZ]] = [close[i - 1], close[i]];
    const far = Math.hypot(toX - fromX, toZ - fromZ);
    for (; next <= along + far; next += STEP) {
      const share = (next - along) / far;
      points.push({
        x: fromX + (toX - fromX) * share,
        z: fromZ + (toZ - fromZ) * share,
        side: [-(toZ - fromZ) / far, (toX - fromX) / far],
      });
    }
    along += far;
  }
  return points;
}
export const DITCH_LINES = CORNERS.map(smoothLine);

/** The nearest place on a ditch: how far away it is, and what share of the ditch lies before it. */
export function nearDitch(index, x, z) {
  const line = DITCH_LINES[index];
  let far = Infinity;
  let share = 0;
  line.forEach((point, i) => {
    const away = Math.hypot(point.x - x, point.z - z);
    if (away < far) {
      far = away;
      share = i / (line.length - 1);
    }
  });
  return { far, share };
}

/** A place on the map from how far along a ditch it is and how far to one side: { x, z, ahead }, `ahead` being the way it runs. */
export function besideDitch(index, share, off) {
  const line = DITCH_LINES[index];
  const at = clamp(share, 0, 1) * (line.length - 1);
  const i = Math.min(line.length - 2, Math.floor(at));
  const [one, two] = [line[i], line[i + 1]];
  const mix = (a, b) => a + (b - a) * (at - i);
  const side = [mix(one.side[0], two.side[0]), mix(one.side[1], two.side[1])];
  return {
    x: mix(one.x, two.x) + side[0] * off,
    z: mix(one.z, two.z) + side[1] * off,
    ahead: Math.atan2(side[1], -side[0]),
  };
}

/** The ground beside them is level, so that water can run there. */
const LEVEL = 2.9;
const box = [0, 1].map((way) => {
  const all = CORNERS.flat().map((corner) => corner[way]);
  return [Math.min(...all) - LEVEL, Math.max(...all) + LEVEL];
});
export function levelByDitch(x, z) {
  if (x < box[0][0] || x > box[0][1] || z < box[1][0] || z > box[1][1]) {
    return 0;
  }
  const far = Math.min(...DITCH_LINES.map((_, index) => nearDitch(index, x, z).far));
  const share = clamp((LEVEL - far) / 1.2, 0, 1);
  return share * share * (3 - 2 * share);
}
