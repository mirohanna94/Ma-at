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
const HANDS = { out: 0.2, up: 0.37, child: 0.27 }; // where hands hold something in front of somebody, on the map

const smooth = (share) => share * share * (3 - 2 * share);
const apart = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);

const listOf = (one) => (one === undefined ? [] : Array.isArray(one) ? one : [one]);
const WHEN = { stoop: { takes: [0.5, 1], puts: [0, 0.5] } }; // the part of a movement in which the thing is on its way

// A step is { to } for a walk, or { does, lasts, faces } for work in one place, with `faces` as [along, away] from the
// person. With `until` it ends at that moment. `takes` picks something up and `puts` puts it down:
// { thing, from or to, size, turned, lift, across, over }. In between they carry it, unless a step has `busy` because their hands are
// needed. Work that `loops` goes on for as long as it lasts, by the `clock` given to drawErrand. `carries` is a list of [thing, turn, lift, size, across]. Gives every step its beginning and its end.
export function errand(start, steps, begin = 0) {
  let [here, begins, facing, holds] = [start, begin, null, []];
  const planned = steps.map((step) => {
    const far = step.to ? apart(here, step.to) : 0;
    const lasts = step.until !== undefined ? step.until - begins : step.to ? far / PACE : step.lasts;
    const faces =
      step.to && far > 0.01 ? [step.to[0] - here[0], step.to[1] - here[1]] : (step.faces ?? facing);
    const [takes, puts] = [listOf(step.takes), listOf(step.puts)];
    holds = holds.filter(([thing]) => !puts.some((put) => put.thing === thing));
    const carries = [...(step.carries ?? []), ...(step.busy ? [] : holds)];
    const whole = {
      ...step,
      ...{ takes, puts, carries, from: here, begins, ends: begins + Math.max(0, lasts), faces },
      faced: facing ?? faces,
    };
    holds = [
      ...holds,
      ...takes.map(({ thing, turned, lift, size, across }) => [thing, turned, lift, size, across]),
    ];
    here = step.to ?? here;
    begins = whole.ends;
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
export function handsAt(place, spot, faces, child = false) {
  const [x, z] = at(place, ...spot);
  const turn = Array.isArray(faces) ? angle(place, faces) : faces;
  return {
    x: x + Math.sin(turn) * HANDS.out,
    y: groundHeight(x, z) + (child ? HANDS.child : HANDS.up),
    z: z + Math.cos(turn) * HANDS.out,
    turn,
  };
}

export const onGround = (place, along, away, lift = 0.02) => {
  const [x, z] = at(place, along, away);
  return { x, y: groundHeight(x, z) + lift, z, turn: 0 };
};

// A place on the ground as [along, away, lift, more], where more can hold a turn, a tilt, a lean and a size.
const whereIs = (place, spot) =>
  typeof spot === "function"
    ? spot(place)
    : { ...onGround(place, spot[0], spot[1], spot[2]), ...(spot[3] ?? {}) };

const sizeOf = (size) => (typeof size === "number" ? [size, size, size] : size);

// A thing on its way from one place to another, in a low curve.
export function moves(thing, from, to, share, size = 1, curve = 0) {
  const now = smooth(clamp(share, 0, 1));
  const mix = (key, none) => (from[key] ?? none) + ((to[key] ?? none) - (from[key] ?? none)) * now;
  const [first, last] = [sizeOf(from.size ?? size), sizeOf(to.size ?? size)];
  putThing(
    thing,
    mix("x"),
    mix("y") + Math.sin(now * Math.PI) * curve,
    mix("z"),
    turnBetween(from.turn, to.turn, now),
    first.map((one, i) => one + (last[i] - one) * now),
    mix("tilt", 0),
    mix("lean", 0),
  );
}

// Draws them at this moment, with what they carry, and says where they are in their work.
export function drawErrand(place, { steps }, seconds, number, more = {}) {
  const step = steps.find((one) => seconds < one.ends) ?? steps.at(-1);
  const { child, clock = seconds } = more;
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
    const load = step.load ?? (step.carries.length ? "inHands" : undefined);
    drawWalking(x, z, turn, apart(step.from, step.to) * share, number, { ...more, load, group: number });
  } else {
    const beat = step.loops ? clock : step.beat ? step.beat(share) : share * 100;
    drawAtWork(x, z, turn, step.does, number, beat, { eases: true, still: true, ...more });
  }
  const hands = handsAt(place, spot, turn, child);
  const held = ({ turned = 0, lift = 0, size = 1, across = 0 }) => ({
    x: hands.x + Math.cos(hands.turn) * across,
    y: hands.y + lift,
    z: hands.z - Math.sin(hands.turn) * across,
    turn: hands.turn + turned,
    size,
  });
  for (const [thing, turned, lift, size, across] of step.carries) {
    const { x, y, z, turn: facing, size: big } = held({ turned, lift, size, across });
    putThing(thing, x, y, z, facing, big);
  }
  const onItsWay = (one, which) => {
    const [first, last] = one.over ?? WHEN[step.does]?.[which] ?? [0, 1];
    return clamp((share - first) / (last - first), 0, 1);
  };
  for (const one of step.takes) {
    const from = { size: one.size, ...whereIs(place, one.from) };
    moves(one.thing, from, held(one), onItsWay(one, "takes"), 1, one.curve);
  }
  for (const one of step.puts) {
    if (one.to) {
      moves(
        one.thing,
        held(one),
        { size: one.size, ...whereIs(place, one.to) },
        onItsWay(one, "puts"),
        1,
        one.curve,
      );
    }
  }
  return { step, share, spot, turn, hands };
}
