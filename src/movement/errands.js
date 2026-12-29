// Somebody who goes about a piece of work step by step: walks somewhere, does something there, and walks on. What they
// carry goes with them, and they turn round before your eyes.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { at } from "./bank-work.js";
import { turnBetween } from "./noticing.js";
import { drawAtWork, drawWalking } from "./river-people.js";

export const PACE = 0.52;
const TURNS_IN = 0.4; // seconds
const HANDS = { out: 0.2, up: 0.37 }; // where hands hold something in front of somebody, on the map

const smooth = (share) => share * share * (3 - 2 * share);
const apart = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);

// A step is { to } for a walk, or { does, lasts, faces } for work in one place, with `faces` as [along, away] from the
// person. `carries` is a list of [thing, turn, lift, size], or the name of one thing. Gives every step its beginning and its end.
export function errand(start, steps) {
  let [here, begins, facing] = [start, 0, null];
  const planned = steps.map((step) => {
    const lasts = step.to ? apart(here, step.to) / PACE : step.lasts;
    const faces = step.to ? [step.to[0] - here[0], step.to[1] - here[1]] : (step.faces ?? facing);
    const whole = { ...step, from: here, begins, ends: begins + lasts, faces, faced: facing ?? faces };
    here = step.to ?? here;
    begins += lasts;
    facing = faces;
    return whole;
  });
  return {
    steps: planned,
    lasts: begins,
    named: Object.fromEntries(planned.map((step) => [step.name, step])),
  };
}

const angle = (place, [along, away]) => Math.atan2(along, place.side * away);

// Where somebody's hands are: on the map, and how high.
export function handsAt(place, spot, faces) {
  const [x, z] = at(place, ...spot);
  const turn = Array.isArray(faces) ? angle(place, faces) : faces;
  return {
    x: x + Math.sin(turn) * HANDS.out,
    y: groundHeight(x, z) + HANDS.up,
    z: z + Math.cos(turn) * HANDS.out,
    turn,
  };
}

export const onGround = (place, along, away, lift = 0.02) => {
  const [x, z] = at(place, along, away);
  return { x, y: groundHeight(x, z) + lift, z, turn: 0 };
};

// A thing on its way from one place to another, in a low curve.
export function moves(thing, from, to, share, size = 1, curve = 0) {
  const now = smooth(clamp(share, 0, 1));
  const mix = (key) => from[key] + (to[key] - from[key]) * now;
  putThing(
    thing,
    mix("x"),
    mix("y") + Math.sin(now * Math.PI) * curve,
    mix("z"),
    turnBetween(from.turn, to.turn, now),
    size,
  );
}

// Draws them at this moment, with what they carry, and says where they are in their work.
export function drawErrand(place, { steps }, seconds, number, more = {}) {
  const step = steps.find((one) => seconds < one.ends) ?? steps.at(-1);
  const since = clamp(seconds - step.begins, 0, step.ends - step.begins);
  const share = step.ends > step.begins ? since / (step.ends - step.begins) : 1;
  const turn = turnBetween(
    angle(place, step.faced),
    angle(place, step.faces),
    smooth(clamp(since / TURNS_IN, 0, 1)),
  );
  const spot = step.to
    ? [step.from[0] + (step.to[0] - step.from[0]) * share, step.from[1] + (step.to[1] - step.from[1]) * share]
    : step.from;
  const [x, z] = at(place, ...spot);
  if (step.to) {
    const load = step.carries ? "inHands" : step.load;
    drawWalking(x, z, turn, apart(step.from, step.to) * share, number, { ...more, load, group: number });
  } else {
    const beat = step.beat ? step.beat(share) : share * 100;
    drawAtWork(x, z, turn, step.does, number, beat, { eases: true, still: true, ...more });
  }
  const hands = handsAt(place, spot, turn);
  for (const [thing, turned = 0, lift = 0, size = 1] of step.carries ?? []) {
    putThing(thing, hands.x, hands.y + lift, hands.z, hands.turn + turned, size);
  }
  return { step, share, spot, turn, hands };
}
