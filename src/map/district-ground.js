// The ground of the two quarters for guilds, in every city that can be walked into like Memphis. Each has a yard, which stays free of
// houses, and streets around it, whose houses belong to the same trade. What stands there is drawn in src/districts/.
// Everything is counted in houses of the city: `u` along the river and `v` away from it, as in city-plan.js.

import { HOUSE_SIZE } from "./city-plan.js";

/** Where the ground of the town ends and its stone bank goes down into the river, in houses. */
export const BANK = -0.8;
/** Half as wide and half as deep as a yard. All of them have the same size, so that every trade fits in each. */
export const YARD = { wide: 1.62, deep: 1.02 };

const STREETS = { wide: 2.9, deep: 2.6 };
function pair(south, north) {
  const [one, other] = [south, north].map(([u, v]) => ({ u, v, streets: STREETS }));
  return { south: one, north: other };
}
// `streets` is how far from the middle of the yard the houses of the trade stand.
const YARDS = {
  mem: {
    south: { u: 2.86, v: 2.15, streets: { wide: 3.6, deep: 6 } },
    north: { u: -5.55, v: 9.95, streets: { wide: 3.4, deep: 3.4 } },
  },
  // The others are smaller. `south` is always the one nearest to the landing.
  bub: pair([-2.6, 1.45], [5.35, 5.65]),
  her: pair([-2.6, 1.45], [4.9, 5.35]),
  hrm: pair([-2.75, 1.45], [4.95, 6.9]),
  sai: pair([-2.6, 1.45], [4.6, 4.9]),
  abd: pair([2.65, 1.45], [4.95, 5.35]),
  edf: pair([-2.75, 1.45], [-5.1, 3.85]),
  ele: pair([4.3, 1.6], [8.2, 1.45]),
};

// Beside the gate of the temple, with a small square in front of it, where people show what they love about their god, and smaller signs of it in the town.
export const CORNER = { wide: 1.2, deep: 0.4 };
const SQUARE = 2.9; // houses, from the corner towards the river
export const TOKEN = 0.13; // half as wide
const SHRINES = {
  mem: {
    corner: { u: -2.45, v: 2.35 },
    tokens: [
      { u: -7.05, v: 3.3 },
      { u: 0.86, v: 0.32 },
      { u: -0.86, v: 0.32 },
    ],
  },
};
export const shrinesOf = (id) => SHRINES[id] ?? null;

/** The yards of a city: [{ side, u, v }]. Thebes and the cities that can't be walked into yet have none. */
export const yardsOf = (id) => Object.entries(YARDS[id] ?? {}).map(([side, spot]) => ({ side, ...spot }));

/** Whether something here, `room` big to each side, would stand in a yard. */
export const inAYard = ({ yards }, u, v, room = 0) =>
  yards.some((yard) => Math.abs(u - yard.u) < YARD.wide + room && Math.abs(v - yard.v) < YARD.deep + room);

/** Whether it would stand in what people have built for their god. The square in front stays open, so a statue may stand there. */
export const atAShrine = ({ shrines }, u, v, room = 0) =>
  !!shrines &&
  ((Math.abs(u - shrines.corner.u) < CORNER.wide + room &&
    Math.abs(v - shrines.corner.v) < CORNER.deep + room) ||
    shrines.tokens.some((one) => Math.hypot(u - one.u, v - one.v) < TOKEN + room));

const HOUSE = 0.24; // half of one
const BARE = 4; // kinds of houses with nothing on the roof, after all the others
const STREET_WIDE = 0.12;
const MARKET_FROM = 0.05; // for one that has been there from the beginning

/** Clears the yards of a city that has been planned, and gives the houses around each to its trade. Everything else stays where it
 * is, which is why this is done afterwards. */
export function layOutDistricts(plan, yards, kindsOfHouse, shrines = null) {
  const made = { ...plan, yards, shrines };
  if (!yards.length) {
    return made;
  }
  const inTheSquare = (u, v) =>
    shrines &&
    Math.abs(u - shrines.corner.u) < CORNER.wide + HOUSE &&
    v > shrines.corner.v - SQUARE &&
    v < shrines.corner.v + CORNER.deep + HOUSE;
  const isClear = ({ x, z }) => {
    const [u, v] = plan.toPlan(x, z);
    return !inAYard(made, u, v, HOUSE) && !inTheSquare(u, v) && !atAShrine(made, u, v, HOUSE);
  };
  made.plots = plan.plots.filter(isClear).map((plot) => {
    const [u, v] = plan.toPlan(plot.x, plot.z);
    const yard = yards.find(
      (one) => Math.abs(one.u - u) < one.streets.wide && Math.abs(one.v - v) < one.streets.deep,
    );
    return yard ? { ...plot, district: yard.side, kind: kindsOfHouse + (plot.kind % BARE) } : plot;
  });
  // Old palms and young ones, and not a row of the same.
  // The great statues stand before the temple, and nobody would see them behind the palms of the way there. In Memphis there are
  // none, and its palms keep their numbers, because saved games have moved some of them.
  const hidesStatues = ({ x, z }) => {
    const [u, v] = plan.toPlan(x, z);
    return (
      yards !== YARDS.mem &&
      Math.abs(u) < plan.templeFront / 4 &&
      v > plan.templeFront * 0.33 &&
      v < plan.templeFront
    );
  };
  made.trees = plan.trees
    .filter((tree) => isClear(tree) && !hidesStatues(tree))
    .map((tree, i) => ({ ...tree, size: tree.size * (0.7 + 0.85 * ((i * 0.618) % 1)) }));
  // The ground is trodden under the markets and round the yards too, also where nobody has built a house.
  made.groundReached = (u, v) => {
    const markets = plan.squares
      .filter((one) => Math.hypot((u - one.u) / (one.wide + 1.4), (v - one.v) / (one.deep + 1.4)) < 1)
      .map(({ from }) => (Number.isFinite(from) ? from : MARKET_FROM));
    const around = yards
      .filter((one) => Math.abs(u - one.u) < YARD.wide + 0.6 && Math.abs(v - one.v) < YARD.deep + 0.6)
      .map((one) => plan.reachedAt(one.u, one.v));
    return Math.min(plan.reachedAt(u, v), ...markets, ...around);
  };
  // The markets belong to the town, so what grows on the land and the people who work there keep off them.
  const markets = plan.squares.map(({ u, v, wide, deep, from }) => ({
    ...plan.toMap(u, v),
    wide: (wide + 1) * HOUSE_SIZE,
    deep: (deep + 1) * HOUSE_SIZE,
    from: Number.isFinite(from) ? from : MARKET_FROM,
  }));
  made.coveredFrom = (x, z) =>
    markets.reduce(
      (least, one) =>
        Math.hypot((x - one.x) / one.wide, (z - one.z) / one.deep) < 1 ? Math.min(least, one.from) : least,
      plan.coveredFrom(x, z),
    );
  made.streets = plan.streets.filter(({ u0, v0, u1, v1 }) =>
    [0, 0.25, 0.5, 0.75, 1].every(
      (share) => !inAYard(made, u0 + (u1 - u0) * share, v0 + (v1 - v0) * share, STREET_WIDE),
    ),
  );
  return made;
}
export const BARE_KINDS = BARE;
