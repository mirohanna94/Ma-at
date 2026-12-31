// Nothing on the Nile goes through anything else. Whatever is tied up or works at the bank asks for a berth of its own, and
// whatever sails keeps to its lane, looks ahead, and steers around what is in the way or waits for it.
//
// Places on the river are x along it and d, how far from its middle. The bank is about 3.15 away. Boats that go south keep to
// one side and boats that go north to the other. The royal barge has the middle, and nobody makes it wait.
// Where the river goes around the island at Elephantine, all their ways bend with it: whoever goes south has the eastern arm and
// whoever goes north the western one (src/map/island.js).
import { clamp } from "../lib/maths.js";
import { CITY_SPOTS, PALACE_QUAY_X, riverZ } from "../map/geography.js";
import { bendAround, islandNear, islandRoom } from "../map/island.js";
import { riverHalfWidth } from "../map/river-shape.js";

// Between the royal barge in the middle and what is tied up at the bank, so that nobody has to move over for either.
export const LANE = 1.5;
/** How far from the middle of the river somebody is here who would be `lane` from it where there is no island. */
export const bend = (x, lane) => bendAround(x, lane, riverHalfWidth(x), riverHalfWidth(x) - islandRoom(x));
// Half as long and half as wide as each hull is at the water, before its size.
export const HULLS = {
  felucca: [1.95, 0.5],
  cedarBoat: [2.5, 0.68],
  canoe: [0.6, 0.14],
};
const BARGE = [1.25, 0.52];

// ---- Berths at the bank ----

const berths = new Map();
let frame = 0;

export function startTraffic() {
  frame++;
}

// Where the royal barge ties up.
const KEPT_FOR_THE_BARGE = [...CITY_SPOTS.map(({ x, s }) => [x, s]), [PALACE_QUAY_X, -1]].map(
  ([x, side]) => ({
    x,
    side,
    half: BARGE[0] + 1.5, // it comes in at an angle
  }),
);

const inUse = ({ seen }) => seen >= frame - 1;
const FARTHEST = 3.2;
const STEP = 0.2;

function freeNear(name, x, side, half, far, fits = () => true) {
  const others = [
    ...KEPT_FOR_THE_BARGE,
    ...[...berths].filter(([other, berth]) => other !== name && inUse(berth)).map(([, berth]) => berth),
  ].filter((other) => other.side === side);
  const free = (at) => others.every((other) => Math.abs(other.x - at) >= other.half + half + 0.06);
  for (let away = 0; away <= far; away += STEP) {
    const found = [x + away, x - away].find((at) => free(at) && fits(at));
    if (found !== undefined) {
      return found;
    }
  }
  return null;
}

// Gives back where along the bank there's room for something this long, as near to x as possible, or null if there's none.
// `d` is how far out its middle lies. It keeps the place for as long as it goes on asking.
// `fits` can turn places down.
export function berth(
  name,
  { x, side, half, wide, d = riverHalfWidth(x) - 0.12, far = FARTHEST, stays = false, fits },
) {
  let mine = berths.get(name);
  const moved = !mine || !inUse(mine) || Math.abs(mine.wanted - x) > 0.01 || mine.side !== side;
  if (moved) {
    mine = { wanted: x, side, x: freeNear(name, x, side, half, far, fits) };
    berths.set(name, mine);
  }
  Object.assign(mine, { half, wide, d: side * d, seen: stays ? Infinity : frame });
  return mine.x;
}

// The same, only to know whether there's room.
export const roomAtTheBank = (name, x, side, half, far) => freeNear(name, x, side, half, far);

