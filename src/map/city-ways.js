// Where people can walk in a growing city: along its streets and over its squares, and never through a house, a stall, a wall
// or a tree. Every way is worked out once, against everything that will ever stand there, so it stays free as the city grows.
import { HOUSE_SIZE, LARGEST, TEMPLE_SIZE } from "./city-plan.js";
import { CORNER, TOKEN, YARD } from "./district-ground.js";
import { ROOM } from "./town-gardens.js";
import { chance } from "../lib/chance.js";
import { TAU } from "../lib/maths.js";

const STEP = 0.045;
const PERSON = 0.022; // how near the middle of somebody comes to a wall
const HOUSE_DEEP = 0.42;
const FURTHEST = 9;
const FREE = 0;
const A_CORNER = 12; // cells that nobody misses
export const GONE = 1; // free once the temple there has grown past
const BLOCKED = 2;

// ---- What stands where ----

const halfOf = ({ kind, size }) => {
  const half = ROOM[kind] * size * HOUSE_SIZE;
  return [half, kind === "bed" ? half * 0.66 : half];
};

/** Where somebody can walk. Without `lifted`, if the pharaoh has a tree or a bed of the gardens in hand. */
export function groundOf(plan, lifted) {
  const { middle, plots, trees, squares, stalls, smallTemples, works, toMap, toPlan, templeSize } = plan;
  const T = templeSize / HOUSE_SIZE;
  const wide = Math.ceil((middle.reach * 2 + 2) / STEP);
  const fromX = middle.x - middle.reach - 1;
  const [nearest, furthest] = [...plots.map(({ z }) => z), toMap(0, 0).z]
    .reduce(([least, most], z) => [Math.min(least, z), Math.max(most, z)], [Infinity, -Infinity])
    .map((z, i) => z + (i ? 1 : -1));
  const deep = Math.ceil((furthest - nearest) / STEP);
  const cells = new Uint8Array(wide * deep);
  const columnOf = (x) => Math.round((x - fromX) / STEP);
  const rowOf = (z) => Math.round((z - nearest) / STEP);
  const cellAt = (x, z) => {
    const [column, row] = [columnOf(x), rowOf(z)];
    return column < 0 || row < 0 || column >= wide || row >= deep ? -1 : row * wide + column;
  };

  // Everything that a turned box of this size covers, with room for somebody beside it.
  function fill(x, z, turn, halfWide, halfDeep, value = BLOCKED) {
    const [a, b] = [halfWide + PERSON, halfDeep + PERSON];
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const reach = Math.hypot(a, b);
    for (let row = rowOf(z - reach); row <= rowOf(z + reach); row++) {
      for (let column = columnOf(x - reach); column <= columnOf(x + reach); column++) {
        if (row < 0 || column < 0 || row >= deep || column >= wide) {
          continue;
        }
        const [dx, dz] = [fromX + column * STEP - x, nearest + row * STEP - z];
        if (Math.abs(dx * cos - dz * sin) < a && Math.abs(dx * sin + dz * cos) < b) {
          const cell = row * wide + column;
          cells[cell] = Math.max(cells[cell], value);
        }
      }
    }
  }
  const inHouses = (u, v, halfU, halfV) => {
    const { x, z } = toMap(u, v);
    fill(x, z, 0, halfU * HOUSE_SIZE, halfV * HOUSE_SIZE);
  };

  for (let cell = 0; cell < cells.length; cell++) {
    const [x, z] = [fromX + (cell % wide) * STEP, nearest + Math.floor(cell / wide) * STEP];
    if (plan.coveredFrom(x, z) > LARGEST) {
      cells[cell] = BLOCKED;
    }
  }
  for (const plot of plots) {
    const value = plot.until < Infinity ? GONE : BLOCKED;
    fill(plot.x, plot.z, plot.turn, (plot.wide * HOUSE_SIZE) / 2, (HOUSE_DEEP * HOUSE_SIZE) / 2, value);
  }
  for (const tree of trees) {
    if (tree === lifted) {
      continue;
    }
    const { x, z, size } = tree;
    fill(x, z, 0, 0.04 * size * HOUSE_SIZE, 0.05 * size * HOUSE_SIZE);
  }
  for (const one of plan.gardens) {
    if (one !== lifted) {
      fill(one.x, one.z, one.turn, ...halfOf(one));
    }
  }
  // The temple when it's as big as it gets, with its walls and courts.
  for (let v = 4.2 * T; v < 13.2 * T; v += 0.3) {
    inHouses(0, v, 3.75 * T, 0.3);
  }
  // The great statues before it, as far apart as each size of temple has them (src/art/temples-by-god.js).
  for (const { small, size } of plan.yards.length ? plan.temples : []) {
    const as = T * size * (small ? 1 : 1.25);
    const [inner, outer] = [Math.max(0.36 * T, 0.47 * as), 0.98 * as];
    for (const side of outer > inner ? [-1, 1] : []) {
      inHouses((side * (inner + outer)) / 2, plan.templeFront - 1.3 * as, (outer - inner) / 2, 0.33 * as);
    }
  }
  smallTemples.forEach(({ u, v }) => inHouses(u, v + 2.4, 2, 2.9));
  plan.yards.forEach(({ u, v }) => inHouses(u, v, YARD.wide, YARD.deep));
  if (plan.shrines) {
    inHouses(plan.shrines.corner.u, plan.shrines.corner.v, CORNER.wide, CORNER.deep);
    plan.shrines.tokens.forEach(({ u, v }) => inHouses(u, v, TOKEN, TOKEN));
  }
  works.buildings.forEach(([u, v]) => inHouses(u, v, 0.72, 0.68));
  works.statues.forEach(([u, v]) => inHouses(u, v, 0.36, 0.36));
  squares.forEach(({ u, v }, number) => {
    const { x, z } = toMap(u, v);
    for (const stall of stalls[number]) {
      const at = [x + stall.x * HOUSE_SIZE, z + (stall.z + 0.06) * HOUSE_SIZE];
      fill(...at, 0, 0.21 * HOUSE_SIZE, 0.21 * HOUSE_SIZE);
    }
  });
  return {
    cells,
    wide,
    fill,
    cellAt,
    placeOf: (cell) => [fromX + (cell % wide) * STEP, nearest + Math.floor(cell / wide) * STEP],
    isFree: (x, z, most = FREE) => {
      const cell = cellAt(x, z);
      return cell >= 0 && cells[cell] <= most;
    },
  };
}

