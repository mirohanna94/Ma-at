// Plays recordings of real people standing, walking and running.
// The data used in this project was obtained from mocap.cs.cmu.edu.
// The database was created with funding from NSF EIA-0196217.
import { BONES } from "./bones.js";

const BONE_COUNT = Object.keys(BONES).length;
const NUMBERS_EACH = 3 + BONE_COUNT * 4;
const HALF_MILLIMETRES = 2000;

export const recordings = {};
let numbers;
let perSecond = 30;

export function loadRecordings({ moves, movesList }) {
  numbers = new Int16Array(moves.buffer.slice(moves.byteOffset, moves.byteOffset + moves.byteLength));
  perSecond = movesList.rate;
  for (const [name, { at, frames }] of Object.entries(movesList.moves)) {
    recordings[name] = { at: at / 2, frames, lasts: frames / perSecond, start: 0 };
  }
  for (const name of ["walk", "run"]) {
    recordings[name].start = whenRightFootLeads(name);
  }
}

// The share of the loop at which the right thigh swings furthest forwards, which is where a step begins.
function whenRightFootLeads(name) {
  const { at, frames } = recordings[name];
  let furthest = -9;
  let best = 0;
  for (let frame = 0; frame < frames; frame++) {
    const forwards = (bone) => {
      const i = at + frame * NUMBERS_EACH + 3 + bone * 4;
      const [w, x, y, z] = [0, 1, 2, 3].map((part) => numbers[i + part] / 32767);
      return -2 * (y * z + w * x); // how far something hanging down from here reaches in front
    };
    const ahead = forwards(BONES.rightThigh) - forwards(BONES.leftThigh);
    if (ahead > furthest) {
      furthest = ahead;
      best = frame / frames;
    }
  }
  return best;
}

/** One moment of a recording. `share` goes round once from 0 to 1. `hips` is in metres. */
export function playRecording(name, share, turns, hips) {
  const { at, frames, start } = recordings[name];
  const moment = (((share + start) % 1) + 1) % 1;
  const frame = Math.min(frames - 1, Math.floor(moment * frames));
  const past = moment * frames - frame;
  const a = at + frame * NUMBERS_EACH;
  const b = at + ((frame + 1) % frames) * NUMBERS_EACH;
  for (let i = 0; i < 3; i++) {
    hips[i] = (numbers[a + i] * (1 - past) + numbers[b + i] * past) / HALF_MILLIMETRES;
  }
  for (let bone = 0; bone < BONE_COUNT; bone++) {
    const p = a + 3 + bone * 4;
    const q = b + 3 + bone * 4;
    const same =
      numbers[p] * numbers[q] +
      numbers[p + 1] * numbers[q + 1] +
      numbers[p + 2] * numbers[q + 2] +
      numbers[p + 3] * numbers[q + 3];
    const other = same < 0 ? -past : past;
    const w = numbers[p] * (1 - past) + numbers[q] * other;
    const x = numbers[p + 1] * (1 - past) + numbers[q + 1] * other;
    const y = numbers[p + 2] * (1 - past) + numbers[q + 2] * other;
    const z = numbers[p + 3] * (1 - past) + numbers[q + 3] * other;
    const size = 1 / Math.hypot(w, x, y, z);
    turns[bone * 4] = x * size;
    turns[bone * 4 + 1] = y * size;
    turns[bone * 4 + 2] = z * size;
    turns[bone * 4 + 3] = w * size;
  }
}
