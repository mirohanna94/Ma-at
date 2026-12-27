// Small number helpers used everywhere.

export const TAU = Math.PI * 2;

export function lerp(from, to, amount) {
  return from + (to - from) * amount;
}

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
