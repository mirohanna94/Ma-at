// What stands where the Medjay live: the doors of the royal tombs, their huts and tower, and the school for scouts, which is
// built wall by wall and gets larger.
import { smallMark } from "./small-scenes.js";
import { MEDJAY_POST, TOMBS, TOWER, YARD } from "../map/medjay-spots.js";
import { school } from "../medjay/scouts.js";

const WALL = 1.02; // how long one piece of it is
// From which size of the school each thing is there: what, where, how big. 0 is as soon as they begin to build.
const IN_THE_YARD = [
  [1, "houseAwning", -1.35, -0.45, 1],
  [1, "waterStore", 1.55, -0.6, 1],
  [2, "longHouse", 0.3, -0.55, 0.85],
  [3, "tent", 3, 0.1, 1],
  [3, "tent", 3.1, 1, 1],
];

export function markMedjay(markFull) {
  const mark = smallMark(markFull, MEDJAY_POST);
  const { x, z } = MEDJAY_POST;
  const put = (name, kind, along, away, size, turn) =>
    mark("medjay" + name, kind, x + along, z + away, size, turn);
  TOMBS.forEach(([along, away], i) => put("Tomb" + i, "shaft", along, away, 1.1));
  put("Tower", "tower", ...TOWER, 1);
  put("Hut", "stoneHut", -4, -0.9, 1.3, 0.2);
  put("Hut2", "stoneHut", -4.3, 0.1, 1.1, 0.5);
  const mine = school();
  if (!mine) {
    return;
  }
  for (let i = 0; i < 4; i++) {
    put("Back" + i, "campWall", YARD.x + (i - 1.5) * WALL, YARD.z - YARD.halfDeep);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const away = YARD.z - YARD.halfDeep + (i + 0.5) * WALL;
      put(`Side${side}.${i}`, "campWall", YARD.x + side * YARD.halfWide, away, 1, Math.PI / 2);
    }
  }
  if (mine.level) {
    mark("medjayTracks", "freshTracks", x + YARD.x, z + YARD.z + YARD.tracks, 0.8, 0.2, 0.02);
  }
  IN_THE_YARD.forEach(([from, kind, along, away, size], i) => {
    if (mine.level >= from) {
      put("Yard" + i, kind, YARD.x + along, YARD.z + away, size);
    }
  });
}
