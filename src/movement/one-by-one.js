// People who carry things from one place to another, one at a time, until they are all there. Every thing is always somewhere: where
// it was, in somebody's hands, or where it's going. It all follows from the time, so it can be looked at from any moment on.
import { putThing } from "../art/river-life-models.js";
import { asDrawn, asHigh, sceneSize } from "../art/small-scenes.js";
import { clamp, lerp } from "../lib/maths.js";
import { drawAtWork, drawHandling, drawWalking, standingHeight } from "./river-people.js";

const PACE = 0.55;
const BENDS = 0.9; // seconds to pick something up, or to put it down
const OUT = 0.2; // where hands hold something
const HANDS = 0.37;
const CHILDS_HANDS = 0.27;
const REACH = 0.26; // how far from a thing they stand

const smooth = (share) => share * share * (3 - 2 * share);
const apart = (one, other) => Math.hypot(other[0] - one[0], other[1] - one[1]);
const beside = (spot, other) => {
  const far = apart(spot, other) || 1;
  return [spot[0] + ((other[0] - spot[0]) / far) * REACH, spot[1] + ((other[1] - spot[1]) / far) * REACH];
};

// A way that may bend: from the first point through the others.
const lengthOf = (way) => way.slice(1).reduce((sum, point, i) => sum + apart(way[i], point), 0);
function alongWay(way, share) {
  let left = lengthOf(way) * clamp(share, 0, 1);
  const walked = left;
  for (let i = 1; i < way.length; i++) {
    const [one, other] = [way[i - 1], way[i]];
    const far = apart(one, other);
    if (left <= far || i === way.length - 1) {
      const part = far ? left / far : 0;
      return {
        at: [lerp(one[0], other[0], part), lerp(one[1], other[1], part)],
        turn: Math.atan2(other[0] - one[0], other[1] - one[1]),
        walked,
      };
    }
    left -= far;
  }
}

/** When each of them picks something up and puts it down, and which way they go: { person, starts, picks, goes, puts, free, ... } for
 * thing number n. It takes what carryOneByOne() takes. */
export function tripsOf({
  count,
  people = 1,
  from,
  to,
  begins = () => 0,
  waitsAt,
  stands = {},
  past = {},
  round = {},
  setsOff = (person) => person * 1.3, // not all at once
}) {
  const trips = [];
  for (let person = 0; person < Math.min(people, count); person++) {
    let free = setsOff(person);
    let here = waitsAt?.(person) ?? stands.from?.(person) ?? beside(from(person), to(person));
    for (let n = person; n < count; n += people) {
      const [source, goal] = [from(n), to(n)];
      const taking = stands.from?.(n) ?? beside(source, goal);
      const putting = stands.to?.(n) ?? beside(goal, source);
      const comes = [here, ...((n < people ? round.comes : round.back) ?? []), taking];
      const carries = [taking, past.from?.(n), past.to?.(n), putting].filter(Boolean);
      const back = lengthOf(comes) / PACE;
      const starts = Math.max(free, begins(n) - back);
      const picks = starts + back;
      const goes = picks + BENDS;
      const puts = goes + lengthOf(carries) / PACE;
      free = puts + BENDS;
      trips[n] = { person, source, goal, taking, putting, comes, carries, starts, picks, goes, puts, free };
      here = putting;
    }
  }
  return trips;
}

// Something that goes from hand to hand: it's reached for, it moves over, and the other lets go. In shares of BENDS.
const TAKES = [0.3, 0.75];
const GIVES = [0.15, 0.6];
export const TAKEN_FROM = BENDS * TAKES[0];
export const GIVEN_TO = BENDS * GIVES[1];
const partOf = ([begin, end], share) => smooth(clamp((share - begin) / (end - begin), 0, 1));
// Goods look the same from both ends, so they never turn further than they have to.
const halfTurn = (from, to, share) => {
  const way = to - from;
  return from + (way - Math.PI * Math.round(way / Math.PI)) * share;
};
/** Halfway from one place to another, [x, z, y], as it's seen on the map. */
export function mix(one, other, share) {
  const [x, z, y] = [0, 1, 2].map((i) =>
    lerp(i < 2 ? one[i] : asDrawn(...one), i < 2 ? other[i] : asDrawn(...other), smooth(share)),
  );
  return [x, z, asHigh(x, z, y)];
}

/** Somebody at [x, z, y] with both hands on a thing at [x, z, y]. `reaches` goes from 0, arms down, to 1. */
export function drawReaching([x, z, y], [thingX, thingZ, thingY], turn, reaches, number) {
  const high = (asDrawn(thingX, thingZ, thingY) - asDrawn(x, z, y)) / sceneSize();
  drawHandling(x, z, turn, number, {
    up: lerp(0.33, high + 0.06, reaches),
    out: lerp(0.03, Math.hypot(thingX - x, thingZ - z), reaches),
    half: 0.095,
    y,
  });
}

/**
 * `from` and `to` give the place of thing number n, as [x, z, how high], and `thing` its name or a function of n. `drawn` says
 * whether something else already draws it: { from: false } while it's still inside whatever it comes out of, or { to: false } once
 * it has been put in. `begins` is when each may be fetched, as a function of n. Between and after, they do `rests`,
 * a job or a function of the person's number.
 * They begin at `waitsAt` and end up at `restsAt`, functions of the person's number, where two and two of them face each other.
 * Without those they stay beside the first thing and the last.
 * `stands` is where they stand to pick up or put down thing number n, if it isn't just beside it, and `past` a point that they go
 * past while they carry it: both are { from, to }. `round` are the points that they go through with empty hands, so that they don't
 * walk into those who carry: { comes, back, leaves }, for the first thing, the next ones, and once they're done. `heightAt` is how
 * high they stand, if it isn't on the ground.
 * `helps` says that somebody else hands them each thing, or takes it from them: { from, to }, functions of n that give where it is
 * now while that person has it, as [x, z, y, turn].
 * Gives back how many have arrived.
 */
