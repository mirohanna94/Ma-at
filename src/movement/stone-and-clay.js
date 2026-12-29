// The stonecutters' yard and the potter's, each told as one story a month: a rough block is hauled in, cut until it is
// smooth and stacked, and a lump of clay becomes a pot that is dried, fired and sold. A month ends as the next one begins.
import { groundHeight } from "../art/ground.js";
import { PLACES_IN_BASKET } from "../art/packed-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { at, put, work } from "./bank-work.js";
import { potDonkeyAt, POTS_GO } from "./packing-times.js";
import { drawWalking } from "./river-people.js";
import {
  shareOf,
  ARRIVED,
  LUMP_LASTS,
  LUMPS,
  STONE_IS_CUT,
  AT_THE_STACK,
  STACKED,
  SLEDGE_GONE,
  BLOCKS_A_MONTH,
  lumpFallsAt,
  lumpsLeft,
  POTS,
  POT_LASTS,
  TAKEN_AWAY,
  TO_KILN,
  FIRE,
  OUT_OF_KILN,
  SOLD_EVERY,
  leavesDrying,
  comesOutAt,
  soldAt,
  madeAt,
} from "./yard-months.js";

const PACE = 0.5;
const BEATS = 3; // the clock of the poses runs this much faster than a real one

const between = (from, to, share) => from + (to - from) * share;
const spotBetween = (from, to, share) => [between(from[0], to[0], share), between(from[1], to[1], share)];
const smooth = (share) => share * share * (3 - 2 * share);
const turnOf = (place, [along, away], [toAlong, toAway]) =>
  Math.atan2(toAlong - along, place.side * (toAway - away));

// Walks from one place in the yard to another between two moments. What they hold in front of them goes along.
export function walks(place, from, to, share, number, { holding, size = 1, ...more } = {}) {
  const [along, away] = spotBetween(from, to, share);
  const [x, z] = at(place, along, away);
  const turn = turnOf(place, from, to);
  const walked = Math.hypot(to[0] - from[0], to[1] - from[1]) * share;
  const load = holding ? "inHands" : more.load;
  drawWalking(x, z, turn, walked, number, { ...more, load });
  if (holding) {
    const y = groundHeight(x, z) + (more.child ? 0.27 : 0.37);
    putThing(holding, x + Math.sin(turn) * 0.2, y, z + Math.cos(turn) * 0.2, turn, size);
  }
}

// ---- Stonecutters ----

const BLOCK = [0.46, 0.28, 0.3];
const AS_A_STACK = [1.02, 0.91, 0.87]; // the same size
const ON_SLEDGE = 0.07;
const FALLS = 0.5;

const STACK_ALONG = -0.8;
const stackSpot = (n) => [STACK_ALONG, -0.55 + (n % 4) * 0.36];
const stackHeight = (n) => 0.02 + Math.floor(n / 4) * BLOCK[1];

const BENCHES = [
  { spot: [0.38, -0.6], from: [0.38, -1.55], heap: [-0.3, -1.25], later: 0 },
  { spot: [0.38, 0.5], from: [0.38, 1.55], heap: [-0.25, 1.25], later: 3 },
];

function drawLumps(place, [along, away], lift, seconds) {
  LUMPS.forEach(([x, y, z, wide, high, deep], i) => {
    const since = seconds - lumpFallsAt(i);
    const fall = clamp(since / FALLS, 0, 1);
    const gathered = LUMP_LASTS * 0.52; // the moment the child picks it up
    if (since > gathered) {
      return;
    }
    // It breaks in falling, so what lies on the ground is smaller than what was on the block.
    const small = 1 - fall * 0.45;
    const [outX, outZ] = [Math.sign(x) * 0.2, (Math.sign(z) || 1) * 0.24];
    put(
      "stoneLump",
      place,
      along + x + outX * fall,
      away + z + outZ * fall,
      (i % 3) * 0.05 - 0.05 + fall * i,
      [wide * small, high * small, deep * small],
      between(lift + y, 0.01, fall * fall),
      fall * 0.5,
    );
  });
}

