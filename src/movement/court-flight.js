// The camera's flight from the Nile to the wall of the court and back. It has no cut: every frame is a view somewhere between
// the two, so it can start from anywhere, and turn round on the way.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { COURT_WALL } from "../map/palace-spot.js";

const ANGLE = Math.tan((14 * Math.PI) / 180) * 2; // how much the camera sees, for each step away from what it looks at
const QUICKEST = 2.7; // seconds, from the usual view of the palace
const LONGEST = 4.4;
const TURNED_BY = 0.7; // from this part of the way on, it is in line with the gate
const LEVEL_BY = 0.88; // it stays high enough to pass over the mast of the barge, and then comes down to go in
const USUAL_TILT = 0.72;
const RISEN_BY = 0.35;
const HURRY = 3.5;

// `at` runs from 0 on the Nile to 1 at the wall, and `goal` is where it is going.
export const flight = { at: 0, goal: 0 };
const stand = { d: 2.5, lift: 0.6 };
let seconds = QUICKEST;
let speed = 1;
let landed = [];

const smooth = (value) => value * value * (3 - 2 * value);

export const inTheAir = () => flight.at !== flight.goal;
export const atTheWall = () => flight.goal === 1;

// Where to stand: how much of the wall fills the height of the screen, and how much of the screen is floor.
export function standBefore(height, floor) {
  stand.d = height / ANGLE;
  stand.lift = COURT_WALL.y + height * (0.5 - floor);
}

// Goes to the wall (1) or back to the Nile (0). Finishes when it is there, or has been sent the other way.
export function flyTo(goal, from) {
  if (goal !== flight.goal) {
    flight.goal = goal;
    const along = Math.abs(from.x + COURT_WALL.x) * 0.018;
    const down = Math.max(0, Math.log(from.d / 38)) * 0.7;
    seconds = Math.min(LONGEST, QUICKEST + along + down);
    speed = 1;
    landed.splice(0).forEach((done) => done());
  }
  if (window.__fast || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    flight.at = goal;
  }
  return inTheAir() ? new Promise((done) => landed.push(done)) : Promise.resolve();
}

export function hurryFlight() {
  speed = HURRY;
}

// Moves the flight on, and says whether the camera is anywhere but over the Nile.
export function advanceFlight(passed) {
  if (inTheAir()) {
    const step = (passed * speed) / seconds;
    flight.at = clamp(flight.at + (flight.goal ? step : -step), 0, 1);
    if (!inTheAir()) {
      landed.splice(0).forEach((done) => done());
    }
  }
  return flight.at > 0;
}

// Sets `view` to where the camera is on its way between `home` and the wall, and says how high above the ground it looks.
export function viewFromFlight(view, home) {
  const near = smooth(flight.at);
  const turned = smooth(clamp(flight.at / TURNED_BY, 0, 1));
  view.d = Math.exp(lerp(Math.log(home.d), Math.log(stand.d), near));
  const level = smooth(clamp(flight.at / LEVEL_BY, 0, 1));
  // From low down it rises first, or it would go through the barge.
  const risen = lerp(home.el, Math.max(home.el, USUAL_TILT), smooth(clamp(flight.at / RISEN_BY, 0, 1)));
  view.el = lerp(risen, 0, level);
  view.az = lerp(home.az, Math.round(home.az / TAU) * TAU, turned);
  view.x = lerp(home.x, -COURT_WALL.x, turned);
  view.z = lerp(riverZ(home.x) * 0.6 + home.z, COURT_WALL.z, turned) - riverZ(view.x) * 0.6;
  return stand.lift * level;
}
