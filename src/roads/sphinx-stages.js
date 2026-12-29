// Each comes as a rough block and is carved where it stands, while the next ones are being dragged in. A sphinx is as old as
// the number of blocks that have come after it, and it's finished at CARVED.
export const CARVED = 8;
const HALF_CARVED = 3;

/** How old each sphinx is, two by two along the road. Below 0 it hasn't come yet. */
export function sphinxAges(count, share) {
  const front = share * (count + CARVED + 1) - 1;
  return Array.from({ length: count }, (_, i) => front - i);
}
export const stageOf = (age) =>
  age < 0 ? null : age < HALF_CARVED ? "rough" : age < CARVED ? "half" : "finished";
