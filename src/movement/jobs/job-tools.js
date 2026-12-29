// What every job on the map shares: who is there this season, how far each month's work has come, and where things go.
import { groundHeight } from "../../art/ground.js";
import { putThing } from "../../art/river-life-models.js";
import { clamp } from "../../lib/maths.js";
import { state } from "../../rules/state.js";
import { drawAtWork, lookAtWork } from "../river-people.js";

export const JOB_NUMBERS = 2600; // the first of the numbers that tell these people apart
export const A_MONTH = 45; // seconds of watching in which a month's work is done

// While the barge sails home, land it hasn't passed still shows last season and the people who were there then.
export function handsIn(place, now) {
  return (now.season === state.season ? state.at[place] : state.last[now.season]?.[place]) || 0;
}

export const handsBefore = (place, now) => state.last[(now.season + 2) % 3]?.[place] || 0;

// How much of one month's work is done: 0 before that month, 1 after it, and rising while you watch.
export function inMonth(now, month, seconds = A_MONTH) {
  return clamp(now.month - month + clamp(now.age / seconds, 0, 1), 0, 1);
}

// A part of the whole, for the one at `index` out of `count` that are done one after the other.
export const turnOf = (done, index, count) => clamp(done * count - index, 0, 1);

// Things that belong to a new season come up over the first few seconds.
export const comingUp = (now, seconds = 4) => (now.month > 1 ? 1 : clamp(now.age / seconds, 0, 1));

// Where somebody stands who may call out to the pharaoh, by the place they work at. See src/ui/map-voices.js.
export const speakers = {};

// `lift` is how high over the ground their words are written.
export function speaksFrom(place, x, z, lift = 1.25) {
  speakers[place] = { x, z, lift };
}

export function nobodySpeaks() {
  for (const place in speakers) {
    delete speakers[place];
  }
}

export function put(name, x, z, { turn = 0, size = 1, lift = 0.02, tilt = 0 } = {}) {
  if (typeof size !== "number" || size > 0.02) {
    putThing(name, x, groundHeight(x, z) + lift, z, turn, size, tilt);
  }
}

// Somebody at work, facing a point, at their own pace.
export function worker(x, z, [lookX, lookZ], job, number, time, more) {
  const { pace } = more?.look ?? lookAtWork(job, JOB_NUMBERS + number, more?.child);
  drawAtWork(
    x,
    z,
    Math.atan2(lookX - x, lookZ - z),
    job,
    JOB_NUMBERS + number,
    time * 3 * pace + number * 1.7,
    more,
  );
}
