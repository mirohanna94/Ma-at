// Where in a city the pharaoh can put a statue: on any open ground, never on a house, a wall, the river or another statue. It also
// knows what a place means (before the god's gate, beside it, at a market or at the river), and how statues line up in pairs
// and squares. Only places and numbers: src/rules/placed-statues.js decides what people think of it.
import { cityMiddle } from "./city-lots.js";
import { HOUSE_SIZE, LARGEST } from "./city-plan.js";
import { inAYard, atAShrine } from "./district-ground.js";
import { riverZ } from "./geography.js";
import { cityPlans, lotsOf } from "./growing-cities.js";
import { isDry } from "./waters.js";
import { woodStandsOn } from "./wood-spots.js";
import { TAU } from "../lib/maths.js";

/** What the pharaoh places has a narrower plinth than what a city puts up in the places that it keeps for that. */
export const NARROW = 0.78;
// Half the plinth, for a statue of the full old size.
const PLINTH = [0.31, 0.43].map((half) => half * NARROW);
const HOUSE_DEEP = 0.42;
const WALL_THICK = 0.7; // in houses
const PASSES = 0.05; // room for somebody to go past a house
const BETWEEN = 0.09; // and between two statues
// How much further than the houses a statue may stand, as a share of the city's growth. A big one can't get in between houses.
const nearby = (much) => 0.06 + 0.17 * much;
const AT_THE_RIVER = 1.5; // in houses
const WAY_TO_THE_GOD = 0.42; // half as wide as what has to stay open in front of the gate, in the temple's own measurements
const BESIDE_THE_GATE = 3; // how far in front of the temple that is, in the temple's own measurements

/** How much room its plinth takes on each side, whichever way it's turned. */
export const roomOf = (much) => ((PLINTH[0] + PLINTH[1]) / 2) * much;

/** Where one of a city's own things stands: { x, z, size, turn }. What the pharaoh placed knows that itself. */
export const spotOfWork = (index, at, { list, place, spot, much }) =>
  spot ? { x: spot[0], z: spot[1], turn: spot[2], size: much ?? 0.5 } : lotsOf(index, at)[list][place];

/** What a statue there weighs on the ground around it: how far everybody else keeps from its middle. */
export const keepsOff = (much) => roomOf(much) * 1.35 + PASSES;

const hasMoved = ({ at }) => at !== undefined && at !== null && at !== "";

/** What stands in the way of a statue here: "water", "house", "temple", "statue", "wall", "stall" or "far". Null if nothing does.
 * `city` is { index, at, size, works, wall }, as `cityForStatues` in src/rules/placed-statues.js gives it. */
export function inTheWay(city, x, z, much, except) {
  const room = roomOf(much);
  for (const work of city.works) {
    const other = work !== except && spotOfWork(city.index, city.at, work);
    if (!other) {
      continue;
    }
    const isStatue = work.list === "statues";
    const their = isStatue ? roomOf(other.size ?? 1) + BETWEEN : 0;
    const [wide, deep] = isStatue ? [their, their] : [0.62, 0.55].map((half) => half * (other.size ?? 1));
    if (Math.abs(other.x - x) < room + wide && Math.abs(other.z - z) < room + deep) {
      return isStatue ? "statue" : "house";
    }
  }
  if (![-room, 0, room].every((dx) => [-room, room].every((dz) => isDry(x + dx, z + dz, 0.08)))) {
    return "water";
  }
  return hasMoved(city) ? besideAMovedCity(city, x, z, room) : inAGrownCity(city, x, z, room, much);
}

// A city that has moved to one of the building sites has its old walls round it, and people build outside them.
function besideAMovedCity({ index, at }, x, z, room) {
  const middle = cityMiddle(index, at);
  const [dx, dz] = [Math.abs(x - middle.x), Math.abs(z - middle.z)];
  if (dx < 2 + room && dz < 1.4 + room) {
    return "wall";
  }
  return dx > 5 || dz > 4.5 ? "far" : null;
}

