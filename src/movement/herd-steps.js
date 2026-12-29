// What all herds share: standing on the slope of the land, grazing, lying down and keeping apart.
import { groundHeight } from "../art/ground.js";
import { putWild } from "../art/wild-models.js";
import { clamp, TAU } from "../lib/maths.js";
import { bySeason, stroll } from "./wild-steps.js";

export const stand = (x, z) => groundHeight(x, z) + 0.01;

// Nose up or down with the slope that it stands on.
function onSlope(x, z, turn) {
  const step = 0.12;
  const ahead = groundHeight(x + Math.cos(turn) * step, z - Math.sin(turn) * step);
  const behind = groundHeight(x - Math.cos(turn) * step, z + Math.sin(turn) * step);
  return Math.atan2(ahead - behind, step * 2) * 0.8;
}

// `up` is how far it is off the ground, in a jump.
export function putAnimal(kind, { x, z, turn, size = 1, up = 0, rear = 0, ...pose }) {
  putWild(kind, x, stand(x, z) + up, z, turn, size, {
    ...pose,
    rear: rear || -clamp(up / (0.12 * size), 0, 1), // in a jump it draws up its legs
    tilt: onSlope(x, z, turn) + (pose.tilt ?? 0),
  });
}

// An animal with one thing to do in the flood, one at planting and one in the harvest.
export const throughTheYear = (kind, name, x, acts, stride) =>
  putAnimal(kind, bySeason(name, x, acts, stride));

// From 0 to 1 and back, now and then: a head that comes up to look round.
export const lifts = (time, number, every = 9) =>
  clamp(Math.sin((time * TAU) / every + number * 2.3) * 4 - 1.5, 0, 1);

// Each of a herd keeps to its own side of the middle, so that no two walk through each other.
export const ownPlace = (spot, i, many, out) => ({
  x: spot.x + Math.cos((i / many) * TAU + spot.chance * 6) * out,
  z: spot.z + Math.sin((i / many) * TAU + spot.chance * 6) * out,
});

// Head down in the grass, a few steps, and head down again.
export function grazing(home, number, time, size, { deep = 1.5, ...steps }) {
  const walk = stroll(home, number, time, steps);
  const down = (1 - lifts(time, number)) * (1 - walk.moving);
  return { ...walk, size, neck: -down * deep, swish: Math.sin(time * 2 + number) * 0.3 };
}

export const lying = (home, number, time, size, look = 0) => ({
  x: home.x,
  z: home.z,
  turn: number * 2.4,
  size,
  legs: 0,
  lie: 1,
  neck: look + Math.sin(time * 0.5 + number) * 0.08,
  swish: Math.sin(time * 1.1 + number) * 0.35,
});

// Young that aren't born yet are beside their mother, with no size at all, and grow in when their season comes.
export const notYet = (act) => ({ ...act, size: 0 });

// Jumps up and comes down again: gives how high it is, from 0 to 1.
export const hop = (now, from, long) =>
  now > from && now < from + long ? Math.sin(((now - from) / long) * Math.PI) : 0;