function clearBetween([x0, z0], [x1, z1], isFree) {
  const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (STEP * 0.4));
  for (let i = 0; i <= steps; i++) {
    if (!isFree(x0 + ((x1 - x0) * i) / steps, z0 + ((z1 - z0) * i) / steps)) {
      return false;
    }
  }
  return true;
}

// How many steps it is from everywhere in the city to the nearest of these places in it.
export function stepsTo(ground, starts, furthest = FURTHEST) {
  const { cells, wide } = ground;
  const steps = new Uint16Array(cells.length).fill(65535);
  const most = furthest / STEP;
  let edge = [...starts];
  starts.forEach((start) => (steps[start] = 0));
  for (let far = 1; edge.length && far < most; far++) {
    const next = [];
    for (const cell of edge) {
      for (const beside of [cell - 1, cell + 1, cell - wide, cell + wide]) {
        if (cells[beside] === FREE && steps[beside] === 65535) {
          steps[beside] = far;
          next.push(beside);
        }
      }
    }
    edge = next;
  }
  return steps;
}

export function wayDown(ground, steps, from) {
  const { wide, placeOf, isFree } = ground;
  const points = [placeOf(from)];
  let cell = from;
  let way = 0;
  while (steps[cell] > 0) {
    const around = [-1, 1, -wide, wide];
    // Straight on for as long as that's as short, so that nobody walks in steps.
    if (steps[cell + around[way]] !== steps[cell] - 1) {
      way = around.findIndex((beside) => steps[cell + beside] === steps[cell] - 1);
    }
    cell += around[way];
    points.push(placeOf(cell));
  }
  const kept = [points[0]];
  let at = 0;
  while (at < points.length - 1) {
    let next = Math.min(points.length - 1, at + 70);
    while (next > at + 1 && !clearBetween(points[at], points[next], isFree)) {
      next -= Math.max(1, Math.floor((next - at) / 8));
    }
    kept.push(points[Math.max(next, at + 1)]);
    at = Math.max(next, at + 1);
  }
  return kept;
}

