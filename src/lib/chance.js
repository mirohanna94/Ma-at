// Chance that comes out the same every time, and cloudy patches made of it.
import { clamp, lerp } from "./maths.js";

export function chance(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cell = (x, z) => {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const smooth = (share) => {
  const t = clamp(share, 0, 1);
  return t * t * (3 - 2 * t);
};
export function noise(x, z) {
  const column = Math.floor(x);
  const row = Math.floor(z);
  const across = smooth(x - column);
  return lerp(
    lerp(cell(column, row), cell(column + 1, row), across),
    lerp(cell(column, row + 1), cell(column + 1, row + 1), across),
    smooth(z - row),
  );
}
export const clouds = (x, z) =>
  noise(x, z) * 0.55 + noise(x * 2.1 + 9, z * 2.1) * 0.28 + noise(x * 4.3, z * 4.3 + 5) * 0.17;
