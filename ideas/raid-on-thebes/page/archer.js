// An archer. He stands side-on with his feet apart and looks along his left arm. For each shot he takes an arrow from the
// quiver on his hip, sets it on the string, raises the bow, draws to the cheek with the elbow behind the arrow, holds, and lets
// go. His hand flies back and the string trembles before he lowers the bow and reaches for the next one.
import { mix, smooth } from "./lib.js";
import { BONE, info } from "./men.js";
import { place, reach, rotate, toward, twist } from "./moves.js";
import { frame, showArm } from "./arms.js";

const { hips, spine, chest, neck, head, clavicleL, armL, foreL, handL, clavicleR, armR, foreR, handR, thighL, shinL, footL, thighR, shinR, footR } = BONE;
// The beats of one shot, in seconds
export const SHOT = { grasp: 0.42, out: 0.6, onString: 1.12, raised: 1.6, drawn: 2.1, release: 2.45, lowered: 3.25 };
const { grasp, out, onString, raised, drawn, release, lowered } = SHOT;
const BRACE = 0.2; // from the grip to the string at rest
const DRAWN = 0.74; // and when it is drawn
const ABOVE_WAIST = [chest, neck, head, clavicleL, armL, foreL, handL, clavicleR, armR, foreR, handR];
const lerp = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
const plus = (p, d, by) => [p[0] + d[0] * by, p[1] + d[1] * by, p[2] + d[2] * by];
const unit = (d) => { const l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
const from = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const joint = (m, b) => [m.at[b * 3], m.at[b * 3 + 1], m.at[b * 3 + 2]];
const v = [0, 0, 0], q3 = [0, 0, 0];

/** Which way his body turns so that his left shoulder points at the mark */
export const sideOn = (mark) => Math.atan2(mark[0], mark[2]) - 1.32;
export const isShooting = (m) => m.weapon === "bow" && m.draw > 0 && m.draw < release;

/** Before anything else each moment: how much of an archer he is just now, from 0 to 1 */
export function takesStance(m, dt) {
  const on = m.weapon === "bow" && m.mark && m.taut && m.speed < 0.45 && !m.act && !m.fight && !m.rising && m.task === "hold";
  if (!on && m.draw > 0) m.draw = 0;
  m.bowing = Math.min(1, Math.max(0, (m.bowing || 0) + (on ? dt * 2.4 : -dt * 3.5)));
  if (on) { const d = unit(m.mark); m.along ??= d; const k = Math.min(1, dt * 7); m.along = unit(lerp(m.along, d, k)); }
  if (!m.bowing) { m.stance = null; m.along = null; }
  return on;
}

/** His legs and his back. Called when the joints have been placed, and places them again. */
export function standsAsArcher(m, dt, root) {
  const w = smooth(0, 1, m.bowing), D = m.along, T = m.draw || 0, aims = smooth(onString, raised, T) * (1 - smooth(release + 0.25, lowered, T));
  // the line through his shoulders comes round to the arrow, and leans back with it when he shoots high
  const flat = unit([D[0], D[1] * aims, D[2]]), turn = (bones, share) => { const line = from(joint(m, armR), joint(m, armL)); const q = toward(...line, ...flat, 1.1, share * w); for (const b of bones) twist(m.pose, b, ...q); };
  turn([spine], 0.4); turn(ABOVE_WAIST, mix(0.55, 0.92, aims));
  root[1] -= 0.035 * w; place(m.pose, root, m.at);
  // his feet: he steps into place, one foot after the other, and then they stay
  const S = (m.stance ??= [null, null]), ahead = Math.atan2(D[0], D[2]), rest = info.joints[footL][1];
  [[thighL, shinL, footL, 0.27], [thighR, shinR, footR, -0.25]].forEach(([thigh, shin, foot, far], k) => {
    const s = (S[k] ??= { x: m.at[foot * 3], z: m.at[foot * 3 + 2], t: 1 }), tx = m.x + Math.sin(ahead) * far, tz = m.z + Math.cos(ahead) * far;
    if (s.t >= 1 && Math.hypot(tx - s.x, tz - s.z) > 0.1 && !(S[1 - k]?.t < 1)) { s.fromX = s.x; s.fromZ = s.z; s.t = 0; }
    let lift = 0; if (s.t < 1) { s.t = Math.min(1, s.t + dt * 3.2); const t = smooth(0, 1, s.t); s.x = mix(s.fromX, tx, t); s.z = mix(s.fromZ, tz, t); lift = Math.sin(s.t * Math.PI) * 0.07; }
    reach(m.pose, m.at, thigh, shin, foot, s.x, m.y + rest + lift, s.z, w);
  });
}

// A hand goes to a place with the elbow on a given side, the wrist straight, and the fist round what it holds
function handTo(m, side, to, elbow, amount, axis) {
  const [arm, fore, hand] = side === "L" ? [armL, foreL, handL] : [armR, foreR, handR], at = info.grip["at" + side], J = info.joints[hand];
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 4; i++) q4[i] = m.pose[fore * 4 + i];
    const h = hand * 4, near = q4[0] * m.pose[h] + q4[1] * m.pose[h + 1] + q4[2] * m.pose[h + 2] + q4[3] * m.pose[h + 3] < 0 ? -1 : 1; let l = 0;
    for (let i = 0; i < 4; i++) { m.pose[h + i] = mix(m.pose[h + i], q4[i] * near, amount); l += m.pose[h + i] ** 2; }
    l = Math.sqrt(l); for (let i = 0; i < 4; i++) m.pose[h + i] /= l;
    if (axis) { rotate(m.pose, hand, ...info.grip["axis" + side], v); const back = v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2] < 0 ? -1 : 1; twist(m.pose, hand, ...toward(...v, axis[0] * back, axis[1] * back, axis[2] * back, 0.8, amount)); }
    rotate(m.pose, hand, at[0] - J[0], at[1] - J[1], at[2] - J[2], v);
    reach(m.pose, m.at, arm, fore, hand, to[0] - v[0], to[1] - v[1], to[2] - v[2], k ? 1 * amount : amount, elbow);
  }
}
const q4 = [0, 0, 0, 0];
const fist = (m, side) => { const hand = side === "L" ? handL : handR, at = info.grip["at" + side], J = info.joints[hand]; rotate(m.pose, hand, at[0] - J[0], at[1] - J[1], at[2] - J[2], q3); return [q3[0] + m.at[hand * 3], q3[1] + m.at[hand * 3 + 1], q3[2] + m.at[hand * 3 + 2]]; };

