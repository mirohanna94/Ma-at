// Sawyers at work, as in the wooden carpenters' shop of Meketre: a log is lashed upright to a post and sawn from the top down.
// The boards are smoothed with an adze, stacked, and taken down the road on a donkey.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { at, put, work } from "./bank-work.js";
import { errand } from "./errand-plans.js";
import { drawErrand } from "./errands.js";
import { drawWalking } from "./river-people.js";
import { walks } from "./stone-and-clay.js";
import {
  A_MONTH,
  BOARD_TAKES,
  BOARDS,
  boardsStacked,
  CUT_TAKES,
  DONKEY as DONKEY_TIMES,
  donkeyAt,
  FIRST_BOARD,
  LOG_STANDS,
  LOG_TAKES,
  LOADED_BY,
  sawAt,
  TRIP_TAKES,
  TRIPS_START,
  worked,
} from "./trade-times.js";
import { shareOf } from "./yard-months.js";

const BEATS = 3;
const LOG = [-0.15, 0.02]; // where it stands
const TALL = 0.95;
const SLAB = 0.042;
const BOARD = [TALL, 0.028, 0.14]; // lying down
const SAWYER = [LOG[0], LOG[1] + 0.38];
const PILE = [-0.32, 0.8];
const LEANS = [0.12, -0.16];
const TRESTLE = [0.68, 0.36];
const SMOOTHS = [0.68, 0.06];
const STACK = [0.62, -0.62];
const DONKEY = [0.55, -1.32];
const ROAD_AHEAD = 2.5;
const BACK = DONKEY_TIMES.back;
const ROPED = [TRIPS_START + TRIP_TAKES * 3.5, TRIPS_START + TRIP_TAKES * 3.5 + 1.6];
const CHIPS = [-0.95, -0.55];

const smooth = (share) => share * share * (3 - 2 * share);
const between = (from, to, share) => from + (to - from) * share;
const spotBetween = (from, to, share) => [between(from[0], to[0], share), between(from[1], to[1], share)];

// How a log is lifted off the pile, carried in, set down on its end and stood against the post.
const LIFTED = 0.9;
const CARRIED = 3.2;
const UPRIGHT = 4.6;
const SET_DOWN = [LOG[0] + 0.1, LOG[1] + 0.3];
const END = 0.42;

const pileSpot = (i) => [
  PILE[0],
  PILE[1] - 0.1 + (i < 3 ? i : i - 3 + 0.5) * 0.155,
  0.09 + (i < 3 ? 0 : 0.13),
  { turn: 0 },
];

// One log goes to the saw at the beginning of each round, and the donkey brings another one later on.
const PILED = 4;
const LOG_ARRIVES = 20.8;
const logsBrought = (seconds) => Math.max(0, Math.floor((seconds - LOG_ARRIVES) / LOG_TAKES)); // the first comes in the second round
const logsLeft = (seconds) => PILED - 1 - Math.floor(seconds / LOG_TAKES) + logsBrought(seconds);

function drawPile(place, left) {
  for (let i = 0; i < left; i++) {
    const [along, away, lift] = pileSpot(i);
    put("roughLog", place, along, away, 0, 1, lift);
  }
}

function carryLog(place, number, beat, into, lay) {
  const lifted = smooth(shareOf(into, 0, LIFTED));
  const carried = shareOf(into, LIFTED, CARRIED);
  const raised = shareOf(into, CARRIED, UPRIGHT);
  const start = spotBetween(lay, [PILE[0], PILE[1] - 0.2], lifted);
  const middle = spotBetween(start, SET_DOWN, carried);
  const [x, z] = at(place, ...spotBetween(middle, LOG, raised));
  const lift = Math.max(between(lay[2], 0.4, lifted), (TALL / 2) * raised);
  putThing("roughLog", x, groundHeight(x, z) + lift, z, 0, 1, 0, (raised * Math.PI) / 2);
  [END, -END].forEach((end, i) => {
    const from = [PILE[0] + end, PILE[1] - 0.42];
    const to = [SET_DOWN[0] + end, SET_DOWN[1] - 0.02];
    if (lifted < 1) {
      work(place, ...from, [0, 1], "lift", number + i * 2, between(5, 40, lifted));
    } else if (carried < 1) {
      walks(place, from, to, carried, number + i * 2, { load: "inHands" });
    } else {
      work(place, ...to, [LOG[0] - to[0], LOG[1] - to[1]], "lift", number + i * 2, between(35, 100, raised));
    }
  });
}

