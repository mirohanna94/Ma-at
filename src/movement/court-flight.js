// The camera's flight from the Nile to the wall of the court, or through the door on its left to the scribe, and back. It has no
// cut: every frame is a view somewhere between the two, so it can start from anywhere, and turn round on the way.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { COURT_WALL, PALACE_SPOT, SCRIBES_DOOR, SCRIBES_SIDE } from "../map/palace-spot.js";
import { alongTheRiver, mixViews, part } from "./river-camera.js";

const ANGLE = Math.tan((14 * Math.PI) / 180) * 2; // how much the camera sees, for each step away from what it looks at
const QUICKEST = 2.7; // seconds, from the usual view of the palace
const LONGEST = 4.4;
const BEFORE_THE_GATE = 4.4; // this far from the wall it has to be in line with the gate
const LEVEL_AFTER = 1.257; // it comes down a little later than it turns, to pass over the mast of the barge
const USUAL_TILT = 0.72;
const RISEN_BY = 0.35;
const HURRY = 3.5;

// From further along the river than this, it goes down to the water and follows the river to the palace.
const FAR_ALONG = 5;
const RIVER = {
  d: 8.5, // from the camera to the water it looks at
  el: 0.17, // low, but just above the sails
  lift: 0.6,
  down: 2, // seconds to come down to it
  higher: 0.8, // and so much more for coming down from the sky
  slowest: 1.4, // seconds along it, and then so much more for every step of the way
  each: 0.05,
  shortest: 15, // from closer by, it comes down this far from the palace, so that there is some river to fly along
  stop: 7, // it turns off this far before the palace
  turning: 3.5, // seconds for the turn, the gate and the court
  wide: 17, // it swings out this wide, so that the whole gate comes into view first
  lined: 8, // and is in line with the gate from this far away
};

// `at` runs from 0 on the Nile to 1 at the wall, and `goal` is where it is going.
export const flight = { at: 0, goal: 0 };
const stand = { d: 2.5, lift: 0.6 };

// Inside the gate it can turn left and walk through the door to the scribe: `at` is 0 facing the wall and 1 in front of the
// scrolls. It waits at the wall until the room is `ready` to be seen.
export const turn = { at: 0, goal: 0, ready: false };
const WALKING = 3.6; // seconds to walk in
const WALKING_OUT = 2.6;
export const INSIDE = 0.56; // from here on the door fills the screen, and only the room is in view
const TURNED = 0.36; // it faces the door by now
const STOPS = 0.74; // the court's own camera stops a step inside the door, and the room's goes on to the scrolls
const STEP_IN = 0.4;
const THE_SCRIBE = 0.7; // so far from where it stops
const LOOKS_DOWN = 0.17; // at the scribe on the floor
const TURNS_FROM = 0.88; // it begins to turn when this much of the flight is done, and is through the gate
const TURNED_BACK = 0.1; // on the way out it has to face the wall again before it leaves
const EYES = 0.47; // how high you are on the way in
let seconds = QUICKEST;
let alongRiver = false;
let down = RIVER.down;
let speed = 1;
let landed = [];

const smooth = (value) => value * value * (3 - 2 * value);
// The other way round: where `smooth` gets to this value.
const unsmooth = (value) => 0.5 - Math.sin(Math.asin(1 - 2 * value) / 3);

export const inTheAir = () => flight.at !== flight.goal || (atTheWall() && turn.at !== turn.goal);
export const throughTheDoor = () => turn.at >= INSIDE;
// How much of the way from the door to the scrolls is behind it.
export const towardsTheScrolls = () => clamp((turn.at - INSIDE) / (1 - INSIDE), 0, 1);
export const withTheScribe = () => atTheWall() && turn.goal === 1;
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
  alongRiver = goal === 1 && away > FAR_ALONG;
  const high = Math.max(0, Math.log(from.d / 38));
  down = RIVER.down + high * RIVER.higher;
  seconds = alongRiver
    ? down + RIVER.slowest + Math.max(away, RIVER.shortest) * RIVER.each + RIVER.turning / 2
    : Math.min(LONGEST, QUICKEST + away * 0.018 + high * 0.7);
}

// Goes to the wall (1) or back to the Nile (0). Finishes when it is there, or has been sent the other way. With `toTheScribe`,
// it turns left once it is in the court.
export function flyTo(goal, from, toTheScribe = false) {
  turn.goal = goal && toTheScribe ? 1 : 0;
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
    turn.at = turn.goal;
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
    if (flight.goal || turn.at < TURNED_BACK) {
      flight.at = clamp(flight.at + (flight.goal ? step : -step), 0, 1);
    }
    if (turn.goal ? turn.ready && flight.at > TURNS_FROM : turn.at) {
      turn.at = clamp(turn.at + (turn.goal ? 1 / WALKING : -1 / WALKING_OUT) * passed * speed, 0, 1);
    }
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
  const start = palace + side * Math.max(RIVER.shortest, Math.abs(home.x - palace));
  return alongTheRiver(lerp(start, palace + side * RIVER.stop, gone), side, RIVER, home.az);
}

// How much of the flight, from 0 to 1, is low over the river at this moment.
export function nearTheWater() {
  return alongRiver && flight.at ? part(0, down, flight.at * seconds) : 0;
}

// How wide the camera sees, from 0 as on the map to 1 as over the river. It narrows again for the gate.
export const riverLens = () =>
  nearTheWater() * (1 - part(seconds - RIVER.turning, seconds - 1, flight.at * seconds));

// Sets `view` to where the camera is on its way between `home` and the court, and says how high above the ground it looks.
export function viewFromFlight(view, home) {
  const lift = viewToWall(view, home);
  return turn.at ? turnToTheScribe(view, lift, turn.at) : lift;
}

// Walks in a bow to the left and through the door, from wherever it is on its way to the wall.
function turnToTheScribe(view, lift, at) {
  const turned = part(0, TURNED, at);
  const gone = part(0, STOPS, at);
  const flat = Math.cos(view.el) * view.d;
  const from = {
    x: -view.x + Math.sin(view.az) * flat,
    z: riverZ(view.x) * 0.6 + view.z + Math.cos(view.az) * flat,
  };
  const to = {
    x: COURT_WALL.x + SCRIBES_DOOR.face - STEP_IN,
    z: PALACE_SPOT.z + SCRIBES_SIDE.middle,
  };
  const corner = { x: COURT_WALL.x, z: to.z };
  const bend = (key) => lerp(lerp(from[key], corner[key], gone), lerp(corner[key], to[key], gone), gone);
  // It keeps the scribe in the middle of the door all the way in.
  const facing = Math.atan2(bend("x") - to.x + THE_SCRIBE, bend("z") - to.z);
  view.az = lerp(view.az, Math.round(view.az / TAU) * TAU + facing, turned);
  view.el = lerp(view.el, LOOKS_DOWN, gone);
  view.d = lerp(view.d, 1, turned);
  view.x = Math.sin(view.az) * view.d - bend("x");
  view.z = bend("z") - Math.cos(view.az) * view.d - riverZ(view.x) * 0.6;
  return lerp(lift, EYES, turned) - Math.sin(view.el) * view.d;
}

function viewToWall(view, home) {
  if (!alongRiver) {
    return approach(view, home, 0, flight.at);
  }
  const now = flight.at * seconds;
  const low = nearTheWater();
  const river = overTheRiver(home, part(down * 0.35, seconds - RIVER.turning * 0.6, now));
  const turning = part(seconds - RIVER.turning - 0.5, seconds - RIVER.turning * 0.5, now);
  river.d = lerp(river.d, RIVER.wide, turning);
  const between = mixViews(home, river, low);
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
