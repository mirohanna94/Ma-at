// Who sets fire to which house, from where, and when. Raiders come from outside, on the side of their own country. In a revolt
// the people come out of their own houses, meet before the temple and go from there. Everybody keeps to the streets.
import { clamp, lerp } from "../lib/maths.js";
import { measure, stepsTo, wayDown } from "./city-ways.js";
import { unevenness } from "./land-spots.js";

/** How fast they run, in a second. */
export const RUN = 0.75;
/** Seconds from drawing the arm back until the torch leaves the hand, and that it flies. */
export const DRAWS_BACK = 0.55;
export const FLIES = 0.75;
/** Seconds that a house burns before it falls in. */
export const BURNS = 5;
const STAYS = 1.6; // after the throw
const NEAREST = 1.6;
const OUTSIDE = 5; // how far from the edge of the city the raiders are first seen
const WIDE = 2.4; // the band, when it sets out
const FASTEST = 1.35;
const SLOWEST = 0.8; // of their speed
const MOST = 60;
const LEAST = 24; // torches
const QUICKEST = 9; // seconds from the first torch to the last, and more in a big city
const LEADS = { raid: 8.6, revolt: 11 }; // seconds until the first torch lands
const FEW = 8;
const FURTHEST = 30;
const MOST_WAYS_IN = 60; // it takes long to look whether each of them is open
const FARTHEST_THROW = 1.1;

const long = (points) => measure(points).long;

// A place in the street to throw from: as near to the house as may be, but not right under its wall.
function standBy({ x, z }, { cellAt, placeOf, wide }, steps, other) {
  let best = null;
  const middle = cellAt(x, z);
  const reach = 25;
  for (let row = -reach; row <= reach; row++) {
    for (let column = -reach; column <= reach; column++) {
      const cell = middle + row * wide + column;
      if (!(steps[cell] < 65535)) {
        continue;
      }
      const [atX, atZ] = placeOf(cell);
      const far = Math.hypot(atX - x, atZ - z);
      const wrong =
        Math.abs(far - 0.36) + (other ? 0.12 * Math.cos(Math.atan2(atX - x, atZ - z) - other * 2.2) : 0);
      if (!best || wrong < best.wrong) {
        best = { cell, wrong, far };
      }
    }
  }
  return best && best.far < FARTHEST_THROW ? best.cell : null;
}

// The streets that hang together, the most of them. Yards that nobody can get into are left out.
function mainStreets(ground) {
  if (!ground.main) {
    const { cells } = ground;
    const seen = new Uint8Array(cells.length);
    let most = 0;
    for (let cell = 0; cell < cells.length; cell++) {
      if (cells[cell] || seen[cell]) {
        continue;
      }
      const steps = stepsTo(ground, [cell], Infinity);
      let count = 0;
      for (let one = 0; one < cells.length; one++) {
        if (steps[one] < 65535) {
          seen[one] = 1;
          count++;
        }
      }
      if (count > most) {
        most = count;
        ground.main = steps.map((far) => (far < 65535 ? 1 : 0));
      }
    }
  }
  return ground.main;
}

// The street nearest to a place.
function openCell([x, z], ground) {
  const main = mainStreets(ground);
  for (let out = 0; out < 4; out += 0.045) {
    for (let way = 0; way < 12; way++) {
      const cell = ground.cellAt(x + Math.sin(way * 0.5236) * out, z + Math.cos(way * 0.5236) * out);
      if (cell >= 0 && main?.[cell]) {
        return { cell, steps: stepsTo(ground, [cell], FURTHEST) };
      }
    }
  }
  return null;
}

// Whether somebody can run straight from one place to another, over dry land and past the houses.
function isOpen([x, z], [toX, toZ], { plan, size, isDry }) {
  const far = Math.hypot(toX - x, toZ - z);
  for (let gone = 0.3; gone < far; gone += 0.3) {
    const [atX, atZ] = [lerp(x, toX, gone / far), lerp(z, toZ, gone / far)];
    if (plan.coveredFrom(atX, atZ) < size || (isDry && !isDry(atX, atZ))) {
      return false;
    }
  }
  return true;
}