function drawBench(place, bench, index, number, time, seconds, before) {
  const { spot, from, heap } = bench;
  const beat = time * BEATS + number;
  const slot = before + index;
  const beside = [STACK_ALONG + 0.62, stackSpot(slot)[1]];
  const sideways = Math.PI / 2;
  // The sledge: in with the rough block, across to the stack with the smooth one, and out again empty.
  const comes = shareOf(seconds, 0, ARRIVED);
  const crosses = shareOf(seconds, STONE_IS_CUT + 0.5, AT_THE_STACK);
  const leaves = shareOf(seconds, STACKED, SLEDGE_GONE);
  const sledge = leaves
    ? spotBetween(beside, from, leaves)
    : crosses
      ? spotBetween(spot, beside, crosses)
      : spotBetween(from, spot, comes);
  put("stoneSledge", place, ...sledge, sideways, [0.6, 0.85, 0.52]);
  const lifted = shareOf(seconds, AT_THE_STACK, STACKED);
  const [blockAlong, blockAway] = lifted
    ? spotBetween(beside, stackSpot(slot), smooth(shareOf(lifted, 0.3, 0.8)))
    : sledge;
  const height = lifted
    ? between(ON_SLEDGE, stackHeight(slot), smooth(shareOf(lifted, 0.1, 0.9))) +
      Math.sin(lifted * Math.PI) * 0.2
    : ON_SLEDGE;
  // Once it is smooth, it is split into small blocks that stay together until somebody builds with them.
  if (seconds < STONE_IS_CUT) {
    put("smoothBlock", place, blockAlong, blockAway, 0, BLOCK, height);
  } else {
    put("paleStack", place, blockAlong, blockAway, 0, AS_A_STACK, height);
  }
  drawLumps(place, [blockAlong, blockAway], height, seconds);

  const mallet = [spot[0] - 0.55, spot[1]];
  const maul = [spot[0] + 0.58, spot[1]];
  if (comes < 1) {
    // Two men on the rope, walking ahead of the stone.
    const ahead = Math.sign(spot[1] - from[1]);
    for (const [i, side] of [-0.12, 0.12].entries()) {
      const start = [from[0] + side, from[1] + ahead * (0.55 + i * 0.1)];
      const end = [spot[0] + side, spot[1] + ahead * (0.55 + i * 0.1)];
      walks(place, start, end, comes, number + i, { load: "haul", amount: 0.7 });
      const middle = spotBetween(start, end, comes);
      put("rope", place, sledge[0] + side, middle[1] - ahead * 0.2, sideways, [0.5, 1, 1], 0.3);
    }
  } else if (seconds < STONE_IS_CUT + 0.5) {
    const settle = shareOf(seconds, ARRIVED, ARRIVED + 1.2);
    const ahead = Math.sign(spot[1] - from[1]) * 0.6;
    if (settle < 1) {
      walks(place, [spot[0] - 0.12, spot[1] + ahead], mallet, settle, number);
      walks(place, [spot[0] + 0.12, spot[1] + ahead], maul, settle, number + 1);
    } else {
      work(place, ...mallet, [1, 0], "dress", number, beat);
      work(place, ...maul, [-1, 0], "maul", number + 1, beat + 2);
    }
  } else if (crosses < 1) {
    // One pushes from behind, and the other pulls.
    const pull = (share) => [between(spot[0], beside[0], share), between(spot[1], beside[1], share)];
    const [fromHere, toThere] = [pull(0), pull(1)];
    walks(place, [fromHere[0] + 0.45, fromHere[1]], [toThere[0] + 0.45, toThere[1]], crosses, number + 1, {
      load: "inHands",
    });
    walks(
      place,
      [fromHere[0] - 0.4, fromHere[1] + 0.3],
      [toThere[0] - 0.05, toThere[1] + 0.34],
      crosses,
      number,
      { load: "haul", amount: 0.7 },
    );
  } else if (lifted < 1) {
    // They stand beside the sledge, clear of the blocks that are already there.
    for (const [i, side] of [0.37, -0.37].entries()) {
      const stand = [STACK_ALONG + 0.4, beside[1] + side];
      work(place, ...stand, [blockAlong - stand[0], -side], "lift", number + i, height * 100);
    }
  } else {
    // The two of them draw the empty sledge behind them, and then they rest beside it.
    const [goesAlong, goesAway] = [from[0] - beside[0], from[1] - beside[1]];
    const far = Math.hypot(goesAlong, goesAway) || 1;
    const [aheadAlong, aheadAway] = [goesAlong / far, goesAway / far];
    const inward = -Math.sign(from[1]);
    const rests = [
      [from[0] - 0.1, from[1] * 0.75, [0.8, inward], "sit"],
      [from[0] + 0.32, from[1] * 0.75, [-1, -0.2], "talk"],
    ];
    const returns = shareOf(seconds, SLEDGE_GONE, SLEDGE_GONE + 2);
    rests.forEach(([along, away, look, job], i) => {
      const side = (i ? 0.13 : -0.13) * inward;
      const next = [aheadAlong * 0.55 - aheadAway * side, aheadAway * 0.55 + aheadAlong * side];
      const start = [beside[0] + next[0], beside[1] + next[1]];
      const end = [from[0] + next[0], from[1] + next[1]];
      if (leaves < 1) {
        walks(place, start, end, leaves, number + i, { load: "haul", amount: 0.6 });
      } else if (returns < 1) {
        walks(place, end, [along, away], returns, number + i);
      } else {
        work(place, along, away, look, job, number + i, beat);
      }
    });
  }
  gatherRubble(place, bench, number + 2, seconds, beat);
  drawHeap(place, heap, before / BLOCKS_A_MONTH, LUMPS.length - lumpsLeft(seconds - LUMP_LASTS * 0.95));
}

