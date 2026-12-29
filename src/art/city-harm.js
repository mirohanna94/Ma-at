// Shows a growing city burning, left behind and built again. What happened to it is in src/rules/city-harm.js; here it is
// followed little by little, so that a fire spreads from house to house and nothing is ever suddenly gone.
import { drawFire, drawSmoke, finishFires, startFires } from "./city-ruins.js";
import { clamp } from "../lib/maths.js";
import { burnOn, firesIn, gateOf, healingOrder, raidOrder, revoltOrder } from "../map/city-harm.js";
import { cityHarm } from "../rules/city-harm.js";
import { livedCitySize } from "../rules/great-cities.js";
import { state } from "../rules/state.js";
import { beforeFire } from "../movement/raid-clock.js";
import { view } from "../movement/camera.js";

const KINDS = ["raid", "revolt"];
const SPREADS = 0.09; // of the houses, in a second while you watch
const FADES = 0.3;
const DIES_DOWN = 0.35;
const EMPTIES = 0.03; // of its size, in a second
const EDGE = 0.05; // how much of the city is only just catching fire
const SMOKES_FOR = 2; // seasons
const UNHARMED = { burned: 0, caught: 0, again: 0, soot: 0, empty: 0 };
const BUILDING = 0.17; // how much of what burned is being built again at once: each house takes about two seasons
const BUILDS = 0.0008; // of what burned, in a second while you watch: a season's share takes most of a season
const CATCHES_UP = 14; // seconds for whatever is further behind than that
const SEASON = 0.09;
const RISES = 0.012;

const towards = (from, to, step) => from + clamp(to - from, -step, step);

function begin(plan, kind, { size, side, turn }) {
  const order = kind === "raid" ? raidOrder(plan, size, side) : revoltOrder(plan, size);
  const [gate] = kind === "raid" ? gateOf(plan, size, side) : [0];
  return {
    turn,
    size,
    side,
    order,
    fires: firesIn(plan, order),
    heal: healingOrder(plan, size),
    wall: kind === "raid" ? (side ? Math.sign(gate) : 0) : undefined,
    most: 0,
    healed: 0,
    scar: 1,
    fire: 0,
    smoke: 0,
  };
}

const paceOf = (behind) =>
  globalThis.maatTrying?.healPace ?? (behind > SEASON ? behind / CATCHES_UP : BUILDS);

// Nobody sees the fire of a raid before somebody has come to tell the pharaoh about it.
function harmSeen(index) {
  const { raid, ...others } = cityHarm(index);
  return raid && raid.turn === state.turn && beforeFire(index) ? others : cityHarm(index);
}

// Moves what is shown on towards what has happened. Says whether any house has changed.
export function followHarm(city, seconds, atOnce) {
  const { plan } = city;
  const harm = state.cities[plan.index].at ? {} : harmSeen(plan.index);
  city.harm ??= {};
  // How much of it has been left. A city that grows is lived in up to its edge.
  const left = Math.max(0, city.goal - livedCitySize(plan.index));
  const before = city.left;
  city.left = atOnce || before === undefined ? left : towards(before, left, seconds * EMPTIES);
  city.lived = city.size - city.left;
  let changed = city.left !== before;
  for (const kind of KINDS) {
    const now = harm[kind];
    let shown = city.harm[kind];
    // It burns again, or it has come to a city that isn't as big as it was, or from another side. What still burns dies down.
    const another =
      shown &&
      now &&
      (shown.size !== now.size || shown.side !== now.side || (shown.turn !== now.turn && shown.healed > 0));
    if (now && (!shown || another)) {
      city.dying = [...(city.dying ?? []), ...(shown?.fires ?? [])];
      shown = city.harm[kind] = begin(plan, kind, now);
    }
    if (!shown) {
      continue;
    }
    const step = atOnce ? 9 : seconds;
    const goal = now ?? { most: shown.most, healed: 1, scar: 0, turn: -99 };
    shown.turn = goal.turn;
    const was = shown.most + shown.healed + shown.scar;
    shown.most = towards(shown.most, goal.most, step * SPREADS * (atOnce ? 99 : 1));
    shown.healed = atOnce
      ? goal.healed
      : towards(shown.healed, goal.healed, seconds * paceOf(goal.healed - shown.healed));
    shown.scar = towards(shown.scar, goal.scar, step * FADES * (atOnce ? 99 : 1));
    const age = state.turn - goal.turn;
    shown.fire = towards(shown.fire, age === 0 ? 1 : 0, step * DIES_DOWN);
    shown.smoke = towards(shown.smoke, age < SMOKES_FOR ? 1 : 0, step * DIES_DOWN);
    if (was !== shown.most + shown.healed + shown.scar) {
      changed = true;
    }
    burnOn(shown.fires, shown, city.lived, step * (atOnce ? 9 : 1));
    if (!now && shown.scar <= 0) {
      city.dying = [...(city.dying ?? []), ...shown.fires];
      delete city.harm[kind];
      changed = true;
    }
  }
  if (city.dying) {
    burnOn(city.dying, { most: 0, fire: 0, smoke: 0, healed: 1 }, 0, seconds);
    city.dying = city.dying.filter(({ fire, smoke }) => fire > 0 || smoke > 0);
  }
  return changed;
}

