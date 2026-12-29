// Sawyers at work, as in the wooden carpenters' shop of Meketre: a log is lashed upright to a post and sawn from the top down.
// The boards are smoothed with an adze, stacked, and taken down the road on a donkey.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { at, put, work } from "./bank-work.js";
import { drawWalking } from "./river-people.js";
import { walks } from "./stone-and-clay.js";
import {
  A_MONTH,
  BOARD_TAKES,
  BOARDS,
  boardsStacked,
  CUT_TAKES,
  donkeyAt,
  FIRST_BOARD,
  LOG_STANDS,
  LOG_TAKES,
  LOGS_A_SEASON,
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
const BY_STACK = [-0.08, -0.62];
const DONKEY = [0.55, -1.32];
const ROAD_AHEAD = 2.5;
const ROPED = [TRIPS_START + TRIP_TAKES * 3.5, TRIPS_START + TRIP_TAKES * 3.5 + 1.6];
const CHIPS = [-0.95, -0.55];

const between = (from, to, share) => from + (to - from) * share;
const spotBetween = (from, to, share) => [between(from[0], to[0], share), between(from[1], to[1], share)];

// How a log is carried in, set down on its end and stood against the post.
const CARRIED = 3.4;
const UPRIGHT = 5;
const SET_DOWN = [LOG[0] + 0.1, LOG[1] + 0.3];
const END = 0.42;

function drawPile(place, left) {
  for (let i = 0; i < left; i++) {
    const row = i < 4 ? 0 : 1;
    const across = row ? i - 4 + 0.5 : i;
    put("roughLog", place, PILE[0], PILE[1] - 0.1 + across * 0.155, 0, 1, 0.09 + row * 0.13);
  }
}

function carryLog(place, number, beat, into) {
  const carried = shareOf(into, 0, CARRIED);
  const raised = shareOf(into, CARRIED, UPRIGHT);
  const middle = spotBetween([PILE[0], PILE[1] - 0.2], SET_DOWN, carried);
  const [x, z] = at(place, ...spotBetween(middle, LOG, raised));
  const lift = Math.max(0.4 * Math.min(1, 0.35 + carried * 3), (TALL / 2) * raised);
  putThing("roughLog", x, groundHeight(x, z) + lift, z, 0, 1, 0, (raised * Math.PI) / 2);
  const ends = [END, -END];
  ends.forEach((end, i) => {
    const from = [PILE[0] + end, PILE[1] - 0.42];
    const to = [SET_DOWN[0] + end, SET_DOWN[1] - 0.02];
    if (carried < 1) {
      walks(place, from, to, carried, number + i * 2, { load: "inHands" });
    } else if (raised < 1) {
      work(place, ...to, [LOG[0] - to[0], LOG[1] - to[1]], "lift", number + i * 2, between(35, 100, raised));
    } else if (i === 0) {
      walks(place, to, SAWYER, shareOf(into, UPRIGHT, LOG_STANDS), number);
    } else {
      work(place, ...to, [LOG[0] - to[0], LOG[1] - to[1]], "watch", number + 2, beat);
    }
  });
}

// The log in the post, open as far down as the saw has come. The boards that are cut free go one after another.
function drawStandingLog(place, into, gone) {
  const { cut, depth, free } = sawAt(into);
  const [x, z] = at(place, ...LOG);
  const ground = groundHeight(x, z) + 0.05;
  // The sawyer takes the last one himself as soon as it is free.
  const left = free === BOARDS ? BOARDS - 1 : BOARDS;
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

function sawyerWorks(place, number, beat, into) {
  const cutting = into - LOG_STANDS;
  const done = CUT_TAKES * (BOARDS - 1);
  if (cutting < done) {
    // The saw goes down once for each cut, and is lifted out for the next.
    const { cut, depth } = sawAt(into);
    work(place, LOG[0] + (1 - cut) * SLAB, SAWYER[1], [0, -1], "saw", number, depth * 100);
  } else if (into < 32) {
    // He leans the last board beside the post himself.
    walks(place, SAWYER, [LEANS[0] + 0.05, LEANS[1] + 0.3], shareOf(into, 30, 32), number, {
      holding: "freshBoard",
      size: BOARD,
    });
  } else {
    const from = [LEANS[0] + 0.05, LEANS[1] + 0.3];
    walks(place, from, [PILE[0] + END, PILE[1] - 0.42], shareOf(into, 32, 35.5), number);
  }
}

// The one with the adze: fetches a board, smooths it on the trestles and lays it on the stack.
function smootherWorks(place, number, beat, seconds) {
  const since = seconds - FIRST_BOARD;
  if (since < 0) {
    work(place, ...SMOOTHS, [LOG[0] - SMOOTHS[0], LOG[1] - SMOOTHS[1]], "watch", number, beat);
    return;
  }
  const board = Math.floor(since / BOARD_TAKES) % BOARDS;
  const into = since % BOARD_TAKES;
  const fetches = board === BOARDS - 1 ? [LEANS[0] + 0.12, LEANS[1] + 0.02] : [LOG[0] + 0.34, LOG[1]];
  const byStack = [STACK[0], STACK[1] + 0.32];
  const lying = (lift) => put("freshBoard", place, ...TRESTLE, 0, BOARD, lift);
  if (into < 1.2) {
    walks(place, SMOOTHS, fetches, into / 1.2, number);
  } else if (into < 2.6) {
    walks(place, fetches, SMOOTHS, shareOf(into, 1.2, 2.6), number, { holding: "freshBoard", size: BOARD });
  } else if (into < 7) {
    lying(0.095);
    work(place, ...SMOOTHS, [0, 1], "hoe", number, beat, { of: "wood" });
  } else if (into < 8.5) {
    walks(place, SMOOTHS, byStack, shareOf(into, 7, 8.5), number, { holding: "freshBoard", size: BOARD });
  } else {
    walks(place, byStack, SMOOTHS, shareOf(into, 8.5, BOARD_TAKES), number);
  }
}

// The third one helps with the log, and then loads the donkey.
function loaderWorks(place, number, beat, into) {
  const fromLog = [SET_DOWN[0] - END, SET_DOWN[1] - 0.02];
  const byDonkey = [DONKEY[0] - 0.2, DONKEY[1] + 0.32];
  const since = into - TRIPS_START;
  const trip = Math.floor(since / TRIP_TAKES);
  const step = (since % TRIP_TAKES) / TRIP_TAKES;
  if (since < 0) {
    walks(place, fromLog, BY_STACK, shareOf(into, LOG_STANDS, TRIPS_START), number);
  } else if (trip >= BOARDS) {
    const start = TRIPS_START + TRIP_TAKES * BOARDS;
    walks(place, BY_STACK, [PILE[0] - END, PILE[1] - 0.42], shareOf(into, start, LOG_TAKES), number);
  } else if (step < 0.35) {
    walks(place, BY_STACK, byDonkey, step / 0.35, number, { holding: "freshBoard", size: BOARD });
  } else if (step < 0.5) {
    work(place, ...byDonkey, [0, -1], "lift", number, between(40, 100, (step - 0.35) / 0.15));
  } else if (step < 0.8) {
    walks(place, byDonkey, BY_STACK, (step - 0.5) / 0.3, number);
  } else {
    work(place, ...BY_STACK, [1, 0], "watch", number, beat);
  }
}

function drawDonkey(place, number, beat, seconds, resting) {
  const { far, returns, unloading, load } = donkeyAt(seconds);
  const moves = !resting && far > 0 && far < 1;
  const along = DONKEY[0] + far * ROAD_AHEAD;
  const [x, z] = at(place, along, DONKEY[1]);
  const top = groundHeight(x, z);
  const turn = returns && far > 0 ? Math.PI : 0;
  const step = moves ? Math.abs(Math.sin(seconds * 6)) * 0.012 : 0;
  putThing("donkey", x, top + step, z, turn, 1);
  for (let i = 0; i < load; i++) {
    const side = i % 2 ? 1 : -1;
    const high = top + step + 0.3 + Math.floor(i / 2) * 0.035;
    putThing("freshBoard", x, high, z + side * 0.13, turn, [0.8, 0.028, 0.11]);
  }
  // Once the last one is on, a rope holds them against its sides.
  if (load === BOARDS) {
    const tight = shareOf(seconds % LOG_TAKES, ROPED[0], ROPED[1]) || (far > 0 ? 1 : 0);
    for (const along of tight > 0 ? [-0.2, 0.2] : []) {
      putThing("cordAcross", x + along, top + step + 0.364, z, turn, [0.016, 0.01, 0.39 * tight]);
      for (const side of [-0.19, 0.19]) {
        putThing("cordAcross", x + along, top + step + 0.294, z + side * tight, turn, [0.016, 0.076, 0.01]);
      }
    }
  }
  if (far >= 1 || (returns && far > 0.5) || (seconds > 36 && far > 0)) {
    // What has been set down waits there for whoever is building.
    for (let i = 0; i < Math.ceil(unloading * BOARDS); i++) {
      const [thereX, thereZ] = at(place, DONKEY[0] + ROAD_AHEAD, DONKEY[1] + 0.42);
      putThing("freshBoard", thereX, groundHeight(thereX, thereZ) + 0.03 + i * 0.03, thereZ, 0.05, BOARD);
    }
  }
  const ahead = returns ? -0.5 : 0.5;
  if (moves) {
    const walked = (returns ? 1 - far : far) * ROAD_AHEAD;
    const [driverX, driverZ] = at(place, along + ahead, DONKEY[1]);
    drawWalking(driverX, driverZ, returns ? -Math.PI / 2 : Math.PI / 2, walked, number, { load: "stick" });
  } else if (far >= 1) {
    work(place, along, DONKEY[1] + 0.22, [0, 1], "mould", number, beat);
  } else {
    work(place, along + ahead, DONKEY[1], [-1, 0.3], "watch", number, beat);
  }
}

// A child gathers the sawdust and the offcuts for the ovens.
function childGathers(place, number, beat, time) {
  const into = time % 17;
  const near = [LOG[0] - 0.38, LOG[1] - 0.12];
  const heap = [CHIPS[0] + 0.25, CHIPS[1] + 0.05];
  const child = { child: true };
  if (into < 8) {
    work(place, ...near, [1, 0.5], "mould", number, beat, child);
  } else if (into < 10.5) {
    walks(place, near, heap, shareOf(into, 8, 10.5), number, { ...child, load: "basket" });
  } else if (into < 14.5) {
    work(place, ...heap, [-1, 0], "mould", number, beat, child);
  } else {
    walks(place, heap, near, shareOf(into, 14.5, 17), number, child);
  }
}

export function sawTimber(place, number, time, now) {
  const seconds = Math.min(worked(now), A_MONTH * 4 - 0.01);
  const resting = now.age >= A_MONTH;
  const into = seconds % LOG_TAKES;
  const beat = time * BEATS + number;
  const cutting = into >= LOG_STANDS && into < LOG_STANDS + CUT_TAKES * (BOARDS - 1);
  drawPile(place, LOGS_A_SEASON - 1 - Math.floor(seconds / LOG_TAKES) + (resting ? 1 : 0));
  put("sawPost", place, LOG[0] - 0.15, LOG[1]);
  put("sawHorse", place, ...TRESTLE, 0, [1, 0.36, 1]);
  put("sawdust", place, ...CHIPS, 1, 1.15, 0.01);
  drawDust(place, into, cutting);

  // Boards that have left the post: one for each time that somebody came for one, and the last leans beside it.
  const since = seconds - FIRST_BOARD - 1.2;
  const fetched = Math.max(0, Math.floor(since / BOARD_TAKES) + 1);
  const ofThisLog = fetched - Math.floor(seconds / LOG_TAKES) * BOARDS;
  if (into >= LOG_STANDS) {
    const gone = Math.max(0, Math.min(ofThisLog, BOARDS - 1));
    drawStandingLog(place, into, gone);
    put("lashing", place, LOG[0] - 0.06, LOG[1], 0, 1, 0.1);
  }
  if ((into >= 32 && ofThisLog < BOARDS) || (ofThisLog < 0 && seconds >= LOG_TAKES)) {
    put("freshBoard", place, ...LEANS, Math.PI / 2, [0.14, TALL, 0.028], TALL / 2, 0.16);
  }
  const stacked = boardsStacked(seconds);
  for (let i = 0; i < stacked; i++) {
    const high = 0.035 + Math.floor(i / 2) * 0.032;
    put("freshBoard", place, STACK[0], STACK[1] + (i % 2 ? 0.08 : -0.08), 0, BOARD, high);
  }

  drawDonkey(place, number + 4, beat, seconds, resting);
  smootherWorks(place, number + 1, beat, seconds);
  childGathers(place, number + 5, beat, time);
  if (resting) {
    work(place, PILE[0] + END, PILE[1] - 0.42, [-1, -0.4], "sit", number, beat);
    work(place, PILE[0] - END, PILE[1] - 0.42, [1, -0.4], "sit", number + 2, beat + 2);
  } else if (into < LOG_STANDS) {
    carryLog(place, number, beat, into);
  } else {
    sawyerWorks(place, number, beat, into);
    loaderWorks(place, number + 2, beat, into);
  }
}