export function measure(points) {
  const far = [0];
  for (let i = 1; i < points.length; i++) {
    far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  return { points, far, long: far.at(-1) };
}

export function placeOnWay({ points, far }, walked) {
  let i = 1;
  while (i < far.length - 1 && far[i] < walked) {
    i++;
  }
  const share = Math.max(0, Math.min(1, (walked - far[i - 1]) / (far[i] - far[i - 1] || 1)));
  const [[x0, z0], [x1, z1]] = [points[i - 1], points[i]];
  return [x0 + (x1 - x0) * share, z0 + (z1 - z0) * share];
}

/** The same way, but round whatever stands in it now. */
export function wayRound(ground, way) {
  const { points } = way;
  const { cellAt, isFree } = ground;
  if (points.every((point, i) => clearBetween(points[Math.max(0, i - 1)], point, isFree))) {
    return way;
  }
  const beside = ([x, z]) => {
    for (let out = 0; out < 1; out += STEP) {
      for (let turn = 0; turn < TAU; turn += TAU / 12) {
        const spot = [x + Math.sin(turn) * out, z + Math.cos(turn) * out];
        if (isFree(...spot)) {
          return cellAt(...spot);
        }
      }
    }
    return cellAt(x, z);
  };
  const [begin, end] = [beside(points[0]), beside(points.at(-1))];
  if (begin === end) {
    return measure([ground.placeOf(begin), ground.placeOf(begin)]);
  }
  const steps = stepsTo(ground, [end], Infinity);
  return steps[begin] < 65535 ? measure(wayDown(ground, steps, begin)) : way;
}

/** Whether people can still get everywhere once this stands at its place. `ground` is the town without it. */
export function leavesTheWaysOpen(ground, plan, one) {
  const { x, z } = plan.toMap(0, 0.7);
  const start = ground.cellAt(x, z);
  ground.before ??= stepsTo(ground, [start], Infinity);
  const [cells, kept] = [ground.cells, ground.cells.slice()];
  ground.fill(
    one.x,
    one.z,
    one.turn,
    ...(ROOM[one.kind] ? halfOf(one) : [0.045 * one.size * HOUSE_SIZE, 0.045 * one.size * HOUSE_SIZE]),
  );
  const after = stepsTo(ground, [start], Infinity);
  let lost = 0;
  for (let cell = 0; cell < cells.length; cell++) {
    if (cells[cell] === FREE && ground.before[cell] < 65535 && after[cell] === 65535) {
      lost++;
    }
  }
  cells.set(kept);
  return lost <= A_CORNER;
}

// ---- Who goes where ----

const APART = 0.8; // one person for so much street, in houses

// Lists { way, goal, from, until }. The goal is what they do at the other end: "stroll", "market", "temple" or "river". Those
// who stay in one place have a way that is no longer than nothing.
export function waysThrough(plan) {
  const { streets, squares, templeFront, templeSize, toMap, coveredFrom } = plan;
  const ground = groundOf(plan);
  const { isFree, cellAt } = ground;
  const dice = chance(4);
  const ways = [];
  const add = (points, goal, from, until = Infinity) => {
    const reached = Math.max(from, ...points.map(([x, z]) => coveredFrom(x, z) + 0.02));
    if (reached < LARGEST && points.length > 1) {
      ways.push({ way: measure(points), goal, from: reached, until });
    }
  };
  const at = (u, v) => {
    const { x, z } = toMap(u, v);
    return [x, z];
  };
  // Throws the dice for a free place until there is one.
  const freeSpot = (make, tries = 12) => {
    for (let i = 0; i < tries; i++) {
      const spot = at(...make());
      if (isFree(...spot)) {
        return spot;
      }
    }
    return null;
  };

  const doors = [];
  for (const { u0, v0, u1, v1, from, until } of streets) {
    const long = Math.hypot(u1 - u0, v1 - v0);
    const [acrossU, acrossV] = [(v1 - v0) / long, (u0 - u1) / long];
    const least = until < Infinity ? GONE : FREE;
    for (let i = dice() * APART; i < long; i += APART * (0.4 + dice() * 1.2)) {
      const aside = (dice() - 0.5) * 0.2;
      const spot = (share) =>
        at(u0 + (u1 - u0) * share + acrossU * aside, v0 + (v1 - v0) * share + acrossV * aside);
      const mayStand = until < Infinity ? (x, z) => isFree(x, z, least) : isFree;
      const [begin, end] = [spot(0), spot(1)];
      if (least === FREE && clearBetween(begin, end, isFree)) {
        if (dice() < 0.3) {
          add([begin, end], "stroll", from);
        } else {
          // The middle of the town, where it began, is always the busiest.
          const many = from < 0.3 ? (plan.yards.length ? 3 : 2) : 1;
          for (let one = 0; one < many; one++) {
            doors.push(spot(i / long));
          }
        }
      } else if (least === FREE && mayStand(...spot(i / long))) {
        doors.push(spot(i / long));
      }
    }
  }
  const share = templeSize / TEMPLE_SIZE;
  const before = () => [(dice() - 0.5) * 2.2 * share, templeFront - (0.5 + dice() * 2.4) * share];
  const goals = [
    ...squares.flatMap(({ u, v, wide, deep }) => {
      const inside = () => {
        const angle = dice() * TAU;
        const far = Math.sqrt(dice());
        return [u + Math.cos(angle) * wide * far, v + Math.sin(angle) * deep * far];
      };
      return [{ goal: "market", make: inside, weight: 2 }];
    }),
    { goal: "temple", make: before, weight: 3 },
    {
      goal: "river",
      make: () => [(dice() - 0.5) * 2 * share, 0.5 + dice() * 0.5],
      weight: plan.yards.length ? 5 : 2.2,
    },
  ];
  for (const goal of goals) {
    // Whatever else happens, the middle of it can be reached.
    const middle = freeSpot(goal.make, 40);
    goal.steps = middle && stepsTo(ground, [cellAt(...middle)]);
  }
  const open = goals.filter(({ steps }) => steps);
  for (const door of doors) {
    const cell = cellAt(...door);
    const near = open
      .filter(({ steps }) => steps[cell] < 65535)
      .map((goal) => ({ ...goal, far: (goal.steps[cell] * (0.4 + dice())) / goal.weight }))
      .sort((one, other) => one.far - other.far)[0];
    if (!near) {
      add([door, door], "stay", 0);
      continue;
    }
    const points = wayDown(ground, near.steps, cell);
    // Everybody ends in a place of their own, if they can get there in a straight line.
    const own = freeSpot(near.make, 6);
    if (own) {
      const from = points.findIndex((point) => clearBetween(point, own, isFree));
      if (from >= 0) {
        points.splice(from + 1, Infinity, own);
      }
    }
    add(points, near.goal, 0);
  }
  // The crowd in the markets, and in front of the temple.
  squares.forEach(({ stalls, from }, number) => {
    for (let i = 0; i < stalls * 4; i++) {
      const spot = freeSpot(goals[number].make);
      const other = spot && dice() < 0.45 && freeSpot(goals[number].make);
      if (other && clearBetween(spot, other, isFree)) {
        add([spot, other], "stroll", from);
      } else if (spot) {
        add([spot, spot], "stay", from);
      }
    }
  });
  const most = Math.round(130 * share * share);
  for (let i = 0; i < most; i++) {
    const { from } = plan.temples[Math.floor((i / most) * plan.temples.length)];
    const [begin, end] = [
      freeSpot(() => [(dice() - 0.5) * 2 * share, 0.6 + dice() * 1.5 * share]),
      freeSpot(before),
    ];
    if (begin && end && clearBetween(begin, end, isFree)) {
      add([begin, end], "temple", from);
    }
  }
  return { ways, isFree, ground };
}