function inAGrownCity({ index, size }, x, z, room, much) {
  const plan = cityPlans[index];
  const [u, v] = plan.toPlan(x, z);
  const half = room / HOUSE_SIZE;
  if (v < half) {
    return "water";
  }
  // Right at the water the plan has no houses, so ask a little further in.
  const from = Math.min(plan.coveredFrom(x, z), v < 1 ? coveredAt(plan, u, 1) : Infinity);
  if (from > Math.min(LARGEST, size + nearby(much)) || (room > A_PERSON && woodStandsOn(x, z))) {
    return "far";
  }
  if (
    inTheTemple(plan, x, z, room) ||
    plan.smallTemples.some((one) => Math.abs(u - one.u) < 2 + half && Math.abs(v - one.v - 2.4) < 2.9 + half)
  ) {
    return "temple";
  }
  if (plan.wall && size > 0.45) {
    const [across, deep] = [Math.abs(u) - plan.wall.wide, v - plan.wall.deep];
    if (
      (Math.abs(across) < WALL_THICK + half && deep < half) ||
      (Math.abs(deep) < WALL_THICK + half && across < half)
    ) {
      return "wall";
    }
  }
  // The yards of the guilds, and the corner for the god, keep their room before they are built too.
  if (inAYard(plan, u, v, half) || atAShrine(plan, u, v, half)) {
    return "house";
  }
  for (const plot of plan.plots) {
    if (plot.from < size && plot.until > size && covers(plot, x, z, room + PASSES)) {
      return "house";
    }
  }
  for (const [number, square] of plan.squares.entries()) {
    const middle = plan.toMap(square.u, square.v);
    const isIn = (stall) =>
      Math.abs(middle.x + stall.x * HOUSE_SIZE - x) < room + 0.1 &&
      Math.abs(middle.z + (stall.z + 0.06) * HOUSE_SIZE - z) < room + 0.1;
    if (square.from < size && plan.stalls[number].some(isIn)) {
      return "stall";
    }
  }
  return null;
}

// A place as the temple sees it, in its own measurements: how far to the side of its gate, and how far in front of it. The river
// bends and the temple doesn't, so this isn't the same as in the plan of the houses.
function fromTheGate(plan, x, z) {
  const gate = plan.toMap(0, plan.templeFront);
  const [dx, dz] = [x - gate.x, z - gate.z];
  const [cos, sin] = [Math.cos(plan.facing), Math.sin(plan.facing)];
  return [(dx * cos - dz * sin) / plan.templeSize, (dx * sin + dz * cos) / plan.templeSize];
}
const TEMPLE = { half: 3.65, back: -9, front: 0.6 };
// In front of the walls stand the flags, the obelisks and the golden gods.
const ROWS = { aside: 0.42, half: 0.08, from: 1.18, to: 3.85 };
const A_PERSON = 0.05; // whatever needs less room than this
const AT_THE_GATE = { half: 2.2, front: 1.5 };
function inTheTemple(plan, x, z, room) {
  const [aside, ahead] = fromTheGate(plan, x, z);
  const half = room / plan.templeSize;
  const isIn = (one) => Math.abs(aside) < one.half + half && ahead < one.front + half;
  // People walk in between them to the gate, where a statue has no place.
  const onTheWay = room < A_PERSON && Math.abs(aside) < WAY_TO_THE_GOD - half;
  // Only the greatest temples have two rows of sphinxes along the way.
  const inRows =
    !plan.temples.at(-1).small &&
    Math.abs(Math.abs(aside) - ROWS.aside) < ROWS.half + half &&
    ahead > ROWS.from - half &&
    ahead < ROWS.to + half;
  return ahead > TEMPLE.back - half && (isIn(TEMPLE) || (isIn(AT_THE_GATE) && !onTheWay) || inRows);
}

const coveredAt = (plan, u, v) => {
  const { x, z } = plan.toMap(u, v);
  return plan.coveredFrom(x, z);
};

function covers(plot, x, z, room) {
  const [dx, dz] = [x - plot.x, z - plot.z];
  const [cos, sin] = [Math.cos(plot.turn), Math.sin(plot.turn)];
  return (
    Math.abs(dx * cos - dz * sin) < (plot.wide * HOUSE_SIZE) / 2 + room &&
    Math.abs(dx * sin + dz * cos) < (HOUSE_DEEP * HOUSE_SIZE) / 2 + room
  );
}