// The whole band comes from one place out in the open, as near to its own side as there is a way into the city (`round`). Gives where it is, and the streets that they can run into from there.
function comeFrom(cells, ground, side, city, out, round) {
  const { plan } = city;
  const [awayX, awayZ] = side ? [side, 0] : directionOut(plan);
  let best = null;
  for (let turn = -round; turn <= round; turn++) {
    const [cos, sin] = [Math.cos(turn * 0.3), Math.sin(turn * 0.3)];
    const way = [awayX * cos - awayZ * sin, awayX * sin + awayZ * cos];
    const furthest = Math.max(
      ...cells.map((cell) => {
        const [x, z] = ground.placeOf(cell);
        return (x - plan.middle.x) * way[0] + (z - plan.middle.z) * way[1];
      }),
    );
    const at = [plan.middle.x + way[0] * (furthest + out), plan.middle.z + way[1] * (furthest + out)];
    const open = cells.filter((cell) => isOpen(ground.placeOf(cell), at, city));
    const good = open.length * (1 - Math.abs(turn) * 0.09);
    if (open.length > 4 && (!best || good > best.good)) {
      best = { at, open, good };
    }
  }
  return best;
}

const directionOut = (plan) => {
  const [from, to] = [plan.toMap(0, 0), plan.toMap(0, 1)];
  const far = Math.hypot(to.x - from.x, to.z - from.z);
  return [(to.x - from.x) / far, (to.z - from.z) / far];
};

// Every street that ends at the edge of the city, on the side that the enemy comes from.
function waysIn(plan, size, side, ground, share) {
  const { cells, placeOf } = ground;
  const main = mainStreets(ground);
  const edge = [];
  const { middle } = plan;
  for (let cell = 0; cell < cells.length; cell++) {
    if (!main?.[cell]) {
      continue;
    }
    const [x, z] = placeOf(cell);
    if (Math.abs(plan.coveredFrom(x, z) - size) < 0.04) {
      const [, v] = plan.toPlan(x, z);
      edge.push({ cell, far: side ? (x - middle.x) * side : v });
    }
  }
  const furthest = Math.max(...edge.map(({ far }) => far));
  const nearest = Math.min(...edge.map(({ far }) => far));
  const here = edge.filter(({ far }) => far > furthest - (furthest - nearest) * share);
  const every = Math.ceil(here.length / MOST_WAYS_IN);
  return here.filter((_, i) => i % every === 0).map(({ cell }) => cell);
}

/**
 * Plans one night of burning. `fires` are the houses that flames are seen on, `from` and `to` the share of the houses that has
 * burned before and after it. Gives { lead, lasts, trips }: the first torch lands after `lead` seconds and the last one `lasts`
 * seconds later, and each trip is { way, starts, throws, lands, back, ends, target }, all in seconds.
 */
export function planTorches(night) {
  const plan = planNearEnough(night);
  if (night.kind !== "raid" || plan.trips.length >= FEW) {
    return plan;
  }
  // If hardly anybody gets in from that side, they look for a better way in.
  const other = planNearEnough(night, true);
  return other.trips.length > plan.trips.length ? other : plan;
}

function planNearEnough(night, anywhere) {
  const plan = planFrom(night, OUTSIDE, anywhere);
  // If the first of them would come late, the band is first seen nearer to the city.
  const late = plan.needed - LEADS[night.kind];
  return night.kind === "raid" && late > 0.1
    ? planFrom(night, Math.max(NEAREST, OUTSIDE - late * RUN * FASTEST - 0.2), anywhere)
    : plan;
}

