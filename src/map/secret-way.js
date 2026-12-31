// The way out by the back of the hills, which people take who don't want to be met on the road from a mine.
import { alongTrack } from "./desert-spots.js";

const WAY = [
  [1.9, 1.5],
  [3.2, 1.9],
  [4.6, 3.2],
  [6.4, 4],
  [8, 5.5],
  [10.2, 6.1],
];
const made = {};
/** Spots along it, close together, as { x, z, dx, dz }. It begins at the mouth of the mine where they dig. */
export const secretWay = ({ mouth: { x, z } }) =>
  (made[x + "," + z] ??= alongTrack(
    WAY.map(([along, away]) => [x + along, z + away]),
    0.2,
  ));
