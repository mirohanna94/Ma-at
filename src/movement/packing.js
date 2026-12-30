// The last work of the weavers: cloth is laid out, folded and tied, and each bundle is
// handed to somebody who takes it down to the boat.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { at, put, work } from "./bank-work.js";
import { errand } from "./errand-plans.js";
import { drawErrand } from "./errands.js";
import { bundleAt, FOLD_TAKES, FOLDS, HANDED_ON, LAID, TIED, TIED_FROM } from "./packing-times.js";
import { walks } from "./stone-and-clay.js";
import { carryToBoat } from "./to-the-boat.js";
import { shareOf } from "./yard-months.js";

const MAT = [0.3, 0.42];
const LONG = 1.12;
const DEEP = 0.2;
const LAYER = 0.018; // how thick one layer of cloth looks
const BALE = [0.26, 0.145, 0.19];

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);

// The cord goes round what lies there, a little loose until it has been pulled tight.
export function drawCords(place, [along, away], [wide, high, deep], lift, share, both = true) {
  if (share <= 0) {
    return;
  }
  const loose = 1.12 - 0.1 * smooth(shareOf(share, 0.4, 1));
  const round = smooth(shareOf(share, 0, 0.4));
  put("cordAcross", place, along, away, 0, [0.018, high * loose, Math.max(0.01, deep * 1.06 * round)], lift);
  if (both) {
    put(
      "cordAcross",
      place,
      along,
      away,
      0,
      [Math.max(0.01, wide * 1.06 * round), high * loose, 0.018],
      lift,
    );
  }
}

// Two carry a length of cloth by its ends, lower it on the mat, and bring one end over the other three times.
function drawFolding(place, from, into) {
  const carried = smooth(shareOf(into, 0, LAID - 0.7));
  const lowered = smooth(shareOf(into, LAID - 0.7, LAID));
  const along = between(from[0], MAT[0], carried);
  const away = between(from[1], MAT[1], carried);
  if (into < LAID) {
    // It hangs a little in the middle.
    const up = Math.min(1, into / 0.5) * (1 - lowered);
    for (const side of [-1, 1]) {
      const [x, z] = at(place, along + (side * LONG) / 4, away);
      const y = groundHeight(x, z) + 0.03 + up * 0.36;
      putThing("looseCloth", x, y, z, 0, [LONG / 2 + 0.01, LAYER, DEEP], 0, side * 0.12 * up);
    }
    return;
  }
  let [wide, high] = [LONG, LAYER];
  let left = MAT[0] - LONG / 2;
  FOLDS.forEach((start) => {
    const share = smooth(shareOf(into, start, start + FOLD_TAKES));
    const half = wide / 2;
    if (share <= 0 || share >= 1) {
      if (share >= 1) {
        [wide, high] = [half, high * 2];
      }
      return;
    }
    // One half lies still, and the other turns over it.
    const [x, z] = at(place, left + half, MAT[1]);
    const angle = share * Math.PI;
    const y = groundHeight(x, z) + 0.032 + high * Math.min(1, share * 1.5);
    const size = [half, high, DEEP];
    putThing(
      "looseCloth",
      x + (Math.cos(angle) * half) / 2,
      y + (Math.sin(angle) * half) / 2,
      z,
      0,
      size,
      0,
      angle,
    );
    wide = half;
    left += 0;
  });
  if (into < TIED) {
    const tying = shareOf(into, TIED_FROM, TIED);
    const folded = into >= FOLDS[2] + FOLD_TAKES;
    const thick = folded ? between(BALE[1] * 1.12, BALE[1], tying) : high;
    const size = folded ? [BALE[0], thick, BALE[2]] : [wide, high, DEEP];
    // Before the cord goes round it, it is moved to the middle, in front of whoever ties it.
    put("looseCloth", place, left + wide / 2, MAT[1], 0, size, 0.032);
    drawCords(place, [left + wide / 2, MAT[1]], size, 0.032, tying);
  }
}