// Houses that a city hasn't built yet are never built where a statue stands, and a palm there is dug up. Everybody who asks a
// plan what stands somewhere looks at `until`, so it's set to 0, and put back when the statue is gone.
const LEAVES = 0.17; // how far those of a palm hang over
const madeWay = new Map(); // what makes way, and its `until` from before
export function makeWayFor(index, spots) {
  const { plots, trees, gardens } = cityPlans[index];
  const under = new Set();
  for (const { x, z, size } of spots) {
    const room = roomOf(size) + PASSES;
    plots.filter((plot) => covers(plot, x, z, room)).forEach((plot) => under.add(plot));
    [...trees, ...gardens]
      .filter((tree) => Math.hypot(tree.x - x, tree.z - z) < room + LEAVES)
      .forEach((tree) => under.add(tree));
  }
  let changed = false;
  for (const one of [...plots, ...trees, ...gardens]) {
    if (under.has(one) && !madeWay.has(one)) {
      madeWay.set(one, one.until);
      one.until = 0;
      changed = true;
    } else if (!under.has(one) && madeWay.has(one)) {
      one.until = madeWay.get(one);
      madeWay.delete(one);
      changed = true;
    }
  }
  return changed;
}

/** What people see in a place: "gate" is in the god's way, "beside" is next to that way, near the temple. */
export function meaningOf(city, x, z, much) {
  if (hasMoved(city)) {
    return "open";
  }
  const { index, size } = city;
  const plan = cityPlans[index];
  const [u, v] = plan.toPlan(x, z);
  const half = roomOf(much) / HOUSE_SIZE;
  const [aside, ahead] = fromTheGate(plan, x, z);
  if (ahead > 0 && Math.abs(aside) - roomOf(much) / plan.templeSize < WAY_TO_THE_GOD) {
    return "gate";
  }
  if (Math.abs(aside) < TEMPLE.half && ahead > 0 && ahead < BESIDE_THE_GATE) {
    return "beside";
  }
  const isIn = (square) =>
    square.from < size &&
    Math.hypot((u - square.u) / (square.wide + 0.5), (v - square.v) / (square.deep + 0.5)) < 1;
  if (plan.squares.some(isIn)) {
    return "market";
  }
  return v < AT_THE_RIVER + half ? "river" : "open";
}

/** Facing the river, as the temples do. */
export const towardsRiver = (index, at) => {
  const { x, z } = cityMiddle(index, at);
  return z > riverZ(x) ? Math.PI : 0;
};

const turnTo = (one, other) => Math.abs(((((one - other) % TAU) + TAU * 1.5) % TAU) - Math.PI);
export const sameWay = (one, other, reach = 0.2) => turnTo(one, other) < reach;

// ---- In line with others ----

const PULLS = 0.24; // from this close a statue goes to its place in the line by itself
/** The place in line with the statues around it that is nearest to here, or null: beside one, across from one, on the other side
 * of the way to the god, or the corner that is missing from a square. */
export function inLine(city, x, z, much, except) {
  const plan = !hasMoved(city) && cityPlans[city.index];
  const statues = city.works
    .filter((work) => work.list === "statues" && work !== except && !work.fallen)
    .map((work) => ({ ...spotOfWork(city.index, city.at, work) }))
    .filter((spot) => spot.x !== undefined && Math.hypot(spot.x - x, spot.z - z) < 2.4)
    .map((spot) => ({ ...spot, turn: spot.turn ?? 0 }));
  const found = [];
  const add = (atX, atZ, turn) => found.push({ x: atX, z: atZ, turn });
  for (const one of statues) {
    const apart = roomOf(one.size) + roomOf(much) + BETWEEN + 0.22 * Math.max(one.size, much);
    const [side, front] = [
      [Math.cos(one.turn), -Math.sin(one.turn)],
      [Math.sin(one.turn), Math.cos(one.turn)],
    ];
    for (const way of [-1, 1]) {
      add(one.x + side[0] * apart * way, one.z + side[1] * apart * way, one.turn);
    }
    add(one.x + front[0] * apart * 1.5, one.z + front[1] * apart * 1.5, one.turn + Math.PI);
    if (plan) {
      const [u] = plan.toPlan(one.x, one.z);
      add(one.x - 2 * u * HOUSE_SIZE, one.z, -one.turn);
    }
  }
  // The fourth corner.
  for (const a of statues) {
    for (const b of statues) {
      for (const c of statues) {
        const [p, q] = [
          [a.x - b.x, a.z - b.z],
          [c.x - b.x, c.z - b.z],
        ];
        const [long, wide] = [Math.hypot(...p), Math.hypot(...q)];
        const isCorner =
          a !== b && b !== c && a.x < c.x && Math.abs(p[0] * q[0] + p[1] * q[1]) < 0.12 * long * wide;
        if (isCorner) {
          add(a.x + q[0], a.z + q[1], sameWay(a.turn, b.turn) ? c.turn : a.turn);
        }
      }
    }
  }
  return (
    found
      .map((spot) => ({ ...spot, far: Math.hypot(spot.x - x, spot.z - z) }))
      .filter(({ x: atX, z: atZ, far }) => far < PULLS && !inTheWay(city, atX, atZ, much, except))
      .sort((one, other) => one.far - other.far)[0] ?? null
  );
}

