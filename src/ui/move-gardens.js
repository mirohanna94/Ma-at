// Moving the trees, bushes, pools and flower beds of a town by hand: drag one to pick it up and drop it, tap it to turn it.
// Everything grows by itself, so nobody has to. city-stroll.js passes on what the finger or the mouse does.
import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import { floorUnder } from "../art/city-floor.js";
import { drawGardens, grownCities } from "../art/great-city.js";
import { world } from "../art/stage.js";
import { byId, make } from "../lib/dom.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { groundWithout, isGrown, movableIn, whyNot } from "../map/moved-gardens.js";
import { riverZ } from "../map/geography.js";
import { flying, view } from "../movement/camera.js";
import { groundAt, screenAt } from "../movement/picking.js";
import { forgetMoves, movedIn, rememberMove } from "../rules/moved-gardens.js";
import { state } from "../rules/state.js";
import { MOVING } from "../text/moving-gardens.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";

const GOLD = "#f3c14b";
const RED = "#c2412d";
const LIFTED = 0.09;
const A_TAP = 7;
const FINGER = 14; // how far beside it a finger may land, on the screen
// How high and how wide they are, in houses.
const LOOKS = { sycamore: [1.2, 0.45], palm: [1.3, 0.3], bush: [0.18, 0.2], bed: [0.06, 0.42] };

let city; // the town whose gardens can be moved now
let visiting = false; // or else it is only looked at from close by, on the map
let isOn = false;
let hand; // { thing, ground, from, offset, start, moved, why } while something is held
let ring;
const withGardens = grownCities.filter(({ plan }) => plan.gardens.length);

const heightOf = ({ kind, one }) => LOOKS[kind][0] * one.size * HOUSE_SIZE;
const widthOf = ({ kind, one }) => LOOKS[kind][1] * one.size * HOUSE_SIZE;
const footOf = ({ one }) => ({ x: one.x, y: floorUnder(one.x, one.z), z: one.z });

function showRing(thing, colour) {
  if (!ring) {
    ring = new Mesh(
      new RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ transparent: true, opacity: 0.9, depthTest: false, side: DoubleSide }),
    );
    ring.renderOrder = 5;
    world.add(ring);
  }
  ring.visible = !!thing;
  if (thing) {
    const { x, y, z } = footOf(thing);
    ring.position.set(x, y + 0.015, z);
    ring.scale.setScalar(
      Math.max(0.14, thing.kind === "palm" || thing.kind === "sycamore" ? 0.16 : widthOf(thing) * 1.15),
    );
    ring.material.color.set(colour);
  }
}

// The one under the finger. Of two behind each other, the one that is hit best.
function thingAt(x, y) {
  let best;
  for (const thing of movableIn(city.plan)) {
    if (!isGrown(thing.one, city.size)) {
      continue;
    }
    const foot = footOf(thing);
    const [footX, footY] = screenAt(foot);
    const [, topY] = screenAt(foot, heightOf(thing));
    const [sideX, sideY] = screenAt({ ...foot, x: foot.x + widthOf(thing) });
    const wide = Math.hypot(sideX - footX, sideY - footY);
    const down = Math.max(0, topY - y, y - footY);
    const off = Math.hypot(x - footX, down) / (wide + FINGER);
    if (off < 1 && (!best || off < best.off)) {
      best = { thing, off, foot: [footX, footY] };
    }
  }
  return best;
}

function say(text) {
  byId("gardenhint").textContent = text;
}

/** Whether there was something under the finger to pick up. */
export function pickUp(x, y) {
  const found = isOn && thingAt(x, y);
  if (!found) {
    return false;
  }
  const { thing, foot } = found;
  const { one } = thing;
  hand = {
    thing,
    ground: groundWithout(city.plan, one),
    from: { x: one.x, z: one.z, turn: one.turn },
    offset: [foot[0] - x, foot[1] - y],
    start: [x, y],
    moved: false,
  };
  showRing(thing, GOLD);
  return true;
}

function weigh() {
  const { thing, ground } = hand;
  hand.why = whyNot(city.plan, thing, city.size, ground);
  showRing(thing, hand.why ? RED : GOLD);
  say(hand.why ? MOVING.why[hand.why] : MOVING.hint);
}

