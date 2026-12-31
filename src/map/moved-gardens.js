// The trees, bushes, pools and beds of flowers that the pharaoh has moved in a town. Everything grows where src/map/town-gardens.js
// says, and only what has been moved is kept, in state.movedGardens (src/rules/moved-gardens.js): { place in the list: [u, v, turn] }.
import { HOUSE_SIZE, LARGEST } from "./city-plan.js";
import { groundOf, leavesTheWaysOpen } from "./city-ways.js";
import { ROOM, whatIsAt } from "./town-gardens.js";

const NEEDS = { sycamore: 0.42, palm: 0.12 }; // room, in houses, so that leaves don't go through a roof
const MOVABLE = new Set(["sycamore", "bush", "bed"]);

/** Everything in a town that can be moved: [{ key, kind, one }]. */
export function movableIn(plan) {
  if (!plan.gardens.length) {
    return [];
  }
  plan.movable ??= [
    ...plan.gardens
      .map((one, i) => ({ key: "g" + i, kind: one.kind, one }))
      .filter(({ kind }) => MOVABLE.has(kind)),
    ...plan.trees.map((one, i) => ({ key: "p" + i, kind: "palm", one })),
  ];
  return plan.movable;
}

export const isGrown = ({ from, until }, size) => from < size && until > size;

/** Puts everything where it belongs, if that has changed since the last time. */
export function putInPlace(plan, moves) {
  if (plan.moves === moves) {
    return false;
  }
  plan.moves = moves;
  for (const { key, one } of movableIn(plan)) {
    one.home ??= { x: one.x, z: one.z, turn: one.turn };
    const to = moves?.[key];
    Object.assign(one, to ? { ...plan.toMap(to[0], to[1]), turn: to[2] } : one.home);
  }
  return true;
}

/** Why it can't stand where it is held now, or nothing. `ground` is groundOf(plan, one), from before it was picked up. */
export function whyNot(plan, { kind, one }, size, ground) {
  const [u, v] = plan.toPlan(one.x, one.z);
  if (!(plan.coveredFrom(one.x, one.z) < Math.min(size, LARGEST))) {
    return "outside";
  }
  const others = movableIn(plan).filter((other) => other.one !== one && isGrown(other.one, size));
  const plants = plan.gardens.filter((other) => other !== one);
  const why = whatIsAt(plan, [u, v], NEEDS[kind] ?? ROOM[kind], plants, size);
  if (why) {
    return why;
  }
  const atAPalm = others.some(
    (other) =>
      other.kind === "palm" &&
      Math.hypot(other.one.x - one.x, other.one.z - one.z) < ((ROOM[kind] ?? 0.1) + 0.12) * HOUSE_SIZE,
  );
  if (atAPalm) {
    return "plant";
  }
  return leavesTheWaysOpen(ground, plan, one) ? null : "street";
}

export const groundWithout = (plan, one) => groundOf(plan, one);