// What the child has brought together lies in rings, one on top of the other.
const MOST_ON_HEAP = 15;
function drawHeap(place, [along, away], months, fallen) {
  const many = Math.min(MOST_ON_HEAP, months * LUMPS.length + fallen);
  for (let i = 0; i < many; i++) {
    const ring = i < 8 ? 0 : i < 13 ? 1 : 2;
    const wide = [0.2, 0.11, 0.03][ring];
    const size = 0.1 + unevenness(i, 6) * 0.05;
    put(
      "stoneLump",
      place,
      along + Math.cos(i * 2.4) * wide,
      away + Math.sin(i * 2.4) * wide,
      i * 1.7,
      [size * 1.2, size * 0.75, size],
      0.01 + ring * 0.07,
      0.2,
    );
  }
}

// A child takes every lump to the heap in a basket.
function gatherRubble(place, { spot, heap }, number, seconds, beat) {
  const now = seconds - lumpFallsAt(0) + LUMP_LASTS * 0.02;
  const done = LUMPS.length * LUMP_LASTS;
  const near = [spot[0] - 0.12, spot[1] + Math.sign(heap[1]) * 0.42];
  const waits = [heap[0] + 0.3, heap[1] - Math.sign(heap[1]) * 0.12];
  const look = [near[0] - waits[0], near[1] - waits[1]];
  const share = (((now / LUMP_LASTS) % 1) + 1) % 1;
  if (now < 0 || now > done || share > 0.95) {
    work(place, ...waits, look, now > done ? "sit" : "watch", number, beat, { child: true });
  } else if (share < 0.35) {
    walks(place, waits, near, share / 0.35, number, { child: true });
  } else if (share < 0.55) {
    work(place, ...near, [0, spot[1] - near[1]], "mould", number, beat, { child: true });
  } else {
    walks(place, near, waits, (share - 0.55) / 0.4, number, { child: true, load: "basket" });
  }
}

export function cutStone(place, number, time, now) {
  const before = (now.month - 1) * BLOCKS_A_MONTH;
  for (let i = 0; i < before; i++) {
    put("paleStack", place, ...stackSpot(i), 0, AS_A_STACK, stackHeight(i));
  }
  BENCHES.forEach((bench, index) =>
    drawBench(place, bench, index, number + index * 3, time, Math.max(0, now.age - bench.later), before),
  );
}

// ---- The potter ----

