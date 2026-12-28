// Chance: dice, picks and rolled traits.
import { clamp } from "../lib/maths.js";

export const random = Math.random;

export function randInt(low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

// A name nobody has had. Once they have all been used, one from long ago comes back, as names did in royal families.
export function freshName(names, used) {
  const free = names.filter((name) => !used.includes(name));
  const longAgo = [...names].sort((one, other) => used.lastIndexOf(one) - used.lastIndexOf(other));
  return pick(free.length ? free : longAgo.slice(0, Math.ceil(names.length / 3)));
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
