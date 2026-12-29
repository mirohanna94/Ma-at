// Shows a growing city burning, left behind and built again. What happened to it is in src/rules/city-harm.js; here it is
// followed little by little, so that a fire spreads from house to house and nothing is ever suddenly gone.
import { drawFire, drawSmoke, finishFires, startFires } from "./city-ruins.js";
import { clamp } from "../lib/maths.js";
import { gateOf, healingOrder, raidOrder, revoltOrder } from "../map/city-harm.js";
import { cityHarm } from "../rules/city-harm.js";
import { livedCitySize } from "../rules/great-cities.js";
import { state } from "../rules/state.js";
import { view } from "../movement/camera.js";

const KINDS = ["raid", "revolt"];
const SPREADS = 0.09; // of the houses, in a second while you watch
const HEALS = 0.12;
const FADES = 0.3;
const DIES_DOWN = 0.35;
const EMPTIES = 0.03; // of its size, in a second
const EDGE = 0.05; // how much of the city is only just catching fire
const SMOKES_FOR = 2; // seasons
const UNHARMED = { burned: 0, soot: 0, empty: 0 };
const RISES = 0.012;

const towards = (from, to, step) => from + clamp(to - from, -step, step);

function begin(plan, kind, { size, side, turn }) {
  const order = kind === "raid" ? raidOrder(plan, size, side) : revoltOrder(plan, size);
  const [gate] = kind === "raid" ? gateOf(plan, size, side) : [0];
  return {
    turn,
    order,
    heal: healingOrder(plan, size),
    wall: kind === "raid" ? (side ? Math.sign(gate) : 0) : undefined,
    most: 0,
    healed: 0,
    scar: 1,
    fire: 0,
    smoke: 0,
  };
}

// The houses that burn while the fire is on. More of them near where it has got to.
function placesOfFire(plan, { order, most }) {
  const burning = plan.plots
    .map((plot, number) => ({ x: plot.x, z: plot.z, number, order: order[number] }))
    .filter((one) => one.order < most)
    .sort((one, other) => other.order - one.order);
  const wanted = Math.min(44, Math.ceil(burning.length / 3));
  return Array.from({ length: wanted }, (_, i) => burning[Math.floor((i / wanted) ** 1.6 * burning.length)]);
}

// Moves what is shown on towards what has happened. Says whether any house has changed.
export function followHarm(city, seconds, atOnce) {
  const { plan } = city;
  const harm = state.cities[plan.index].at ? {} : cityHarm(plan.index);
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
    if (now && (!shown || (shown.turn !== now.turn && shown.healed > 0))) {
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
    shown.healed = towards(shown.healed, goal.healed, step * HEALS * (atOnce ? 99 : 1));
    shown.scar = towards(shown.scar, goal.scar, step * FADES * (atOnce ? 99 : 1));
    const age = state.turn - goal.turn;
    shown.fire = towards(shown.fire, age === 0 ? 1 : 0, step * DIES_DOWN);
    shown.smoke = towards(shown.smoke, age < SMOKES_FOR ? 1 : 0, step * DIES_DOWN);
    if (was !== shown.most + shown.healed + shown.scar || !shown.places) {
      changed = true;
      shown.places = placesOfFire(plan, shown);
    }
    if (!now && shown.scar <= 0) {
      delete city.harm[kind];
      changed = true;
    }
  }
  return changed;
}

const found = { burned: 0, soot: 0, empty: 0 };
/** How far one house has burned, how black it is, and whether it was left, each from 0 to 1. */
export function harmOfPlot({ harm, lived, size }, number, { from }) {
  if (!harm || (!harm.raid && !harm.revolt && lived >= size)) {
    return UNHARMED;
  }
  found.burned = found.soot = 0;
  found.empty = clamp((from + RISES - lived) / RISES, 0, 1);
  for (const kind of KINDS) {
    const one = harm[kind];
    if (one) {
      const order = one.order[number];
      const caught = clamp((one.most * (1 + EDGE) - order) / EDGE, 0, 1);
      const again = clamp((one.healed * (1 + EDGE) - one.heal[number]) / EDGE, 0, 1);
      found.burned = Math.max(found.burned, caught * (1 - again));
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

export function animateFires(cities, floor, time) {
  startFires();
  const size = 0.42 + clamp(view.d / 80, 0, 0.9);
  for (const { harm = {} } of cities) {
    for (const kind of KINDS) {
      const { places = [], fire = 0, smoke = 0, healed = 0 } = harm[kind] ?? {};
      places.forEach(({ x, z, number }, i) => {
        const own = 0.75 + ((number * 0.37) % 1) * 0.5;
        drawFire(x, floor + 0.06, z, size * own, fire, time, number);
        if (i % 4 === 0) {
          drawSmoke(
            x,
            floor + 0.2,
            z,
            0.5 + size * 0.5,
            smoke * (1 - healed) * (fire * 0.5 + 0.5),
            time,
            number,
          );
        }
      });
    }
  }
  finishFires();
}
