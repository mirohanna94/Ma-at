// The two porters who bring goods to a market: from the bank, where the crew of the boat put them down, or from the
// villages. Each piece is picked up, carried to the market, and put down there. Unlike most people on the map they aren't
// drawn from the time alone: a piece leaves the bank at the moment when one of them has it in his hands.
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { measured, onPath } from "../movement/caravans.js";
import { workerLook } from "../movement/looks.js";
import { PICKED_UP_AT, PUT_DOWN_AT } from "../movement/poses.js";
import { drawAtWork, drawWalking, standingHeight } from "../movement/river-people.js";
import { BROUGHT, cargoSpot, REACH, turnsSlowly } from "./goods-boat.js";

const PORTERS = 2;
const PACE = 0.42;
const LIFTS = 1.5; // seconds, up or down
const INDOORS = 2.5;
const KEEP_RIGHT = 0.14;
const STORED = 6; // pieces that lie at the market at the same time
const SOLD_IN = 2.5; // seconds
const FROM_VILLAGES = [
  { thing: "basketOfGrain", load: "basket", size: 0.92 },
  { thing: "basketOfFigs", load: "fruitBasket", size: 0.92 },
  { thing: "basketOfBread", load: "breadBasket", size: 0.92 },
];

const crews = new Map(); // city → what its porters are doing

const nobody = () => ({ taken: 0, before: 0, ashoreBefore: 0 });

// Piece `n` on the market: the farthest place first, from left to right.
const storeSpot = (store, n) => {
  const place = n % STORED;
  return { x: store.x - 0.19 + (place % 3) * 0.17, z: store.z + store.first + Math.floor(place / 3) * 0.17 };
};

function startCrew(store, time) {
  return {
    time,
    month: undefined,
    ...nobody(),
    reserved: 0,
    // Some goods are already there when the map opens.
    stored: Array.from({ length: 4 }, (_, n) => ({ n, kind: FROM_VILLAGES[n % 3], since: 99 })),
    next: 4,
    men: Array.from({ length: PORTERS }, (_, man) => ({ doing: "waits", into: -man * 9, walked: 0 })),
  };
}

const go = (man, doing) => Object.assign(man, { doing, into: 0 });
const between = (from, to) => measured([from, to]);

// One step of one porter. Returns when he has to go on waiting, walking or lifting.
function step(crew, man, { way, quay, store, ashore, kind }, seconds) {
  man.into += seconds;
  const start = way.points[0];
  const end = way.points.at(-1);
  const waitsAt = [start[0] - (crew.men.indexOf(man) ? 0.3 : 0), start[1]];
  if (man.doing === "waits") {
    if (!quay) {
      if (man.into > INDOORS) {
        man.kind = FROM_VILLAGES[(crew.next + crew.men.indexOf(man)) % 3];
        man.way = way;
        go(man, "carries");
      }
    } else if (
      crew.reserved < ashore &&
      crew.men.every((other) => !["fetches", "picksUp", "turns"].includes(other.doing))
    ) {
      man.piece = crew.reserved++;
      man.kind = kind;
      const spot = cargoSpot(quay, man.piece);
      man.way = between(waitsAt, [spot.x - REACH, spot.z]);
      go(man, "fetches");
    }
  } else if (man.doing === "fetches" && man.into * PACE > man.way.length) {
    go(man, "picksUp");
  } else if (man.doing === "picksUp") {
    if (man.into > LIFTS * PICKED_UP_AT) {
      crew.taken = Math.max(crew.taken, man.piece + 1);
    }
    if (man.into > LIFTS) {
      man.way = between(man.way.points[1], start);
      go(man, "turns");
    }
  } else if (man.doing === "turns" && man.into * PACE > man.way.length) {
    man.way = way;
    go(man, "carries");
  } else if (man.doing === "carries" && man.into * PACE > way.length) {
    if (crew.men.every((other) => !["stores", "putsDown", "leaves"].includes(other.doing))) {
      man.n = crew.next++;
      const spot = storeSpot(store, man.n);
      man.way = between(end, [spot.x, spot.z + REACH]);
      go(man, "stores");
    }
  } else if (man.doing === "stores" && man.into * PACE > man.way.length) {
    man.put = false;
    go(man, "putsDown");
  } else if (man.doing === "putsDown") {
    if (!man.put && man.into > LIFTS * PUT_DOWN_AT) {
      man.put = true;
      crew.stored = crew.stored.filter(({ n }) => n > man.n - STORED);
      crew.stored.push({ n: man.n, kind: man.kind, since: 0 });
    }
    if (man.into > LIFTS) {
      man.way = between(man.way.points[1], end);
      go(man, "leaves");
    }
  } else if (man.doing === "leaves" && man.into * PACE > man.way.length) {
    man.way = way;
    go(man, "returns");
  } else if (man.doing === "returns" && man.into * PACE > way.length) {
    man.way = between(start, waitsAt);
    go(man, "waits");
  }
}

