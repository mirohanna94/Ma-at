// Walking the palace. From the wall of the court the camera turns to the right, rises and goes over to the rooms, and looks down
// on them. From there it goes down into the one you choose, until its painting fills the screen. It can rise straight from the
// Nile as well, and go back there. Like the flight to the court it has no cut.
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { FLOOR, PAINTING, PALACE_SPOT, ROOMS, ROOMS_SIDE } from "../map/palace-spot.js";
import { MAP_LENS, part, turnedLike } from "./river-camera.js";

export const SEEN = Math.tan((MAP_LENS * Math.PI) / 360) * 2; // how much of the world is seen, for each step away from it
const RIGHT = -Math.PI / 2;
const RISING = 3.4; // seconds
const GOING_IN = 2; // from as high as on a computer, and longer on a phone, which starts from higher up
const USUALLY_HIGH = 11.8;
const HURRY = 3.5;
const ROUND_THE_ROOMS = 1.14; // how much more than the rooms can be seen, from side to side
const TILT = 1.02;

// `at` runs from 0 to 1, and `goal` is where it is going.
export const rise = { at: 0, goal: 0 };
export const visit = { at: 0, goal: 0, place: null };
let speed = 1;
let high = USUALLY_HIGH;
let landed = [];

export const overThePalace = () => rise.goal === 1;
export const palaceMoving = () => rise.at !== rise.goal || visit.at !== visit.goal;
export const awayInPalace = () => rise.at > 0 || rise.goal > 0;

const arrive = () => landed.splice(0).forEach((done) => done());

function setOff() {
  speed = 1;
  arrive(); // whoever was waiting for the last flight hears that it's over
  if (window.__fast || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    rise.at = rise.goal;
    visit.at = visit.goal;
  }
  return palaceMoving() ? new Promise((done) => landed.push(done)) : Promise.resolve();
}

export function riseOver() {
  rise.goal = 1;
  return setOff();
}

// Back to the wall or to the Nile, whichever of them it would be at now.
export function comeDown() {
  rise.goal = visit.goal = 0;
  return setOff();
}

// `painting` is how large the painting is on the wall, `from` is where along it the page begins. With `atTheDoor` you stop
// before going in, because somebody has to let you in first.
export function goInside(place, painting, from = 0, atTheDoor = false) {
  Object.assign(visit, { place, painting, from, atTheDoor, goal: 1 });
  return setOff();
}

export function comeOutside() {
  visit.goal = 0;
  return setOff();
}

export function hurryPalace() {
  speed = HURRY;
}

export function advancePalace(passed) {
  if (palaceMoving()) {
    const way = (flight, seconds) =>
      clamp(flight.at + (Math.sign(flight.goal - flight.at) * passed * speed) / seconds, 0, 1);
    rise.at = way(rise, RISING);
    visit.at = way(visit, GOING_IN * Math.max(1, high / USUALLY_HIGH) ** 0.5);
    if (!palaceMoving()) {
      arrive();
    }
  }
  return rise.at > 0;
}

// Where the camera is and which way it looks. Views on the map say what is looked at, and how far away it is.
function eyeOf(view, lift) {
  const flat = Math.cos(view.el) * view.d;
  return {
    x: -view.x + Math.sin(view.az) * flat,
    y: lift + Math.sin(view.el) * view.d,
    z: riverZ(view.x) * 0.6 + view.z + Math.cos(view.az) * flat,
    az: view.az,
    el: view.el,
    d: view.d,
  };
}

function lookFrom(eye, view) {
  const flat = Math.cos(eye.el) * eye.d;
  view.x = Math.sin(eye.az) * flat - eye.x;
  view.z = eye.z - Math.cos(eye.az) * flat - riverZ(view.x) * 0.6;
  Object.assign(view, { az: eye.az, el: eye.el, d: eye.d });
  return eye.y - Math.sin(eye.el) * eye.d;
}

const placed = (x, y, z, el, d) => ({
  x: -PALACE_SPOT.x + x - Math.cos(el) * d,
  y: FLOOR + y + Math.sin(el) * d,
  z: PALACE_SPOT.z + z,
  az: RIGHT,
  el,
  d,
});

