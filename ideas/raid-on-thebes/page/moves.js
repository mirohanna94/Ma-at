// Plays recordings of real people on the soldiers' bones, blends them, and points hands and weapons where they should go.
import { ABOVE, BONE, BONES, joints } from "./men.js";

export let MOVES = {}, RATE = 30;
let data;
const EACH = 3 + BONES * 4;
export async function loadMoves(at = "") {
  const [j, bin] = await Promise.all([fetch(at + "moves.json").then((r) => r.json()), fetch(at + "moves.bin").then((r) => r.arrayBuffer())]);
  MOVES = j.moves; RATE = j.rate; data = new Int16Array(bin);
  for (const m of Object.values(MOVES)) { m.at /= 2; m.lasts = (m.frames - (m.loop ? 0 : 1)) / RATE; }
}

// Numbers for one moment of a move: hips place in `root`, turns in `pose` (w, x, y, z for each bone)
export function sample(name, time, pose, root) {
  const m = MOVES[name];
  let f = time * RATE;
  f = m.loop ? ((f % m.frames) + m.frames) % m.frames : Math.max(0, Math.min(m.frames - 1.001, f));
  const i = Math.floor(f), t = f - i, a = m.at + i * EACH, b = m.at + ((i + 1) % m.frames) * EACH;
  for (let k = 0; k < 3; k++) root[k] = (data[a + k] * (1 - t) + data[b + k] * t) / 2000;
  for (let k = 0; k < BONES; k++) {
    const p = a + 3 + k * 4, q = b + 3 + k * 4;
    const s = data[p] * data[q] + data[p + 1] * data[q + 1] + data[p + 2] * data[q + 2] + data[p + 3] * data[q + 3] < 0 ? -t : t;
    let w = data[p] * (1 - t) + data[q] * s, x = data[p + 1] * (1 - t) + data[q + 1] * s, y = data[p + 2] * (1 - t) + data[q + 2] * s, z = data[p + 3] * (1 - t) + data[q + 3] * s;
    const l = 1 / Math.hypot(w, x, y, z);
    pose[k * 4] = w * l; pose[k * 4 + 1] = x * l; pose[k * 4 + 2] = y * l; pose[k * 4 + 3] = z * l;
  }
}
// Moves `pose` towards `other` by t, for all bones or for those with a number in `only`
export function blend(pose, root, other, otherRoot, t, only) {
  if (t <= 0) return;
  if (root) for (let k = 0; k < 3; k++) root[k] += (otherRoot[k] - root[k]) * t;
  for (let k = 0; k < BONES; k++) {
    const u = only ? t * only[k] : t;
    if (u <= 0) continue;
    const i = k * 4, s = pose[i] * other[i] + pose[i + 1] * other[i + 1] + pose[i + 2] * other[i + 2] + pose[i + 3] * other[i + 3] < 0 ? -u : u;
    const w = pose[i] * (1 - u) + other[i] * s, x = pose[i + 1] * (1 - u) + other[i + 1] * s, y = pose[i + 2] * (1 - u) + other[i + 2] * s, z = pose[i + 3] * (1 - u) + other[i + 3] * s;
    const l = 1 / Math.hypot(w, x, y, z);
    pose[i] = w * l; pose[i + 1] = x * l; pose[i + 2] = y * l; pose[i + 3] = z * l;
  }
}
// Turns one bone by a turn in the world, given before what it had
export function twist(pose, bone, w, x, y, z) {
  const i = bone * 4, a = pose[i], b = pose[i + 1], c = pose[i + 2], d = pose[i + 3];
  pose[i] = w * a - x * b - y * c - z * d; pose[i + 1] = w * b + x * a + y * d - z * c; pose[i + 2] = w * c - x * d + y * a + z * b; pose[i + 3] = w * d + x * c - y * b + z * a;
}
export function heading(pose, root, angle) {
  const w = Math.cos(angle / 2), y = Math.sin(angle / 2), c = Math.cos(angle), s = Math.sin(angle), x = root[0], z = root[2];
  root[0] = c * x + s * z; root[2] = -s * x + c * z;
  for (let k = 0; k < BONES; k++) twist(pose, k, w, 0, y, 0);
}
export function rotate(pose, bone, x, y, z, out, o = 0) {
  const i = bone * 4, w = pose[i], a = pose[i + 1], b = pose[i + 2], c = pose[i + 3];
  const u = b * z - c * y + w * x, v = c * x - a * z + w * y, t = a * y - b * x + w * z;
  out[o] = x + 2 * (b * t - c * v); out[o + 1] = y + 2 * (c * u - a * t); out[o + 2] = z + 2 * (a * v - b * u);
  return out;
}
// Where every joint is, from the hips outwards
export function place(pose, root, at) {
  at[0] = root[0]; at[1] = root[1]; at[2] = root[2];
  for (let k = 1; k < BONES; k++) {
    const p = ABOVE[k];
    rotate(pose, p, joints[k * 3] - joints[p * 3], joints[k * 3 + 1] - joints[p * 3 + 1], joints[k * 3 + 2] - joints[p * 3 + 2], at, k * 3);
    at[k * 3] += at[p * 3]; at[k * 3 + 1] += at[p * 3 + 1]; at[k * 3 + 2] += at[p * 3 + 2];
  }
}
const a3 = [0, 0, 0];
/** The smallest turn that brings one direction onto another, no further than `most`, as w x y z */
export function toward(fx, fy, fz, tx, ty, tz, most = 9, share = 1) {
  const l = 1 / (Math.hypot(fx, fy, fz) * Math.hypot(tx, ty, tz) || 1);
  let x = (fy * tz - fz * ty) * l, y = (fz * tx - fx * tz) * l, z = (fx * ty - fy * tx) * l;
  const s = Math.hypot(x, y, z), c = (fx * tx + fy * ty + fz * tz) * l, angle = Math.min(Math.atan2(s, c) * share, most);
  if (s < 1e-6) return [1, 0, 0, 0];
  const h = Math.sin(angle / 2) / s;
  return [Math.cos(angle / 2), x * h, y * h, z * h];
}
/** Bends an arm or a leg so that its end gets to a place. The bend stays on the side where the recording has it, or goes towards `pole`. */
export function reach(pose, at, upper, lower, end, x, y, z, amount = 1, pole = null) {
  const A = upper * 3, B = lower * 3, C = end * 3;
  x = at[C] + (x - at[C]) * amount; y = at[C + 1] + (y - at[C + 1]) * amount; z = at[C + 2] + (z - at[C + 2]) * amount;
  const la = Math.hypot(at[B] - at[A], at[B + 1] - at[A + 1], at[B + 2] - at[A + 2]), lb = Math.hypot(at[C] - at[B], at[C + 1] - at[B + 1], at[C + 2] - at[B + 2]);
  let dx = x - at[A], dy = y - at[A + 1], dz = z - at[A + 2], d = Math.hypot(dx, dy, dz);
  const far = Math.min(d, (la + lb) * 0.995);
  dx /= d; dy /= d; dz /= d; d = Math.max(far, Math.abs(la - lb) * 1.02);
  // where the elbow or knee is now, seen from the line between the ends
  let ex = at[B] - at[A], ey = at[B + 1] - at[A + 1], ez = at[B + 2] - at[A + 2];
  if (pole) { const n = Math.hypot(ex, ey, ez) || 1; ex = (ex / n) * (1 - amount) + pole[0] * amount; ey = (ey / n) * (1 - amount) + pole[1] * amount; ez = (ez / n) * (1 - amount) + pole[2] * amount; }
  const along = ex * dx + ey * dy + ez * dz; ex -= along * dx; ey -= along * dy; ez -= along * dz;
  const el = Math.hypot(ex, ey, ez) || 1, u = (la * la + d * d - lb * lb) / (2 * d), v = Math.sqrt(Math.max(0, la * la - u * u));
  const bx = at[A] + dx * u + (ex / el) * v, by = at[A + 1] + dy * u + (ey / el) * v, bz = at[A + 2] + dz * u + (ez / el) * v;
  const first = toward(at[B] - at[A], at[B + 1] - at[A + 1], at[B + 2] - at[A + 2], bx - at[A], by - at[A + 1], bz - at[A + 2]);
  turnBy(first, at[C] - at[B], at[C + 1] - at[B + 1], at[C + 2] - at[B + 2], a3);
  const second = toward(a3[0], a3[1], a3[2], at[A] + dx * d - bx, at[A + 1] + dy * d - by, at[A + 2] + dz * d - bz);
  twist(pose, upper, ...first); twist(pose, lower, ...first); twist(pose, lower, ...second);
  at[B] = bx; at[B + 1] = by; at[B + 2] = bz; at[C] = at[A] + dx * d; at[C + 1] = at[A + 1] + dy * d; at[C + 2] = at[A + 2] + dz * d;
}
export function turnBy(q, x, y, z, out) {
  const [w, a, b, c] = q, u = b * z - c * y + w * x, v = c * x - a * z + w * y, t = a * y - b * x + w * z;
  out[0] = x + 2 * (b * t - c * v); out[1] = y + 2 * (c * u - a * t); out[2] = z + 2 * (a * v - b * u); return out;
}
export const UPPER = new Float32Array(BONES); // which bones a blow or a shield moves
for (const b of ["chest", "neck", "head", "clavicleL", "armL", "foreL", "handL", "clavicleR", "armR", "foreR", "handR"]) UPPER[BONE[b]] = 1;
UPPER[BONE.spine] = 0.5;