function planFrom({ plan, size, ground, kind, side, fires, from, to, isDry }, outside, anywhere) {
  const none = { lead: 0, lasts: QUICKEST, needed: 0, trips: [] };
  const wanted = fires.filter(({ order, plot }) => order >= from && order < to && plot.from < size);
  if (!ground || !wanted.length) {
    return none;
  }
  const isRaid = kind === "raid";
  const square = plan.toMap(0, plan.templeFront - 1.4);
  const come = (share, out, round = 3) =>
    comeFrom(waysIn(plan, size, side, ground, share), ground, side, { plan, size, isDry }, out, round);
  const narrow = anywhere ? null : (come(0.4, outside) ?? come(0.9, outside));
  const band = isRaid ? (narrow ?? come(1, outside * 0.6, 10)) : null;
  const root = isRaid
    ? band && { steps: stepsTo(ground, band.open, FURTHEST) }
    : openCell([square.x, square.z], ground);
  if (!root) {
    return none;
  }
  const { placeOf } = ground;
  const every = Math.ceil(wanted.length / MOST);
  const homes = plan.plots
    .filter((plot) => plot.from < size && plot.until > size)
    .map((plot) => ({ plot, far: Math.hypot(plot.x - square.x, plot.z - square.z) }))
    .sort((one, other) => one.far - other.far);
  const trips = [];
  const chosen = wanted.filter((_, i) => i % every === 0);
  const each = clamp(Math.ceil(LEAST / chosen.length), 1, 3); // torches for each of them
  chosen.forEach((target, i) => {
    for (let one = 0; one < each; one++) {
      const cell = standBy(target.plot, ground, root.steps, one);
      if (cell === null) {
        return;
      }
      const number = i * 3 + one + Math.round(from * 1000);
      const inside = wayDown(ground, root.steps, cell).reverse();
      let begin = [];
      if (isRaid) {
        const [aside, on] = [unevenness(number, 2) - 0.5, unevenness(number, 3) - 0.5];
        begin = [[band.at[0] + aside * WIDE, band.at[1] + on * WIDE]];
      } else {
        // Out of the door of a house near by, and to the crowd before the temple.
        const { plot } = homes[Math.floor(unevenness(number, 4) * Math.min(homes.length, 30))];
        const door = standBy(plot, ground, root.steps, 0);
        begin = door === null ? [] : [[plot.x, plot.z], ...wayDown(ground, root.steps, door)];
      }
      const meets = begin.length ? long([...begin, inside[0]]) : 0;
      const way = measure([...begin, ...inside]);
      trips.push({ way, target, number, meets, late: one * 0.45 });
    }
  });
  // Whoever couldn't be there in time stays away. The fire gets to those houses from the one next door.
  const lasts = isRaid ? 6 + size * 6 : QUICKEST + size * 23 * (to - from);
  const before = DRAWS_BACK + FLIES;
  const when = ({ target }) => (lasts * (target.order - from)) / (to - from);
  // Nobody throws before the first of them can be there. In a revolt they meet first, and shout for a while.
  const outOf = ({ way, meets }) => (isRaid ? way.long : way.long - meets);
  const comesAt = ({ number }) => 0.2 + unevenness(number, 7) * 1.5;
  const there = (trip) => (isRaid ? 0.3 : comesAt(trip) + trip.meets / RUN + 1);
  const quickest = (trip) => there(trip) + outOf(trip) / (RUN * FASTEST) + before;
  const needed = Math.max(...trips.map((trip) => quickest(trip) - when(trip)));
  const lead = clamp(needed, LEADS[kind], LEADS[kind] + (isRaid ? 1.5 : 6));
  const setOff = isRaid ? 0 : Math.max(4, lead - before - 3);
  const inTime = trips.filter((trip) => lead + when(trip) > quickest(trip));
  for (const trip of inTime) {
    const { number } = trip;
    trip.lands = lead + when(trip) + trip.late;
    trip.throws = trip.lands - before;
    // They set out together, and whoever has further to go runs faster. Those with little to do come after the others.
    const until = trip.throws - setOff - unevenness(number, 8) * 1.5;
    trip.speed = clamp(outOf(trip) / Math.max(0.1, until), RUN * SLOWEST, RUN * FASTEST);
    trip.starts = trip.throws - outOf(trip) / trip.speed;
    trip.back = trip.lands + STAYS + unevenness(number, 6) * 1.4;
    trip.ends = trip.back + trip.way.long / trip.speed;
    if (!isRaid) {
      trip.comes = comesAt(trip);
    }
  }
  return { lead, lasts, needed, trips: inTime };
}

/** How much has caught fire, and how much of that has fallen in, `age` seconds after it began. */
export function burnedBy({ lead, lasts, from, to }, age) {
  const share = (since) => lerp(from, to, clamp(since / lasts, 0, 1));
  return { most: share(age - lead), down: share(age - lead - BURNS) };
}