export function carryOneByOne(now, options) {
  const {
    count,
    people = 1,
    number,
    thing,
    size = 1,
    from,
    drawn = {},
    rests = "watch",
    child = false,
    draws = true,
    waitsAt,
    restsAt,
    stands = {},
    round = {},
    helps = {},
    heightAt = standingHeight,
    trips = tripsOf(options),
  } = options;
  const goBy = { child, heightAt };
  const hands = child ? CHILDS_HANDS : HANDS;
  // Seen on the map, because the bank may fall away between somebody's feet and what they hold.
  const held = ([x, z], way) => {
    const [heldX, heldZ] = [x + Math.sin(way) * OUT, z + Math.cos(way) * OUT];
    return [heldX, heldZ, asHigh(heldX, heldZ, asDrawn(x, z, heightAt(x, z) + hands)), way];
  };
  const lies = ([x, z, high = 0.02]) => [x, z, standingHeight(x, z) + high, 0];
  // Where a thing is now, as [x, z, y, turn], or nothing while something else draws it.
  const placeOf = (trip, n) => {
    const { source, goal, taking, putting, carries, picks, goes, puts, free } = trip;
    if (now < goes) {
      const start = helps.from ? helps.from(n) : lies(source);
      if (now < picks) {
        return drawn.from !== false && start;
      }
      const share = (now - picks) / BENDS;
      const hold = held(taking, looks(taking, source));
      if (!helps.from) {
        return [...mix(start, hold, share), 0];
      }
      const over = partOf(TAKES, share);
      return [...mix(start, hold, over), halfTurn(start[3], hold[3], over)];
    }
    if (now < puts) {
      const { at, turn } = alongWay(carries, (now - goes) / (puts - goes));
      return held(at, turn);
    }
    const end = helps.to ? helps.to(n) : lies(goal);
    if (now >= free) {
      return drawn.to !== false && end;
    }
    const share = (now - puts) / BENDS;
    const hold = held(putting, looks(putting, goal));
    if (!helps.to) {
      return [...mix(hold, end, share), hold[3] * (1 - share)];
    }
    const over = partOf(GIVES, share);
    return [...mix(hold, end, over), halfTurn(hold[3], end[3], over)];
  };
  const places = trips.map(placeOf);
  places.forEach((spot, n) => {
    if (spot) {
      const name = typeof thing === "function" ? thing(n) : thing;
      putThing(name, spot[0], spot[2], spot[1], spot[3], typeof size === "function" ? size(n) : size);
    }
  });
  for (let person = 0; draws && person < Math.min(people, count); person++) {
    const mine = trips.filter((trip) => trip.person === person);
    const doing = mine.find(({ starts, free }) => now >= starts && now < free);
    const done = mine.findLast(({ starts }) => now >= starts);
    const { free } = mine.at(-1);
    let here = done?.putting ?? mine[0].comes[0];
    const does = typeof rests === "function" ? rests(person) : rests;
    const beginsHere = waitsAt && !doing && now < free;
    const goesOff = restsAt && now >= free;
    const pair = beginsHere ? waitsAt(person ^ 1) : goesOff ? restsAt(person ^ 1) : from(person);
    if (goesOff) {
      const rest = restsAt(person);
      const way = [here, ...(round.leaves ?? []), rest];
      const share = ((now - free) * PACE) / (lengthOf(way) || 1);
      if (share < 1) {
        drawOnWay(way, share, number + person, goBy);
        continue;
      }
      here = rest;
    }
    if (doing && helps.from && now >= doing.picks && now < doing.goes) {
      const [x, z] = doing.taking;
      const reaches = partOf([0, TAKES[0]], (now - doing.picks) / BENDS);
      const turn = looks(doing.taking, doing.source);
      drawReaching([x, z, heightAt(x, z)], places[trips.indexOf(doing)], turn, reaches, number + person);
    } else if (doing && helps.to && now >= doing.puts) {
      const [x, z] = doing.putting;
      const reaches = 1 - partOf([GIVES[1] - 0.05, 1], (now - doing.puts) / BENDS);
      const turn = looks(doing.putting, doing.goal);
      drawReaching([x, z, heightAt(x, z)], places[trips.indexOf(doing)], turn, reaches, number + person);
    } else {
      drawPerson(now, doing, here, pair, number + person, does, goBy);
    }
  }
  return trips.filter(({ free }) => now >= free).length;
}

const looks = (at, spot) => Math.atan2(spot[0] - at[0], spot[1] - at[1]);
function drawOnWay(way, share, number, { child, heightAt }, load) {
  const { at, turn, walked } = alongWay(way, share);
  drawWalking(...at, turn, walked, number, { load, child, y: heightAt(...at) });
}

function drawPerson(now, doing, here, first, number, rests, goBy) {
  const { child, heightAt } = goBy;
  const stoops = (at, spot) =>
    drawAtWork(...at, looks(at, spot), "mould", number, now * 5, { child, still: true, y: heightAt(...at) });
  if (!doing) {
    drawAtWork(...here, looks(here, first), rests, number, now * 3 + number, { child, y: heightAt(...here) });
  } else if (now < doing.picks) {
    drawOnWay(doing.comes, (now - doing.starts) / (doing.picks - doing.starts), number, goBy);
  } else if (now < doing.goes) {
    stoops(doing.taking, doing.source);
  } else if (now < doing.puts) {
    drawOnWay(doing.carries, (now - doing.goes) / (doing.puts - doing.goes), number, goBy, "inHands");
  } else {
    stoops(doing.putting, doing.goal);
  }
}
