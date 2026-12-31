// People who carry things from one place to another, one at a time, until they are all there. Every thing is always somewhere: where
// it was, in somebody's hands, or where it's going. It all follows from the time, so it can be looked at from any moment on.
import { putThing } from "../art/river-life-models.js";
import { asDrawn, asHigh } from "../art/small-scenes.js";
import { clamp, lerp } from "../lib/maths.js";
import { drawAtWork, drawWalking, standingHeight } from "./river-people.js";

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
 * Gives back how many have arrived.
 */
export function carryOneByOne(
  now,
  {
    count,
    people = 1,
    number,
    thing,
    size = 1,
    from,
    to,
    drawn = {},
    begins = () => 0,
    rests = "watch",
    child = false,
    draws = true,
    waitsAt,
    restsAt,
    stands = {},
    past = {},
    round = {},
    setsOff = (person) => person * 1.3, // not all at once
    heightAt = standingHeight,
  },
) {
  let arrived = 0;
  const goBy = { child, heightAt };
  const hands = child ? CHILDS_HANDS : HANDS;
  for (let person = 0; person < Math.min(people, count); person++) {
    let free = setsOff(person);
    const firstFrom = from(person);
    let here = waitsAt?.(person) ?? stands.from?.(person) ?? beside(firstFrom, to(person));
    let doing = null;
    for (let n = person; n < count; n += people) {
      const [source, goal] = [from(n), to(n)];
      const taking = stands.from?.(n) ?? beside(source, goal);
      const putting = stands.to?.(n) ?? beside(goal, source);
      const comes = [here, ...((n < people ? round.comes : round.back) ?? []), taking];
      const carries = [taking, past.from?.(n), past.to?.(n), putting].filter(Boolean);
      const name = typeof thing === "function" ? thing(n) : thing;
      const back = lengthOf(comes) / PACE;
      const there = lengthOf(carries) / PACE;
      const starts = Math.max(free, begins(n) - back);
      const picks = starts + back;
      const goes = picks + BENDS;
      const puts = goes + there;
      free = puts + BENDS;
      if (now >= starts && now < free) {
        doing = { comes, carries, taking, putting, source, goal, starts, picks, goes, puts };
      }
      const turn = looks(putting, goal);
      // Seen on the map, because the bank may fall away between somebody's feet and what they hold.
      const held = ([x, z], way) => {
        const [heldX, heldZ] = [x + Math.sin(way) * OUT, z + Math.cos(way) * OUT];
        return [heldX, heldZ, asHigh(heldX, heldZ, asDrawn(x, z, heightAt(x, z) + hands))];
      };
      const lies = ([x, z, high = 0.02]) => [x, z, standingHeight(x, z) + high];
      const put = ([x, z, y], way = 0) =>
        putThing(name, x, y, z, way, typeof size === "function" ? size(n) : size);
      const mix = (one, other, share) => {
        const [x, z, y] = [0, 1, 2].map((i) =>
          lerp(i < 2 ? one[i] : asDrawn(...one), i < 2 ? other[i] : asDrawn(...other), smooth(share)),
        );
        return [x, z, asHigh(x, z, y)];
      };
      if (now < picks) {
        if (drawn.from !== false) {
          put(lies(source));
        }
      } else if (now < goes) {
        put(mix(lies(source), held(taking, looks(taking, source)), clamp((now - picks) / BENDS, 0, 1)));
      } else if (now < puts) {
        const { at, turn: ahead } = alongWay(carries, (now - goes) / there);
        put(held(at, ahead), ahead);
      } else if (now < free) {
        put(mix(held(putting, turn), lies(goal), (now - puts) / BENDS), turn * (1 - (now - puts) / BENDS));
      } else {
        arrived++;
        if (drawn.to !== false) {
          put(lies(goal));
        }
      }
      if (now >= starts) {
        here = putting;
      }
    }
    if (draws) {
      const does = typeof rests === "function" ? rests(person) : rests;
      const beginsHere = waitsAt && !doing && now < free;
      const goesOff = restsAt && now >= free;
      const pair = beginsHere ? waitsAt(person ^ 1) : goesOff ? restsAt(person ^ 1) : firstFrom;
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
      drawPerson(now, doing, here, pair, number + person, does, goBy);
    }
  }
  return arrived;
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