export function carry(x, y) {
  const { start, offset, thing } = hand;
  hand.moved ||= Math.hypot(x - start[0], y - start[1]) > A_TAP;
  const spot = hand.moved && groundAt(x + offset[0], y + offset[1]);
  if (spot) {
    Object.assign(thing.one, { x: spot.x, z: spot.z, lift: LIFTED });
    weigh();
    drawGardens();
  }
}

// During a visit the game is saved when the visit is over.
function keep() {
  if (!visiting) {
    saveGame();
  }
}

/** Lets go of it. It goes back if it can't stand there, or if `keeps` is false. */
export function letGo(keeps) {
  const { thing, from, moved } = hand;
  const { one, key, kind } = thing;
  if (keeps && !moved) {
    one.turn += kind === "bed" ? Math.PI / 2 : Math.PI / 4;
    weigh();
  }
  delete one.lift;
  if (keeps && !hand.why) {
    rememberMove(city.plan.index, key, city.plan.toPlan(one.x, one.z), one.turn % (Math.PI * 2));
  } else {
    Object.assign(one, from);
  }
  hand = undefined;
  keep();
  showRing(null);
  drawGardens();
  byId("gardensback").hidden = !movedIn(city.plan.index);
}

/** The mouse goes over the town with nothing in hand. */
export function pointAt(x, y) {
  const found = isOn && thingAt(x, y);
  showRing(found?.thing, GOLD);
  document.body.classList.toggle("overgarden", !!found);
}

export const isMovingGardens = () => isOn;
export const holdsSomething = () => !!hand;

function turnOn(on) {
  if (hand) {
    letGo(false);
  }
  isOn = on;
  document.body.classList.toggle("gardening", on);
  document.body.classList.remove("overgarden");
  byId("gardenmove").textContent = on ? MOVING.done : MOVING.begin;
  byId("gardenhint").hidden = !on;
  byId("gardensback").hidden = !on || !movedIn(city.plan.index);
  say(MOVING.hint);
  if (ring) {
    ring.visible = false;
  }
}

function putUp(where, begin) {
  city = where;
  if (!byId("gardening")) {
    const button = (id, text, press) => {
      const made = make("button", "wall", text);
      Object.assign(made, { id, type: "button", onclick: press });
      return made;
    };
    const bar = make("div");
    bar.id = "gardening";
    const hint = make("div", "wall");
    hint.id = "gardenhint";
    hint.setAttribute("role", "status");
    bar.append(
      hint,
      button("gardensback", MOVING.back, () => {
        forgetMoves(city.plan.index);
        byId("gardensback").hidden = true;
        keep();
      }),
      button("gardenmove", MOVING.begin, () => {
        turnOn(!isOn);
        if (isOn) {
          byId("gardening").begin?.();
        }
      }),
    );
    document.body.append(bar);
  }
  const bar = byId("gardening");
  bar.begin = begin;
  bar.hidden = false;
  bar.style.bottom = visiting ? "" : byId("foot").offsetHeight + 12 + "px";
  turnOn(false);
}

/** Puts the button up in a town that the pharaoh visits. `begin` is called as soon as somebody starts. */
export function offerGardens(where, begin) {
  visiting = true;
  putUp(where, begin);
}

const CLOSE = 15; // how near the camera has to be
const BESIDE = 7;
const isNear = ({ plan, size }) =>
  size > 0 &&
  view.d < CLOSE &&
  Math.hypot(view.x - plan.middle.x, riverZ(view.x) * 0.6 + view.z - plan.middle.z) < BESIDE;

/** With every picture: on the map the button is there for as long as you look at a town from close by. */
export function offerGardensNearby() {
  if (visiting) {
    return;
  }
  const near =
    !busy && !flying() && state.cities && !state.opening
      ? withGardens.find((one) => !state.cities[one.plan.index].dead && isNear(one))
      : undefined;
  if (near !== city) {
    stopGardening();
    if (near) {
      putUp(near);
    }
  }
}

export function stopGardening() {
  if (city) {
    turnOn(false);
    byId("gardening").hidden = true;
    city = undefined;
  }
  visiting = false;
}