// High enough to see all of the rooms. A wide screen sees a piece of the court as well, and a tall one the whole of it.
export function aboveTheRooms(aspect) {
  const { near, far, from, to } = ROOMS_SIDE;
  const across = ((to - from) * ROUND_THE_ROOMS) / (SEEN * aspect);
  const along = (far - near + 2.2) / SEEN;
  const d = Math.max(across, along);
  const middle = lerp((near + far) / 2, 2.2, clamp((d - along) / 9, 0, 1));
  return placed(middle - 0.25, 0.2, (from + to) / 2, TILT, d);
}

// Straight in front of the painting, so close that it fills the screen, in just the piece that the page is going to show.
function beforeThePainting(aspect) {
  const { wall, left, right } = ROOMS[visit.place];
  const { height, foot } = PAINTING;
  const { whole, wide } = visit.painting ?? { whole: PAINTING.widest, wide: PAINTING.widest };
  const seen = Math.min(height, whole / aspect, wide / aspect);
  const y = foot + height - (height - seen) * 0.4 - seen / 2;
  const across = Math.min(visit.from * Math.max(0, whole - seen * aspect), wide - seen * aspect);
  const z = (left + right) / 2 - wide / 2 + across + (seen * aspect) / 2;
  const d = seen / SEEN;
  return visit.atTheDoor ? placed(wall, y, z, 0.6, d * 2) : placed(wall, y, z, 0, d);
}

function between(from, to, amounts) {
  const mixed = {};
  for (const key in from) {
    mixed[key] = lerp(from[key], to[key], amounts[key] ?? amounts.x);
  }
  mixed.d = Math.exp(lerp(Math.log(from.d), Math.log(to.d), amounts.x));
  return mixed;
}

// Changes `view` from where it would be, at the wall or over the Nile, to where it is. Gives back how high it looks.
export function viewInPalace(view, lift, aspect) {
  if (!rise.at) {
    return lift;
  }
  const home = eyeOf(view, lift);
  const above = aboveTheRooms(aspect);
  above.az = turnedLike(RIGHT, home.az);
  high = above.d;
  // At the wall it turns first and is high above the court before it leaves it. From the Nile it does everything at once.
  const low = 1 - clamp((home.y - 2) / 6, 0, 1);
  const over = part(0.3 * low, 1, rise.at);
  let eye = between(home, above, {
    x: over,
    z: over,
    y: part(0.12 * low, 1 - 0.05 * low, rise.at),
    az: part(0, 1 - 0.42 * low, rise.at),
    el: part(0.1 * low, 1, rise.at),
  });
  if (visit.at && visit.place) {
    const inside = beforeThePainting(aspect);
    inside.az = eye.az;
    const wall = ROOMS[visit.place].wall - PALACE_SPOT.x;
    const middle = inside.y - Math.sin(inside.el) * inside.d;
    const { el } = eye;
    eye = between(eye, inside, {
      x: part(0, 0.88, visit.at),
      z: part(0, 0.8, visit.at),
      y: part(0, 1, visit.at),
    });
    // It keeps its eye on the painting all the way down, and comes in over the low front wall.
    const towards = Math.atan2(eye.y - middle, wall - eye.x);
    eye.el = lerp(el, towards, part(0, 0.4, visit.at));
  }
  return lookFrom(eye, view);
}

// Where a point in the palace is on the screen, in shares of its size. For the buttons over the rooms.
export function onScreen({ x, y, z }, aspect) {
  const eye = aboveTheRooms(aspect);
  const forward = x - PALACE_SPOT.x - eye.x;
  const down = eye.y - FLOOR - y;
  const away = forward * Math.cos(eye.el) + down * Math.sin(eye.el);
  const up = forward * Math.sin(eye.el) - down * Math.cos(eye.el);
  const right = PALACE_SPOT.z + z - eye.z;
  return [0.5 + right / (away * SEEN * aspect), 0.5 - up / (away * SEEN)];
}
