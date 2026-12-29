// Which houses of a growing city go first in a raid, a revolt and a hungry time, and which are built again first. Everything is
// a share of the houses that stand, from 0 for the first to 1 for the last.
import { clamp } from "../lib/maths.js";
import { unevenness } from "./land-spots.js";

const RAGGED = 3; // in houses: how uneven the edge of a fire is

// Gives every plot that stands its place in the row, by how far `farness` says it is.
function inOrder(plan, size, farness) {
  const order = new Float32Array(plan.plots.length).fill(2);
  plan.plots
    .map((plot, number) => ({ plot, number }))
    .filter(({ plot }) => plot.from < size && plot.until > size)
    .map(({ plot, number }) => ({ number, far: farness(plan.toPlan(plot.x, plot.z), plot, number) }))
    .sort((one, other) => one.far - other.far)
    .forEach(({ number }, place, { length }) => (order[number] = place / length));
  return order;
}

const ragged = (number, salt) => (unevenness(number, salt) - 0.5) * 2 * RAGGED;

// Where the enemy breaks in: at the end of the city that lies towards their own country, or at the back, where the desert is.
export function gateOf(plan, size, side) {
  const spots = plan.plots.filter(({ from, until }) => from < size && until > size);
  if (side) {
    const { x, z } = spots.reduce((one, other) => (other.x * side > one.x * side ? other : one));
    return plan.toPlan(x, z);
  }
  const deepest = Math.max(...spots.map(({ x, z }) => plan.toPlan(x, z)[1]));
  return [0, deepest];
}

export function raidOrder(plan, size, side) {
  const [gateU, gateV] = gateOf(plan, size, side);
  return inOrder(plan, size, ([u, v], plot, number) => Math.hypot(u - gateU, v - gateV) + ragged(number, 3));
}

// The granary and the leader's house stand on both sides of the temple.
export function revoltStarts(plan) {
  const share = plan.templeFront / 4.2;
  return [
    [4.6 * share, 5.4 * share],
    [-4.8 * share, 8.6 * share],
  ];
}

export function revoltOrder(plan, size) {
  const starts = revoltStarts(plan);
  return inOrder(
    plan,
    size,
    ([u, v], plot, number) =>
      Math.min(...starts.map(([a, b]) => Math.hypot(u - a, v - b))) + ragged(number, 5) * 0.7,
  );
}

// From the middle out.
export const healingOrder = (plan, size) =>
  inOrder(plan, size, (at, { from }, number) => from + (unevenness(number, 7) - 0.5) * 0.05);

// ---- Flames ----

const MOST_FLAMES = 90; // in the whole city, though never more than about half of them at once
const FRONT = 0.15; // of the houses
const CATCHES = 0.4; // of its full height, in a second
const THICKENS = 0.25;

const towards = (from, to, step) => from + clamp(to - from, -step, step);

// Where flames can be seen, chosen once, when the city is first set on fire: a house in every few, from the first that burns to
// the last. Each has its own strength, so that it catches, grows and dies down where it is.
export function firesIn(plan, order) {
  const standing = plan.plots
    .map((plot, number) => ({ plot, number, order: order[number], fire: 0, smoke: 0 }))
    .filter((one) => one.order < 1)
    .sort((one, other) => one.order - other.order);
  const every = Math.max(3, Math.ceil(standing.length / MOST_FLAMES));
  return standing
    .filter((_, place) => place % every === 0)
    .map((one, i) => ({ ...one, x: one.plot.x, z: one.plot.z, smokes: i % 3 === 0 }));
}

// Moves every flame and its smoke a little towards what they should be. Only a house that stands today can burn.
export function burnOn(fires, { most, fire, smoke, healed }, lived, seconds) {
  for (const one of fires) {
    const caught = one.order < most && one.plot.from < lived && one.plot.until > lived;
    // It burns highest where the fire has only just come to.
    const high = caught ? 0.6 + 0.4 * clamp(1 - (most - one.order) / FRONT, 0, 1) : 0;
    one.fire = towards(one.fire, high * fire, seconds * CATCHES);
    one.smoke = towards(one.smoke, caught ? smoke * (1 - healed) * (0.5 + fire / 2) : 0, seconds * THICKENS);
  }
}
