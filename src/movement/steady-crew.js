// People who are always somewhere. Each is told where to be, and walks there; nobody is anywhere without having walked there first.
import { clamp } from "../lib/maths.js";
import { turnBetween } from "./noticing.js";
import { drawAtWork, drawWalking } from "./river-people.js";
import { wayRound } from "./way-round.js";

const PACE = 0.8;
const NEAR = 0.03;

export const newHand = (number, x, z) => ({ number, x, z, turn: 0, walked: 0 });

// Moves somebody on, and says whether they're there.
export function goesTo(hand, [x, z], seconds) {
  const far = Math.hypot(x - hand.x, z - hand.z);
  hand.walks = far > NEAR;
  if (hand.walks) {
    const step = Math.min(far, seconds * PACE);
    hand.turn = Math.atan2(x - hand.x, z - hand.z);
    hand.x += ((x - hand.x) / far) * step;
    hand.z += ((z - hand.z) / far) * step;
    hand.walked += step;
  }
  return !hand.walks;
}

const LOOKS_EVERY = 0.4; // seconds

/** The same as goesTo, but round the things. */
export function goesRound(hand, to, seconds, things) {
  const { route } = hand;
  const moved = !route || Math.hypot(route.to[0] - to[0], route.to[1] - to[1]) > 0.01;
  if (moved || (route.seen += seconds) > LOOKS_EVERY) {
    hand.route = { to, seen: 0, way: wayRound([hand.x, hand.z], to, things) };
  }
  const { way } = hand.route;
  const there = goesTo(hand, way[0], seconds);
  if (there && way.length > 1) {
    way.shift();
    hand.walks = true;
    return false;
  }
  return there;
}

// Somebody at a rope or behind a sledge, who goes exactly as fast as it does.
export function goesWith(hand, [x, z], turn, load) {
  hand.walked += Math.min(0.3, Math.hypot(x - hand.x, z - hand.z));
  Object.assign(hand, { x, z, turn, walks: true, load });
}

export function drawHand(hand, { does = "watch", turn = 0, load, time, seconds }) {
  const { x, z, number, walked } = hand;
  if (hand.walks) {
    hand.faces = hand.turn;
    drawWalking(x, z, hand.turn, walked, number, { load, amount: 0.8, beat: time * 3 + number, group: 1 });
    return;
  }
  // They turn round before they begin.
  hand.faces = turnBetween(hand.faces ?? turn, turn, clamp(seconds * 7, 0, 1));
  drawAtWork(x, z, hand.faces, does, number, time * 3 + number * 1.7, { eases: true, still: true });
}
