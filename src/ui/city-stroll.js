// Going through a city yourself. The city is the menu: you move through it with a finger, the mouse or the arrow keys, tap a place
// to stop there, and its sign lights up while you're near it. From higher up you see more of the town, and more signs.
// city-view.js says when, and moves the camera.
import { byId } from "../lib/dom.js";
import { clamp, lerp } from "../lib/maths.js";
import { panView, turnView, viewGoal } from "../movement/camera.js";
import { groundAt } from "../movement/picking.js";
import { carry, holdsSomething, isMovingGardens, letGo, pickUp, pointAt } from "./move-gardens.js";

const NEAREST = 3.4; // how far off the camera is when it's down between the houses
const LOW = 0.42;
const HIGH = 0.62;
const TURNS = 0.85; // how far you can look to each side, so that no wall comes between you and the town
const WALKS = 430; // points of the screen in a second, with the arrow keys
const A_TAP = 7;
const AT_THE_PLACE = 1.7; // houses
const BESIDE_YOU = 2.7;
const ONLY_NEAR = 7; // from higher up than this, places further away have their signs too

const KEYS = {
  arrowup: [0, 1],
  w: [0, 1],
  arrowdown: [0, -1],
  s: [0, -1],
  arrowleft: [1, 0],
  a: [1, 0],
  arrowright: [-1, 0],
  d: [-1, 0],
};

/** How near a place has to be, in houses, for its sign to be there when the camera is `far` away. */
export const signReach = (far) => BESIDE_YOU + Math.max(0, far - ONLY_NEAR) * 2.4;

/** Keeps a spot, in the plan of the town, inside `bounds` ({ u0, v0, u1, v1 }) and out of `block`, by the shortest way. */
export function keepInTown([u, v], bounds, block) {
  const spot = [clamp(u, bounds.u0, bounds.u1), clamp(v, bounds.v0, bounds.v1)];
  if (!block || spot[0] <= block.u0 || spot[0] >= block.u1 || spot[1] <= block.v0) {
    return spot;
  }
  const [left, right, front] = [spot[0] - block.u0, block.u1 - spot[0], spot[1] - block.v0];
  if (front <= left && front <= right) {
    return [spot[0], block.v0];
  }
  return [left < right ? block.u0 : block.u1, spot[1]];
}

/** The place nearest to a spot, if it's close enough to be meant. `places` are [{ at, u, v }]. */
export function placeAt([u, v], places, within = AT_THE_PLACE) {
  const near = places
    .map((place) => ({ place, away: Math.hypot(place.u - u, place.v - v) }))
    .sort((one, other) => one.away - other.away)[0];
  return near && near.away < within ? near.place : null;
}

let walk; // { plan, bounds, block, furthest, places, stopAt, glideTo, moved } while you choose where to go
const held = new Set();
const fingers = new Map();
let pressed = null;
let turnedFrom = null;
let carrier; // the finger that holds a tree or a flower bed
let gap = 0;

const spotOf = ({ x, z }) => walk.plan.toPlan(x, z);

function stayInTown() {
  const spot = walk.inTown(viewGoal);
  viewGoal.x = spot.x;
  viewGoal.z = spot.z;
  viewGoal.az = clamp(viewGoal.az, walk.facing - TURNS, walk.facing + TURNS);
}

function comeCloser(factor) {
  walk.moved();
  viewGoal.d = clamp(viewGoal.d * factor, NEAREST * walk.scale, walk.furthest);
  const share = clamp((viewGoal.d / walk.scale - NEAREST) / 6, 0, 1);
  viewGoal.el = lerp(LOW, HIGH, share);
  stayInTown();
}

function move(right, down) {
  walk.moved();
  panView(right, down);
  stayInTown();
}

function down(event) {
  if (event.button === 2 || event.button === 1 || event.altKey) {
    turnedFrom = { id: event.pointerId, x: event.clientX };
    return;
  }
  if (holdsSomething()) {
    return;
  }
  if (!fingers.size && pickUp(event.clientX, event.clientY)) {
    carrier = event.pointerId;
    return;
  }
  fingers.set(event.pointerId, [event.clientX, event.clientY]);
  gap = 0;
  pressed = fingers.size === 1 ? { x: event.clientX, y: event.clientY, far: false } : null;
}