const uprightLog = (place) => {
  const [x, z] = at(place, ...LOG);
  return [x, groundHeight(x, z) + TALL / 2, z];
};

// The log in the post, open as far down as the saw has come. The boards that are cut free go one after another.
function drawStandingLog(place, into, gone) {
  const { cut, depth, free } = sawAt(into);
  const [x, z] = at(place, ...LOG);
  const ground = groundHeight(x, z) + 0.05;
  // The sawyer takes the last one himself as soon as he has laid down the saw.
  const left = into >= SAWYERS_WORK.named.last.begins ? BOARDS - 1 : BOARDS;
  for (let i = gone; i < left; i++) {
    const outer = i === 0 || i === BOARDS - 1;
    const middle = ((BOARDS - 1) / 2 - i) * SLAB;
    const deep = outer ? 0.115 : 0.155;
    const name = outer ? "outerSlab" : "innerSlab";
    const turn = i === 0 ? 0 : Math.PI;
    const loose = i < free;
    const open = loose ? 1 : i === cut ? depth : 0;
    const high = TALL * open;
    const apart = loose ? 0.016 : 0.007;
    if (open < 1) {
      putThing(name, x + middle, ground + (TALL - high) / 2, z, turn, [SLAB, TALL - high, deep]);
    }
    if (open > 0) {
      putThing(name, x + middle + apart, ground + TALL - high / 2, z, turn, [SLAB * 0.9, high, deep]);
    }
  }
}

function drawDust(place, into, cutting) {
  const heap = into < LOG_STANDS ? 1 - into / LOG_STANDS : shareOf(into, LOG_STANDS, 30);
  put("sawdust", place, LOG[0] + 0.02, LOG[1] + 0.12, 0, 0.35 + heap * 0.85, 0.01);
  if (!cutting) {
    return;
  }
  const { cut, depth } = sawAt(into);
  const [x, z] = at(place, LOG[0] + (1 - cut) * SLAB, LOG[1] + 0.09);
  const top = groundHeight(x, z) + TALL * (1 - depth) + 0.05;
  for (let i = 0; i < 7; i++) {
    const fall = (into * 1.3 + i / 7) % 1;
    const y = between(top, groundHeight(x, z) + 0.05, fall * fall);
    putThing("chaff", x + Math.sin(i * 5) * 0.03, y, z + place.side * (0.02 + fall * 0.05), i + into * 3);
  }
}

// Boards on their way: upright in the post, leaning beside it, on the trestles, on the stack and on the donkey.
const upright = ([along, away], lean = 0) => [
  along,
  away,
  TALL / 2,
  { size: BOARD, lean: Math.PI / 2 + lean },
];
const inPost = (i) => upright([LOG[0] + ((BOARDS - 1) / 2 - i) * SLAB + 0.016, LOG[1]]);
const LEANING = upright(LEANS, 0.16);
const ON_TRESTLE = [...TRESTLE, 0.095, { size: BOARD }];
const onStack = (i) => [
  STACK[0],
  STACK[1] + (i % 2 ? 0.08 : -0.08),
  0.035 + Math.floor(i / 2) * 0.032,
  { size: BOARD },
];
const LOAD_SIZE = [0.8, 0.028, 0.11];
const onDonkey = (i, along = DONKEY[0], step = 0, turn = 0) => {
  const side = i % 2 ? 1 : -1;
  return [along, DONKEY[1] + side * 0.13, step + 0.3 + Math.floor(i / 2) * 0.035, { size: LOAD_SIZE, turn }];
};
const layAt = (name, place, [along, away, lift, { size = 1, turn = 0, tilt = 0, lean = 0 }]) => {
  const [x, z] = at(place, along, away);
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size, tilt, lean);
};
const board = { thing: "freshBoard", size: BOARD };

