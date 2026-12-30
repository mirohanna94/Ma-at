// Where people are afraid because raiders are in the city next to them. src/art/city-harm.js says so while it lasts.
import { clamp } from "../lib/maths.js";

const NEAR = 5; // so far outside the houses they still see it
const places = new Map(); // one for every city that is being raided

/** `amount` goes from 0 to 1 and back, so that nobody drops to the ground from one moment to the next. */
export function beAfraid(city, { x, z, reach }, amount) {
  if (amount > 0) {
    places.set(city, { x, z, reach, amount });
  } else {
    places.delete(city);
  }
}

/** How afraid somebody is who works here, from 0 to 1. */
export function fearAt(x, z) {
  let most = 0;
  for (const place of places.values()) {
    const far = Math.hypot(x - place.x, z - place.z) - place.reach;
    most = Math.max(most, place.amount * clamp((NEAR - far) * 2, 0, 1));
  }
  return most;
}