// People who are rowed across the river land between the boats that are tied up, not on top of them, and keep outside them
// when they go along the bank. `heading` is where they're going, 0 straight across. Gives back { x, d }.
const landings = new Map();
const OUTSIDE = 0.65; // from the bank
export function landBetween(name, x, d, heading, seconds) {
  const old = landings.get(name);
  const known = old && old.seen >= frame - 1;
  const along = Math.abs(Math.sin(heading));
  const side = Math.sign(d) || 1;
  const free = freeNear(name, x, side, 0.25 + 0.45 * along, FARTHEST) ?? x;
  const goesAlong = along > 0.6;
  // Boats lie at the bank, so in the middle of the river there's nothing to go around.
  const wanted = goesAlong ? 0 : (free - x) * clamp((Math.abs(d) - 0.1) / 0.4, 0, 1);
  const wantedOut = goesAlong && free !== x ? Math.max(0, Math.abs(d) - riverHalfWidth(x) + OUTSIDE) : 0;
  const ease = (from, to) => (known ? from + clamp(to - from, -seconds * 3, seconds * 3) : to);
  const aside = ease(old?.aside, wanted);
  const out = ease(old?.out, wantedOut);
  landings.set(name, { aside, out, seen: frame });
  return { x: x + aside, d: d - side * out };
}

// The reed boat that waits to be loaded in front of people who work at the bank.
export const GOODS_BOAT_OUT = 0.12;
export function goodsBoat(trade, place, along) {
  const [half, wide] = hullSize("canoe", 1.6);
  const x = place.x + along;
  return berth(`${trade} ${place.id}`, {
    x,
    side: place.side,
    half,
    wide,
    d: riverHalfWidth(x) - GOODS_BOAT_OUT,
  });
}

// The boats that are drawn with the land are placed again whenever the land changes.
export function clearBerths(start) {
  for (const name of berths.keys()) {
    if (name.startsWith(start)) {
      berths.delete(name);
    }
  }
}

// ---- What sails ----

const ships = new Map(); // name → { x, d, vx, vd, long, wide, ... }
const priority = new Map(); // the same, for what nobody makes wait

// For whatever goes its own way, such as the golden boat of a festival or people being rowed across.
export function passes(name, x, d, long, wide, seconds) {
  const old = priority.get(name);
  const known = old && old.seen >= frame - 1 && seconds > 0;
  priority.set(name, {
    x,
    d,
    long,
    wide,
    vx: known ? clamp((x - old.x) / seconds, -9, 9) : 0,
    vd: known ? clamp((d - old.d) / seconds, -2, 2) : 0,
    seen: frame,
  });
}

let bargeAhead = null;
// `where` tells where the barge will be in so many seconds: { x, d }.
export function bargeSails(where) {
  bargeAhead = where;
}

const TIMES = [0.15, 0.4, 0.7, 1.05, 1.45, 1.9, 2.5, 3.2];
const PLACES = Array.from({ length: 31 }, (_, i) => -2.85 + i * 0.19);
const NEAREST = 0.62; // to the middle, where that is the island's shore
const PACES = [1, 0.5, 0, -0.35, 1.4];
const HURRY = 1.8; // out of the way of the barge
const APART = 0.09;
const THINK_AGAIN = 0.12; // seconds
const SEES = 9;

// A hull goes where its bow points, so a boat gets sideways only as far as she gets on.
const sideways = (vx) => Math.min(0.7, Math.abs(vx) * 0.75);
const LEANS = 6; // how quickly the bow comes round,
const TURNS = 1.6; // and at most
const driftOf = ({ vx, vd, slope = 0 }, way) =>
  clamp(((vd - slope * vx) * (vx * way < 0 ? -1 : 1)) / Math.max(0.08, Math.abs(vx)), -0.8, 0.8);

// How deep a ship at this place is in something else.
const inside = (dx, dd, long, wide) => Math.max(0, Math.min(long - Math.abs(dx), wide - Math.abs(dd)));

function whatIsNear(ship, name) {
  const near = [];
  const fast = 3.4;
  for (const berthed of berths.values()) {
    if (inUse(berthed) && berthed.x !== null && Math.abs(berthed.x - ship.x) < SEES) {
      near.push({ x: berthed.x, d: berthed.d, vx: 0, vd: 0, long: berthed.half, wide: berthed.wide });
    }
  }
  for (const [other, one] of [...ships, ...priority]) {
    if (
      other !== name &&
      one.seen >= frame - 1 &&
      Math.abs(one.x - ship.x) < SEES + Math.abs(one.vx) * fast
    ) {
      near.push(one);
    }
  }
  return near;
}