const SAW_LIES = [LOG[0] + 0.3, LOG[1] + 0.56, 0.03, { tilt: Math.PI / 2, turn: 0.9 }];
const ADZE_LIES = [SMOOTHS[0] + 0.36, SMOOTHS[1] - 0.02, 0.03, { tilt: Math.PI / 2, turn: 0.3 }];
const SAWN = LOG_STANDS + CUT_TAKES * (BOARDS - 1);
const TO_LOG = [0, -1];
const SAWYERS_WORK = errand(
  [SET_DOWN[0] + END, SET_DOWN[1] - 0.02],
  [
    { to: SAWYER, until: 5.3 },
    {
      does: "stoop",
      until: LOG_STANDS,
      faces: TO_LOG,
      takes: { thing: "saw", from: SAW_LIES },
      name: "grips",
    },
    { does: "saw", until: SAWN, faces: TO_LOG, busy: true, name: "saws" },
    { does: "stoop", lasts: 0.8, faces: TO_LOG, puts: { thing: "saw", to: SAW_LIES }, name: "rests" },
    // He leans the last board beside the post himself.
    {
      does: "handOver",
      lasts: 0.8,
      faces: TO_LOG,
      takes: { ...board, from: inPost(BOARDS - 1) },
      name: "last",
    },
    { to: [LEANS[0] + 0.05, LEANS[1] + 0.34] },
    { does: "handOver", lasts: 0.7, faces: TO_LOG, puts: { ...board, to: LEANING }, name: "leans" },
    { to: [PILE[0] + END, PILE[1] - 0.42] },
    { does: "watch", until: LOG_TAKES, faces: [-0.4, 1], loops: true },
  ],
  UPRIGHT,
);

function sawyerWorks(place, number, beat, into) {
  const { grips, saws, rests } = SAWYERS_WORK.named;
  if (into < grips.begins || into >= rests.ends) {
    layAt("saw", place, SAW_LIES);
  }
  if (into >= saws.begins && into < saws.ends) {
    // The saw goes down once for each cut, and is lifted out for the next.
    const { cut, depth, lifting } = sawAt(into);
    const along = LOG[0] + (1 - cut + (cut > 0 ? 1 - lifting : 0)) * SLAB;
    const down = cut > 0 && lifting < 1 ? 1 - lifting : depth;
    work(place, along, SAWYER[1], TO_LOG, "saw", number, down * 100);
  } else {
    drawErrand(place, SAWYERS_WORK, into, number, { clock: beat });
  }
}

// The one with the adze: fetches a board, smooths it on the trestles and lays it on the stack.
const BY_STACK = [STACK[0], STACK[1] + 0.32];
const HANDS_OUT = { does: "handOver" };
const smoothing = (last, slot) => {
  const spot = last ? [LEANS[0] + 0.16, LEANS[1] + 0.3] : [LOG[0] + 0.34, LOG[1]];
  const from = last ? LEANING : inPost(0);
  return errand(SMOOTHS, [
    { to: spot, until: 0.95 },
    {
      ...HANDS_OUT,
      until: 1.5,
      faces: [from[0] - spot[0], from[1] - spot[1]],
      takes: { ...board, from },
      name: "takes",
    },
    { to: SMOOTHS, until: 2.4 },
    { ...HANDS_OUT, until: 2.9, faces: [0, 1], puts: { ...board, to: ON_TRESTLE }, name: "lays" },
    { does: "stoop", until: 3.5, faces: [1, 0], takes: { thing: "hoe", from: ADZE_LIES }, name: "grips" },
    { does: "hoe", until: 5.9, faces: [0, 1], loops: true, busy: true, name: "smooths" },
    { does: "stoop", until: 6.4, faces: [1, 0], puts: { thing: "hoe", to: ADZE_LIES }, name: "rests" },
    { ...HANDS_OUT, until: 6.9, faces: [0, 1], takes: { ...board, from: ON_TRESTLE }, name: "lifts" },
    { to: BY_STACK, until: 7.6 },
    { does: "stoop", until: BOARD_TAKES - 0.5, faces: [0, -1], puts: { ...board, to: slot } },
    { to: SMOOTHS, until: BOARD_TAKES },
  ]);
};
const FETCHED = smoothing(false, onStack(0)).named.takes.begins;

