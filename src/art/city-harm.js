// Shows a growing city burning, left behind and built again. What happened to it is in src/rules/city-harm.js; here it is
// followed little by little, so that a fire spreads from house to house and nothing is ever suddenly gone.
import { drawFire, drawSmoke, finishFires, startFires } from "./city-ruins.js";
import { clamp, lerp } from "../lib/maths.js";
import { burnOn, firesIn, gateOf, healingOrder, raidOrder, revoltOrder } from "../map/city-harm.js";
import { burnedBy, BURNS, planTorches } from "../map/torch-ways.js";
import { beAfraid } from "./fear.js";
import { groundHeight } from "./ground.js";
import { cityHarm } from "../rules/city-harm.js";
import { livedCitySize } from "../rules/great-cities.js";
import { state } from "../rules/state.js";
import { beforeFire } from "../movement/raid-clock.js";
import { view } from "../movement/camera.js";

const KINDS = ["raid", "revolt"];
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
    most: 0, // the share of the houses that has caught fire
    down: 0, // and that has fallen in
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

const isDry = (x, z) => groundHeight(x, z) > -0.15;

// Every house catches fire when somebody's torch lands on it, or from the house next to it, and falls in a little later.
function burnOnFrom(city, kind, shown, goal, seconds, atOnce) {
  if (atOnce) {
    shown.most = shown.down = goal.most;
    delete shown.night;
    return;
  }
  if (goal.most > shown.most && goal.most !== shown.night?.to) {
    const { plan, size, ground } = city;
    const [from, to] = [shown.most, goal.most];
    const torches = planTorches({
      plan,
      size,
      ground,
      kind,
      side: shown.side,
      fires: shown.fires,
      from,
      to,
      isDry,
    });
    const reached = Math.min(
      ...torches.trips.map(({ starts, meets, speed }) => starts + meets / speed),
      torches.lead,
    );
    shown.night = { ...torches, from, to, reached, age: 0 };
  }
  if (!shown.night) {
    return;
  }
  shown.night.age += seconds;
  Object.assign(shown, burnedBy(shown.night, shown.night.age));
}

const lastsUntil = ({ lead, lasts, trips }) =>
  Math.max(lead + lasts + BURNS, ...trips.map(({ ends }) => ends));

/** The burning that goes on now, for as long as anybody is about with a torch. */
export const nightOf = (city) => {
  const night = city.harm?.raid?.night ?? city.harm?.revolt?.night;
  return night && night.age < lastsUntil(night) ? night : null;
};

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
    const was = shown.most + shown.down + shown.healed + shown.scar;
    burnOnFrom(city, kind, shown, goal, seconds, atOnce);
    shown.healed = atOnce
      ? goal.healed
      : towards(shown.healed, goal.healed, seconds * paceOf(goal.healed - shown.healed));
    shown.scar = towards(shown.scar, goal.scar, step * FADES * (atOnce ? 99 : 1));
    const age = state.turn - goal.turn;
    shown.fire = towards(shown.fire, age === 0 ? 1 : 0, step * DIES_DOWN);
    shown.smoke = towards(shown.smoke, age < SMOKES_FOR ? 1 : 0, step * DIES_DOWN);
    if (was !== shown.most + shown.down + shown.healed + shown.scar) {
      changed = true;
    }
    burnOn(shown.fires, shown, city.lived, step * (atOnce ? 9 : 1));
    if (!now && shown.scar <= 0) {
      city.dying = [...(city.dying ?? []), ...shown.fires];
      delete city.harm[kind];
      changed = true;
    }
  }
  const raiders = nightOf(city) === city.harm.raid?.night && nightOf(city);
  const calm = raiders && lastsUntil(raiders) - raiders.age;
  beAfraid(plan.index, plan.middle, raiders ? clamp(Math.min(raiders.age / 2 - 1, calm / 2), 0, 1) : 0);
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
      const caught = clamp((one.down * (1 + EDGE) - order) / EDGE, 0, 1);
      const again = clamp((one.healed * (1 + BUILDING) - one.heal[number]) / BUILDING, 0, 1);
      if (caught * (1 - again) >= found.burned) {
        Object.assign(found, { burned: caught * (1 - again), caught, again });
      }
      const near = clamp((one.most - order) / Math.max(one.most - one.down, EDGE), 0, 1);
      found.soot = Math.max(found.soot, one.most ? near * one.scar * lerp(0.38, 0.7, caught) : 0);
    }
  }
  return found;
}

/** How much of the wall on this side has come down: -1 and 1 are its ends along the river, 0 is its back. */
export function wallBroken({ harm }, side) {
  const raid = harm?.raid;
  if (!raid || raid.wall !== side) {
    return 0;
  }
  const arrive = raid.night ? raid.night.age - raid.night.reached : 9;
  return clamp(Math.max(raid.most * 4, arrive / 1.2 + 1), 0, 1) * (1 - raid.healed);
}

/** Fewer people in the streets while it burns, and for as long as houses are gone. */
export function peopleGone(city) {
  const { harm } = city;
  if (!harm) {
    return 0;
  }
  const night = nightOf(city);
  if (night && night.age < night.lead + BURNS * 3) {
    return 1; // everybody runs home
  }
  return KINDS.reduce((most, kind) => {
    const one = harm[kind];
    return one ? Math.max(most, one.most * (1 - one.healed) + one.fire * 0.3) : most;
  }, 0);
}

// Flames are drawn bigger from far away, so that they can be seen, but never too big for a small town.
const FLAME_IN_TOWN = 0.13; // of how far the houses reach
const reachOf = ({ plan, size }) =>
  plan.plots.reduce(
    (most, { x, z, from, until }) =>
      from < size && until > size ? Math.max(most, Math.hypot(x - plan.middle.x, z - plan.middle.z)) : most,
    0,
  );

export function animateFires(cities, floor, topOf, time) {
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
    const down = Math.max(...KINDS.map((kind) => city.harm?.[kind]?.down ?? 0));
    for (const { x, z, number, fire, smoke, smokes, order, plot } of fires) {
      // On the roof for as long as the house stands, and down with it.
      const stands = clamp(1 - (down * (1 + EDGE) - order) / EDGE, 0, 1);
      const up = topOf(plot) * stands;
      const own = 0.75 + ((number * 0.37) % 1) * 0.5;
      drawFire(x, floor + up + 0.02, z, size * own * (1 + stands * 0.35), fire, time, number);
      if (smokes) {
        drawSmoke(x, floor + up + 0.15, z, 0.2 + size * 0.75, smoke, time, number);
      }
    }
  }
  finishFires();
}