const END = LONG / 2 + 0.12;
const LEFT = [MAT[0] - END, MAT[1]];
const RIGHT = [MAT[0] + END, MAT[1]];
const TIES = [MAT[0] - LONG / 2 + LONG / 16, MAT[1] + 0.28];
const GETS = [TIES[0] + 0.52, TIES[1] + 0.06];
const LOWERS = LAID - 0.7;

const TO_THE_BOAT = {
  thing: "linenBale",
  handed: HANDED_ON,
  gives: TIES,
  gets: GETS,
  waits: [
    [0.72, 0.98],
    [1.02, 1.08],
  ],
  past: [1.14, 0.66],
  along: 0.9,
  slot: (n) => [-0.42 + (n % 4) * 0.28, 0.09 + Math.floor(n / 4) * 0.13],
};

// Once the cloth lies on the mat. The one on the left folds, ties and hands over. The other brings the far end across, and
// both go on to the next length.
const folds = (after) =>
  errand(
    LEFT,
    [
      { does: "mould", until: LAID, faces: [1, 0], loops: true },
      { to: TIES, until: FOLDS[0] },
      { does: "mould", until: TIED_FROM, faces: [0, -1], loops: true },
      { does: "tie", until: TIED, faces: [0, -1] },
      {
        does: "stoop",
        until: HANDED_ON - 0.5,
        faces: [0, -1],
        takes: { thing: "linenBale", from: [TIES[0], MAT[1], 0.032] },
      },
      { does: "handOver", until: HANDED_ON, faces: [GETS[0] - TIES[0], GETS[1] - TIES[1]] },
      { does: "handOver", lasts: 0.5, puts: { thing: "linenBale" } },
      after ? { to: [after[0] - END, after[1]] } : { to: LEFT },
      { does: "watch", lasts: 99, faces: [1, 0], loops: true },
    ],
    LOWERS,
  );
const bringsOver = (after) =>
  errand(
    RIGHT,
    [
      { does: "mould", until: FOLDS[0], faces: [-1, 0], loops: true },
      { to: [MAT[0], MAT[1] - 0.3], until: FOLDS[0] + FOLD_TAKES, load: "inHands" },
      { does: "mould", until: FOLDS[1] + 0.4, faces: [0, 1], loops: true },
      after ? { to: [after[0] + END, after[1]] } : { to: RIGHT },
      { does: "watch", lasts: 99, faces: [-1, 0], loops: true },
    ],
    LOWERS,
  );

// `clothAt` says where each length of cloth lies on the grass. There are `bundles` of them, one `every` so many seconds.
export function foldCloth(place, number, beat, seconds, clothAt, time, { bundles, every }) {
  const { bundle, into } = bundleAt(seconds, bundles, every);
  put("goodsMat", place, MAT[0] - 0.06, MAT[1] - 0.14, 0, [1.42, 1, 0.72], 0.014);
  carryToBoat(place, { ...TO_THE_BOAT, count: bundles, every }, seconds, number + 3, time);
  if (bundle >= bundles) {
    work(place, ...LEFT, [1, -0.3], "sit", number, beat);
    work(place, ...RIGHT, [-1, -0.3], "sit", number + 1, beat + 3);
    return;
  }
  const from = clothAt(bundle);
  drawFolding(place, from, into);
  if (into < LOWERS) {
    const holds = { load: "inHands" };
    walks(place, [from[0] - END, from[1]], LEFT, into / LOWERS, number, holds);
    walks(place, [from[0] + END, from[1]], RIGHT, into / LOWERS, number + 1, holds);
    return;
  }
  const after = bundle + 1 < bundles ? clothAt(bundle + 1) : undefined;
  drawErrand(place, folds(after), into, number, { clock: beat });
  drawErrand(place, bringsOver(after), into, number + 1, { clock: beat });
}
