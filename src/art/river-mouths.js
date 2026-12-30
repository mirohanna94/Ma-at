// Where a channel or a canal leaves the Nile. It lies on the land, higher than the river, so its water opens out at the bank and
// runs over the edge in a short slope, and its banks of mud end there. Only how it's drawn: the lines themselves stay as they are.
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";

// How far past the river's edge, how high (null is as high as the rest of it), and how solid.
const WATER = [
  [0.0, -0.114, 0],
  [0.13, -0.105, 1],
  [0.24, -0.02, 1],
  [0.33, null, 1],
];
const MUD = [
  [0.19, -0.14, 1],
  [0.28, 0.0, 1],
  [0.35, null, 1],
];
const pastEdge = ([x, z]) => Math.abs(z - riverZ(x)) - riverHalfWidth(x);
const opens = (past) => 1 + 0.75 * Math.exp(-Math.max(0, past - 0.1) / 0.45);

/** The first corners of such a line, [x, z] each, and how it goes on: { x, z, height, solid, wide } for every row, where `wide` is
 * how many times as wide as further on. `kind` is "water",
 * "mud" for its banks or "fields" for the green beside it. A line that doesn't begin in the river stays as it is. */
export function withMouth(line, height, kind = "water") {
  const whole = (at) => ({ x: at[0], z: at[1], height, solid: 1, wide: 1 });
  if (pastEdge(line[0]) > 0) {
    return line.map(whole);
  }
  const shape = kind === "water" ? WATER : MUD;
  const wideAt = kind === "fields" ? () => 1 : opens;
  const inland = line.findIndex((at) => pastEdge(at) > 0.45);
  const [from, to] = [line[0], line[inland]];
  const [fromPast, toPast] = [pastEdge(from), pastEdge(to)];
  const mouth = shape.map(([past, high, solid]) => {
    const share = (past - fromPast) / (toPast - fromPast);
    const at = [0, 1].map((axis) => from[axis] + (to[axis] - from[axis]) * share);
    return { ...whole(at), height: high ?? height, solid, wide: wideAt(past) };
  });
  return [...mouth, ...line.slice(inland).map((at) => ({ ...whole(at), wide: wideAt(pastEdge(at)) }))];
}
