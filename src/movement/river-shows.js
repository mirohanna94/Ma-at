// Something on the river that people should see from beginning to end, like a boat fight. Sailing boats wait at a distance until
// it is over, so that no sail goes past in front of it.
import { clamp } from "../lib/maths.js";

const KEEP_OFF = 4.8; // from the middle of it
const SLOWS_DOWN = 1.6;
const shows = new Map();
const boats = [];

/** Has to be said again in every picture. Whatever isn't drawn any more is over. */
export function showAt(name, middle) {
  shows.set(name, { middle, until: performance.now() + 500 });
}
export function showIsOver(name) {
  shows.delete(name);
}
export const nobodyInTheWay = (x) => boats.every((boat) => Math.abs(boat - x) >= KEEP_OFF - 0.2);

/** How fast a sailing boat may go, from 0 to 1. One that is already in front of it sails on. */
export function mayGoOn(index, x, speed) {
  boats[index] = x;
  let may = 1;
  for (const { middle, until } of shows.values()) {
    const ahead = (middle - x) * Math.sign(speed) - KEEP_OFF;
    if (ahead > -0.2 && performance.now() < until) {
      may = Math.min(may, clamp(ahead / SLOWS_DOWN, 0, 1));
    }
  }
  return may;
}
