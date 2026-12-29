// What stands at each place in the far desert, by how far it has come (src/rules/desert.js).
import { alongTrack, DESERT_PLACES, DESERT_STAGES, wayToFields } from "../map/desert-spots.js";
import { unevenness } from "../map/land-spots.js";
import { smallMark } from "./small-scenes.js";
import { desertOnce, desertStage } from "../rules/desert.js";

// Each thing: the stage it comes at, what it is, how far along and how far out, its size, and what is left of it.
const HOMES = [
  [1, "well", 0, 0, 1.2, "drift"],
  [1, "tent", -1.5, 0.5, 1, null],
  [2, "acacia", 1.4, -0.9, 1.15, null],
  [2, "stoneHut", -1.6, -0.7, 1.35, "ruin"],
  [2, "houseLow", -2.5, -0.4, 0.95, "ruin"],
  [2, "waterStore", 0.7, 0.55, 1, null],
  [3, "pen", 2.4, 0.5, 1.15, null],
  [3, "acacia", -2.8, 0.9, 1, null],
  [4, "stoneHut", -2.2, -1.4, 1.3, "ruin"],
];
const OWN = {
  wells: [
    [3, "garden", 0.6, 1.6, 1, "drift"],
    [4, "garden", -1, 1.7, 1, "drift"],
    [4, "desertShrine", 0.6, -1.9, 1, "ruin"],
  ],
  oasis: [
    [1, "palmB", 0.6, -0.8, 0.95, null],
    [2, "green", 1, 1.6, 1.5, null],
    [2, "palmB", 1.7, 1.4, 1, null],
    [2, "palmB", 0.4, 2.1, 0.8, null],
    [3, "houseLow", -1.3, 1.6, 1, "ruin"],
    [3, "green", -0.8, 2.6, 1.4, null],
    [3, "palmB", -0.3, 2.9, 1.05, null],
    [3, "palmB", 2.6, 2.2, 0.9, null],
    [4, "houseAwning", -2.4, 2.1, 1, "ruin"],
    [4, "houseLow", 3.3, 1.2, 1, "ruin"],
    [4, "green", 2.7, 3, 1.5, null],
    [4, "palmB", 3.4, 2.9, 1, null],
    [4, "palmB", -2, 3.1, 0.9, null],
    [4, "garden", 0.9, 3.4, 1.1, "drift"],
    [4, "desertShrine", 0.4, -2, 1.1, "ruin"],
  ],
  medjay: [
    [2, "tent", 0.9, -1.7, 1, null],
    [3, "tent", 2, -1.8, 1, null],
    [3, "stoneHut", -0.6, -1.6, 1.4, "ruin"],
    [4, "tower", -0.4, 1.9, 1.15, "ruin"],
  ],
  traders: [
    [1, "tent", -2.7, 0.2, 1.1, null],
    [2, "stall", 0.4, 1.6, 1, null],
    [3, "stall", 1.5, 1.7, 1, null],
    [3, "tent", 0.9, -1.8, 1.1, null],
    [4, "stall", -0.7, 1.7, 1, null],
    [4, "feastFlags", 0.4, 2.3, 1, null],
  ],
};

// Three homesteads share the ground that one had to itself.
export const HOMESTEADS = [
  [0, 0],
  [2, 1.3],
  [-2.1, 1.1],
];

export function markDesert(markFull) {
  DESERT_PLACES.forEach((place, index) => {
    const mark = smallMark(markFull, place, HOMESTEADS, 0.5);
    const stage = desertStage(index);
    const once = desertOnce(index);
    const { x, z, side, kind } = place;
    [...HOMES, ...OWN[kind]].forEach(([from, thing, along, out, size, left], i) => {
      const name = "desert" + index + "." + i;
      const turn = (unevenness(i, index) - 0.5) * 0.7;
      if (stage >= from) {
        mark(name, thing, x + along, z + side * out, size, turn);
      } else if (once >= from && left) {
        mark(name, left, x + along, z + side * out, 0.9, turn);
      }
    });
    if (once) {
      // Piles of stones show the way across the sand, and stay there when nobody comes any more.
      alongTrack(wayToFields(place), once === DESERT_STAGES ? 1.7 : 2.4).forEach((spot, i) => {
        if (i) {
          markFull("desertWay" + index + "." + i, "cairn", spot.x, spot.z, 0.7, i);
        }
      });
    }
  });
}
