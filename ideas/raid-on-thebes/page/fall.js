// How a man falls: his joints become weights on sticks, his muscles let go bit by bit, and no fall is planned beforehand.
import { BONE, BONES, joints } from "./men.js";
import { place, rotate, toward, twist } from "./moves.js";

const { hips, chest, neck, head, armL, foreL, handL, armR, foreR, handR, thighL, shinL, footL, thighR, shinR, footR } = BONE;
const HAND_L = BONES, HAND_R = BONES + 1, TOE_L = BONES + 2, TOE_R = BONES + 3, CROWN = BONES + 4, POINTS = BONES + 5;
// Where the ends of hands, feet and head are, as seen from their joint in the standing body
const ENDS = [[HAND_L, handL, 0.03, -0.09, 0.09], [HAND_R, handR, -0.03, -0.09, 0.09], [TOE_L, footL, 0.03, -0.06, 0.17], [TOE_R, footR, -0.03, -0.06, 0.17], [CROWN, head, 0, 0.17, -0.02]];
const USED = [hips, chest, neck, head, armL, foreL, handL, armR, foreR, handR, thighL, shinL, footL, thighR, shinR, footR, HAND_L, HAND_R, TOE_L, TOE_R, CROWN];
const THICK = new Float32Array(POINTS).fill(0.05), HEAVY = new Float32Array(POINTS).fill(1);
for (const k of [hips, chest]) { THICK[k] = 0.11; HEAVY[k] = 0.28; }
for (const k of [thighL, thighR, armL, armR]) { THICK[k] = 0.085; HEAVY[k] = 0.45; }
THICK[neck] = 0.07; THICK[head] = 0.09; THICK[CROWN] = 0.075; HEAVY[neck] = 0.5; HEAVY[head] = 0.6;
for (const k of [footL, footR]) THICK[k] = 0.075;
for (const k of [HAND_L, HAND_R, TOE_L, TOE_R]) { THICK[k] = 0.025; HEAVY[k] = 1.6; }
// Sticks that keep their length. The body has many, so that it stays a body
const STICKS = [[armL, foreL], [foreL, handL], [armR, foreR], [foreR, handR], [thighL, shinL], [shinL, footL], [thighR, shinR], [shinR, footR], [handL, HAND_L], [handR, HAND_R], [footL, TOE_L], [footR, TOE_R], [neck, head], [head, CROWN],
  [hips, thighL], [hips, thighR], [thighL, thighR], [chest, armL], [chest, armR], [armL, armR], [neck, armL], [neck, armR], [neck, chest]];
const BODY = [[hips, chest], [chest, thighL], [chest, thighR], [armL, thighL], [armR, thighR], [armL, thighR], [armR, thighL], [neck, hips]]; // these give a little
// Joints that can't fold up all the way or bend over backwards: the two points never come nearer than this
const NEAR = [[armL, handL, 0.2], [armR, handR, 0.2], [thighL, footL, 0.36], [thighR, footR, 0.36], [CROWN, chest, 0.5], [shinL, chest, 0.5], [shinR, chest, 0.5], [shinL, neck, 0.8], [shinR, neck, 0.8], [shinL, shinR, 0.15], [footL, footR, 0.13], [TOE_L, shinL, 0.36], [TOE_R, shinR, 0.36], [handL, chest, 0.22], [handR, chest, 0.22], [handL, hips, 0.2], [handR, hips, 0.2], [head, armL, 0.18], [head, armR, 0.18]];
const FAR = [[CROWN, armL, 0.52], [CROWN, armR, 0.52]];
const length = (a, b, rest) => Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]);
let sticks, body;
function measure() {
  const rest = new Float32Array(POINTS * 3); rest.set(joints);
  for (const [k, j, x, y, z] of ENDS) rest.set([joints[j * 3] + x, joints[j * 3 + 1] + y, joints[j * 3 + 2] + z], k * 3);
  sticks = STICKS.map(([a, b]) => [a, b, length(a, b, rest)]); body = BODY.map(([a, b]) => [a, b, length(a, b, rest)]);
}
const t3 = [0, 0, 0];
function points(pose, at, out) {
  out.set(at.subarray ? at.subarray(0, BONES * 3) : at);
  for (const [k, j, x, y, z] of ENDS) { rotate(pose, j, x, y, z, t3); out[k * 3] = at[j * 3] + t3[0]; out[k * 3 + 1] = at[j * 3 + 1] + t3[1]; out[k * 3 + 2] = at[j * 3 + 2] + t3[2]; }
  return out;
}