function plan(ship, name, speed) {
  const near = whatIsNear(ship, name);
  const barge = bargeAhead && TIMES.map((time) => bargeAhead(time));
  const bargeNear = barge && barge.some(({ x }) => Math.abs(x - ship.x) < 6);
  let best = null;
  if (!near.length && !bargeNear) {
    return { lane: ship.lane, pace: 1, hurry: 1 };
  }
  const bank = riverHalfWidth(ship.x) - islandRoom(ship.x) + 0.12 - ship.wide;
  // Beside the island there's no way over to the other side.
  const ways = [...TIMES, 0].some((time) => islandNear(ship.x + speed * time) > 0.12)
    ? PLACES.filter((lane) => Math.sign(lane) === Math.sign(ship.d) && Math.abs(lane) > NEAREST)
    : PLACES;
  for (const pace of PACES) {
    const vx = speed * pace;
    const rate = sideways(vx) * (bargeNear ? HURRY : 1);
    for (const wished of ways) {
      const goal = Math.abs(wished) > bank ? Math.sign(wished) * bank : wished;
      let cost =
        Math.abs(goal - ship.lane) * 0.12 +
        Math.abs(goal - ship.goal) * 0.05 +
        (pace === 1 ? 0 : 0.1 + Math.abs(1 - pace) * 0.12) +
        (pace === ship.pace ? 0 : 0.03);
      let before = 0;
      let bargeX = bargeNear ? bargeAhead(0).x : 0;
      for (let i = 0; i < TIMES.length && (!best || cost < best.cost); i++) {
        const time = TIMES[i];
        const x = ship.x + vx * time;
        const off = ship.d - bend(ship.x, goal);
        const d = bend(x, goal) + off - clamp(off, -rate * time, rate * time);
        const span = time - before;
        const weight = 30 / (0.5 + time);
        for (const other of near) {
          // Fast things cover some ground between two looks.
          const swept = (Math.abs(other.vx - vx) * span) / 2;
          const deep = inside(
            other.x + other.vx * time - x - ((other.vx - vx) * span) / 2,
            other.d + clamp(other.vd * time, -0.8, 0.8) - d,
            other.long + ship.long + APART * 2 + swept,
            other.wide + ship.wide + APART,
          );
          cost += deep * weight;
        }
        if (bargeNear) {
          const there = barge[i];
          const middle = (there.x + bargeX) / 2;
          const deep = inside(
            middle - x,
            there.d - d,
            BARGE[0] + ship.long + 0.2 + Math.abs(there.x - bargeX) / 2,
            BARGE[1] + ship.wide + APART,
          );
          cost += deep * weight * 2;
          bargeX = there.x;
        }
        before = time;
      }
      if (!best || cost < best.cost) {
        best = { cost, lane: goal, pace, hurry: bargeNear ? HURRY : 1 };
      }
    }
  }
  return best;
}

// However she planned it, she stops before she goes into anybody. Only the barge doesn't wait to be passed.
function moveOn(ship, name, seconds) {
  const near = whatIsNear(ship, name).filter(
    (other) => Math.abs(other.x - ship.x) < other.long + ship.long + 1,
  );
  const deep = (x, d) =>
    near.reduce(
      (sum, other) =>
        sum + inside(other.x - x, other.d - d, other.long + ship.long, other.wide + ship.wide + 0.05),
      0,
    );
  const x = ship.x + ship.vx * seconds;
  const d = ship.d + ship.vd * seconds;
  const now = deep(ship.x, ship.d);
  const ways = [
    [x, d],
    [x, ship.d],
    [ship.x, d],
  ];
  const way = ways.find((there) => deep(...there) <= now + 1e-6);
  if (!way) {
    ship.vx = ship.vd = 0;
    return;
  }
  if (way[0] !== x) {
    ship.vx = 0;
  }
  if (way[1] !== d) {
    ship.vd = 0;
  }
  [ship.x, ship.d] = way;
}