const found = { ...UNHARMED };
/**
 * How far one house has burned, how black it is, and whether it was left, each from 0 to 1. Once it has `caught` it falls in, and
 * `again` is how far people have come with building it again.
 */
export function harmOfPlot({ harm, lived, size }, number, { from }) {
  if (!harm || (!harm.raid && !harm.revolt && lived >= size)) {
    return UNHARMED;
  }
  found.burned = found.caught = found.again = found.soot = 0;
  found.empty = clamp((from + RISES - lived) / RISES, 0, 1);
  for (const kind of KINDS) {
    const one = harm[kind];
    if (one) {
      const order = one.order[number];
      const caught = clamp((one.most * (1 + EDGE) - order) / EDGE, 0, 1);
      const again = clamp((one.healed * (1 + BUILDING) - one.heal[number]) / BUILDING, 0, 1);
      if (caught * (1 - again) >= found.burned) {
        Object.assign(found, { burned: caught * (1 - again), caught, again });
      }
      const near = clamp((one.most * (1 + EDGE) + 0.05 - order) / 0.05, 0, 1);
      found.soot = Math.max(found.soot, one.most ? near * one.scar * 0.7 : 0);
    }
  }
  return found;
}

/** How much of the wall on this side has come down: -1 and 1 are its ends along the river, 0 is its back. */
export function wallBroken({ harm }, side) {
  const raid = harm?.raid;
  return raid && raid.wall === side ? clamp(raid.most * 4, 0, 1) * (1 - raid.healed) : 0;
}

/** Fewer people in the streets while it burns, and for as long as houses are gone. */
export const peopleGone = ({ harm }) =>
  harm
    ? KINDS.reduce((most, kind) => {
        const one = harm[kind];
        return one ? Math.max(most, one.most * (1 - one.healed) + one.fire * 0.3) : most;
      }, 0)
    : 0;

// Flames are drawn bigger from far away, so that they can be seen, but never too big for a small town.
const FLAME_IN_TOWN = 0.13; // of how far the houses reach
const reachOf = ({ plan, size }) =>
  plan.plots.reduce(
    (most, { x, z, from, until }) =>
      from < size && until > size ? Math.max(most, Math.hypot(x - plan.middle.x, z - plan.middle.z)) : most,
    0,
  );

export function animateFires(cities, floor, time) {
  startFires();
  const wanted = 0.42 + clamp(view.d / 80, 0, 0.9);
  for (const city of cities) {
    const fires = [...KINDS.flatMap((kind) => city.harm?.[kind]?.fires ?? []), ...(city.dying ?? [])];
    if (!fires.length) {
      city.reach = undefined;
      continue;
    }
    if (city.reachedAt !== city.size || !city.reach) {
      city.reach = reachOf(city);
      city.reachedAt = city.size;
    }
    const size = Math.min(wanted, Math.max(0.3, city.reach * FLAME_IN_TOWN));
    for (const { x, z, number, fire, smoke, smokes } of fires) {
      const own = 0.75 + ((number * 0.37) % 1) * 0.5;
      drawFire(x, floor + 0.06, z, size * own, fire, time, number);
      if (smokes) {
        drawSmoke(x, floor + 0.2, z, 0.2 + size * 0.75, smoke, time, number);
      }
    }
  }
  finishFires();
}
