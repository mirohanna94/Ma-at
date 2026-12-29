// The stonecutters' yard and the potter's, each told as one story a month: a rough block is hauled in, cut until it is
// smooth and stacked, and a lump of clay becomes a pot that is dried, fired and sold. A month ends as the next one begins.
import { groundHeight } from "../art/ground.js";
import { PLACES_IN_BASKET } from "../art/packed-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { at, put, work } from "./bank-work.js";
import { potDonkeyAt, POTS_GO } from "./packing-times.js";
import { errand } from "./errand-plans.js";
import { drawErrand } from "./errands.js";
import { drawWalking } from "./river-people.js";
import {
  shareOf,
  ARRIVED,
  LUMPS,
  STONE_IS_CUT,
  AT_THE_STACK,
  STACKED,
  SLEDGE_GONE,
  BLOCKS_A_MONTH,
  lumpFallsAt,
  POTS,
  POT_LASTS,
  TAKEN_AWAY,
  TO_KILN,
  FIRE,
  OUT_OF_KILN,
  TOGETHER,
  ON_THE_SLEDGE,
  PULLED_FROM,
  leavesDrying,
  soldAt,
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

const lumpOnBlock = (i) => {
  const [x, y, z, wide, high, deep] = LUMPS[i];
  return { spot: [x, z], lift: y, turn: (i % 3) * 0.05 - 0.05, size: [wide, high, deep] };
};
// It breaks in falling, so what lies on the ground is smaller than what was on the block.
const SMALLER = 0.55;
const lumpSize = (i) => LUMPS[i].slice(3).map((one) => one * SMALLER);
const lumpOnGround = ([along, away], i) => {
  const [x, , z] = LUMPS[i];
  const [outAlong, outAway] = [Math.sign(x) * 0.2, (Math.sign(z) || 1) * 0.24];
  return [along + x + outAlong, away + z + outAway, 0.02, { turn: lumpOnBlock(i).turn + i, tilt: 0.5 }];
};

function drawLump(place, i, spot, lift, fall = 0) {
  const { spot: on, lift: up, turn, size } = lumpOnBlock(i);
  const [toAlong, toAway] = lumpOnGround(spot, i);
  const small = 1 - fall * (1 - SMALLER);
  put(
    "stoneLump",
    place,
    between(spot[0] + on[0], toAlong, fall),
    between(spot[1] + on[1], toAway, fall),
    turn + fall * i,
    size.map((one) => one * small),
    between(lift + up, 0, fall * fall) + 0.02,
    fall * 0.5,
  );
}

function drawRough(place, spot, lift) {
  put("smoothBlock", place, ...spot, 0, BLOCK, lift);
  LUMPS.forEach((_, i) => drawLump(place, i, spot, lift));
}

// Rough blocks wait at the edge of the yard, one for each month that is left.
const MONTHS_LEFT = 4;
const waitingSpot = ({ from }, n) => [from[0] + 0.64, from[1] + Math.sign(from[1]) * (n % 2) * 0.42];
const waitingLift = (n) => 0.02 + Math.floor(n / 2) * (BLOCK[1] + 0.06);

// Two ropes at the end of the sledge that goes first: stretched while they pull, and otherwise coiled up under the stone.
function drawRopes(place, [along, away], [ahead, across], taut) {
  const far = Math.hypot(ahead, across) || 1;
  const [a, w] = [ahead / far, across / far];
  const long = between(0.1, 0.5, taut);
  for (const side of [-0.12, 0.12]) {
    const out = (0.27 + long / 2) * taut;
    put(
      "rope",
      place,
      along + a * out - w * side,
      away + w * out + a * side,
      Math.atan2(-w * place.side, a),
      [long, between(3, 1, taut), between(3, 1, taut)],
      between(0.11, 0.3, taut),
    );
  }
}

const smoothly = (now, start, end) => smooth(shareOf(now, start, end));

function drawBench(place, bench, index, number, time, seconds, before) {
  const { spot, from, heap } = bench;
  const beat = time * BEATS + number;
  const month = before / BLOCKS_A_MONTH;
  const slot = before + index;
  const beside = [STACK_ALONG + 0.62, stackSpot(slot)[1]];
  const inward = -Math.sign(from[1]);
  // The sledge: in with the rough block, across to the stack with the smooth one, and out again empty.
  const comes = shareOf(seconds, PULLED_FROM, ARRIVED);
  const crosses = shareOf(seconds, STONE_IS_CUT + 0.8, AT_THE_STACK);
  const leaves = shareOf(seconds, STACKED + 0.6, SLEDGE_GONE);
  const sledge = leaves
    ? spotBetween(beside, from, leaves)
    : crosses
      ? spotBetween(spot, beside, crosses)
      : spotBetween(from, spot, comes);
  put("stoneSledge", place, ...sledge, Math.PI / 2, [0.6, 0.85, 0.52]);

  const left = MONTHS_LEFT - month - 1;
  for (let n = 0; n < left; n++) {
    drawRough(place, waitingSpot(bench, n), waitingLift(n));
  }
  const loaded = shareOf(seconds, 0.4, ON_THE_SLEDGE);
  const lifted = shareOf(seconds, AT_THE_STACK, STACKED);
  let [block, height] = [sledge, ON_SLEDGE];
  if (loaded < 1) {
    const over = smoothly(loaded, 0.25, 0.8);
    block = spotBetween(waitingSpot(bench, left), from, over);
    height = between(waitingLift(left), ON_SLEDGE, over) + Math.sin(loaded * Math.PI) * 0.16;
  } else if (lifted) {
    block = spotBetween(beside, stackSpot(slot), smoothly(lifted, 0.3, 0.8));
    height =
      between(ON_SLEDGE, stackHeight(slot), smoothly(lifted, 0.1, 0.9)) + Math.sin(lifted * Math.PI) * 0.2;
  }
  // Once it is smooth, it is split into small blocks that stay together until somebody builds with them.
  if (seconds < STONE_IS_CUT) {
    put("smoothBlock", place, ...block, 0, BLOCK, height);
  } else {
    put("paleStack", place, ...block, 0, AS_A_STACK, height);
  }
  LUMPS.forEach((_, i) => {
    if (seconds < tripsTo(bench, month)[i].named.takes.begins) {
      drawLump(place, i, block, height, clamp((seconds - lumpFallsAt(i)) / FALLS, 0, 1));
    }
  });

  const out = [from[0] - beside[0], from[1] - beside[1]];
  if (leaves > 0 || seconds > STACKED) {
    const taut =
      smoothly(seconds, STACKED, STACKED + 0.6) * (1 - smoothly(seconds, SLEDGE_GONE, SLEDGE_GONE + 0.8));
    drawRopes(place, sledge, out, taut);
  } else if (seconds > STONE_IS_CUT) {
    const taut =
      smoothly(seconds, STONE_IS_CUT, STONE_IS_CUT + 0.8) *
      (1 - smoothly(seconds, AT_THE_STACK - 0.3, AT_THE_STACK + 0.4));
    drawRopes(place, sledge, [-1, 0], taut);
  } else {
    const taut =
      smoothly(seconds, ON_THE_SLEDGE, PULLED_FROM) * (1 - smoothly(seconds, ARRIVED, ARRIVED + 0.8));
    drawRopes(place, sledge, [0, inward], taut);
  }

  drawMasons(place, bench, number, beat, seconds, {
    block,
    beside,
    comes,
    crosses,
    leaves,
    lifted,
    loaded,
    height,
  });
  gatherRubble(place, bench, number + 2, seconds, beat, month);
}

// Where the mallet, the chisel and the maul lie until they are needed.
const toolSpots = ({ spot, from }) => {
  const inward = -Math.sign(from[1]);
  const lying = (along, turn) => [
    spot[0] + along,
    spot[1] + inward * 0.34,
    0.03,
    { tilt: Math.PI / 2, turn },
  ];
  return { mallet: lying(-0.6, 0.5), chisel: lying(-0.5, 1.4), maul: lying(0.6, -0.4) };
};
const GRIPS = [ARRIVED + 1.2, ARRIVED + 2];
const atTheStone = (names, tools, job) => {
  const things = (key) => names.map((thing, i) => ({ thing, [key]: tools[thing], across: i * 0.12 - 0.03 }));
  return (start, stands, faces, returns) =>
    errand(
      start,
      [
        { to: stands, until: GRIPS[0] },
        { does: "stoop", until: GRIPS[1], faces, takes: things("from") },
        { does: job, until: STONE_IS_CUT, faces, loops: true, busy: true, name: "cuts" },
        { does: "stoop", until: STONE_IS_CUT + 0.8, faces, puts: things("to") },
        { does: "watch", lasts: returns ?? 9, faces, loops: true },
      ],
      ARRIVED,
    );
};

function drawMasons(place, bench, number, beat, seconds, now) {
  const { spot, from } = bench;
  const { block, beside, comes, crosses, leaves, lifted, loaded, height } = now;
  const inward = -Math.sign(from[1]);
  const mallet = [spot[0] - 0.55, spot[1]];
  const maul = [spot[0] + 0.58, spot[1]];
  const pullers = [-0.12, 0.12].map((side, i) => [side, inward * (0.72 + i * 0.1)]);
  const tools = toolSpots(bench);
  if (seconds < GRIPS[0] || seconds >= STONE_IS_CUT + 0.8) {
    for (const [name, [along, away, lift, { turn, tilt }]] of Object.entries(tools)) {
      put(name, place, along, away, turn, 1, lift, tilt);
    }
  }
  if (loaded < 1) {
    // One at each side of the block. They lift it, and walk sideways with it.
    [0.4, -0.4].forEach((side, i) => {
      work(place, block[0], block[1] + side, [0, -side], "lift", number + i, clamp(height * 200, 5, 60));
    });
  } else if (seconds < PULLED_FROM) {
    const share = shareOf(seconds, ON_THE_SLEDGE, PULLED_FROM);
    [0.4, -0.4].forEach((side, i) => {
      const [along, away] = pullers[i];
      walks(place, [from[0], from[1] + side], [from[0] + along, from[1] + away], share, number + i);
    });
  } else if (comes < 1) {
    // Two men on the rope, walking ahead of the stone.
    pullers.forEach(([along, away], i) => {
      const start = [from[0] + along, from[1] + away];
      const end = [spot[0] + along, spot[1] + away];
      walks(place, start, end, comes, number + i, { load: "haul", amount: 0.7 });
    });
  } else if (seconds < STONE_IS_CUT + 0.8) {
    const [first, second] = pullers.map(([along, away]) => [spot[0] + along, spot[1] + away]);
    const dresses = atTheStone(["mallet", "chisel"], tools, "dress")(first, mallet, [1, 0]);
    const breaks = atTheStone(["maul"], tools, "maul")(second, maul, [-1, 0]);
    drawErrand(place, dresses, seconds, number, { clock: beat });
    drawErrand(place, breaks, seconds, number + 1, { clock: beat + 2 });
  } else if (crosses < 1) {
    // One pushes from behind, and the other pulls.
    const [across, down] = [beside[0] - spot[0], beside[1] - spot[1]];
    const goes = (stands, load, i) => {
      const to = [stands[0] + across, stands[1] + down];
      walks(place, stands, to, crosses, number + i, { load, amount: 0.7 });
    };
    goes([spot[0] + 0.55, spot[1]], "push", 1);
    goes([spot[0] - 0.72, spot[1]], "haul", 0);
  } else if (lifted < 1) {
    // They stand beside the sledge, clear of the blocks that are already there.
    for (const [i, side] of [0.37, -0.37].entries()) {
      const stand = [STACK_ALONG + 0.4, beside[1] + side];
      work(place, ...stand, [block[0] - stand[0], -side], "lift", number + i, height * 100);
    }
  } else {
    // The two of them draw the empty sledge behind them, and then they rest beside it.
    const [goesAlong, goesAway] = [from[0] - beside[0], from[1] - beside[1]];
    const far = Math.hypot(goesAlong, goesAway) || 1;
    const [aheadAlong, aheadAway] = [goesAlong / far, goesAway / far];
    const rests = [
      [from[0] - 0.1, from[1] * 0.75, [0.8, inward], "sit"],
      [from[0] + 0.32, from[1] * 0.75, [-1, -0.2], "talk"],
    ];
    const returns = shareOf(seconds, SLEDGE_GONE, SLEDGE_GONE + 2);
    rests.forEach(([along, away, look, job], i) => {
      const side = (i ? 0.13 : -0.13) * inward;
      const next = [aheadAlong * 0.72 - aheadAway * side, aheadAway * 0.72 + aheadAlong * side];
      const start = [beside[0] + next[0], beside[1] + next[1]];
      const end = [from[0] + next[0], from[1] + next[1]];
      if (!leaves) {
        const stood = [STACK_ALONG + 0.4, beside[1] + (i ? -0.37 : 0.37)];
        walks(place, stood, start, shareOf(seconds, STACKED, STACKED + 0.6), number + i);
      } else if (leaves < 1) {
        walks(place, start, end, leaves, number + i, { load: "haul", amount: 0.6 });
      } else if (returns < 1) {
        walks(place, end, [along, away], returns, number + i);
      } else {
        work(place, along, away, look, job, number + i, beat);
      }
    });
  }
}

// What the child has brought together lies in rings, one on top of the other.
const MOST_ON_HEAP = 15;
const heapSpot = ([along, away], n) => {
  const i = n % MOST_ON_HEAP;
  const ring = i < 8 ? 0 : i < 13 ? 1 : 2;
  const wide = [0.2, 0.11, 0.03][ring];
  const out = [Math.cos(i * 2.4) * wide, Math.sin(i * 2.4) * wide];
  return [along + out[0], away + out[1], 0.02 + ring * 0.07, { turn: i * 1.7, tilt: 0.2 }];
};

// A child picks up every lump and takes it to the heap.
const LUMP_WAITS = 1.5; // before it's picked up
const fetchLump = ({ spot, heap }, i, before, free) => {
  const waits = [heap[0] + 0.34, heap[1] - Math.sign(heap[1]) * 0.12];
  const lies = lumpOnGround(spot, i);
  const [awayFrom, down] = [lies[0] - spot[0], lies[1] - spot[1]];
  const far = Math.hypot(awayFrom, down);
  const near = [lies[0] + (awayFrom / far) * 0.2, lies[1] + (down / far) * 0.2];
  const lump = { thing: "stoneLump", size: lumpSize(i) };
  const toWalk = Math.hypot(near[0] - waits[0], near[1] - waits[1]) / PACE;
  const begins = Math.max(free, lumpFallsAt(i) + LUMP_WAITS - toWalk);
  return errand(
    waits,
    [
      { to: near, until: begins + toWalk },
      {
        does: "stoop",
        lasts: 0.8,
        faces: [lies[0] - near[0], lies[1] - near[1]],
        takes: { ...lump, from: lies },
        name: "takes",
      },
      { to: waits },
      {
        does: "stoop",
        lasts: 0.8,
        faces: [heap[0] - waits[0], heap[1] - waits[1]],
        puts: { ...lump, to: heapSpot(heap, before + i) },
        name: "puts",
      },
      { does: "watch", lasts: 999, faces: [spot[0] - waits[0], spot[1] - waits[1]], loops: true },
    ],
    begins,
  );
};
const fetched = {}; // all trips of a month, for each bench and month
function tripsTo(bench, month) {
  const key = BENCHES.indexOf(bench) + "." + month;
  if (!fetched[key]) {
    fetched[key] = [];
    let free = 0;
    LUMPS.forEach((_, i) => {
      const trip = fetchLump(bench, i, month * LUMPS.length, free);
      free = trip.steps.at(-1).begins;
      fetched[key].push(trip);
    });
  }
  return fetched[key];
}

function gatherRubble(place, bench, number, seconds, beat, month) {
  const before = month * LUMPS.length;
  const trips = tripsTo(bench, month);
  const brought = before + trips.filter(({ named }) => seconds >= named.puts.ends).length;
  for (let n = 0; n < Math.min(brought, MOST_ON_HEAP); n++) {
    const [along, away, lift, { turn, tilt }] = heapSpot(bench.heap, n);
    put("stoneLump", place, along, away, turn, lumpSize(n % LUMPS.length), lift, tilt);
  }
  const now = trips.findLast(({ steps }) => seconds >= steps[0].begins);
  const waits = trips[0].steps[0].from;
  const early = errand(waits, [
    { does: "watch", lasts: 999, faces: [0.6, -Math.sign(waits[1])], loops: true },
  ]);
  drawErrand(place, now ?? early, seconds, number, { child: true, clock: beat });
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
  put("clayHeap", place, ...CLAY_HEAP, 0, clayLeft(seconds));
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
const CHILD_WAITS = [WHEEL[0] - 0.26, WHEEL[1] + 0.2];
const byDrying = (i) => [dryingSpot(i)[0], dryingSpot(i)[1] - 0.24];
const driesFrom = (i) => dries[i].named.puts.ends;
const dries = Array.from({ length: POTS }, (_, i) => {
  const pot = { thing: "wetPot", size: potSize(i) };
  const looks = { does: "watch", faces: [1, -0.7], loops: true };
  return errand(
    CHILD_WAITS,
    [
      { ...looks, until: (i + TAKEN_AWAY) * POT_LASTS },
      { does: "handOver", lasts: 0.6, faces: [1, -0.7], takes: { ...pot, from: [...WHEEL, 0.09] } },
      { to: byDrying(i) },
      {
        does: "stoop",
        lasts: 0.8,
        faces: [0, 1],
        puts: { ...pot, to: [...dryingSpot(i), 0.02, { turn: i }] },
        name: "puts",
      },
      { to: CHILD_WAITS },
      { ...looks, lasts: 999 },
    ],
    i === 0 ? 0 : (i + TAKEN_AWAY) * POT_LASTS - 1,
  );
});

function carryWetPots(place, number, time, seconds) {
  const now = dries.findLast(({ steps }) => seconds >= steps[0].begins);
  drawErrand(place, now, seconds, number, { child: true, clock: time * BEATS + number });
}

// Somebody keeps the heap of clay beside the potter as large as it was, a basket at a time.
const CLAY_HEAP = [POTTER[0] - 0.02, POTTER[1] - 0.36];
const CLAY_PIT = [1.12, -1.32];
const PIT_STANDS = [CLAY_PIT[0] - 0.36, CLAY_PIT[1]];
const FILLS = [PIT_STANDS[0] + 0.02, PIT_STANDS[1] + 0.3, 0.02, {}];
const BY_CLAY = [CLAY_HEAP[0] - 0.36, CLAY_HEAP[1] - 0.12];
const basketOf = (key) => ({ thing: "basket", [key]: FILLS });
const digs = errand(PIT_STANDS, [
  { does: "stoop", lasts: 0.8, faces: [0, 1], puts: { thing: "basket", to: FILLS }, name: "puts" },
  { does: "mould", until: 4.6, faces: [1, 0], loops: true },
  { does: "stoop", lasts: 0.8, faces: [0, 1], takes: basketOf("from"), name: "takes" },
  { to: BY_CLAY },
  { does: "stoop", lasts: 1.2, faces: [1, 0.3], name: "tips" },
  { to: PIT_STANDS },
  { does: "watch", until: POT_LASTS, faces: [1, 0], loops: true },
]);
// After the first step the basket is always in their hands, except while it is filled.
digs.steps.forEach((step) => {
  if (step.begins >= digs.named.tips.begins) {
    step.carries = [["basket"]];
  }
});

function bringClay(place, number, time, seconds) {
  const into = seconds % POT_LASTS;
  put("clayHeap", place, ...CLAY_PIT, 0.7, 2.1);
  if (into >= digs.named.puts.ends && into < digs.named.takes.begins) {
    const [along, away, lift] = FILLS;
    put("basket", place, along, away, 0, 1, lift);
  }
  drawErrand(place, digs, into, number, { clock: time * BEATS + number });
}
function clayLeft(seconds) {
  const { begins, ends } = digs.named.tips;
  const into = seconds % POT_LASTS;
  const used = seconds / POT_LASTS >= POTS ? 0 : into / POT_LASTS;
  return 0.95 - used * 0.3 + smoothly(into, begins + 0.4, ends) * (seconds / POT_LASTS >= POTS ? 0 : 0.3);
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
  const plan = kilnTrips.findLast(({ steps }) => seconds >= steps[0].begins) ?? kilnTrips[0];
  const stoking = plan.steps.map((step) =>
    step.name === "waits" ? { ...step, does: burning ? "mould" : "watch" } : step,
  );
  drawErrand(place, { steps: stoking }, seconds, number, { clock: beat });
}

// Two pots at a time go into the kiln, and come out again when the fire is dead.
const KILN_STAND = [KILN_DOOR[0] - 0.05, KILN_DOOR[1] - 0.12];
const pairOf = (trip) => [trip * TOGETHER, trip * TOGETHER + 1];
const middleOf = (spotOf, trip) => (spotOf(trip * TOGETHER)[0] + spotOf(trip * TOGETHER + 1)[0]) / 2;
const behindDrying = (trip) => [middleOf(dryingSpot, trip), dryingSpot(0)[1] - 0.24];
const beforeSelling = (trip) => [middleOf(sellingSpot, trip), sellingSpot(0)[1] + 0.24];
const IN_KILN = [KILN[0], KILN[1] - 0.05, 0.12, {}];
const twoPots = (thing, trip, key, spotOf) =>
  pairOf(trip).map((i, n) => ({
    thing,
    size: potSize(i),
    // Seen from whoever carries them, so that they don't change places in the air.
    across: (n - 0.5) * 0.17,
    [key]: spotOf ? [...spotOf(i), 0.02, { turn: i }] : IN_KILN,
  }));
const TO_THE_KILN = [KILN[0] - KILN_STAND[0], KILN[1] - KILN_STAND[1]];
const KILN_TRIPS = POTS / TOGETHER;
const kilnTrips = Array.from({ length: KILN_TRIPS }, (_, trip) => trip)
  .flatMap((trip) => {
    const last = trip === KILN_TRIPS - 1;
    const goesIn = errand(
      behindDrying(trip),
      [
        { does: "stoop", lasts: 0.9, faces: [0, 1], takes: twoPots("pot", trip, "from", dryingSpot) },
        { to: KILN_STAND },
        { does: "handOver", lasts: 0.7, faces: TO_THE_KILN, puts: twoPots("pot", trip, "to") },
        ...(last
          ? [{ does: "watch", until: OUT_OF_KILN, faces: TO_THE_KILN, loops: true, name: "waits" }]
          : [{ to: behindDrying(trip + 1) }, { does: "watch", lasts: 99, faces: [0, 1], loops: true }]),
      ],
      leavesDrying(trip * TOGETHER),
    );
    const comesOut = errand(
      KILN_STAND,
      [
        { does: "handOver", lasts: 0.7, faces: TO_THE_KILN, takes: twoPots("firedPot", trip, "from") },
        { to: beforeSelling(trip) },
        {
          does: "stoop",
          lasts: 0.9,
          faces: [0, -1],
          puts: twoPots("firedPot", trip, "to", sellingSpot),
          name: "puts",
        },
        ...(last
          ? [{ does: "talk", lasts: 999, faces: [-0.3, -1], loops: true }]
          : [{ to: KILN_STAND }, { does: "watch", lasts: 99, faces: TO_THE_KILN, loops: true }]),
      ],
      OUT_OF_KILN + trip * TO_KILN,
    );
    return [goesIn, comesOut];
  })
  .toSorted((one, other) => one.steps[0].begins - other.steps[0].begins);
const forSaleFrom = (i) => kilnTrips[KILN_TRIPS + Math.floor(i / TOGETHER)].named.puts.ends;

// Somebody buys the pots one by one, sets them in a basket of straw and ties a cord over them. The donkey takes them down the
// road, and comes back for the next.
const BASKET = [DONKEY[0] + 0.42, DONKEY[1] + 0.34];
const BY_BASKET = [BASKET[0] - 0.02, BASKET[1] + 0.3];
const DOWN_THE_ROAD = 2.4;
const ON_DONKEY = 0.31;

function drawBasket(place, seconds) {
  if (seconds >= POTS_GO.back) {
    // An empty one for the next pots comes back with the donkey.
    const down = smoothly(seconds, POTS_GO.back + 0.6, POTS_GO.back + 1.6);
    const [along, away] = spotBetween(DONKEY, BASKET, down);
    put(
      "strawBasket",
      place,
      along,
      away,
      0,
      1,
      between(ON_DONKEY, 0.02, down) + Math.sin(down * Math.PI) * 0.08,
    );
    return;
  }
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
    if (seconds >= buys[i].named.puts.ends) {
      put("firedPot", place, BASKET[0] + along, BASKET[1] + deep, i, potSize(i) * 0.8, 0.09);
    }
  });
  const tying = smooth(shareOf(seconds, POTS_GO.tiedFrom, POTS_GO.tied));
  if (tying > 0) {
    put("cordAcross", place, ...BASKET, 0, [0.28 * tying, 0.012, 0.012], 0.2);
    put("cordAcross", place, ...BASKET, 0, [0.012, 0.012, 0.28 * tying], 0.205);
  }
}

