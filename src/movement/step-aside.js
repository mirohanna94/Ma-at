// People who walk go round each other. Everybody who is drawn leaves word of where they are, and whoever walks steps to one
// side of those they would bump into, always to their own right when somebody comes straight at them.
import { clamp } from "../lib/maths.js";

const ROOM = 0.33; // from the middle of one person to the middle of the next
const LOOKS_AHEAD = 0.95;
const LOOKS_BACK = 0.25;
const FURTHEST = 0.42;
const SPEED = 0.6; // sideways, in a second
const HEAD_ON = 0.1;
const CELL = 1;

let before = new Map(); // where everybody was in the last picture
let now = new Map();
let seconds = 0;
const asides = new Map(); // number → how far they have stepped to their right, and which way they went
export let isWall = () => false;

export function startSteppingAside(passed) {
  seconds = passed;
  [before, now] = [now, before];
  now.clear();
}

// Says of a place whether nobody can walk there. Set by whoever knows the towns, because they know about people already.
export function wallsAre(test) {
  isWall = test;
}

const cellOf = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);

export function isHere(number, x, y, z, turn, group = number, walks = false) {
  const cell = cellOf(x, z);
  const people = now.get(cell);
  const person = { number, x, y, z, turn, group, walks };
  if (people) {
    people.push(person);
  } else {
    now.set(cell, [person]);
  }
}

// The best place on the line from left to right: away from others, and not far from the way or from the last place.
const TRIES = 0.06;
function bestPlace(others, last, leftmost, rightmost, leans) {
  let best = last;
  let least = Infinity;
  for (let at = leftmost; at <= rightmost + 1e-6; at += TRIES) {
    let cost = Math.abs(at) * 0.5 + Math.abs(at - last) * 0.5 - at * leans;
    for (const { right, room } of others) {
      cost += Math.max(0, room - Math.abs(at - right)) * 8;
    }
    if (cost < least) {
      least = cost;
      best = at;
    }
  }
  return best;
}

// How far `number` steps to the right of their way in this picture. The others of their `group` keep their distance anyway.
// A few who walk next to each other are `wider` than one person.
export function stepsAside(number, x, y, z, turn, group = number, wider = 0) {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  // Whoever turns round stays where they are.
  const earlier = asides.get(number);
  const last = earlier ? earlier.aside * Math.cos(turn - earlier.turn) : 0;
  const others = [];
  let leans = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      for (const other of before.get(cellOf(x + i * CELL, z + j * CELL)) ?? []) {
        if (other.number === number || other.group === group || Math.abs(other.y - y) > 0.5) {
          continue;
        }
        const [dx, dz] = [other.x - x, other.z - z];
        const ahead = dx * sin + dz * cos;
        const right = dx * cos - dz * sin;
        const theSameWay = other.walks && Math.cos(other.turn - turn) > 0.6;
        if (ahead < -LOOKS_BACK || ahead > (theSameWay ? 0.4 : LOOKS_AHEAD) || Math.abs(right) > 1) {
          continue;
        }
        const share = ahead > 0.35 ? (LOOKS_AHEAD - ahead) / (LOOKS_AHEAD - 0.35) : 1;
        others.push({ right, room: (ROOM + wider) * clamp(share * 1.6, 0, 1) });
        // Both to their own right, or if they go the same way, one to each side.
        if (Math.abs(right - last) < HEAD_ON) {
          leans = theSameWay && String(number) < String(other.number) ? -0.4 : 0.4;
        }
      }
    }
  }
  let goal = 0;
  if (others.length) {
    const reach = (way) => (isWall(x + cos * way * 0.2, z - sin * way * 0.2) ? 0.06 : FURTHEST + wider);
    goal = bestPlace(others, last, -reach(-1), reach(1), leans);
  }
  const step = SPEED * seconds;
  const aside = last + clamp(goal - last, -step, step);
  if (Math.abs(aside) > 0.002) {
    asides.set(number, { aside, turn });
  } else {
    asides.delete(number);
  }
  return aside;
}