/** Both hands, the string and the arrow */
export function handsOfArcher(m) {
  const w = smooth(0, 1, m.bowing), T = m.draw || 0, D = m.along, flat = unit([D[0], 0, D[2]]), side = [-flat[2], 0, flat[0]]; // `side` is before his chest
  const C = joint(m, chest), H = joint(m, head), Q = quiver(m);
  // where the bow is: low before him, then up until the arrow lies along his cheek
  const anchor = plus(plus(plus(H, D, 0.035), side, 0.075), [0, 1, 0], -0.035);
  const shoulder = joint(m, armL), o = from(shoulder, anchor), along = o[0] * D[0] + o[1] * D[1] + o[2] * D[2], off = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - 0.6 ** 2, far = Math.min(DRAWN, -along + Math.sqrt(Math.max(0, along * along - off)));
  const low = [C[0] + flat[0] * 0.3 + side[0] * 0.3, C[1] - 0.02, C[2] + flat[2] * 0.3 + side[2] * 0.3], high = plus(anchor, D, far);
  const up = smooth(onString - 0.05, raised, T) * (1 - smooth(release + 0.3, lowered, T)), bow = lerp(low, high, up);
  handTo(m, "L", bow, [side[0] * 0.3, -1, side[2] * 0.3], w, unit([side[0] * 0.5 * (1 - up), 1, side[2] * 0.5 * (1 - up)]));
  const grip = fist(m, "L"), points = unit(lerp(unit([flat[0], -0.25, flat[2]]), D, up)); // what the bow points at
  const brace = plus(grip, points, -BRACE);
  // the right hand: hip, string, cheek, and past the ear when he lets go
  let hand = null, amount = 0, elbow = [-flat[0] * 0.6 + side[0] * 0.3, -0.7, -flat[2] * 0.6 + side[2] * 0.3];
  if (T > 0 && T < lowered) {
    const mouth = plus(Q.mouth, Q.axis, 0.03), lifted = plus(plus(Q.mouth, Q.axis, 0.34), side, 0.1), cheek = anchor;
    if (T < grasp) { hand = mouth; amount = smooth(0, grasp - 0.05, T); }
    else if (T < out) { hand = lerp(mouth, lifted, smooth(grasp, out, T)); amount = 1; }
    else if (T < onString) { const t = smooth(out, onString, T); hand = plus(lerp(lifted, brace, t), side, Math.sin(t * Math.PI) * 0.1); amount = 1; }
    else if (T < release) { const pull = smooth(onString + 0.28, drawn, T), still = Math.sin(T * 31 + m.seed * 9) * 0.0025 * smooth(drawn - 0.1, drawn, T); hand = plus(lerp(brace, cheek, pull), [0, 1, 0], still); amount = 1; const back = pull; elbow = lerp(elbow, plus([-D[0], -D[1], -D[2]], [0, 1, 0], -0.28), back); }
    else { const t = T - release, fly = 1 - Math.exp(-t * 16); hand = plus(plus(cheek, D, -0.17 * fly), [0, 1, 0], -0.03 * fly); amount = 1 - smooth(0.25, lowered - release, t); elbow = plus([-D[0], -D[1], -D[2]], [0, 1, 0], -0.28); }
    handTo(m, "R", hand, elbow, amount * w);
  }
  const pinch = fist(m, "R");
  // what is seen of it: the bow bends as far as the string is drawn, and trembles afterwards
  const holds = T >= onString && T < release, t = T - release, shiver = t > 0 && t < 0.5 ? Math.sin(t * 95) * 0.035 * Math.exp(-t * 11) : 0;
  m.string = holds ? pinch : plus(brace, points, shiver);
  m.points = holds ? unit(from(pinch, grip)) : points; m.bends = holds ? Math.max(0, Math.hypot(...from(pinch, grip)) - BRACE) / (DRAWN - BRACE) : 0;
  m.arrow = T >= grasp && T < release ? { nock: pinch, axis: holds ? m.points : unit(lerp(plus([-Q.axis[0], -Q.axis[1], -Q.axis[2]], side, smooth(grasp, onString, T) * 0.8), from(pinch, grip), smooth(out - 0.05, onString, T))) } : null;
  m.canted = unit([side[0] * 0.5 * (1 - up), 1, side[2] * 0.5 * (1 - up)]); m.leaves = grip;
}

