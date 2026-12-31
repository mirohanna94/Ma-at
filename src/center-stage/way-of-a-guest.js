// Turns what somebody does at the festival, written as a list of moments, into where they are and what they do at any second.
// Only numbers, so it can be seen again from any moment, and a test can go through all of it.
//
//   { at: [x, z], faces, does, then: [...] }     where they are when it begins, the way they look, and what they do
//   [second, "goes", x, z, how]                  walks there in a straight line. `how` is { pace, holds }
//   [second, "does", what, faces]                does something else where they are. `faces` can be left out
//   [second, "rounds", seconds, turns]           goes round the middle, `turns` times, and ends as far away from it as before
//   [second, "slides", x, z, seconds]            is moved without walking, while they go on doing what they did
//
// Lengths are in the size of one person. A turn of 0 looks at the river, where the viewer is, and a quarter turn to the right.
import { clamp, lerp, TAU } from "../lib/maths.js";

const PACE = 0.85; // in one second
const STARTS = 0.4; // seconds to get going, and to stop
const CHANGES = 0.55; // seconds from one thing that they do to the next
// What takes longer: letting oneself down, and getting up again.
const SLOWLY = { liesBack: 1.3, liesSide: 1.1, sitsAsleep: 1.4, sits: 0.9 };
const longFor = ({ job }) => SLOWLY[job] ?? 0;
const TURNS = 0.5;
const LATE = 0.8; // how long after its moment something may begin, because they are still on their way

export const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};
const nearest = (turn, to) => to + Math.round((turn - to) / TAU) * TAU;

/** How much of the way somebody has gone who starts gently, walks evenly and stops gently. */
function walkedShare(age, lasts) {
  const [t, slow] = [clamp(age, 0, lasts), Math.min(STARTS, lasts / 2)];
  const whole = lasts - slow;
  if (t < slow) {
    return (t * t) / (2 * slow) / whole;
  }
  return t > lasts - slow ? 1 - (lasts - t) ** 2 / (2 * slow) / whole : (t - slow / 2) / whole;
}

export function wayOf({ at: [x, z], faces = 0, does = "watch", then = [] }) {
  const parts = [{ kind: "does", from: -Infinity, until: -Infinity, x, z, turn: faces, job: does }];
  for (const [second, kind, ...rest] of then) {
    const last = parts.at(-1);
    const from = Math.max(second, last.until);
    if (from - second > LATE) {
      throw new Error(`Somebody is still busy at ${second}: until ${last.until.toFixed(2)}`);
    }
    const here = { from, x: last.toX ?? last.x, z: last.toZ ?? last.z, turn: last.endsAt ?? last.turn };
    if (kind === "goes") {
      const [toX, toZ, { pace = PACE, holds } = {}] = rest;
      const far = Math.hypot(toX - here.x, toZ - here.z);
      const lasts = far / pace + STARTS;
      const turn = nearest(here.turn, Math.atan2(toX - here.x, toZ - here.z));
      parts.push({ kind, ...here, until: from + lasts, toX, toZ, far, turn, holds });
    } else if (kind === "rounds") {
      const [lasts, turns] = rest;
      parts.push({ kind, ...here, until: from + lasts, turns, ...theRound(here, turns) });
    } else if (kind === "slides") {
      const [toX, toZ, lasts] = rest;
      parts.push({
        kind,
        ...here,
        until: from + lasts,
        toX,
        toZ,
        job: last.job,
        began: last.began ?? last.from,
      });
    } else {
      const [job, turn = here.turn] = rest;
      parts.push({ kind, ...here, until: from, job, turn: nearest(here.turn, turn) });
    }
  }
  return parts;
}

function theRound({ x, z, turn }, turns) {
  const [far, angle] = [Math.hypot(x, z), Math.atan2(x, z) + turns * TAU];
  const begins = nearest(turn, Math.atan2(x, z) + (Math.sign(turns) * Math.PI) / 2);
  return {
    toX: Math.sin(angle) * far,
    toZ: Math.cos(angle) * far,
    turn: begins,
    endsAt: begins + turns * TAU,
  };
}

/**
 * Where they are at one second: { x, z, turn, walked, going, part, before, share }. `part` is what they do now and `before` what
 * they did until then, and `share` how far they have come from one to the other. `walked` only grows.
 */
export function whereAt(parts, second, out = {}) {
  let index = parts.length - 1;
  while (index > 0 && parts[index].from > second) {
    index--;
  }
  const part = parts[index];
  const before = parts[Math.max(0, index - 1)];
  const age = second - part.from;
  out.walked = 0;
  for (let i = 0; i < index; i++) {
    out.walked += lengthOf(parts[i]);
  }
  Object.assign(out, { x: part.x, z: part.z, turn: part.turn, going: 0, part, before });
  out.share = smooth(age / Math.max(CHANGES, longFor(part), longFor(before) * 0.8));
  const lasts = part.until - part.from;
  let goal = part.turn;
  if (part.kind === "goes") {
    const share = walkedShare(age, lasts);
    out.x = lerp(part.x, part.toX, share);
    out.z = lerp(part.z, part.toZ, share);
    out.walked += share * part.far;
    out.going = smooth(age / STARTS) * smooth((lasts - age) / STARTS);
  } else if (part.kind === "slides") {
    const share = smooth(age / lasts);
    out.x = lerp(part.x, part.toX, share);
    out.z = lerp(part.z, part.toZ, share);
    out.share = 1;
  } else if (part.kind === "rounds") {
    const share = walkedShare(age, lasts);
    const far = Math.hypot(part.x, part.z);
    const angle = Math.atan2(part.x, part.z) + part.turns * TAU * share;
    out.x = Math.sin(angle) * far;
    out.z = Math.cos(angle) * far;
    goal = part.turn + part.turns * TAU * share;
    out.walked += share * lengthOf(part);
    out.going = smooth(age / STARTS) * smooth((lasts - age) / STARTS);
  }
  if (index > 0) {
    out.turn = lerp(before.endsAt ?? before.turn, goal, smooth(age / TURNS));
  }
  return out;
}
const lengthOf = (part) =>
  part.kind === "goes"
    ? part.far
    : part.kind === "rounds"
      ? Math.abs(part.turns) * TAU * Math.hypot(part.x, part.z)
      : 0;