const POTTER = [0.98, 0.16];
const WHEEL = [0.69, 0.16];
const KILN = [0.75, 1.05];
const KILN_DOOR = [0.62, 0.72];
const DONKEY = [-0.75, -1.4];
const dryingSpot = (i) => [-0.95 + i * 0.19, 1.1];
const sellingSpot = (i) => [-0.95 + i * 0.19, 0.12];

const potSize = (i) => 1 + unevenness(i, 4) * 0.2;

function shapePots(place, number, time, seconds) {
  const beat = time * BEATS + number;
  const pot = Math.floor(seconds / POT_LASTS);
  const share = (seconds / POT_LASTS) % 1;
  put("potterWheel", place, ...WHEEL);
  put("clayHeap", place, POTTER[0] - 0.02, POTTER[1] - 0.36, 0, 1.15 - shareOf(seconds, 0, madeAt(5)) * 0.6);
  if (pot >= POTS) {
    work(place, ...POTTER, [-1, 0], "sit", number, beat);
    return;
  }
  const grown = shareOf(share, 0.08, 0.7);
  if (share < TAKEN_AWAY) {
    // A low, wide lump rises into a narrow pot while the wheel turns.
    const wide = between(1.5, 1, smooth(grown)) * potSize(pot) * smooth(shareOf(share, 0, 0.05));
    const high = between(0.32, 1, smooth(grown)) * potSize(pot) * smooth(shareOf(share, 0, 0.05));
    put("wetPot", place, ...WHEEL, time * 9, [wide || 0.01, high || 0.01, wide || 0.01], 0.09);
  }
  work(place, ...POTTER, [-1, 0], "throwPot", number, grown * 100);
}

// The child stands by the wheel and carries each pot over to dry.
function carryWetPots(place, number, time, seconds) {
  const beat = time * BEATS + number;
  const pot = Math.floor(seconds / POT_LASTS);
  const share = (seconds / POT_LASTS) % 1;
  const waits = [WHEEL[0] - 0.24, WHEEL[1] + 0.2];
  const slot = Math.min(pot, POTS - 1);
  const back = pot >= 1 && share < 0.2;
  const spotFor = (i) => [dryingSpot(i)[0], dryingSpot(i)[1] - 0.22];
  if (pot < POTS && share >= TAKEN_AWAY) {
    walks(place, waits, spotFor(slot), shareOf(share, TAKEN_AWAY, 1), number, {
      child: true,
      holding: "wetPot",
      size: potSize(slot),
    });
  } else if (pot <= POTS && back) {
    walks(place, spotFor(pot - 1), waits, share / 0.2, number, { child: true });
  } else {
    work(place, ...waits, [1, -0.7], pot < POTS ? "watch" : "sit", number, beat, { child: true });
  }
}

