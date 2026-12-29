// The last work of the weavers and the papyrus makers: cloth is laid out, folded and tied, sheets are rolled up and tied, and
// somebody takes each bundle down to the boat as soon as it is ready.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { at, bankOf, put, work } from "./bank-work.js";
import {
  BUNDLE_TAKES,
  BUNDLES,
  bundleAt,
  bundlesOnBoard,
  bundlesTaken,
  bundlesTied,
  FOLD_TAKES,
  FOLDS,
  LAID,
  ON_BOARD,
  TIED,
  TIED_FROM,
  TO_THE_BOAT,
} from "./packing-times.js";
import { waterTop } from "./river-people.js";
import { walks } from "./stone-and-clay.js";
import { shareOf } from "./yard-months.js";

const MAT = [0.3, 0.42];
const STACK = [1.05, 0.3];
const LONG = 1.12;
const DEEP = 0.2;
const LAYER = 0.018; // how thick one layer of cloth looks
const BALE = [0.26, 0.145, 0.19];
const BESIDE_THE_BOAT = 0.9; // along the bank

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

const TIES_AT = MAT[0] - LONG / 2 + LONG / 16;
const BY_STACK = [STACK[0] - 0.36, STACK[1] + 0.12];

// `from` is where the cloth of this turn lies, and `after` where the next one does.
export function foldCloth(place, number, beat, seconds, from, after) {
  const { bundle, into } = bundleAt(seconds);
  put("goodsMat", place, MAT[0] - 0.06, MAT[1] - 0.14, 0, [1.42, 1, 0.72], 0.014);
  const end = LONG / 2 + 0.12;
  const [left, right] = [
    [MAT[0] - end, MAT[1]],
    [MAT[0] + end, MAT[1]],
  ];
  if (bundle >= BUNDLES) {
    work(place, ...left, [1, -0.3], "sit", number, beat);
    work(place, ...right, [-1, -0.3], "sit", number + 1, beat + 3);
    return;
  }
  drawFolding(place, from, into);
  const ties = [TIES_AT, MAT[1] + 0.28];
  const lying = into < LAID ? shareOf(into, 0, LAID - 0.7) : 1;
  const holds = { load: "inHands", facing: true };
  // The one on the left folds, ties and puts away. The other brings the far end over to the first.
  if (into < LAID - 0.7) {
    walks(place, [from[0] - end, from[1]], left, lying, number, holds);
    walks(place, [from[0] + end, from[1]], right, lying, number + 1, holds);
    return;
  }
  if (into < LAID) {
    work(place, ...left, [1, 0], "mould", number, beat);
    work(place, ...right, [-1, 0], "mould", number + 1, beat);
    return;
  }
  const comesOver = shareOf(into, FOLDS[0], FOLDS[0] + FOLD_TAKES);
  const goesBack = shareOf(into, FOLDS[1] + 0.4, BUNDLE_TAKES);
  if (goesBack > 0) {
    walks(place, [MAT[0], MAT[1] - 0.3], [after[0] + end, after[1]], goesBack, number + 1);
  } else if (comesOver > 0) {
    walks(place, [right[0], right[1] - 0.06], [MAT[0], MAT[1] - 0.3], comesOver, number + 1, {
      load: "inHands",
    });
  } else {
    work(place, ...right, [-1, 0], "mould", number + 1, beat);
  }
  if (into < FOLDS[0]) {
    walks(place, left, ties, shareOf(into, LAID, FOLDS[0]), number);
  } else if (into < TIED_FROM) {
    work(place, ...ties, [0, -1], "mould", number, beat);
  } else if (into < TIED) {
    work(place, ...ties, [0, -1], "tie", number, shareOf(into, TIED_FROM, TIED) * 100);
  } else {
    const share = shareOf(into, TIED, BUNDLE_TAKES);
    if (share < 0.62) {
      walks(place, ties, BY_STACK, share / 0.62, number, { holding: "linenBale", size: 1 });
    } else {
      walks(place, BY_STACK, [after[0] - end, after[1]], (share - 0.62) / 0.38, number);
    }
  }
}

// ---- Papyrus ----

const THREE = [0.2, 2.7, 5.2]; // when each of the three rolls is begun
const ROLL_TAKES = 2.3;
const ROLLED = 0.066;
const SHEET = [0.95, 0.24];