const nearPot = (n) => [sellingSpot(n)[0], sellingSpot(n)[1] - 0.22];
const buys = Array.from({ length: POTS }, (_, i) => {
  const pot = { thing: "firedPot", size: potSize(i) };
  const [inAlong, inAway] = PLACES_IN_BASKET[i];
  const toWalk = Math.hypot(nearPot(i)[0] - BY_BASKET[0], nearPot(i)[1] - BY_BASKET[1]) / 0.52;
  return errand(
    BY_BASKET,
    [
      { to: nearPot(i) },
      {
        does: "stoop",
        lasts: 0.8,
        faces: [0, 1],
        takes: { ...pot, from: [...sellingSpot(i), 0.02, { turn: i }] },
      },
      { to: BY_BASKET },
      {
        does: "stoop",
        lasts: 0.8,
        faces: [0, -1],
        puts: {
          ...pot,
          to: [BASKET[0] + inAlong, BASKET[1] + inAway, 0.09, { turn: i, size: potSize(i) * 0.8 }],
        },
        name: "puts",
      },
      { does: "watch", lasts: 999, faces: [0.1, 1], loops: true },
    ],
    soldAt(i) - toWalk,
  );
});

function drawPotDonkey(place, number, beat, seconds) {
  const { far, returns } = potDonkeyAt(seconds);
  const moves = far > 0 && far < 1;
  const along = DONKEY[0] - far * DOWN_THE_ROAD;
  const turned = smoothly(seconds, POTS_GO.unloaded, POTS_GO.unloaded + 0.9);
  const turn = Math.PI * (1 - turned * (1 - smoothly(seconds, POTS_GO.back + 1.8, POTS_GO.back + 2.8)));
  const step = moves ? Math.abs(Math.sin(seconds * 6)) * 0.012 : 0;
  put("donkey", place, along, DONKEY[1], turn, 0.95, 0.02 + step);
  if (seconds >= POTS_GO.onDonkey && seconds < POTS_GO.unloaded) {
    put("potBasket", place, along, DONKEY[1], 0, 1, ON_DONKEY + step);
  } else if (seconds >= POTS_GO.unloaded) {
    const down = smoothly(seconds, POTS_GO.unloaded, POTS_GO.unloaded + 0.9);
    const delivered = DONKEY[0] - DOWN_THE_ROAD;
    put("potBasket", place, delivered, DONKEY[1] + down * 0.4, 0, 1, between(ON_DONKEY, 0.02, down));
    if (seconds < POTS_GO.back) {
      put("strawBasket", place, along, DONKEY[1], 0, down, ON_DONKEY + step);
    }
  }
  const ahead = returns ? 0.5 : -0.5;
  if (moves) {
    const start = [DONKEY[0] + ahead, DONKEY[1]];
    const end = [start[0] - DOWN_THE_ROAD, DONKEY[1]];
    const share = returns ? 1 - far : far;
    walks(place, returns ? end : start, returns ? start : end, share, number);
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
  if (seconds >= leaves) {
    drawPotDonkey(place, number, beat, seconds);
    return;
  }
  put("donkey", place, ...DONKEY, Math.PI, 0.95);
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
  const plan = buys.findLast(({ steps }) => seconds >= steps[0].begins);
  if (plan) {
    drawErrand(place, plan, seconds, number, { clock: beat });
  } else {
    work(place, ...BY_BASKET, [0.1, 1], "watch", number, beat);
  }
}

export function makePots(place, number, time, now) {
  const seconds = now.age;
  for (let i = 0; i < POTS; i++) {
    if (seconds < leavesDrying(i)) {
      put("pot", place, ...dryingSpot(i), i, potSize(i));
    } else if (seconds >= driesFrom(i)) {
      // Dark while it's wet, and paler as it dries.
      const dry = seconds > driesFrom(i) + 9;
      put(dry ? "pot" : "wetPot", place, ...dryingSpot(i), i, potSize(i));
    }
    if (seconds < soldAt(i) || seconds >= forSaleFrom(i)) {
      put("firedPot", place, ...sellingSpot(i), i, potSize(i));
    }
  }
  shapePots(place, number, time, seconds);
  carryWetPots(place, number + 1, time, seconds);
  bringClay(place, number + 4, time, seconds);
  tendKiln(place, number + 2, time, seconds);
  sellPots(place, number + 3, time, seconds);
}