// Moves a ship on for this frame. `speed` is how fast she'd like to go, below zero towards the sea. Gives back where she is.
export function sail(name, { x, d, speed, long, wide, seconds, lane = null }) {
  let ship = ships.get(name);
  if (!ship || ship.seen < frame - 1) {
    const own = lane ?? (speed < 0 ? -LANE : LANE);
    ship = { x, d: d ?? bend(x, own), goal: own, vx: 0, vd: 0, pace: 1, planned: -1 };
    if (d === undefined) {
      ship.x = freeWater(name, x, own, long, wide);
      ship.d = bend(ship.x, own);
    }
    ships.set(name, ship);
  }
  Object.assign(ship, { long, wide, lane: lane ?? (speed < 0 ? -LANE : LANE), seen: frame });
  ship.planned -= seconds;
  if (ship.planned <= 0) {
    const { lane: goal, pace, hurry } = plan(ship, name, speed);
    Object.assign(ship, { goal, pace, hurry, planned: THINK_AGAIN });
  }
  const wanted = speed * ship.pace;
  ship.vx += (wanted - ship.vx) * Math.min(1, seconds * 5);
  const rate = sideways(ship.vx) * ship.hurry;
  // Her way bends as she goes along it, and she steers with it.
  const goalD = bend(ship.x, ship.goal);
  ship.slope = (bend(ship.x + 0.3, ship.goal) - bend(ship.x - 0.3, ship.goal)) / 0.6;
  const goalSpeed = clamp((goalD - ship.d) * 2.5, -rate, rate) + ship.slope * ship.vx;
  // First the bow comes round, and then she goes that way.
  const way = (ship.way = Math.sign(speed) || ship.way || Math.sign(ship.lane) || 1);
  const ahead = ship.vx * way;
  const wantedLean = Math.abs(ahead) < 0.05 ? 0 : (goalSpeed - ship.slope * ship.vx) / ahead;
  ship.lean ??= 0;
  const turns = (wantedLean - ship.lean) * Math.min(1, seconds * LEANS);
  ship.lean += clamp(turns, -seconds * TURNS, seconds * TURNS);
  ship.vd = ship.slope * ship.vx + ship.lean * ahead;
  moveOn(ship, name, seconds);
  ship.waits = Math.abs(speed) > 0.1 && Math.abs(ship.vx) < 0.03 ? (ship.waits || 0) + seconds : 0;
  return ship;
}

// The nearest place in a lane where nobody is, for boats that are there when a game opens.
function freeWater(name, x, d, long, wide) {
  for (let away = 0; away < 12; away += 0.4) {
    const found = [x + away, x - away].find((at) => clearWater(name, at, bend(at, d), long, wide));
    if (found !== undefined) {
      return found;
    }
  }
  return x;
}

export const longestWait = () =>
  Math.max(0, ...[...ships.values()].filter(({ seen }) => seen >= frame - 1).map(({ waits }) => waits || 0));

// Whether something this long could set off from here without lying in anybody else.
export function clearWater(name, x, d, long, wide) {
  return [...ships, ...priority].every(
    ([other, ship]) =>
      other === name ||
      ship.seen < frame - 1 ||
      !inside(ship.x - x, ship.d - d, ship.long + long + 0.1, ship.wide + wide),
  );
}

// Which way she points: along the river, and towards the side that she's steering to.
export function headingOf(ship, way) {
  if (ship.turn !== undefined) {
    return ship.turn; // she is landing (landing.js)
  }
  const { x, slope: bends = 0, lean = driftOf(ship, way) } = ship;
  const slope = (riverZ(x + 0.1) - riverZ(x - 0.1)) * 5;
  return Math.atan2(way, way * (slope + bends) + lean);
}

export const forgetShips = () => ships.clear();
export const hullSize = (kind, size) => HULLS[kind].map((half) => half * size);

// For the tools: where the first berth is whose name begins like this.
export const berthOf = (start) =>
  [...berths].find(([name, { x }]) => name.startsWith(start) && x !== null)?.[1];
// How many of the boats that sail have left their lane by more than the width of a felucca.
export function outOfLane() {
  const sailing = [...ships.values()].filter(({ seen }) => seen >= frame - 1);
  return (
    sailing.filter((ship) => Math.abs(ship.d - bend(ship.x, ship.lane)) > 0.35).length /
    Math.max(1, sailing.length)
  );
}
