// The camera low over the Nile, looking along it, as in a film. The flight to the court (court-flight.js) goes up the river
// like this, and so does the camera behind the royal barge when the pharaoh sails.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";

export const MAP_LENS = 28; // how wide the camera sees, in degrees from top to bottom
export const RIVER_LENS = 42; // wider, so that both banks go past

const smooth = (value) => value * value * (3 - 2 * value);
export const part = (from, to, value) => smooth(clamp((value - from) / (to - from), 0, 1));

// The full turn nearest to `near`, so that the camera never spins round to get there.
export const turnedLike = (az, near) => az + Math.round((near - az) / TAU) * TAU;

// Looking at the river at x from `d` further back, which is upriver if `side` is 1 and downriver if it is -1.
export function alongTheRiver(x, side, { d, el }, near) {
  const back = x + side * d;
  const az = Math.atan2(-side * d, riverZ(back) - riverZ(x));
  return { x, z: riverZ(x) * 0.4, d, el, az: turnedLike(az, near) };
}

// Between two views. The distance is mixed so that coming down and going up feel even.
export function mixViews(from, to, amount) {
  const mixed = {};
  for (const key of ["x", "z", "el", "az"]) {
    mixed[key] = lerp(from[key], to[key], amount);
  }
  mixed.d = Math.exp(lerp(Math.log(from.d), Math.log(to.d), amount));
  return mixed;
}

const RIDE = {
  d: 7.5,
  el: 0.24,
  aside: 0.3, // a little to one side, so that the sail doesn't hide the river
  ahead: 1.2, // it looks past the bow
  lift: 0.75,
  down: 2.4, // seconds to come down to the barge
  up: 2.4, // and to rise again before the dock
  skipped: 0.8,
};

export const ride = { amount: 0, lift: 0 };
let boat = null;
let time = 0;
let lasts = 0;
let fading = 0; // where a skipped trip was, until the camera is up again
let place = null;

export function rideBehind(barge, seconds) {
  if (window.__fast || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  boat = barge.st;
  time = 0;
  lasts = seconds;
  fading = 0;
}

export function endRide() {
  boat = null;
  fading = ride.amount;
  time = 0;
}

// Moves on, and gives back the view: `above` is where the camera would be if it weren't on the river.
export function rideOn(passed, above) {
  time += passed;
  if (boat) {
    ride.amount = part(0, RIDE.down, time) * (1 - part(lasts - RIDE.up, lasts, time));
    const x = (boat.steady ?? boat.x) + boat.dir * RIDE.ahead; // so that she can be seen to surge
    place = alongTheRiver(x, -boat.dir, RIDE, above.az);
    place.z += boat.d;
    place.az += boat.dir * RIDE.aside;
  } else {
    ride.amount = fading * (1 - part(0, RIDE.skipped, time));
  }
  if (!ride.amount) {
    ride.lift = 0;
    return above;
  }
  ride.lift = RIDE.lift * ride.amount;
  return mixViews(above, place, ride.amount);
}

export const riding = () => !!boat || ride.amount > 0;
