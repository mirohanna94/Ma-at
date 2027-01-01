// What stands about in a town that you walk into: shade trees, bushes and beds of flowers, and the jars and benches at people's
// doors. Only places. src/art/town-gardens.js draws them, and the way everybody walks goes round them (city-ways.js).
import { chance } from "../lib/chance.js";
import { HOUSE_SIZE } from "./city-plan.js";
import { atAShrine, BANK, inAYard } from "./district-ground.js";

// How much room each takes, in houses: half of it, seen from above. A tree only needs it for its trunk.
export const ROOM = {
  rushes: 0.05,
  papyrus: 0.05,
  sycamore: 0.09,
  bush: 0.13,
  bed: 0.4,
  jars: 0.09,
  bench: 0.12,
};
const CROWN = 0.62; // how far the leaves of a sycamore reach
const HOUSE_DEEP = 0.42;
const PAST_IT = 0.34; // the middle of the way past whatever stands at a door
const PASSES = 0.08; // half of what somebody needs to get past
const AT_THE_DOOR = 0.62; // of the houses have something in front of them

// Where trees stand together, in the plan of the town: [u, v, kinds]. In between them somebody can walk.
const GROUPS = {
  mem: [
    [-3.9, 1.2, "sycamore bed bush"],
    [-1.5, 0.75, "bed bush"],
    [-1.45, 1.75, "sycamore"],
    [-3.7, 2.7, "bush"],
    [1.2, 3.35, "sycamore bush"],
    [4.75, 3.5, "sycamore bush"],
    [5, 0.7, "sycamore bed"],
    [4.3, 4.7, "bed bush"],
    [8.4, 2.3, "sycamore bush bed"],
    [8.9, 4.4, "sycamore bush"],
    [6.4, 5.5, "sycamore bed bush"],
    [-8.6, 5.7, "sycamore bush"],
    [-5.3, 4.2, "sycamore bush"],
    [-3.6, 8.7, "sycamore bed bush"],
    [-7.7, 9.6, "sycamore bush"],
    [-9.4, 1.1, "sycamore bush"],
    [-7.9, 3.1, "bed"],
  ],
};

const BUNCHES = { mem: [-9.4, -6.5, -4.4, 4.6, 8.7] };

// In the other towns they stand wherever there is room, the nearest to the landing first.
const MOST_GROUPS = 9;
const KINDS_TOGETHER = ["sycamore bed bush", "sycamore bush", "bed bush", "sycamore bush", "bush"];
function groupsWithRoom(plan, isOpen) {
  const groups = [];
  for (let v = 0.9; v < 11 && groups.length < MOST_GROUPS; v += 0.4) {
    for (let u = 1.3; u < 9 && groups.length < MOST_GROUPS; u += 0.4) {
      for (const side of [-1, 1]) {
        const free =
          plan.reachedAt(side * u, v) < 0.6 &&
          isOpen(side * u, v, 0.44) &&
          groups.every(([a, b]) => Math.hypot(a - side * u, b - v) > 2.4);
        if (free) {
          groups.push([side * u, v, KINDS_TOGETHER[groups.length % KINDS_TOGETHER.length]]);
        }
      }
    }
  }
  return groups;
}
const bunchesOf = (id, { plots, toPlan }) => {
  const along = plots.filter(({ from }) => from < 0.6).map(({ x, z }) => toPlan(x, z)[0]);
  return BUNCHES[id] ?? [-0.85, -0.5, 0.55, 0.9].map((share) => share * Math.max(...along.map(Math.abs)));
};

/** What is in the way of something that needs so much `room` around it, or nothing. `spot` is in the plan of the town, and
 * `size` is how far the town has grown, if houses that have made way for the temple no longer count. */
export function whatIsAt(plan, [u, v], room, gardens, size = -1) {
  const { x, z } = plan.toMap(u, v);
  const wide = room * HOUSE_SIZE;
  const near = (list, far) =>
    list.some(([a, b]) => Math.abs(u - a) < far + room && Math.abs(v - b) < far + room);
  if (v <= 0.45) {
    return "quay";
  }
  if (Math.abs(u) <= 0.95 + room || (plan.temples && Math.abs(u) < 3.9 && v > plan.templeFront - 0.2)) {
    return "temple";
  }
  if (inAYard(plan, u, v, room)) {
    return "yard";
  }
  if (atAShrine(plan, u, v, room)) {
    return "shrine";
  }
  if (near(plan.works.buildings, 0.8) || near(plan.works.statues, 0.4)) {
    return "works";
  }
  const atAStall = plan.squares.some((one, number) =>
    near(
      plan.stalls[number].map((stall) => [one.u + stall.x, one.v - stall.z]),
      0.24,
    ),
  );
  if (atAStall) {
    return "market";
  }
  const inAHouse = plan.plots.some((plot) => {
    const [dx, dz] = [x - plot.x, z - plot.z];
    const [cos, sin] = [Math.cos(plot.turn), Math.sin(plot.turn)];
    return (
      plot.until > size &&
      Math.abs(dx * cos - dz * sin) < (plot.wide * HOUSE_SIZE) / 2 + wide &&
      Math.abs(dx * sin + dz * cos) < (HOUSE_DEEP * HOUSE_SIZE) / 2 + wide
    );
  });
  if (inAHouse) {
    return "house";
  }
  const besideAPlant = gardens.some(
    (one) => Math.hypot(one.x - x, one.z - z) < (ROOM[one.kind] + room + 0.08) * HOUSE_SIZE,
  );
  return besideAPlant ? "plant" : null;
}

