// Where the places of a town are, and how the camera sees them, worked out from its plan. For every city that can be walked into
// except Thebes and Memphis, which have theirs in city-view.js. Distances are in houses of the town.
import { inAYard } from "../map/district-ground.js";
import { cityPlans } from "../map/growing-cities.js";

const EARLY = 0.35; // the size of a town that has grown a little. Houses that are there by then are seen in most games
const GROWN = 0.6;
const APART = 1.9; // so that the signs don't lie over each other

// Where the town's own places would be best, as shares of how far its houses go to each side and inland.
const WISHES = {
  house: [-0.45, 0.3],
  streets: [0.5, 0.1],
  lessons: [0.5, 0.75],
  life: [-0.5, 0.7],
  camp: [-0.95, 0.4],
};
const LOOKS = {
  house: { d: 5, el: 0.6, side: 0.3 },
  streets: { d: 5, el: 0.66, side: -0.3 },
  lessons: { d: 5.5, el: 0.7, side: 0.3 },
  life: { d: 5.5, el: 0.7, side: -0.4 },
  camp: { d: 5.5, el: 0.66, side: -0.3 },
};

const housesOf = (plan, size) =>
  plan.plots.filter(({ from }) => from < size).map(({ x, z }) => plan.toPlan(x, z));

function reachOf(houses) {
  const across = houses.map(([u]) => u);
  return {
    left: Math.min(...across),
    right: Math.max(...across),
    deep: Math.max(...houses.map(([, v]) => v)),
  };
}

function placesIn(plan) {
  const [square] = plan.squares;
  const { south, north } = Object.fromEntries(plan.yards.map((yard) => [yard.side, yard]));
  const places = {
    temple: { u: 0, v: plan.templeFront - 0.9, d: 6.4, el: 0.42, side: 0.3 },
    quay: { u: 0, v: 0.3, d: 5.6, el: 0.46, side: -0.4 },
    market: { u: square.u, v: square.v, d: 5, el: 0.62, side: 0.25 },
    south: { u: south.u, v: south.v + 0.3, d: 4.6, el: 0.62, side: 0.2 },
    north: { u: north.u, v: north.v + 0.2, d: 4.7, el: 0.7, side: -0.2 },
  };
  const houses = housesOf(plan, EARLY).filter(([u, v]) => !inAYard(plan, u, v, 0.3));
  const { left, right, deep } = reachOf(houses);
  for (const [name, [across, inland]] of Object.entries(WISHES)) {
    const wish = [across < 0 ? -across * left : across * right, inland * deep];
    const from = ([u, v]) => Math.hypot(u - wish[0], v - wish[1]);
    // How much too close it is to what has a sign already counts more than how far it is from where it should be.
    const crowded = ([u, v]) =>
      Object.values(places).reduce(
        (sum, one) => sum + Math.max(0, APART - Math.hypot(u - one.u, v - one.v)),
        0,
      );
    const cost = (house) => from(house) + 4 * crowded(house);
    const [u, v] = houses.reduce((best, house) => (cost(house) < cost(best) ? house : best));
    places[name] = { u, v, ...LOOKS[name] };
  }
  return places;
}

const made = [];

/** What city-view.js needs to know of the city with this number. */
export function insideOf(index) {
  return (made[index] ??= workOut(index));
}

function workOut(index) {
  const plan = cityPlans[index];
  const { left, right, deep } = reachOf(housesOf(plan, GROWN));
  const middle = (left + right) / 4;
  return {
    index,
    spots: placesIn(plan),
    far: GROWN,
    nearest: 0.86,
    arrive: { u: middle, v: 2.6, d: 13, el: 0.19, side: 0.36, all: true },
    views: { all: { u: middle, v: 3.6, d: 11, el: 0.6, side: 0.1, all: true } },
    stroll: {
      from: { u: 0.5, v: 2, d: 5.2, el: 0.46, side: 0.1 },
      bounds: { u0: left, v0: 0.2, u1: right, v1: deep },
    },
  };
}
