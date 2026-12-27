// Chance: dice, picks and rolled traits.
import { clamp } from "../lib/maths.js";

export const random = Math.random;

export function randInt(low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

export function pick(list) {
  return list[Math.floor(random() * list.length)];
}

function rollTrait() {
  return [0, 1, 1, 2, 2, 3][Math.floor(random() * 6)];
}

export function rollTraits(parent, own) {
  return [0, 1, 2, 3, 4].map((item) =>
    parent && random() < 0.55 ? clamp(parent[item] + randInt(-1, 1), 0, 3) : rollTrait(),
  );
}
