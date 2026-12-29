// Walking the palace, in two steps. From the wall of the court the camera turns to the right and stands still, looking between
// the columns into the garden court. Then it rises and goes over, with the garden in view all the way, and looks down on the
// rooms. From there it goes down into the one you choose, until its painting fills the screen. It can rise straight from the
// Nile as well, and go back there. Like the flight to the court it has no cut.
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { FLOOR, GARDEN_MIDDLE, GATE, PAINTING, PALACE_SPOT, ROOMS, ROOMS_SIDE } from "../map/palace-spot.js";
import { MAP_LENS, part, turnedLike } from "./river-camera.js";

const RIGHT = -Math.PI / 2;
const TURNING = 2.2; // seconds, to turn from the wall to the garden
const LOOKING = 1.6; // it stands there for so long
const RISING = 3.4; // from there up to the view of the rooms, or all the way from the Nile
const TURNED = 0.4; // how much of the flight is behind it when it faces the garden
const GOING_IN = 2; // from as high as on a computer, and longer on a phone, which starts from higher up
const USUALLY_HIGH = 11.8;
const HURRY = 3.5;
const ROUND_THE_ROOMS = 1.08; // how much more than the palace can be seen, from side to side
const TILT = 1.02;
const IN_A_ROOM = 42; // a wider view there, because the rooms are small
const seenBy = (lens) => Math.tan((lens * Math.PI) / 360) * 2;

// Where you stand to look into the garden: how far from the middle of the court, and how wide you see. A narrow screen has
// to stand further back.
const GARDEN_VIEW = {
  wide: { x: -0.3, y: 0.56, lens: 38 },
  tall: { x: -1.35, y: 0.6, lens: 46 },
};
const LOOKED_AT = { x: 3.5, y: 0.42 }; // the garden, just over the pool

export const SEEN = seenBy(MAP_LENS); // how much of the world is seen, for each step away from it
export const SEEN_INSIDE = seenBy(IN_A_ROOM);

// `at` runs from 0 to 1, and `goal` is where it is going.
export const rise = { at: 0, goal: 0 };
export const visit = { at: 0, goal: 0, place: null };
let speed = 1;
let high = USUALLY_HIGH;
let low = 0; // 1 if it begins at the wall of the court, and 0 on the Nile
let looked = 0; // how long it has stood before the garden
let lens = MAP_LENS;
let landed = [];

export const overThePalace = () => rise.goal === 1;
export const palaceMoving = () => rise.at !== rise.goal || visit.at !== visit.goal;
export const palaceLens = () => lens;
export const awayInPalace = () => rise.at > 0 || rise.goal > 0;

// How far the stones with the names have risen: only near the top, and not while you go into a room.
export const signsUp = () => part(0.78, 1, rise.at) * part(0.3, 0, visit.at);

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
  looked = 0;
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
    const turning = rise.at < TURNED || (rise.at === TURNED && rise.goal === 0);
    const share = turning ? TURNED : 1 - TURNED;
    const before = rise.at;
    rise.at = way(rise, lerp(RISING, (turning ? TURNING : RISING) / share, low));
    if (low && rise.goal && before <= TURNED && rise.at >= TURNED && looked < LOOKING) {
      rise.at = TURNED;
      looked += passed * speed;
    }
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
  const { near, far, from } = ROOMS_SIDE;
  const to = GATE.depth / 2; // the court is in the picture too
  const across = ((to - from) * ROUND_THE_ROOMS) / (SEEN * aspect);
  const along = (far - near + 1.9) / SEEN;
  const d = Math.max(across, along);
  const middle = lerp((near + far) / 2, 2.2, clamp((d - along) / 9, 0, 1));
  const lookX = middle - 0.2;
  return { ...placed(lookX, 0.2, (from + to) / 2, TILT, d), lookX, lookY: 0.2 };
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
  const d = seen / SEEN_INSIDE;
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

// Standing in the court, facing the garden.
export function beforeTheGarden(aspect) {
  const narrow = part(1.3, 0.7, aspect);
  const mix = (key) => lerp(GARDEN_VIEW.wide[key], GARDEN_VIEW.tall[key], narrow);
  const x = mix("x");
  const y = mix("y");
  const away = LOOKED_AT.x - x;
  const el = Math.atan2(y - LOOKED_AT.y, away);
  return { ...placed(LOOKED_AT.x, LOOKED_AT.y, GARDEN_MIDDLE, el, away / Math.cos(el)), lens: mix("lens") };
}

// From the wall: first the turn, and then up out of the court and over the columns.
function overTheCourt(home, above, aspect) {
  const garden = beforeTheGarden(aspect);
  garden.az = above.az;
  if (rise.at <= TURNED) {
    const at = rise.at / TURNED;
    return between(home, garden, {
      x: part(0.1, 1, at),
      z: part(0.05, 0.95, at),
      y: part(0, 1, at),
      az: part(0, 0.9, at),
      el: part(0.2, 1, at),
    });
  }
  const at = (rise.at - TURNED) / (1 - TURNED);
  const eye = between(garden, above, { x: part(0.16, 1, at), y: part(0, 0.96, at), z: part(0.2, 1, at) });
  const looking = part(0.1, 1, at);
  const toX = -PALACE_SPOT.x + lerp(LOOKED_AT.x, above.lookX, looking);
  eye.el = Math.atan2(eye.y - FLOOR - lerp(LOOKED_AT.y, above.lookY, looking), toX - eye.x);
  return eye;
}

// Changes `view` from where it would be, at the wall or over the Nile, to where it is. Gives back how high it looks.
export function viewInPalace(view, lift, aspect) {
  if (!rise.at) {
    lens = MAP_LENS;
    low = eyeOf(view, lift).y < 2 ? 1 : 0;
    return lift;
  }
  const home = { ...eyeOf(view, lift), lens: MAP_LENS };
  const above = { ...aboveTheRooms(aspect), lens: MAP_LENS };
  above.az = turnedLike(RIGHT, home.az);
  high = above.d;
  if (rise.at === 1) {
    low = home.y < 2 ? 1 : 0; // the way down can lead somewhere else than the way up
  }
  let eye;
  if (low) {
    eye = overTheCourt(home, above, aspect);
  } else {
    // The Nile is far away, and it does everything at once.
    const at = part(0, 1, rise.at);
    eye = between(home, above, { x: at, z: at, y: at, az: at, el: at });
  }
  if (visit.at && visit.place) {
    const inside = { ...beforeThePainting(aspect), lens: IN_A_ROOM };
    inside.az = eye.az;
    const back = ROOMS[visit.place].wall - PALACE_SPOT.x;
    const middle = inside.y - Math.sin(inside.el) * inside.d;
    const { el } = eye;
    eye = between(eye, inside, {
      x: part(0, 0.88, visit.at),
      z: part(0, 0.8, visit.at),
      y: part(0, 1, visit.at),
      lens: part(0.3, 1, visit.at),
    });
    // It keeps its eye on the painting all the way down.
    const towards = Math.atan2(eye.y - middle, back - eye.x);
    eye.el = lerp(el, towards, part(0, 0.4, visit.at));
  }
  lens = eye.lens;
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