function smootherWorks(place, number, beat, seconds) {
  const since = seconds - FIRST_BOARD;
  if (since < 0) {
    layAt("hoe", place, ADZE_LIES);
    work(place, ...SMOOTHS, [LOG[0] - SMOOTHS[0], LOG[1] - SMOOTHS[1]], "watch", number, beat);
    return;
  }
  const n = Math.floor(since / BOARD_TAKES) % BOARDS;
  const into = since % BOARD_TAKES;
  const plan = smoothing(n === BOARDS - 1, onStack(boardsStacked(seconds)));
  const { lays, grips, smooths, rests, lifts } = plan.named;
  if (into < grips.begins || into >= rests.ends) {
    layAt("hoe", place, ADZE_LIES);
  }
  if (into >= lays.ends && into < lifts.begins) {
    layAt("freshBoard", place, ON_TRESTLE);
  }
  const chips = into >= smooths.begins && into < smooths.ends ? { of: "wood" } : {};
  drawErrand(place, plan, into, number, { clock: beat, ...chips });
}

// The third one helps with the log, and then loads the donkey.
const LOADS_FROM = [STACK[0], STACK[1] - 0.33];
const BY_DONKEY = [DONKEY[0] - 0.05, DONKEY[1] + 0.36];
const loading = (trip, slot) => {
  const starts = TRIPS_START + trip * TRIP_TAKES;
  const last = trip === BOARDS - 1;
  return errand(
    LOADS_FROM,
    [
      { does: "stoop", lasts: 1.2, faces: [0, 1], takes: { ...board, from: slot } },
      { to: BY_DONKEY },
      {
        ...HANDS_OUT,
        until: starts + TRIP_TAKES * LOADED_BY,
        faces: [0, -1],
        puts: { ...board, to: onDonkey(trip) },
      },
      ...(last
        ? [
            { ...HANDS_OUT, until: ROPED[1], faces: [0, -1], loops: true },
            { to: [-0.75, -0.75] },
            { to: [PILE[0] - END, PILE[1] - 0.42] },
          ]
        : [{ to: LOADS_FROM }, { does: "watch", until: starts + TRIP_TAKES, faces: [0, 1], loops: true }]),
    ],
    starts,
  );
};
const COMES_OVER = errand(
  [SET_DOWN[0] - END, SET_DOWN[1] - 0.02],
  [
    { to: [-0.62, -0.6] },
    { to: LOADS_FROM },
    { does: "watch", until: TRIPS_START, faces: [0, 1], loops: true },
  ],
  UPRIGHT,
);

function loaderWorks(place, number, beat, seconds) {
  const into = seconds % LOG_TAKES;
  const trip = Math.min(BOARDS - 1, Math.floor((into - TRIPS_START) / TRIP_TAKES));
  const begun = seconds - into + TRIPS_START + trip * TRIP_TAKES;
  const plan = trip < 0 ? COMES_OVER : loading(trip, onStack(boardsStacked(begun + 0.01)));
  drawErrand(place, plan, into, number, { clock: beat });
}

// The donkey takes the boards of each log down the road, and comes back with a new log.
const ON_BACK = 0.44;
const FAR_PILE = [DONKEY[0] + ROAD_AHEAD, DONKEY[1] + 0.5];
const atTheFarEnd = (n) => [
  FAR_PILE[0],
  FAR_PILE[1] + (n % 2) * 0.16,
  0.03 + (Math.floor(n / 2) % 6) * 0.03,
  { size: BOARD },
];
const PATH = [
  [-1.15, -0.95],
  [-1.15, 0.4],
];
const BY_PILE = [PILE[0] - 0.1, PILE[1] - 0.45];
const bringsLog = (slot) => {
  const log = { thing: "roughLog", lift: 0.06 };
  return errand(
    [DONKEY[0] - 0.5, DONKEY[1]],
    [
      { to: BY_DONKEY, until: 11.2 },
      {
        ...HANDS_OUT,
        lasts: 1.2,
        faces: [0, -1],
        takes: { ...log, from: [...DONKEY, ON_BACK] },
        name: "takes",
      },
      ...PATH.map((to) => ({ to })),
      { to: BY_PILE },
      { does: "stoop", until: LOG_ARRIVES, faces: [0, 1], puts: { ...log, to: slot }, name: "puts" },
      ...PATH.toReversed().map((to) => ({ to })),
      { to: [DONKEY[0] + 0.5, DONKEY[1] + 0.12] },
      { does: "watch", until: LOG_TAKES + 9, faces: [-1, 0.3], loops: true },
    ],
    BACK - LOG_TAKES,
  );
};

// It turns round when it has been unloaded, and once more beside the stack, after the log has been taken off.
function turnedRound(seconds, into, late) {
  if (seconds < LOG_TAKES || into >= 14) {
    return 0;
  }
  const { unloaded } = DONKEY_TIMES;
  return smooth(into === late ? 1 - shareOf(into, 13, 14) : shareOf(late, unloaded, unloaded + 0.9));
}