// The way is looked for again each season, and is mostly the one it was.
const isTheSame = (one, other) => one.points.join(";") === other.points.join(";");

// Moves the porters on. `ashore` is how many pieces the boat's crew have put down this month.
export function movePorters(index, time, work) {
  let crew = crews.get(index);
  if (crew && crew.way !== work.way && isTheSame(crew.way, work.way)) {
    crew.men.filter((man) => man.way === crew.way).forEach((man) => (man.way = work.way));
    crew.way = work.way;
  }
  if (!crew || crew.way !== work.way) {
    // Somebody has sat down in the old way, or nobody has been here before.
    crew = { ...startCrew(work.store, time), way: work.way };
    crews.set(index, crew);
  }
  const passed = clamp(time - crew.time, 0, 0.5);
  crew.time = time;
  if (crew.month !== work.month) {
    // What was still on the bank is cleared away (goods-boat.js), and whoever was on his way to it turns back.
    Object.assign(crew, {
      month: work.month,
      before: crew.taken,
      ashoreBefore: crew.month === undefined ? 0 : (crew.ashore ?? 0),
      taken: 0,
      reserved: 0,
    });
    for (const man of crew.men) {
      if (man.doing === "fetches" || (man.doing === "picksUp" && man.into < LIFTS * PICKED_UP_AT)) {
        go(man, "waits");
      }
      man.piece = -1;
    }
  }
  crew.ashore = work.ashore;
  for (const man of crew.men) {
    step(crew, man, work, passed);
  }
  for (const piece of crew.stored) {
    piece.since += passed;
  }
  return crew;
}

export const portersAt = (index) => crews.get(index) ?? nobody();

// The goods that lie at the market. The oldest are sold, a little while after the newest came.
function drawStore(crew, store) {
  const newest = Math.max(...crew.stored.map(({ n }) => n));
  const last = crew.stored.find(({ n }) => n === newest);
  for (const { n, kind } of crew.stored) {
    const { x, z } = storeSpot(store, n);
    const old = newest - n >= STORED - 1;
    const size = old ? 1 - clamp(last.since / SOLD_IN, 0, 1) : 1;
    if (size > 0.02) {
      putThing(kind.thing, x, standingHeight(x, z) - 0.02, z, n * 1.7, kind.size * size);
    }
  }
}

const LOADED = ["turns", "carries", "stores"];

export function drawPorters(index, store, number, time, fromTheBoat) {
  const crew = crews.get(index);
  if (!crew) {
    return;
  }
  drawStore(crew, store);
  const { way } = crew;
  crew.men.forEach((man, i) => {
    const who = number + i;
    const look = workerLook(who);
    const [startX, startZ] = way.points[0];
    if (man.doing === "waits") {
      if (fromTheBoat) {
        const done = crew.reserved >= BROUGHT;
        const turn = turnsSlowly(who, done ? (i ? 0.6 : -0.6) : Math.PI / 2 - i * 0.4, time);
        const job = done ? (i ? "laugh" : "talk") : i ? "watch" : "foldedArms";
        drawAtWork(startX - i * 0.3, startZ, turn, job, who, time * 3 + i * 4, { look, eases: true });
      }
      return;
    }
    if (man.doing === "picksUp" || man.doing === "putsDown") {
      const [x, z] = man.way.points[1];
      const turn = turnsSlowly(who, man.doing === "picksUp" ? Math.PI / 2 : Math.PI, time);
      const job = `${man.doing === "picksUp" ? "pickUp" : "putDown"}:${man.kind.load}`;
      drawAtWork(x, z, turn, job, who, clamp(man.into / LIFTS, 0, 1), { look, still: true });
      return;
    }
    const back = man.doing === "returns";
    const long = man.way === way;
    const walked = Math.min(man.into * PACE, man.way.length);
    const along = back ? man.way.length - walked : walked;
    const at = onPath(man.way, along);
    const [ahead, behind] = [onPath(man.way, along + 0.1), onPath(man.way, along - 0.1)];
    const turn = Math.atan2(ahead.x - behind.x, ahead.z - behind.z) + (back ? Math.PI : 0);
    // Each keeps to his right, away from the other who comes towards him.
    const aside = long ? KEEP_RIGHT * clamp(Math.min(along, man.way.length - along) * 3, 0, 1) : 0;
    drawWalking(
      at.x - Math.cos(turn) * aside,
      at.z + Math.sin(turn) * aside,
      turnsSlowly(who, turn, time),
      walked,
      who,
      {
        look,
        load: LOADED.includes(man.doing) ? man.kind.load : undefined,
        group: long ? who : undefined,
      },
    );
  });
}