// The quiver hangs on his right hip, leaning back
function quiver(m) {
  const at = rotate(m.pose, hips, -0.205, -0.02, -0.075, [0, 0, 0]), axis = rotate(m.pose, hips, -0.14, 0.92, -0.36, [0, 0, 0]);
  const middle = [at[0] + m.at[0], at[1] + m.at[1], at[2] + m.at[2]];
  return { middle, axis, mouth: plus(middle, axis, 0.27) };
}

const turned = new Float32Array(12);
/** Draws the bow, its string, the arrow he holds and his quiver */
export function showArcher(m) {
  if (m.quiver) { const Q = quiver(m); showArm("quiver", frame(turned, Q.axis, [Math.sin(m.angle), 0, Math.cos(m.angle)], Q.middle)); }
  if (m.weapon !== "bow") return;
  const w = smooth(0, 1, m.bowing || 0), s = Math.sin(m.angle), c = Math.cos(m.angle), grip = fist(m, "L");
  // while he walks he carries it level beside him, with the string up
  const carried = [s, 0.12, c], axis = m.canted ? unit(lerp(carried, m.canted, w)) : carried, points = m.points && w > 0 ? unit(lerp([0, -1, 0], m.points, w)) : [0, -1, 0];
  frame(m.arm, axis, points, grip);
  const M = m.arm, bends = (m.bends || 0) * w, tall = 1 - bends * 0.13, deep = 1 + bends * 1.05; for (let k = 3; k < 6; k++) M[k] *= tall; for (let k = 6; k < 9; k++) M[k] *= deep;
  showArm("bow", M);
  const nock = m.string && w > 0.02 ? lerp(plus(grip, [M[6] / deep, M[7] / deep, M[8] / deep], -BRACE), m.string, w) : null;
  const tip = (up) => [M[9] + M[3] * up * 0.655 - M[6] * BRACE, M[10] + M[4] * up * 0.655 - M[7] * BRACE, M[11] + M[5] * up * 0.655 - M[8] * BRACE];
  const cord = (p, q) => { const l = Math.hypot(...from(p, q)); frame(turned, from(p, q), points, p); for (let k = 3; k < 6; k++) turned[k] *= l; showArm("string", turned); };
  if (nock) { cord(tip(-1), nock); cord(nock, tip(1)); } else cord(tip(-1), tip(1));
  if (m.arrow) { const A = m.arrow; frame(m.guardArm, A.axis, [0, 1, 0.01], plus(A.nock, A.axis, 0.4)); showArm("arrow", m.guardArm); }
}