function drag(event) {
  if (turnedFrom?.id === event.pointerId) {
    walk.moved();
    turnView(-(event.clientX - turnedFrom.x) * 0.005);
    turnedFrom.x = event.clientX;
    stayInTown();
    return;
  }
  if (holdsSomething()) {
    if (event.pointerId === carrier) {
      carry(event.clientX, event.clientY);
    }
    return;
  }
  const last = fingers.get(event.pointerId);
  if (!last) {
    if (event.pointerType === "mouse") {
      pointAt(event.clientX, event.clientY);
    }
    return;
  }
  const now = [event.clientX, event.clientY];
  fingers.set(event.pointerId, now);
  if (fingers.size === 2) {
    const [one, other] = [...fingers.values()];
    const apart = Math.hypot(one[0] - other[0], one[1] - other[1]);
    if (gap && apart) {
      comeCloser(gap / apart);
    }
    gap = apart;
    return;
  }
  if (pressed) {
    pressed.far ||= Math.hypot(now[0] - pressed.x, now[1] - pressed.y) > A_TAP;
    if (pressed.far) {
      move(now[0] - last[0], now[1] - last[1]);
    }
  }
}

function up(event) {
  if (holdsSomething()) {
    if (event.pointerId === carrier) {
      letGo(event.type === "pointerup");
    }
    return;
  }
  turnedFrom = turnedFrom?.id === event.pointerId ? null : turnedFrom;
  fingers.delete(event.pointerId);
  gap = 0;
  if (pressed && !pressed.far && !isMovingGardens() && event.type === "pointerup") {
    const ground = groundAt(event.clientX, event.clientY);
    if (ground) {
      const spot = spotOf(ground);
      const place = placeAt(spot, walk.places);
      walk.moved();
      if (place) {
        walk.stopAt(place.at);
      } else {
        walk.glideTo(spot);
      }
    }
  }
  pressed = null;
}

const LISTENS = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: up };

// Before the map gets to hear of it, because on the map the same movements mean something else.
function hear(event) {
  if (!walk || event.target !== byId("c")) {
    return;
  }
  event.stopImmediatePropagation();
  if (event.type === "wheel") {
    event.preventDefault();
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) {
      move(-(event.deltaX || event.deltaY), 0);
    } else {
      comeCloser(Math.exp(event.deltaY * 0.0011));
    }
    return;
  }
  if (event.type === "pointerdown") {
    byId("c").setPointerCapture(event.pointerId);
  }
  LISTENS[event.type](event);
}

function key(event) {
  const name = event.key.toLowerCase();
  if (!walk || !KEYS[name] || event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  event.stopImmediatePropagation();
  event.preventDefault();
  if (event.type === "keydown") {
    held.add(name);
  }
}

let listening = false;
function listen() {
  if (listening) {
    return;
  }
  listening = true;
  for (const type of [...Object.keys(LISTENS), "wheel"]) {
    addEventListener(type, hear, { capture: true, passive: false });
  }
  addEventListener("keydown", key, true);
  addEventListener("keyup", (event) => held.delete(event.key.toLowerCase()), true);
  addEventListener("blur", () => held.clear());
}

export function startStroll(how) {
  listen();
  walk = how;
}

export function endStroll() {
  walk = undefined;
  held.clear();
  fingers.clear();
  pressed = turnedFrom = null;
}

/** With every picture: whoever holds an arrow key walks on. */
export function strollOn(seconds) {
  if (!walk || !held.size) {
    return;
  }
  const [right, ahead] = [...held].reduce(([x, y], name) => [x + KEYS[name][0], y + KEYS[name][1]], [0, 0]);
  if (right || ahead) {
    move(right * WALKS * seconds, ahead * WALKS * seconds);
  }
}