function tendKiln(place, number, time, seconds) {
  const beat = time * BEATS + number;
  const [fireStarts, fireEnds] = FIRE;
  const burning = Math.min(
    shareOf(seconds, fireStarts, fireStarts + 3),
    1 - shareOf(seconds, fireEnds - 3, fireEnds),
  );
  put("kiln", place, ...KILN, place.side > 0 ? Math.PI : 0);
  if (burning > 0) {
    const [x, z] = at(place, ...KILN);
    const glow = burning * (0.85 + Math.sin(time * 11) * 0.1);
    put("kilnFire", place, KILN[0], KILN[1] - 0.26, 0, glow);
    for (let i = 0; i < 5; i++) {
      const rise = (time * 0.16 + i / 5) % 1;
      const swell = (0.35 + rise * 1.4) * (rise > 0.7 ? (1 - rise) / 0.3 : 1) * burning;
      putThing("smoke", x + rise * 0.5, groundHeight(x, z) + 0.5 + rise * 1.3, z, i, Math.max(0.01, swell));
    }
  }
  const stand = [KILN_DOOR[0] - 0.05, KILN_DOOR[1] - 0.12];
  const trip = (from, to, start, i, holding) => {
    const share = shareOf(seconds, start, start + TO_KILN);
    const more = { holding, size: potSize(i) };
    return share < 0.55
      ? walks(place, from, to, share / 0.55, number, more)
      : walks(place, to, from, (share - 0.55) / 0.45, number);
  };
  // Behind the drying pots on the way in, and in front of those for sale on the way out.
  const behind = (i) => [dryingSpot(i)[0], dryingSpot(i)[1] - 0.2];
  const selling = (i) => [sellingSpot(i)[0], sellingSpot(i)[1] + 0.2];
  if (seconds < 1) {
    work(place, ...behind(0), [0, 1], "watch", number, beat);
  } else if (seconds < 1 + POTS * TO_KILN) {
    const i = Math.floor((seconds - 1) / TO_KILN);
    const share = ((seconds - 1) / TO_KILN) % 1;
    if (share < 0.55) {
      trip(behind(i), stand, leavesDrying(i), i, "pot");
    } else {
      walks(place, stand, behind(Math.min(i + 1, POTS - 1)), (share - 0.55) / 0.45, number);
    }
  } else if (seconds < OUT_OF_KILN) {
    work(
      place,
      ...stand,
      [KILN[0] - stand[0], KILN[1] - stand[1]],
      burning ? "mould" : "watch",
      number,
      beat,
    );
  } else if (seconds < OUT_OF_KILN + POTS * TO_KILN) {
    const i = Math.floor((seconds - OUT_OF_KILN) / TO_KILN);
    const share = ((seconds - OUT_OF_KILN) / TO_KILN) % 1;
    const previous = i ? selling(i - 1) : stand;
    if (share < 0.45) {
      walks(place, previous, stand, share / 0.45, number);
    } else {
      walks(place, stand, selling(i), (share - 0.45) / 0.55, number, {
        holding: "firedPot",
        size: potSize(i),
      });
    }
  } else {
    work(place, ...selling(POTS - 1), [-0.3, -1], "talk", number, beat);
  }
}

// Somebody buys the pots one by one, sets them in a basket of straw and ties a cord over them. The donkey takes them down the
// road, and comes back for the next.
const BASKET = [DONKEY[0] + 0.42, DONKEY[1] + 0.34];
const BY_BASKET = [BASKET[0] - 0.02, BASKET[1] + 0.3];
const DOWN_THE_ROAD = 2.4;
const ON_DONKEY = 0.31;

function drawBasket(place, seconds) {
  if (seconds >= POTS_GO.onDonkey) {
    return;
  }
  if (seconds >= POTS_GO.tied) {
    const up = smooth(shareOf(seconds, POTS_GO.tied, POTS_GO.onDonkey));
    const [along, away] = spotBetween(BASKET, DONKEY, up);
    put("potBasket", place, along, away, 0, 1, 0.02 + up * (ON_DONKEY - 0.02) + Math.sin(up * Math.PI) * 0.1);
    return;
  }
  put("strawBasket", place, ...BASKET);
  PLACES_IN_BASKET.forEach(([along, deep], i) => {
    if (seconds > soldAt(i) + timeToBasket(i)) {
      put("firedPot", place, BASKET[0] + along, BASKET[1] + deep * place.side, i, potSize(i) * 0.8, 0.09);
    }
  });
  const tying = smooth(shareOf(seconds, POTS_GO.tiedFrom, POTS_GO.tied));
  if (tying > 0) {
    put("cordAcross", place, ...BASKET, 0, [0.28 * tying, 0.012, 0.012], 0.2);
    put("cordAcross", place, ...BASKET, 0, [0.012, 0.012, 0.28 * tying], 0.205);
  }
}

const nearPot = (n) => [sellingSpot(n)[0], sellingSpot(n)[1] - 0.2];
const timeToBasket = (n) => Math.hypot(nearPot(n)[0] - BY_BASKET[0], nearPot(n)[1] - BY_BASKET[1]) / PACE;