/** Starts a fall. `how`: legs, back, tone (seconds the muscles last), push [x, y, z], where (bone that is hit), hold (hands to the wound) */
export function startFall(man, before, dt, how) {
  if (!sticks) measure();
  const p = points(man.pose, man.at, new Float32Array(POINTS * 3)), q = new Float32Array(POINTS * 3), f = { p, q, how, time: 0, still: 0, aim: new Float32Array(POINTS * 3) };
  const old = before ? points(before.pose, before.at, new Float32Array(POINTS * 3)) : p;
  // speeds come from the last two pictures of the move, held within what a man can do
  for (let k = 0; k < POINTS; k++) { let x = p[k * 3] - old[k * 3], y = p[k * 3 + 1] - old[k * 3 + 1], z = p[k * 3 + 2] - old[k * 3 + 2]; const s = Math.hypot(x, y, z) / Math.max(dt, 1e-3), m = Math.min(1, 4 / (s || 1)) * (STEP / Math.max(dt, 1e-3)) * 0.8; q[k * 3] = p[k * 3] - x * m; q[k * 3 + 1] = p[k * 3 + 1] - y * m; q[k * 3 + 2] = p[k * 3 + 2] - z * m; }
  const [x, y, z] = how.push || [0, 0, 0];
  for (const k of USED) { const c = how.where ?? chest, d = Math.hypot(p[k * 3] - p[c * 3], p[k * 3 + 1] - p[c * 3 + 1], p[k * 3 + 2] - p[c * 3 + 2]), s = STEP * (0.25 + 0.9 * Math.exp(-d * d * 7)); q[k * 3] -= x * s; q[k * 3 + 1] -= y * s; q[k * 3 + 2] -= z * s; }
  f.pose = man.pose; f.at = man.at; f.stand = new Float32Array(POINTS * 3); for (let k = 0; k < POINTS * 3; k++) f.stand[k] = p[k] - p[k % 3];
  return f;
}
const STEP = 1 / 90;
function join(p, a, b, far, stiff) {
  a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.hypot(x, y, z) || 1e-4, wa = HEAVY[a / 3], wb = HEAVY[b / 3], s = ((l - far) / l) * stiff / (wa + wb);
  p[a] += x * s * wa; p[a + 1] += y * s * wa; p[a + 2] += z * s * wa; p[b] -= x * s * wb; p[b + 1] -= y * s * wb; p[b + 2] -= z * s * wb;
}
// A knee or an elbow bends one way only
function hinge(p, a, b, c, fx, fy, fz, amount) {
  a *= 3; b *= 3; c *= 3; const mx = (p[a] + p[c]) / 2 - p[b], my = (p[a + 1] + p[c + 1]) / 2 - p[b + 1], mz = (p[a + 2] + p[c + 2]) / 2 - p[b + 2], d = -(mx * fx + my * fy + mz * fz);
  if (d < 0.012) { const s = (0.012 - d) * amount; p[b] += fx * s; p[b + 1] += fy * s; p[b + 2] += fz * s; p[a] -= fx * s * 0.4; p[a + 1] -= fy * s * 0.4; p[a + 2] -= fz * s * 0.4; p[c] -= fx * s * 0.6; p[c + 1] -= fy * s * 0.6; p[c + 2] -= fz * s * 0.6; }
}
const F = [0, 0, 0];
function front(p) { // which way the body faces
  const ux = p[chest * 3] - p[hips * 3], uy = p[chest * 3 + 1] - p[hips * 3 + 1], uz = p[chest * 3 + 2] - p[hips * 3 + 2], sx = p[armL * 3] - p[armR * 3], sy = p[armL * 3 + 1] - p[armR * 3 + 1], sz = p[armL * 3 + 2] - p[armR * 3 + 2];
  F[0] = sy * uz - sz * uy; F[1] = sz * ux - sx * uz; F[2] = sx * uy - sy * ux; const l = Math.hypot(...F) || 1; F[0] /= l; F[1] /= l; F[2] /= l; return F;
}
export function moveFall(f, dt, ground, solids) {
  if (f.still > 0.6) return false;
  f.left = Math.min((f.left || 0) + dt, 0.05);
  while (f.left >= STEP) { f.left -= STEP; step(f, ground, solids); }
  shape(f); return true;
}
function step(f, ground, solids) {
  const { p, q, how } = f; f.time += STEP; const t = f.time, tone = how.tone || 0.3;
  let quick = 0;
  for (const k of USED) {
    const i = k * 3; let x = p[i] - q[i], y = p[i + 1] - q[i + 1], z = p[i + 2] - q[i + 2]; quick = Math.max(quick, x * x + y * y + z * z);
    q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2]; p[i] += x * 0.996; p[i + 1] += y * 0.996 - 9.8 * STEP * STEP; p[i + 2] += z * 0.996;
  }
  // muscles that still hold: the body keeps something of its last standing shape, legs first to go or last
  const up = Math.max(0, 1 - t / tone), legs = Math.max(0, 1 - t / (tone * (how.legs ?? 0.5)));
  if (up > 0) for (const k of USED) { const i = k * 3, low = k >= thighL && k <= footR || k === TOE_L || k === TOE_R, s = (low ? legs : up) * 0.055; if (s <= 0 || k === hips) continue; for (let c = 0; c < 3; c++) p[i + c] += (p[c] + f.stand[i + c] - p[i + c]) * s; }
  if (legs > 0) p[1] += 9.8 * STEP * STEP * legs * 1.5;
  if (how.hold && t < tone * 2.4) { const s = 0.06, w = how.hold === 1 ? chest : hips; front(p); for (const h of [handL, handR]) for (let c = 0; c < 3; c++) p[h * 3 + c] += (p[w * 3 + c] + F[c] * 0.16 - p[h * 3 + c]) * s; }
  for (let n = 0; n < 5; n++) {
    for (const [a, b, l] of sticks) join(p, a, b, l, 1);
    for (const [a, b, l] of body) join(p, a, b, l, 0.8);
    for (const [a, b, l] of NEAR) { const d = Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); if (d < l) join(p, a, b, l, 0.6); }
    for (const [a, b, l] of FAR) { const d = Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); if (d > l) join(p, a, b, l, 0.4); }
    front(p); hinge(p, thighL, shinL, footL, F[0], F[1], F[2], 0.7); hinge(p, thighR, shinR, footR, F[0], F[1], F[2], 0.7); hinge(p, armL, foreL, handL, -F[0], -F[1], -F[2], 0.5); hinge(p, armR, foreR, handR, -F[0], -F[1], -F[2], 0.5);
    for (const k of USED) {
      const i = k * 3; let floor = ground(p[i], p[i + 2]) + THICK[k];
      if (solids) for (const s of solids) { const dx = p[i] - s[0], dz = p[i + 2] - s[2], d = dx * dx + dz * dz, R = s[3] + THICK[k]; if (d < R * R) floor = Math.max(floor, s[1] + Math.sqrt(R * R - d)); } // others who lie here already
      if (p[i + 1] < floor) { p[i + 1] = floor; if (n === 4) { const hold = k === footL || k === footR ? 0.55 : 0.34; q[i] += (p[i] - q[i]) * hold; q[i + 2] += (p[i + 2] - q[i + 2]) * hold; q[i + 1] = p[i + 1]; } }
    }
  }
  f.still = quick < 1.2e-6 * 3 || (t > 7 && t < 98) || t > 104 ? f.still + STEP : 0;
}
// Turns the weights back into turned bones. Each bone keeps the twist it had.
const was = [0, 0, 0];
function follow(f, bone, a, b, ox, oy, oz) {
  rotate(f.pose, bone, ox, oy, oz, was); const { p } = f; const d = toward(was[0], was[1], was[2], p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]); twist(f.pose, bone, ...d); return d;
}
const off = (a, b) => [joints[b * 3] - joints[a * 3], joints[b * 3 + 1] - joints[a * 3 + 1], joints[b * 3 + 2] - joints[a * 3 + 2]];
function shape(f) {
  const { pose, p, at } = f;
  // the trunk: first up, then across
  for (const [bone, a, b, l, r2] of [[hips, hips, chest, thighL, thighR], [chest, chest, neck, armL, armR]]) {
    follow(f, bone, a, b, ...off(a, b)); const o = off(r2, l); rotate(pose, bone, ...o, was);
    const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], ul = 1 / (ux * ux + uy * uy + uz * uz || 1), flat = (x, y, z) => { const d = (x * ux + y * uy + z * uz) * ul; return [x - d * ux, y - d * uy, z - d * uz]; };
    twist(pose, bone, ...toward(...flat(...was), ...flat(p[l * 3] - p[r2 * 3], p[l * 3 + 1] - p[r2 * 3 + 1], p[l * 3 + 2] - p[r2 * 3 + 2])));
  }
  for (let k = 0; k < 4; k++) pose[BONE.spine * 4 + k] = pose[k] * 0.5 + pose[chest * 4 + k] * 0.5 * (pose[0] * pose[chest * 4] + pose[1] * pose[chest * 4 + 1] + pose[2] * pose[chest * 4 + 2] + pose[3] * pose[chest * 4 + 3] < 0 ? -1 : 1);
  const s = BONE.spine * 4, l = 1 / Math.hypot(pose[s], pose[s + 1], pose[s + 2], pose[s + 3]); for (let k = 0; k < 4; k++) pose[s + k] *= l;
  for (let k = 0; k < 4; k++) { pose[BONE.clavicleL * 4 + k] = pose[chest * 4 + k]; pose[BONE.clavicleR * 4 + k] = pose[chest * 4 + k]; }
  follow(f, neck, neck, head, ...off(neck, head)); follow(f, head, head, CROWN, 0, 0.17, -0.02);
  for (const [a, b, c, e, x, y, z] of [[armL, foreL, handL, HAND_L, 0.03, -0.09, 0.09], [armR, foreR, handR, HAND_R, -0.03, -0.09, 0.09], [thighL, shinL, footL, TOE_L, 0.03, -0.06, 0.17], [thighR, shinR, footR, TOE_R, -0.03, -0.06, 0.17]]) { follow(f, a, a, b, ...off(a, b)); follow(f, b, b, c, ...off(b, c)); follow(f, c, c, e, x, y, z); }
  place(pose, [p[0], p[1], p[2]], at);
}
export const fallen = (f, out) => { for (const k of [hips, chest, thighL, thighR, shinL, shinR]) out.push([f.p[k * 3], f.p[k * 3 + 1], f.p[k * 3 + 2], THICK[k] + 0.02]); };
/** Does he lie on his back? */
export const facesUp = (f) => front(f.p)[1] > 0;
/** Something hits him while he lies there */
export function jolt(f, [x, y, z] = [0, 0, 0]) { f.still = 0; f.time = 99; for (const k of [chest, hips, neck, armL, armR, shinL]) { f.q[k * 3] -= x * STEP * 0.35; f.q[k * 3 + 1] -= 1.1 * STEP; f.q[k * 3 + 2] -= z * STEP * 0.35; } void y; }