// Sheets glued into one long strip are rolled up from one end, and three rolls are tied together.
export function rollPapyrus(place, number, beat, seconds) {
  const { bundle, into } = bundleAt(seconds);
  put("goodsMat", place, MAT[0] - 0.06, MAT[1] - 0.14, 0, [1.42, 1, 0.72], 0.014);
  const rolls = [MAT[0] - 0.36, MAT[1]];
  const sits = [rolls[0], rolls[1] + 0.3];
  if (bundle >= BUNDLES) {
    work(place, ...sits, [0.4, -1], "sit", number, beat);
    return;
  }
  let done = 0;
  for (const start of THREE) {
    const share = shareOf(into, start, start + ROLL_TAKES);
    if (share >= 1) {
      done++;
    } else if (share > 0) {
      const left = SHEET[0] * (1 - share);
      const thick = 0.02 + (ROLLED - 0.02) * Math.sqrt(share);
      const x = rolls[0] - 0.02 + SHEET[0] * share * 0.12;
      put("looseSheet", place, x + left / 2, MAT[1], 0, [Math.max(0.01, left), 0.006, SHEET[1]], 0.034);
      put("looseRoll", place, x, MAT[1], 0, [thick, thick, SHEET[1]], 0.034);
    }
  }
  const tying = shareOf(into, TIED_FROM, TIED);
  if (into < TIED) {
    for (let i = 0; i < done; i++) {
      const [along, up] = i < 2 ? [i * ROLLED, 0] : [ROLLED / 2, ROLLED * 0.86];
      put("looseRoll", place, rolls[0] - 0.16 + along, MAT[1], 0, [ROLLED, ROLLED, SHEET[1]], 0.034 + up);
    }
    const middle = [rolls[0] - 0.16 + ROLLED / 2, MAT[1]];
    if (tying > 0) {
      put(
        "cordAcross",
        place,
        middle[0],
        middle[1],
        0,
        [0.14 * smooth(Math.min(1, tying * 2)), 0.13, 0.016],
        0.03,
      );
    }
    if (tying > 0) {
      work(place, ...sits, [-0.3, -1], "tie", number, tying * 100);
    } else {
      work(place, ...sits, [0.15, -1], "mould", number, into * 7);
    }
    return;
  }
  const share = shareOf(into, TIED, BUNDLE_TAKES);
  if (share < 0.55) {
    walks(place, sits, BY_STACK, share / 0.55, number, { holding: "papyrusRolls", size: 1 });
  } else {
    walks(place, BY_STACK, sits, (share - 0.55) / 0.45, number);
  }
}

// ---- Down to the boat ----

// The bundles that wait, the ones on board, and the person in between. The same things all the way.
export function loadTheBoat(place, thing, number, beat, seconds, time) {
  const waiting = bundlesTied(seconds) - bundlesTaken(seconds);
  for (let i = 0; i < waiting; i++) {
    put(thing, place, STACK[0], STACK[1], i * 0.2, 1, 0.02 + i * 0.15);
  }
  const x = place.x + BESIDE_THE_BOAT;
  const z = riverZ(x) + place.side * (riverHalfWidth(x) - 0.3);
  const y = waterTop() + Math.sin(time * 1.3) * 0.012;
  putThing("canoe", x, y, z, Math.PI / 2, [1.6, 1.3, 1.6]);
  const aboard = bundlesOnBoard(seconds);
  for (let i = 0; i < aboard; i++) {
    putThing(thing, x - 0.42 + (i % 4) * 0.28, y + 0.09 + Math.floor(i / 4) * 0.13, z, Math.PI / 2, 0.85);
  }
  const bank = bankOf(place, BESIDE_THE_BOAT);
  const edge = [bank[0] - place.x, place.side * (bank[1] - place.z)];
  const from = [STACK[0] + 0.05, STACK[1] - 0.3];
  const into = seconds % BUNDLE_TAKES;
  const trip = Math.floor(seconds / BUNDLE_TAKES);
  if (trip < 1 || trip > BUNDLES || seconds >= (BUNDLES + 1) * BUNDLE_TAKES) {
    work(place, ...from, [-1, 0.2], "watch", number, beat);
  } else if (into < 0.4) {
    work(place, ...from, [0, 1], "lift", number, 30);
  } else if (into < TO_THE_BOAT) {
    walks(place, from, edge, shareOf(into, 0.4, TO_THE_BOAT), number, { load: thing });
  } else if (into < ON_BOARD) {
    work(place, ...edge, [0, -1], "handOver", number, beat, { still: true });
    putThing(thing, bank[0], y + 0.42, bank[1] - place.side * 0.24, 0, 0.9);
  } else {
    walks(place, edge, from, shareOf(into, ON_BOARD, BUNDLE_TAKES - 0.3), number);
  }
}
