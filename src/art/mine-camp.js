// What a road to a mine arrives at: huts of piled stones, a well, donkeys, and the mouth of the mine. It can stand anywhere.
import { smallMark } from "./small-scenes.js";

// What stands there: how far ahead of the end of the road, how far to its right, how big, how it's turned, and how much of the
// camp has to be there before it comes.
const CAMP = [
  ["roadWell", 0.6, -1.7, 0.9, 0, 0],
  ["waterStore", 0.1, -0.9, 0.9, 1, 0.1],
  ["stoneHut", 1.4, 1.5, 1.2, 0.3, 0.2],
  ["stoneHut", 2.5, 1.9, 1.1, 1.1, 0.3],
  ["tent", 0.1, 1.9, 0.9, 0.5, 0.3],
  ["donkey", -0.7, -1.7, 1, 0.6, 0.4],
  ["donkey", -0.5, -2.3, 1, 1.7, 0.4],
  ["stoneHut", 3.6, 1.2, 1.2, 2.2, 0.5],
  ["shaft", 3.2, -0.7, 1.3, Math.PI, 0.6],
  ["spoil", 2.3, -1.9, 1, 0.8, 0.7],
  ["ore", 2.2, -0.2, 1, 0.4, 0.8],
  ["acacia", 1.5, -2.8, 0.9, 1, 0.5],
  ["stoneHut", 2.2, 3, 1, 0.9, 0.9],
];

/** `turn` is the way the road goes when it gets there, as in roadPieces, and `there` how much of it has been put up, from 0 to 1. */
export function markMineCamp(mark, name, { x, z, turn }, there = 1, size = 0.62) {
  const put = smallMark(mark, { x, z }, undefined, size);
  const [aheadX, aheadZ] = [Math.cos(turn), -Math.sin(turn)];
  CAMP.forEach(([kind, ahead, right, big, more, from], i) => {
    if (there > from) {
      put(
        name + "camp" + i,
        kind,
        x + aheadX * ahead - aheadZ * right,
        z + aheadZ * ahead + aheadX * right,
        big,
        turn + more,
        0.03,
      );
    }
  });
}