function drawDonkey(place, number, beat, seconds, resting) {
  const { far, returns, load } = donkeyAt(seconds);
  const into = seconds % LOG_TAKES;
  const late = into < BACK - LOG_TAKES ? into + LOG_TAKES : into;
  const round = Math.floor(seconds / LOG_TAKES) - (late === into ? 0 : 1); // whose boards are on their way
  const moves = !resting && far > 0 && far < 1;
  const along = DONKEY[0] + far * ROAD_AHEAD;
  const [x, z] = at(place, along, DONKEY[1]);
  const top = groundHeight(x, z);
  const { arrives, unloaded } = DONKEY_TIMES;
  const turn = Math.PI * turnedRound(seconds, into, late);
  const step = moves ? Math.abs(Math.sin(seconds * 6)) * 0.012 : 0;
  putThing("donkey", x, top + step, z, turn, 1);
  const each = (unloaded - arrives - 0.5) / BOARDS;
  const off = (i) => shareOf(late, arrives + (BOARDS - 1 - i) * each, arrives + (BOARDS - i) * each);
  const aboard = round >= 0 && late >= arrives && late < BACK ? BOARDS : load;
  for (let i = 0; i < aboard; i++) {
    const gone = late >= arrives && late < BACK && round >= 0 ? off(i) : 0;
    const there = atTheFarEnd(round * BOARDS + BOARDS - 1 - i);
    if (gone <= 0) {
      layAt("freshBoard", place, onDonkey(i, along, step, 0));
    } else if (gone < 1) {
      const from = onDonkey(i, along);
      const [overAlong, overAway] = spotBetween(from, there, smooth(gone));
      const lift = between(from[2], there[2], smooth(gone)) + Math.sin(gone * Math.PI) * 0.1;
      layAt("freshBoard", place, [overAlong, overAway, lift, { size: gone < 0.5 ? LOAD_SIZE : BOARD }]);
    } else {
      layAt("freshBoard", place, there);
    }
  }
  for (let n = 0; n < Math.min(12, Math.max(0, round) * BOARDS); n++) {
    layAt("freshBoard", place, atTheFarEnd(n));
  }
  // Once the last one is on, a rope holds them against its sides. It is untied before they are taken off.
  const tight = shareOf(late, ROPED[0], ROPED[1]) * (1 - shareOf(late, arrives - 0.6, arrives));
  if (load === BOARDS && tight > 0) {
    for (const along of [-0.2, 0.2]) {
      putThing("cordAcross", x + along, top + step + 0.364, z, turn, [0.016, 0.01, 0.39 * tight]);
      for (const side of [-0.19, 0.19]) {
        putThing("cordAcross", x + along, top + step + 0.294, z + side * tight, turn, [0.016, 0.076, 0.01]);
      }
    }
  }
  // The new log.
  const plan = bringsLog(pileSpot(logsLeft(seconds)));
  const taken = plan.named.takes.begins;
  const brings = seconds >= LOG_TAKES && into >= BACK - LOG_TAKES && into < DONKEY_TIMES.leaves;
  if (round >= 0 && late >= unloaded - 0.6 && late < BACK) {
    const up = smooth(shareOf(late, unloaded - 0.6, unloaded));
    layAt("roughLog", place, [along, DONKEY[1] + (1 - up) * 0.4, between(0.09, ON_BACK, up) + step, {}]);
  } else if (brings && into < taken) {
    layAt("roughLog", place, [...DONKEY, ON_BACK, {}]);
  }
  const ahead = returns ? -0.5 : 0.5;
  if (moves) {
    const walked = (returns ? 1 - far : far) * ROAD_AHEAD;
    const [driverX, driverZ] = at(place, along + ahead, DONKEY[1]);
    drawWalking(driverX, driverZ, returns ? -Math.PI / 2 : Math.PI / 2, walked, number);
  } else if (far >= 1) {
    work(place, along - 0.1, DONKEY[1] + 0.3, [0, late < unloaded - 0.8 ? 1 : -1], "handOver", number, beat);
  } else if (brings && !resting) {
    drawErrand(place, plan, into, number, { clock: beat });
  } else {
    work(place, DONKEY[0] + 0.5, DONKEY[1] + 0.12, [-1, 0.3], "watch", number, beat);
  }
}