/** How many statues belong together with this one: 1, 2 or 4. Four stand at the corners of a square, more or less. */
export function groupOf(spots, mine) {
  const near = spots.filter(
    (one) =>
      one !== mine &&
      Math.abs(one.size - mine.size) < 0.05 &&
      Math.hypot(one.x - mine.x, one.z - mine.z) < 2.2 * mine.size + 0.75,
  );
  for (const a of near) {
    for (const b of near) {
      const [p, q] = [
        [a.x - mine.x, a.z - mine.z],
        [b.x - mine.x, b.z - mine.z],
      ];
      const square = Math.abs(p[0] * q[0] + p[1] * q[1]) < 0.25 * Math.hypot(...p) * Math.hypot(...q);
      const corner = [mine.x + p[0] + q[0], mine.z + p[1] + q[1]];
      if (a !== b && square && spots.some((one) => Math.hypot(one.x - corner[0], one.z - corner[1]) < 0.3)) {
        return 4;
      }
    }
  }
  return near.length ? 2 : 1;
}

// ---- Places that are good to begin with ----

const STEP = 0.12;
const BIG = 0.8;
/** Up to one free place of each meaning, best first, never in the god's way: [{ id, x, z, turn }]. */
export function goodSpots(city, much) {
  const { index, at } = city;
  const turn = towardsRiver(index, at);
  const middle = cityMiddle(index, at);
  const plan = cityPlans[index];
  const home = !hasMoved(city);
  const spots = [];
  // A big one needs room on two sides across from each other: one for the sledge, and one for those who pull it upright.
  const hasRoom = (x, z) =>
    [0, 1, 2, 3].some((quarter) => {
      const [sin, cos] = [Math.sin((quarter * Math.PI) / 4), Math.cos((quarter * Math.PI) / 4)];
      return [-1.8, -1.2, 1.2, 1.8].every((ahead) =>
        [-0.75, 0, 0.75].every((aside) =>
          [null, "far"].includes(
            inTheWay(city, x + sin * ahead + cos * aside, z + cos * ahead - sin * aside, 0.1),
          ),
        ),
      );
    });
  const look = (id, x, z, reach, roomy) => {
    let best = null;
    for (let dx = -reach; dx <= reach; dx += STEP) {
      for (let dz = -reach; dz <= reach; dz += STEP) {
        const far = Math.hypot(dx, dz);
        if (far > reach || (best && far >= best.far)) {
          continue;
        }
        const [atX, atZ] = [x + dx, z + dz];
        const taken = spots.some((one) => Math.hypot(one.x - atX, one.z - atZ) < 0.3);
        const isFree =
          !taken && meaningOf(city, atX, atZ, much) !== "gate" && !inTheWay(city, atX, atZ, much);
        const isWide = () =>
          [null, "far"].includes(inTheWay(city, atX, atZ, much * 1.7)) && hasRoom(atX, atZ);
        if (isFree && (!roomy || isWide())) {
          best = { id, x: atX, z: atZ, turn, far };
        }
      }
    }
    if (best) {
      spots.push(best);
    }
  };
  if (much > BIG) {
    look("open", middle.x, middle.z, 5, true);
  }
  if (home) {
    const gate = plan.toMap(0, plan.templeFront);
    const inFront = (aside, ahead) => [
      gate.x + (aside * Math.cos(plan.facing) + ahead * Math.sin(plan.facing)) * plan.templeSize,
      gate.z + (ahead * Math.cos(plan.facing) - aside * Math.sin(plan.facing)) * plan.templeSize,
    ];
    for (const side of [-1, 1]) {
      look(side < 0 ? "left" : "right", ...inFront(side * 0.75, 2), 0.8);
    }
    plan.squares.forEach((square, number) => {
      if (square.from < city.size) {
        const { x, z } = plan.toMap(square.u, square.v);
        look("market" + number, x, z, 1);
      }
    });
    const { x, z } = plan.toMap(1, 1);
    look("river", x, z, 1.4);
  }
  if (!spots.length) {
    look("open", middle.x, middle.z, home ? 4 : 5);
  }
  return spots.map(({ far, ...spot }) => spot);
}