/** The gardens of a city: [{ kind, x, z, size, turn, luck, from, until }]. */
export function gardensOf(id, plan) {
  if (!plan.yards.length) {
    return [];
  }
  const dice = chance(77);
  const gardens = [];
  const isOpen = (u, v, room) => !whatIsAt(plan, [u, v], room, gardens);
  const put = (kind, u, v, size, turn, from) =>
    gardens.push({ kind, ...plan.toMap(u, v), size, turn, luck: dice(), from, until: Infinity });

  for (const [u, v, kinds] of GROUPS[id] ?? groupsWithRoom(plan, isOpen)) {
    let last;
    for (const kind of kinds.split(" ")) {
      const many = { sycamore: 2, bush: 5, bed: 1 }[kind];
      for (let i = 0, tries = 0; i < many && tries < 24; tries++) {
        // Bushes grow close round a tree or a bed, and not by themselves in the middle of a square.
        const beside = kind === "bush" && last;
        const far = { sycamore: 0.75, bush: 0.42, bed: 0.7 }[kind];
        const [atU, atV] = [
          (beside ? last[0] : u) + (dice() - 0.5) * 2 * far,
          (beside ? last[1] : v) + (dice() - 0.5) * 2 * far,
        ];
        // Leaves may hang over the street, but not through somebody's roof.
        const crowded =
          kind === "sycamore" &&
          gardens.some(
            (one) =>
              one.kind === kind &&
              Math.hypot(one.x - plan.toMap(atU, atV).x, one.z - plan.toMap(atU, atV).z) <
                CROWN * 1.5 * HOUSE_SIZE,
          );
        const needs = kind === "sycamore" ? 0.42 : ROOM[kind];
        if (!crowded && isOpen(atU, atV, needs)) {
          const reached = plan.reachedAt(atU, Math.max(atV, 0.4));
          const size = 0.75 + dice() * 0.5;
          put(
            kind,
            atU,
            atV,
            size,
            kind === "bed" ? 0 : dice() * 6.28,
            Number.isFinite(reached) ? reached + dice() * 0.06 : 0.12,
          );
          last = kind === "bush" ? last : [atU, atV];
          i++;
        }
      }
    }
  }
  // In the shallow water at the foot of the bank, in thick bunches with open water between them.
  for (const middle of bunchesOf(id, plan)) {
    for (let i = 0; i < 7; i++) {
      const u = middle + (dice() - 0.5) * 1.3;
      const from = Math.min(0.5, plan.reachedAt(u, 0.6));
      const kind = dice() < 0.4 ? "papyrus" : "rushes";
      put(kind, u, BANK - 0.1 - dice() * 0.3, 1.3 + dice() * 0.9, dice() * 6.28, from);
    }
  }
  for (const plot of plan.plots) {
    const lucky = dice() < AT_THE_DOOR;
    const side = dice() < 0.5 ? -1 : 1;
    const kind = dice() < 0.68 ? "jars" : "bench";
    if (!lucky || plot.until < Infinity) {
      continue;
    }
    const along = side * plot.wide * 0.3 * HOUSE_SIZE;
    const [cos, sin] = [Math.cos(plot.turn), Math.sin(plot.turn)];
    const before = (far) => {
      const ahead = (HOUSE_DEEP / 2 + far) * HOUSE_SIZE;
      return plan.toPlan(plot.x + along * cos + ahead * sin, plot.z - along * sin + ahead * cos);
    };
    const [u, v] = before(0.1);
    // Not in a lane so narrow that nobody could get past.
    if (isOpen(u, v, 0.05) && isOpen(...before(PAST_IT), PASSES)) {
      put(kind, u, v, 0.85 + dice() * 0.35, plot.turn, plot.from + 0.02);
    }
  }
  return gardens;
}
