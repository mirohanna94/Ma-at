// The camera's flight from the Nile to the wall of the court and back. It has no cut: every frame is a view somewhere between
// the two, so it can start from anywhere, and turn round on the way.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { COURT_WALL } from "../map/palace-spot.js";

const ANGLE = Math.tan((14 * Math.PI) / 180) * 2; // how much the camera sees, for each step away from what it looks at
const QUICKEST = 2.7; // seconds, from the usual view of the palace
const LONGEST = 4.4;
const BEFORE_THE_GATE = 4.4; // this far from the wall it has to be in line with the gate
const LEVEL_AFTER = 1.257; // it comes down a little later than it turns, to pass over the mast of the barge
const USUAL_TILT = 0.72;
const RISEN_BY = 0.35;
const HURRY = 3.5;

// From further along the river than this, it goes down to the water and follows the river to the palace.
const FAR_ALONG = 12;
const FROM_THE_SKY = 80; // but not when all of Egypt is in view
const RIVER = {
  d: 10, // from the camera to the water it looks at
  el: 0.16, // low, but just above the sails
  lift: 0.6,
  down: 1.7, // seconds to come down to it
  slowest: 1.4, // seconds along it, and then so much more for every step of the way
  each: 0.05,
  stop: 7, // it turns off this far before the palace
  turning: 3.5, // seconds for the turn, the gate and the court
  wide: 17, // it swings out this wide, so that the whole gate comes into view first
  lined: 8, // and is in line with the gate from this far away
};

// `at` runs from 0 on the Nile to 1 at the wall, and `goal` is where it is going.
export const flight = { at: 0, goal: 0 };
const stand = { d: 2.5, lift: 0.6 };
let seconds = QUICKEST;
let alongRiver = false;
let speed = 1;
let landed = [];

const smooth = (value) => value * value * (3 - 2 * value);

const part = (from, to, value) => smooth(clamp((value - from) / (to - from), 0, 1));
// The other way round: where `smooth` gets to this value.
const unsmooth = (value) => 0.5 - Math.sin(Math.asin(1 - 2 * value) / 3);

export const inTheAir = () => flight.at !== flight.goal;
const inTheMiddle = () => flight.at > 0 && flight.at < 1;
export const atTheWall = () => flight.goal === 1;

// Where to stand: how much of the wall fills the height of the screen, and how much of the screen is floor.
export function standBefore(height, floor) {
  stand.d = height / ANGLE;
  stand.lift = COURT_WALL.y + height * (0.5 - floor);
}

// Chooses the way there and how long it takes. The way back is always straight, because there's nothing left to arrive at.
export function chooseWay(goal, from) {
  const away = Math.abs(from.x + COURT_WALL.x);
  alongRiver = goal === 1 && away > FAR_ALONG && from.d < FROM_THE_SKY;
  const down = Math.max(0, Math.log(from.d / 38)) * 0.7;
  seconds = alongRiver
    ? RIVER.down + RIVER.slowest + away * RIVER.each + RIVER.turning / 2
    : Math.min(LONGEST, QUICKEST + away * 0.018 + down);
}

// Goes to the wall (1) or back to the Nile (0). Finishes when it is there, or has been sent the other way.
export function flyTo(goal, from) {
  if (goal !== flight.goal) {
    flight.goal = goal;
    if (!inTheMiddle()) {
      chooseWay(goal, from); // whoever turns round on the way goes back the way they came
    }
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

// Low over the middle of the river, looking along it towards the palace. `gone` is how much of the way is behind it.
function overTheRiver(home, gone) {
  const palace = -COURT_WALL.x;
  const side = Math.sign(home.x - palace);
  const x = lerp(home.x, palace + side * RIVER.stop, gone);
  const behind = x + side * RIVER.d;
  const az = Math.atan2(-side * RIVER.d, riverZ(behind) - riverZ(x));
  const turns = Math.round((home.az - az) / TAU) * TAU;
  return { x, z: riverZ(x) * 0.4, d: RIVER.d, el: RIVER.el, az: az + turns };
}

// How much of the flight, from 0 to 1, is low over the river at this moment.
export function nearTheWater() {
  return alongRiver && flight.at ? part(0, RIVER.down, flight.at * seconds) : 0;
}

// Sets `view` to where the camera is on its way between `home` and the wall, and says how high above the ground it looks.
export function viewFromFlight(view, home) {
  if (!alongRiver) {
    return approach(view, home, 0, flight.at);
  }
  const now = flight.at * seconds;
  const low = nearTheWater();
  const river = overTheRiver(home, part(0.3, seconds - RIVER.turning * 0.6, now));
  const between = {};
  for (const key in river) {
    between[key] = lerp(home[key], river[key], low);
  }
  const wide = lerp(
    river.d,
    RIVER.wide,
    part(seconds - RIVER.turning - 0.5, seconds - RIVER.turning * 0.5, now),
  );
  between.d = Math.exp(lerp(Math.log(home.d), Math.log(wide), low));
  const arriving = clamp((now - seconds + RIVER.turning) / RIVER.turning, 0, 1);
  return approach(view, between, RIVER.lift * low, arriving, RIVER.lined);
}

// The last of the way, or all of it from close by: over the barge, in through the gate and up to the wall.
function approach(view, from, lift, at, lined = BEFORE_THE_GATE) {
  const near = smooth(at);
  // The moment when it is this far from the wall.
  const when = (far) => unsmooth(clamp(Math.log(from.d / far) / Math.log(from.d / stand.d), 0, 1));
  const turned = part(0, when(lined), at);
  const level = part(0, Math.min(1, when(BEFORE_THE_GATE) * LEVEL_AFTER), at);
  view.d = Math.exp(lerp(Math.log(from.d), Math.log(stand.d), near));
  // From low down it rises first, or it would go through the barge.
  const risen = lerp(from.el, Math.max(from.el, USUAL_TILT), part(0, RISEN_BY, at));
  view.el = lerp(risen, 0, level);
  view.az = lerp(from.az, Math.round(from.az / TAU) * TAU, turned);
  view.x = lerp(from.x, -COURT_WALL.x, turned);
  view.z = lerp(riverZ(from.x) * 0.6 + from.z, COURT_WALL.z, turned) - riverZ(view.x) * 0.6;
  return lerp(lift, stand.lift, level);
}