function drawPotDonkey(place, number, beat, seconds) {
  const { far, returns } = potDonkeyAt(seconds);
  const moves = far > 0 && far < 1;
  const along = DONKEY[0] - far * DOWN_THE_ROAD;
  const turn = returns && far > 0 ? 0 : Math.PI;
  const step = moves ? Math.abs(Math.sin(seconds * 6)) * 0.012 : 0;
  put("donkey", place, along, DONKEY[1], turn, 0.95, 0.02 + step);
  if (seconds >= POTS_GO.onDonkey && seconds < POTS_GO.unloaded) {
    put("potBasket", place, along, DONKEY[1], 0, 1, ON_DONKEY + step);
  } else if (seconds >= POTS_GO.unloaded) {
    put("potBasket", place, DONKEY[0] - DOWN_THE_ROAD, DONKEY[1] + 0.4);
  }
  const ahead = returns ? 0.5 : -0.5;
  if (moves) {
    const start = [DONKEY[0] + ahead, DONKEY[1]];
    const end = [start[0] - DOWN_THE_ROAD, DONKEY[1]];
    const share = returns ? 1 - far : far;
    walks(place, returns ? end : start, returns ? start : end, share, number, { load: "stick" });
  } else if (far >= 1) {
    work(place, along + 0.1, DONKEY[1] + 0.3, [0, -1], "handOver", number, beat);
  } else {
    work(place, DONKEY[0] + 0.5, DONKEY[1] + 0.1, [-0.4, 1], "talk", number, beat);
  }
}

function sellPots(place, number, time, seconds) {
  const beat = time * BEATS + number;
  drawBasket(place, seconds);
  const { tiedFrom, tied, onDonkey, leaves, back } = POTS_GO;
  if (seconds >= leaves && seconds < back) {
    drawPotDonkey(place, number, beat, seconds);
    return;
  }
  put("donkey", place, ...DONKEY, Math.PI, 0.95);
  if (seconds >= back) {
    put("potBasket", place, DONKEY[0] - DOWN_THE_ROAD, DONKEY[1] + 0.4);
    work(place, DONKEY[0] + 0.5, DONKEY[1], [-0.4, 1], "talk", number, beat);
    return;
  }
  if (seconds >= onDonkey) {
    const share = shareOf(seconds, onDonkey, leaves);
    put("potBasket", place, ...DONKEY, 0, 1, ON_DONKEY);
    walks(place, BY_BASKET, [DONKEY[0] - 0.5, DONKEY[1]], share, number);
    return;
  }
  if (seconds >= tied) {
    const up = shareOf(seconds, tied, onDonkey);
    work(place, ...BY_BASKET, [-0.5, -1], "lift", number, between(10, 60, up));
    return;
  }
  if (seconds >= tiedFrom) {
    work(place, ...BY_BASKET, [0, -1], "tie", number, shareOf(seconds, tiedFrom, tied) * 100);
    return;
  }
  const i = Math.floor((seconds - soldAt(0)) / SOLD_EVERY + 0.5);
  const since = seconds - soldAt(Math.max(0, i));
  const steps = timeToBasket(clamp(i, 0, POTS - 1));
  if (i < 0 || i >= POTS || Math.abs(since) > steps) {
    work(place, ...BY_BASKET, [0.1, 1], "watch", number, beat);
  } else if (since < 0) {
    walks(place, BY_BASKET, nearPot(i), 1 + since / steps, number);
  } else {
    walks(place, nearPot(i), BY_BASKET, since / steps, number, { holding: "firedPot", size: potSize(i) });
  }
}

export function makePots(place, number, time, now) {
  const seconds = now.age;
  for (let i = 0; i < POTS; i++) {
    if (seconds <= leavesDrying(i)) {
      put("pot", place, ...dryingSpot(i), i, potSize(i));
    } else if (seconds >= madeAt(i)) {
      // Dark while it's wet, and paler as it dries.
      const dry = seconds > madeAt(i) + 9;
      put(dry ? "pot" : "wetPot", place, ...dryingSpot(i), i, potSize(i));
    }
    if (seconds <= soldAt(i) || seconds >= comesOutAt(i)) {
      put("firedPot", place, ...sellingSpot(i), i, potSize(i));
    }
  }
  shapePots(place, number, time, seconds);
  carryWetPots(place, number + 1, time, seconds);
  tendKiln(place, number + 2, time, seconds);
  sellPots(place, number + 3, time, seconds);
}
