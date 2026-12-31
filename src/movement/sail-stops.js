// Where a boat gets its new sail: tied up at the town of the weavers. While there's work for them there, the next boat that
// comes by crosses to their side of the river, ties up, changes its sail (src/art/sails.js) and goes on its way. The others sail
// past with the sails they have, and stop when they come by again. Nobody has to watch it: a boat that passes the town while the
// pharaoh looks at another part of the river has its new sail when it comes into view.
// Without a guild any more, the boats stop at the town where the weavers used to be, and go back to patched sails.
import {
  beginWork,
  changeUnseen,
  isAfloat,
  SAIL_IS_UP,
  sailOf,
  sailPace,
  sailsNow,
  sailWork,
} from "../art/sails.js";
import { guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, RIVER_END, VIEW_MIN_X } from "../map/geography.js";
import { islandNear } from "../map/island.js";
import { state } from "../rules/state.js";
import { landShows } from "./camera.js";
import { mooredAt } from "./moorings.js";
import { workAt } from "./river-clock.js";
import { bend, berth, LANE, passes, sail } from "./river-traffic.js";

const AHEAD = 7; // from here on she makes for the bank
const ROOM = 1.5; // she needs at least this much of the river to slow down
const FAR = 14; // at most, from the middle of the town, where the royal barge has the best place
const TIES_UP = 4; // seconds
const SLOWEST = 0.45;
const GIVES_UP = 45; // seconds, if she can't get across
const UNSEEN = 1.5; // as near as this to the town, she has been there

let game = null;
let towns = [];
let stop = null; // the boat that's on its way in, or tied up

function weaversTowns() {
  if (game !== state) {
    game = state;
    towns = [];
    stop = null;
  }
  const now = guildsOf("weavers")
    .filter(isWholeGuild)
    .map(({ city }) => city);
  if (now.length) {
    towns = now;
  }
  return towns.map((city) => CITY_SPOTS[city]);
}

// Not beside the island at Elephantine, where there's no way across, nor where the boats turn round.
const fits = (x) => x > VIEW_MIN_X + 2 && x < RIVER_END - 4 && islandNear(x) < 0.05;
const placeFor = (name, { x, side, long, wide, d }) =>
  berth("new sail " + name, { x, side, half: long, wide, d, far: FAR, fits });

function lookForPlace(name, { x, speed, long, wide, until }) {
  const way = Math.sign(speed);
  for (const town of weaversTowns()) {
    const far = (town.x - x) * way;
    if (!landShows(town.x)) {
      if (Math.abs(far) < UNSEEN) {
        changeUnseen(name);
      }
      continue;
    }
    if (stop || far < -FAR || far > AHEAD + FAR) {
      continue;
    }
    const side = town.s;
    const wants = { x: town.x, side, long, wide, d: mooredAt(town.x, side, wide, workAt(town.x).season) };
    const berthX = placeFor(name, wants);
    const left = (berthX - x) * way;
    const goesThatFar = until === undefined || (until - berthX) * way > 0.5;
    if (berthX !== null && left > ROOM && left < AHEAD && goesThatFar) {
      const d = side * mooredAt(berthX, side, wide, workAt(berthX).season);
      stop = { name, way, wants, x: berthX, d, side, doing: "comes", seconds: 0, long, wide };
    }
  }
}

const lies = (x, d, vx = 0, vd = 0) => ({ x, d, vx, vd, slope: 0 });

function comesIn(options) {
  const { x, seconds, speed } = options;
  const left = (stop.x - x) * stop.way;
  const lane = stop.side * LANE;
  const across = Math.abs((stop.at ?? 0) - bend(x, lane));
  // She waits for the others to let her over before she goes the last bit.
  const rest = Math.max(0, left - (across > 0.5 ? 1.2 : 0.4));
  const fast = Math.min(Math.max(SLOWEST, Math.abs(speed) * sailPace(stop.name)), rest * 1.1 + 0.08);
  const ship = sail(stop.name, { ...options, speed: stop.way * (rest ? fast : 0.02), lane });
  stop.at = ship.d;
  if (left < 0.6 && across <= 0.5) {
    Object.assign(stop, {
      doing: "ties",
      share: 0,
      from: { x: ship.x, d: ship.d },
      last: lies(ship.x, ship.d),
    });
  } else if (stop.seconds > GIVES_UP) {
    stop = null;
  }
  return ship;
}

function tiesUp({ seconds }) {
  stop.share = clamp(stop.share + seconds / TIES_UP, 0, 1);
  const { share, from } = stop;
  const x = lerp(from.x, stop.x, 1 - (1 - share) ** 2);
  const d = lerp(from.d, stop.d, share * share * (3 - 2 * share));
  const { last } = stop;
  const ship = seconds > 0 ? lies(x, d, (x - last.x) / seconds, (d - last.d) / seconds) : lies(x, d);
  stop.last = ship;
  passes(stop.name, x, d, stop.long, stop.wide, seconds);
  if (share === 1) {
    stop.doing = beginWork(stop.name) ? "works" : "leaves";
  }
  return ship;
}

/**
 * Moves a boat under sail on for this frame, as `sail` does in river-traffic.js, at the pace of the sail that it has, and lets it
 * stop for a new one. `until` is how far it's going, for a boat with a load.
 */
export function sailsOn(name, { mayStop = true, until, ...options }) {
  const { x, speed, seconds } = options;
  const has = sailOf(name);
  if (stop && !isAfloat(stop.name)) {
    stop = null;
  }
  if (stop?.name !== name && mayStop && has !== sailsNow()) {
    lookForPlace(name, { ...options, until });
  }
  if (stop?.name !== name) {
    return sail(name, { ...options, speed: speed * sailPace(name) });
  }
  stop.seconds += seconds;
  if (stop.doing !== "leaves") {
    placeFor(name, stop.wants);
  }
  if (stop.doing === "comes") {
    return comesIn(options);
  }
  if (stop.doing === "ties") {
    return tiesUp(options);
  }
  const share = sailWork(name);
  if (stop.doing === "works" && share !== null && share < SAIL_IS_UP) {
    return lies(stop.x, stop.d);
  }
  const gathersSpeed = share === null ? 1 : clamp((share - SAIL_IS_UP) / (1 - SAIL_IS_UP), 0.1, 1);
  const ship = sail(name, { ...options, x, d: stop.d, speed: speed * sailPace(name) * gathersSpeed });
  stop.doing = "leaves";
  if (share === null) {
    stop = null;
  }
  return ship;
}

/** For the tools: the boat that's getting a new sail. */
export const boatAtTheWeavers = () => stop;
