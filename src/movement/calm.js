// The map goes quiet while the camera flies, so that nothing small pulls the eye away from where it is going. Everybody slows
// down as if time did, the birds and the fish are out of sight, and the thin lines on the water fade. It comes and goes little
// by little, so nothing is seen to stop. This file imports nothing from the game, because nearly everything asks it.

/** From 0, when the map lives as usual, to 1 in the middle of a flight. */
export const calm = { value: 0 };

const COMES = 0.7; // seconds
const GOES = 1.4;
const SLOWEST = 0.22; // how fast everybody still moves then

const step = (from, to, seconds) =>
  to > from ? Math.min(to, from + seconds / COMES) : Math.max(to, from - seconds / GOES);
const eased = (value) => value * value * (3 - 2 * value);
let flown = 0;
let slowed = 0;

/**
 * Has to be called once in every frame, with whether small things should be out of sight and whether everybody should be slow.
 * Behind the royal barge people go on as usual, because they stop to watch and wave, and the other boats have to make way.
 * Gives back how fast the world goes on.
 */
export function calmDown(seconds, quiet, slow) {
  flown = step(flown, quiet ? 1 : 0, seconds);
  slowed = step(slowed, slow ? 1 : 0, seconds);
  calm.value = eased(flown);
  return 1 - (1 - SLOWEST) * eased(slowed);
}