// A child gathers the sawdust and the offcuts for the ovens. The basket goes along, and stands there while it is filled.
const NEAR_LOG = [LOG[0] - 0.42, LOG[1] - 0.12];
const NEAR_HEAP = [CHIPS[0] + 0.28, CHIPS[1] + 0.05];
const BASKET_STANDS = [LOG[0] - 0.4, LOG[1] + 0.14, 0.02, {}];
const GATHERS = errand(NEAR_LOG, [
  { does: "mould", until: 7, faces: [1, 0.4], loops: true },
  {
    does: "stoop",
    lasts: 0.9,
    faces: [0, 1],
    takes: { thing: "basket", from: BASKET_STANDS },
    name: "takes",
  },
  { to: NEAR_HEAP },
  { does: "stoop", lasts: 1.6, faces: [-1, 0], carries: [] },
  { does: "watch", lasts: 1, faces: [-1, 0], loops: true },
  { to: NEAR_LOG },
  { does: "stoop", lasts: 0.9, faces: [0, 1], puts: { thing: "basket", to: BASKET_STANDS }, name: "puts" },
]);

function childGathers(place, number, beat, time) {
  const into = time % GATHERS.lasts;
  if (into < GATHERS.named.takes.begins) {
    layAt("basket", place, BASKET_STANDS);
  }
  drawErrand(place, GATHERS, into, number, { child: true, clock: beat });
}

export function sawTimber(place, number, time, now) {
  const seconds = Math.min(worked(now), A_MONTH * 4 - 0.01);
  const resting = now.age >= A_MONTH;
  const into = seconds % LOG_TAKES;
  const beat = time * BEATS + number;
  const cutting = into >= LOG_STANDS && into < LOG_STANDS + CUT_TAKES * (BOARDS - 1);
  const left = logsLeft(seconds);
  drawPile(place, left + (resting ? 1 : 0));
  put("sawPost", place, LOG[0] - 0.15, LOG[1]);
  put("sawHorse", place, ...TRESTLE, 0, [1, 0.36, 1]);
  put("sawdust", place, ...CHIPS, 1, 1.15, 0.01);
  drawDust(place, into, cutting);

  // Boards that have left the post: one for each time that somebody came for one, and the last leans beside it.
  const since = seconds - FIRST_BOARD - FETCHED;
  const fetched = Math.max(0, Math.floor(since / BOARD_TAKES) + 1);
  const ofThisLog = fetched - Math.floor(seconds / LOG_TAKES) * BOARDS;
  const tied = shareOf(into, UPRIGHT, LOG_STANDS) * (1 - shareOf(into, SAWN, SAWN + 1));
  if (tied > 0) {
    put("lashing", place, LOG[0] - 0.06, LOG[1], 0, [tied, 1, tied], 0.1);
  }
  if (into < LOG_STANDS && into >= UPRIGHT) {
    putThing("roughLog", ...uprightLog(place), 0, 1, 0, Math.PI / 2);
  }
  if (into >= LOG_STANDS) {
    const gone = Math.max(0, Math.min(ofThisLog, BOARDS - 1));
    drawStandingLog(place, into, gone);
  }
  if (
    (into >= SAWYERS_WORK.named.leans.ends && ofThisLog < BOARDS) ||
    (ofThisLog < 0 && seconds >= LOG_TAKES)
  ) {
    layAt("freshBoard", place, LEANING);
  }
  const stacked = boardsStacked(seconds);
  for (let i = 0; i < stacked; i++) {
    layAt("freshBoard", place, onStack(i));
  }

  drawDonkey(place, number + 4, beat, seconds, resting);
  smootherWorks(place, number + 1, beat, seconds);
  childGathers(place, number + 5, beat, time);
  if (resting) {
    layAt("saw", place, SAW_LIES);
    work(place, PILE[0] + END, PILE[1] - 0.42, [-1, -0.4], "sit", number, beat);
    work(place, PILE[0] - END, PILE[1] - 0.42, [1, -0.4], "sit", number + 2, beat + 2);
  } else if (into < UPRIGHT) {
    layAt("saw", place, SAW_LIES);
    carryLog(place, number, beat, into, pileSpot(left));
  } else {
    sawyerWorks(place, number, beat, into);
    loaderWorks(place, number + 2, beat, seconds);
  }
}
