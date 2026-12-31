// People who carry things from one place to another, one at a time, until they are all there. Every thing is always somewhere: where
// it was, in somebody's hands, or where it's going. It all follows from the time, so it can be looked at from any moment on.
import { putThing } from "../art/river-life-models.js";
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
const beside = (spot, other, reach = REACH) => {
  const far = apart(spot, other) || 1;
  return [spot[0] + ((other[0] - spot[0]) / far) * reach, spot[1] + ((other[1] - spot[1]) / far) * reach];
};

/**
 * `from` and `to` give the place of thing number n, as [x, z, how high], and `thing` its name or a function of n. `drawn` says
 * whether something else already draws it: { from: false } while it's still inside whatever it comes out of, or { to: false } once
 * it has been put in. `begins` is when each may be fetched, as a function of n. Between and after, they do `rests`,
 * a job or a function of the person's number.
 * They begin at `waitsAt` and end up at `restsAt`, functions of the person's number, where two and two of them face each other.
 * Without those they stay beside the first thing and the last. `reach` is how far from a thing they stand: { from, to }.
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
    reach = {},
  },
) {
  let arrived = 0;
  const hands = child ? CHILDS_HANDS : HANDS;
  for (let person = 0; person < Math.min(people, count); person++) {
    let free = person * 1.3; // they don't all set off at once
    const [firstFrom, firstTo] = [from(person), to(person)];
    let here = waitsAt?.(person) ?? beside(firstFrom, firstTo, reach.from);
    let doing = null;
    for (let n = person; n < count; n += people) {
      const [source, goal] = [from(n), to(n)];
      const [taking, putting] = [beside(source, goal, reach.from), beside(goal, source, reach.to)];
      const name = typeof thing === "function" ? thing(n) : thing;
      const back = apart(here, taking) / PACE;
      const there = apart(taking, putting) / PACE;
      const starts = Math.max(free, begins(n) - back);
      const picks = starts + back;
      const goes = picks + BENDS;
      const puts = goes + there;
      free = puts + BENDS;
      if (now >= starts && now < free) {
        doing = { here, taking, putting, source, goal, starts, picks, goes, puts };
      }
      const turn = Math.atan2(goal[0] - source[0], goal[1] - source[1]);
      const held = ([x, z], way) => [
        x + Math.sin(way) * OUT,
        z + Math.cos(way) * OUT,
        standingHeight(x, z) + hands,
      ];
      const lies = ([x, z, high = 0.02]) => [x, z, standingHeight(x, z) + high];
      const put = ([x, z, y], way = 0) =>
        putThing(name, x, y, z, way, typeof size === "function" ? size(n) : size);
      const mix = (one, other, share) => one.map((value, i) => lerp(value, other[i], smooth(share)));
      if (now < picks) {
        if (drawn.from !== false) {
          put(lies(source));
        }
      } else if (now < goes) {
        put(mix(lies(source), held(taking, turn + Math.PI), clamp((now - picks) / BENDS, 0, 1)));
      } else if (now < puts) {
        const share = (now - goes) / there;
        const at = [lerp(taking[0], putting[0], share), lerp(taking[1], putting[1], share)];
        put(held(at, turn), turn);
      } else if (now < free) {
        put(mix(held(putting, turn), lies(goal), (now - puts) / BENDS), turn * (1 - (now - puts) / BENDS));
      } else {
        arrived++;
        if (drawn.to !== false) {
          put(lies(goal));
        }
      }
      here = now >= starts ? putting : here;
    }
    if (draws) {
      const does = typeof rests === "function" ? rests(person) : rests;
      const beginsHere = waitsAt && !doing && now < free;
      const goesOff = restsAt && now >= free;
      const pair = beginsHere ? waitsAt(person ^ 1) : goesOff ? restsAt(person ^ 1) : firstFrom;
      if (goesOff) {
        const rest = restsAt(person);
        const share = ((now - free) * PACE) / (apart(here, rest) || 1);
        if (share < 1) {
          drawWay(here, rest, share, number + person, child);
          continue;
        }
        here = rest;
      }
      drawPerson(now, doing, here, pair, number + person, does, child);
    }
  }
  return arrived;
}

const looks = (at, spot) => Math.atan2(spot[0] - at[0], spot[1] - at[1]);
function drawWay(one, other, share, number, child, load) {
  drawWalking(
    lerp(one[0], other[0], share),
    lerp(one[1], other[1], share),
    looks(one, other),
    apart(one, other) * share,
    number,
    { load, child },
  );
}

function drawPerson(now, doing, here, first, number, rests, child) {
  const walk = (one, other, share, load) => drawWay(one, other, share, number, child, load);
  if (!doing) {
    drawAtWork(here[0], here[1], looks(here, first), rests, number, now * 3 + number, { child });
  } else if (now < doing.picks) {
    walk(doing.here, doing.taking, (now - doing.starts) / (doing.picks - doing.starts));
  } else if (now < doing.goes) {
    drawAtWork(...doing.taking, looks(doing.taking, doing.source), "mould", number, now * 5, {
      child,
      still: true,
    });
  } else if (now < doing.puts) {
    walk(doing.taking, doing.putting, (now - doing.goes) / (doing.puts - doing.goes), "inHands");
  } else {
    drawAtWork(...doing.putting, looks(doing.putting, doing.goal), "mould", number, now * 5, {
      child,
      still: true,
    });
  }
}
