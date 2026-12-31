// The ground of the two quarters for guilds, in every city that can be walked into like Memphis. Each has a yard, which stays free of
// houses, and streets around it, whose houses belong to the same trade. What stands there is drawn in src/districts/.
// Everything is counted in houses of the city: `u` along the river and `v` away from it, as in city-plan.js.

/** Half as wide and half as deep as a yard. All of them have the same size, so that every trade fits in each. */
export const YARD = { wide: 1.62, deep: 1.02 };

// `streets` is how far from the middle of the yard the houses of the trade stand.
const YARDS = {
  mem: {
    south: { u: 2.86, v: 2.15, streets: { wide: 3.6, deep: 6 } },
    north: { u: -5.55, v: 9.95, streets: { wide: 3.4, deep: 3.4 } },
  },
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

const HOUSE = 0.24; // half of one
const BARE = 4; // kinds of houses with nothing on the roof, after all the others
const STREET_WIDE = 0.12;

/** Clears the yards of a city that has been planned, and gives the houses around each to its trade. Everything else stays where it
 * is, which is why this is done afterwards. */
export function layOutDistricts(plan, yards, kindsOfHouse, shrines = null) {
  const made = { ...plan, yards, shrines };
  if (!yards.length) {
    return made;
  }
  const atAShrine = (u, v) =>
    (Math.abs(u - shrines.corner.u) < CORNER.wide + HOUSE &&
      v > shrines.corner.v - SQUARE &&
      v < shrines.corner.v + CORNER.deep + HOUSE) ||
    shrines.tokens.some((one) => Math.hypot(u - one.u, v - one.v) < TOKEN + HOUSE);
  const isClear = ({ x, z }) => {
    const [u, v] = plan.toPlan(x, z);
    return !inAYard(made, u, v, HOUSE) && !atAShrine(u, v);
  };
  made.plots = plan.plots.filter(isClear).map((plot) => {
    const [u, v] = plan.toPlan(plot.x, plot.z);
    const yard = yards.find(
      (one) => Math.abs(one.u - u) < one.streets.wide && Math.abs(one.v - v) < one.streets.deep,
    );
    return yard ? { ...plot, district: yard.side, kind: kindsOfHouse + (plot.kind % BARE) } : plot;
  });
  made.trees = plan.trees.filter(isClear);
  made.streets = plan.streets.filter(({ u0, v0, u1, v1 }) =>
    [0, 0.25, 0.5, 0.75, 1].every(
      (share) => !inAYard(made, u0 + (u1 - u0) * share, v0 + (v1 - v0) * share, STREET_WIDE),
    ),
  );
  return made;
}
export const BARE_KINDS = BARE;
