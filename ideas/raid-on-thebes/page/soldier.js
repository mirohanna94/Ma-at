// One soldier: what his body does from moment to moment. The battle (battle.js) tells him where to go and whom to fight.
import * as THREE from "./three.js";
import { clamp, mix, smooth } from "./lib.js";
import { BONE, BONES, info } from "./men.js";
import { MOVES, UPPER, blend, heading, place, reach, rotate, sample, toward, twist } from "./moves.js";
import { drop, frame, showArm } from "./arms.js";
import { fallen, facesUp, jolt, moveFall, startFall } from "./fall.js";

const { hips, spine, chest, neck, head, armL, foreL, handL, armR, foreR, handR, thighL, shinL, footL, thighR, shinR, footR } = BONE;
const LOWER = Float32Array.from(UPPER, (u) => 1 - u);
const SKINS = { egypt: ["#a5663c", "#ae7046", "#9a5d35", "#8e532e", "#b57a50"], libya: ["#bd8a60", "#c4946a", "#b38056", "#ca9c74", "#b8865c"] };
const WOOL = ["#a62f20", "#96281b", "#b03a26", "#8a2419", "#a62f20", "#7d3a22"], LINEN = ["#f3ead6", "#f6efdf", "#efe4cc", "#f3ead6"];
export const CUTS = ["chop", "chop2", "chop3", "swing", "swing2", "leap"], STABS = ["stab", "stab2", "jab", "hook"], BASH = ["bash", "bash2"];
export const isSpear = (w) => w === "spear";
const FISTS = ["jab", "hook"];
export { FISTS };
const RUNS = ["run", "run2", "run3", "run4"], GUARDS = ["guard", "guard2", "guard3"];
// how far along a weapon it bites
const BITE = { spear: 1.36, khopesh: 0.42, axe: 0.42, sword: 0.6, club: 0.52, torch: 0.5 };

const other = new Float32Array(BONES * 4), otherRoot = [0, 0, 0], v = [0, 0, 0], a = [0, 0, 0], e = [0, 0, 0], P = [0, 0, 0];
const colour = (c) => new THREE.Color(c);

export function soldier(r, side, o = {}) {
  const egypt = side === 0, kind = o.kind || (egypt ? r.pick(["egyptian", "egyptian", "cropped"]) : "libyan");
  const m = {
    side, kind, x: 0, y: 0, z: 0, vx: 0, vz: 0, angle: 0, want: 0, speed: 0, health: 1, skill: o.skill ?? r.between(0.8, 1.2), size: 1, seed: r(), row: -1, blood: 0, wind: 0.3,
    tone: colour(r.pick(egypt ? SKINS.egypt : SKINS.libya)), cloth: colour(egypt ? r.pick(LINEN) : r.pick(WOOL)), kohl: egypt ? 0.85 : 0.1, beard: egypt ? r() * 0.2 : 1, wears: o.wears ?? (egypt ? 0 : r() < 0.7 ? 3 : 0),
    weapon: o.weapon || (egypt ? r.pick(["spear", "spear", "spear", "khopesh", "axe"]) : r.pick(["sword", "sword", "sword", "axe", "spear", "club"])), shield: o.shield ?? (egypt ? "tower" : r() < 0.45 ? "round" : null),
    pose: new Float32Array(BONES * 4), at: new Float32Array(BONES * 3), before: { pose: new Float32Array(BONES * 4), at: new Float32Array(BONES * 3) }, root: [0, 0, 0],
    run: r.pick(RUNS), guard: r.pick(GUARDS), pace: r.between(0.94, 1.08), clip: "stand", time: r() * 3, rate: 1, fade: 0, fading: 0.2, from: null, fromRoot: [0, 0, 0], act: null, kick: [0, 0, 0, 0, 0, 0], arm: new Float32Array(12), guardArm: new Float32Array(12), aim: [0, 0, 1], task: "stand", foe: null, shieldUp: 0, draw: 0, still: 0, fresh: true,
  };
  if (m.tone) m.tone.offsetHSL(0, 0, r.between(-0.03, 0.03));
  return m;
}
export function play(m, clip, { fade = 0.2, rate = 1, time = 0 } = {}) {
  if (!MOVES[clip]) throw new Error("no move " + clip);
  m.from ??= new Float32Array(BONES * 4); m.from.set(m.pose); m.fromRoot = [m.at[0] - m.x, m.at[1] - m.y, m.at[2] - m.z];
  m.fade = m.fading = m.fresh ? 0 : fade; m.clip = clip; m.time = time; m.rate = rate;
}
/** An act takes the whole body for a while: a blow, a block, a stumble. */
export function act(m, clip, o = {}) { m.act = { clip, lasts: MOVES[clip].lasts, hit: MOVES[clip].hit, rate: 1, ...o }; play(m, clip, { fade: o.fade ?? 0.16, rate: m.act.rate }); return m.act.hit / m.act.rate; }
export function flinch(m, x, y, z, strong = 1) { m.kick[3] += z * strong * 7; m.kick[4] += y * strong * 5; m.kick[5] += -x * strong * 7; }

const sway = (m, bone, share) => { const [x, y, z] = m.kick, l = Math.hypot(x, y, z) * share; if (l < 0.002) return; const s = Math.sin(l / 2) / (l / share); twist(m.pose, bone, Math.cos(l / 2), x * s, y * s, z * s); };

/** One step of time for a living man. `ground(x, z)` is the height under him. */
export function moveSoldier(m, dt, now, ground) {
  if (m.fall) { m.moved = moveFall(m.fall, dt, ground, m.lying); return; }
  m.before.pose.set(m.pose); m.before.at.set(m.at);
  // his legs go no faster than he does
  const quick = Math.min(Math.hypot(m.vx, m.vz), (m.really ?? 99) * 1.15 + 0.08); m.speed += (quick - m.speed) * Math.min(1, dt * 10); m.y += (ground(m.x, m.z) - m.y) * Math.min(1, dt * 12);
  m.ready = m.task === "fight" || (m.alert || 0) > now;
  // he breaks into a run and drops out of it once, and doesn't flicker between the two in a crowd; his spear stays down for a moment after
  m.running = m.speed > (m.running ? 1.3 : 2); if (m.running) m.lowered = now + 1.2;
  // which move
  const far = Math.atan2(Math.sin(m.want - m.angle), Math.cos(m.want - m.angle)); m.angle += clamp(far, -dt * 7, dt * 7) * Math.min(1, Math.abs(far) * 4 + 0.2);
  if (m.act) { if (m.time >= m.act.lasts - 0.02) endAct(m); }
  if (!m.act) {
    let clip = m.idle || (m.ready ? m.guard : "stand");
    if (m.running) clip = m.run; else if (m.speed > 0.35 && !m.ready) clip = m.hurt ? "limp" : "walk";
    if (clip !== m.clip) play(m, clip, { fade: 0.25, time: m.seed * MOVES[clip].lasts });
    m.rate = MOVES[clip].speed > 0.5 ? clamp(m.speed / MOVES[clip].speed, 0.6, 1.5) : 0.8 + m.seed * 0.4;
  }
  m.time += dt * m.rate;
  sample(m.clip, m.time, m.pose, m.root);
  // small steps while he keeps his guard
  if (m.ready && !(!m.act && m.clip === m.run) && m.speed > 0.12) { m.steps = (m.steps || 0) + dt * Math.max(0.75, m.speed / 1.39) * (m.back ? -1 : 1); sample("walk", m.steps, other, otherRoot); const t = clamp(m.speed / 0.7, 0, 0.85); m.root[1] = mix(m.root[1], otherRoot[1], t); blend(m.pose, null, other, null, t, LOWER); }
  heading(m.pose, m.root, m.angle);
  m.lean = (m.lean || 0) + ((m.leanTo || 0) - (m.lean || 0)) * Math.min(1, dt * 7);
  if (m.speed > 2.4 || Math.abs(m.lean) > 0.01) { const lean = clamp((m.speed - 2.4) * 0.05, 0, 0.12) + m.lean, c = Math.cos(m.angle), s = Math.sin(m.angle), q = Math.sin(lean / 2); for (const b of [spine, chest, neck, head, armL, foreL, handL, armR, foreR, handR, BONE.clavicleL, BONE.clavicleR]) twist(m.pose, b, Math.cos(lean / 2), c * q, 0, -s * q); }
  if (m.fade > 0) { const t = m.fade / m.fading; blend(m.pose, m.root, m.from, m.fromRoot, t * t * (3 - 2 * t)); m.fade -= dt; }
  // what a blow did to him swings back like a spring
  const k = m.kick; for (let c = 0; c < 3; c++) { k[c + 3] += (-k[c] * 130 - k[c + 3] * 13) * dt; k[c] = clamp(k[c] + k[c + 3] * dt, -0.7, 0.7); }
  if (Math.abs(k[0]) + Math.abs(k[1]) + Math.abs(k[2]) > 0.004) { sway(m, spine, 0.45); for (const b of [chest, BONE.clavicleL, BONE.clavicleR, armL, foreL, handL, armR, foreR, handR]) sway(m, b, 0.85); sway(m, neck, 1.1); sway(m, head, 1.5); }
  P[0] = m.root[0] + m.x; P[1] = m.root[1] + m.y; P[2] = m.root[2] + m.z; place(m.pose, P, m.at);
  if (!m.act) plant(m, dt); else m.foot = null;
  hands(m, dt, now);
  if (m.look) lookAt(m, m.look, dt);
  m.wind = clamp(0.25 + m.speed * 0.28 + Math.abs(k[0]) + Math.abs(k[2]), 0, 1.6); m.fresh = false;
}
/** The foot that carries him stays where he put it, until it has to go */
const LEGS = [[thighL, shinL, footL], [thighR, shinR, footR]];
function plant(m, dt) {
  const f = (m.foot ??= [{ on: 0 }, { on: 0 }]), rest = info.joints[footL][1];
  LEGS.forEach(([thigh, shin, foot], k) => {
    const o = f[k], i = foot * 3, x = m.at[i], y = m.at[i + 1], z = m.at[i + 2], low = y - m.y - rest; const slip = o.x === undefined ? 9 : Math.hypot(x - o.x, z - o.z) / Math.max(dt, 1e-4); o.x = x; o.z = z;
    if (o.held) { if (low > 0.075 || Math.hypot(x - o.px, z - o.pz) > 0.3) o.held = false; } else if (low < 0.045 && slip < Math.max(0.5, m.speed * 0.55) && o.on < 0.1) { o.held = true; o.px = x; o.pz = z; }
    o.on = clamp(o.on + (o.held ? dt * 22 : -dt * 11)); if (o.on > 0.01) reach(m.pose, m.at, thigh, shin, foot, o.px, y, o.pz, o.on);
  });
}
function endAct(m) {
  // where the move carried him is where he now stands
  const c = Math.cos(m.angle), s = Math.sin(m.angle); sample(m.clip, 99, other, otherRoot); const dx = c * otherRoot[0] + s * otherRoot[2], dz = -s * otherRoot[0] + c * otherRoot[2]; m.x += dx; m.z += dz;
  const done = m.act.done; m.act = null; play(m, m.guard, { fade: 0.22, time: m.seed }); done?.();
}
function lookAt(m, to, dt) {
  m.gaze ??= [Math.sin(m.angle), 0, Math.cos(m.angle)]; const x = to[0] - m.at[head * 3], y = to[1] - m.at[head * 3 + 1] - 0.08, z = to[2] - m.at[head * 3 + 2], l = Math.hypot(x, y, z) || 1, t = Math.min(1, dt * 7);
  m.gaze[0] += (x / l - m.gaze[0]) * t; m.gaze[1] += (y / l - m.gaze[1]) * t; m.gaze[2] += (z / l - m.gaze[2]) * t; rotate(m.pose, head, 0, 0, 1, v); const q = toward(...v, ...m.gaze, 0.75, 0.85); twist(m.pose, head, ...q); const h = toward(...v, ...m.gaze, 0.35, 0.35); twist(m.pose, neck, ...h);
}

const G = { L: null, R: null };
function grip(side) { return (G[side] ??= { at: info.grip["at" + side].map((x, k) => x - info.joints[side === "L" ? handL : handR][k]), axis: info.grip["axis" + side] }); }
function fist(m, side, out) { const b = side === "L" ? handL : handR, g = grip(side); rotate(m.pose, b, ...g.at, out); for (let k = 0; k < 3; k++) out[k] += m.at[b * 3 + k]; return out; }
const toFist = (m, side, x, y, z, amount, pole) => { const b = side === "L" ? handL : handR, g = grip(side); rotate(m.pose, b, ...g.at, v); side === "L" ? reach(m.pose, m.at, armL, foreL, handL, x - v[0], y - v[1], z - v[2], amount, pole) : reach(m.pose, m.at, armR, foreR, handR, x - v[0], y - v[1], z - v[2], amount, pole); };

function hands(m, dt, now) {
  const s = Math.sin(m.angle), c = Math.cos(m.angle), A = m.act, X = m.at;
  const from = (fx, fy, side) => [m.x + s * fx + c * side, m.y + fy, m.z + c * fx - s * side]; // in front of him, up, and to his left
  if (m.rising) { rotate(m.pose, handR, ...grip("R").axis, a); m.lastAxis = [a[0], a[1], a[2]]; return; }
  // ---- the shield arm
  if (m.shield && !(A && MOVES[A.clip].hand === "l")) {
    // the fist is held against his own chest, a forearm's length before it, with the elbow tucked in: the shield goes where he goes
    const run = m.running, ch3 = chest * 3, near = (fx, fy, side) => [X[ch3] + s * fx + c * side, X[ch3 + 1] + fy, X[ch3 + 2] + c * fx - s * side], round = m.shield === "round", beat = run ? Math.sin((m.time / MOVES[m.clip].lasts) * 12.57) * 0.014 : 0;
    let [x, y, z] = run ? near(0.27, -0.16 + beat, 0.17) : m.ready ? near(0.33, round ? -0.03 : -0.13, 0.11) : near(0.25, round ? -0.16 : -0.2, 0.19), amount = 1; const pole = [c * 0.35 - s * 0.25, -1, -s * 0.35 - c * 0.25];
    if (m.block) { const b = m.block, t = now - b.at, k = smooth(-0.26, -0.03, t) * (1 - smooth(0.16, 0.5, t)); const ch = chest * 3, dx = b.point[0] - X[ch], dy = b.point[1] - X[ch + 1], dz = b.point[2] - X[ch + 2], l = Math.hypot(dx, dy, dz) || 1, R = Math.min(0.5, l * 0.7) - 0.10 * Math.exp(-Math.max(0, t) * 9) * (t > 0 ? 1 : 0); x = mix(x, X[ch] + (dx / l) * R, k); y = mix(y, X[ch + 1] + 0.12 + (dy / l) * R, k); z = mix(z, X[ch + 2] + (dz / l) * R, k); amount = mix(amount, 1, k); if (t > 0.6) m.block = null; }
    const bx = X[ch3], by = X[ch3 + 1], bz = X[ch3 + 2]; m.arms ??= [x - bx, y - by, z - bz]; const q = Math.min(1, dt * (m.block ? 30 : 11)); m.arms[0] += (x - bx - m.arms[0]) * q; m.arms[1] += (y - by - m.arms[1]) * q; m.arms[2] += (z - bz - m.arms[2]) * q; m.shieldAt = [bx + m.arms[0] - m.x, by + m.arms[1] - m.y, bz + m.arms[2] - m.z];
    toFist(m, "L", m.x + m.shieldAt[0], m.y + m.shieldAt[1], m.z + m.shieldAt[2], amount, pole);
  }
  // ---- the bow: the left arm points at the mark, the right hand draws to the cheek
  if (m.weapon === "bow" && m.draw > 0) {
    const d = m.mark || [s, 0.25, c], l = Math.hypot(...d), sh = armL * 3, n = smooth(0, 0.35, m.draw); const lx = X[sh] + (d[0] / l) * 0.6, ly = X[sh + 1] + (d[1] / l) * 0.6, lz = X[sh + 2] + (d[2] / l) * 0.6; toFist(m, "L", lx, ly, lz, n);
    const k = smooth(0.3, 0.95, m.draw), nx = X[head * 3] - (d[0] / l) * 0.02 - c * 0.07, ny = X[head * 3 + 1] - 0.03, nz = X[head * 3 + 2] - (d[2] / l) * 0.02 + s * 0.07; fist(m, "L", a); toFist(m, "R", mix(a[0] - (d[0] / l) * 0.14, nx, k), mix(a[1] - (d[1] / l) * 0.14, ny, k), mix(a[2] - (d[2] / l) * 0.14, nz, k), n);
  }
  // ---- the blow lands where it should: the hand goes so that the bite of the weapon meets the mark
  const spear = isSpear(m.weapon);
  if (A && A.mark && MOVES[A.clip].hand === "r") { const t = m.time / A.rate - A.hit / A.rate, k = smooth(-0.2, -0.01, t) * (1 - smooth(0.05, 0.3, t)) * (A.share ?? 0.85); if (k > 0) { const mark = A.mark(), w = m.lastAxis || [s, 0, c], b = BITE[m.weapon] || 0.4; toFist(m, "R", mark[0] - w[0] * b, mark[1] - w[1] * b, mark[2] - w[2] * b, k); } }
  else if (spear && !A) { const run = m.running, c3 = chest * 3, close = (fx, fy, side) => [X[c3] + s * fx + c * side, X[c3 + 1] + fy, X[c3 + 2] + c * fx - s * side]; const [x, y, z] = run ? close(-0.02, -0.24, -0.27) : m.ready || m.lowered > now ? close(-0.02 + 0.03 * Math.sin(now * 2.3 + m.seed * 9), -0.17, -0.29) : from(0.2, 1.08, -0.3); toFist(m, "R", x, y, z, 1, run || m.ready ? [-s * 1 - c * 0.35, -0.35, -c * 1 + s * 0.35] : [-s * 0.6 - c * 0.35, -1, -c * 0.6 + s * 0.35]); }
  else if (m.parry) { const b = m.parry, t = now - b.at, k = smooth(-0.24, -0.03, t) * (1 - smooth(0.14, 0.45, t)); const [x, y, z] = from(0.42, b.high ? 1.62 : 1.18, -0.10); toFist(m, "R", x, y, z, k); if (t > 0.6) m.parry = null; }
  // ---- a clash puts both hands where they are needed
  const H = m.hold; if (H) { H.k = clamp(H.k + (H.on ? dt * 6 : -dt * 5)); if (H.k <= 0 && !H.on) m.hold = null; else { const k = smooth(0, 1, H.k); if (H.R) toFist(m, "R", ...H.R, k); if (H.L) toFist(m, "L", ...H.L, k); } }
  // ---- how the weapon points
  const wr = handR * 3, f = foreR * 3; rotate(m.pose, handR, ...grip("R").axis, a); e[0] = X[wr] - X[f]; e[1] = X[wr + 1] - X[f + 1]; e[2] = X[wr + 2] - X[f + 2]; const l = Math.hypot(...e) || 1; e[0] /= l; e[1] /= l; e[2] /= l;
  let d;
  if (spear) {
    let [x, y, z] = m.ready || m.running || m.lowered > now ? [s, m.running ? 0.16 : 0.05 + 0.24 * Math.min(m.rank || 0, 4), c] : [s * 0.02, 1, c * 0.02]; if (m.foe && m.task === "fight") { x = m.foe.at[chest * 3] - X[wr]; y = m.foe.at[chest * 3 + 1] + 0.1 - X[wr + 1]; z = m.foe.at[chest * 3 + 2] - X[wr + 2]; } const n = Math.hypot(x, y, z) || 1; d = [x / n, y / n, z / n];
  } else { d = [a[0] * 0.78 + e[0] * 0.62, a[1] * 0.78 + e[1] * 0.62, a[2] * 0.78 + e[2] * 0.62]; if (m.parry) { const t = now - m.parry.at, k = smooth(-0.22, -0.03, t) * (1 - smooth(0.12, 0.4, t)), q = m.parry.high ? [c * 0.9 + s * 0.2, 0.25, -s * 0.9 + c * 0.2] : [s * 0.4 + c * 0.25, 0.85, c * 0.4 - s * 0.25]; for (let i = 0; i < 3; i++) d[i] = mix(d[i], q[i], k); } }
  if (H?.axis && m.weapon) { const n = Math.hypot(...H.axis) || 1, k = smooth(0, 1, H.k); for (let i = 0; i < 3; i++) d[i] = mix(d[i], H.axis[i] / n, k); }
  if (spear) { m.lastAxis ??= d.slice(); const q = Math.min(1, dt * 14); for (let i = 0; i < 3; i++) m.lastAxis[i] += (d[i] - m.lastAxis[i]) * q; } else m.lastAxis = d;
  { const n = Math.hypot(...m.lastAxis) || 1; for (let i = 0; i < 3; i++) m.lastAxis[i] /= n; }
  // the wrist turns towards it as far as a wrist can
  twist(m.pose, handR, ...toward(...a, ...m.lastAxis, 0.75, 0.7));
}
/** Draws what he holds */
export function showHeld(m) {
  if ((m.fall && !m.down) || m.hidden) return;
  if (m.fall) { if (m.weapon && m.weapon !== "bow") { fist(m, "R", a); rotate(m.pose, handR, ...grip("R").axis, e); m.lastAxis = [e[0], e[1] * 0.4, e[2]]; frame(m.arm, m.lastAxis, [0, 1, 0.01], [a[0], Math.max(a[1], m.y + 0.05), a[2]]); showArm(m.weapon, m.arm); } if (m.shield) { fist(m, "L", a); frame(m.guardArm, [m.at[3] - m.at[0], 0.02, m.at[5] - m.at[2]], [0, 1, 0], [a[0], Math.max(a[1], m.y + 0.1), a[2]]); showArm(m.shield, m.guardArm); } return; }
  if (m.weapon && m.weapon !== "bow") { fist(m, "R", a); const f = foreR * 3, w = handR * 3; e[0] = m.at[w] - m.at[f]; e[1] = m.at[w + 1] - m.at[f + 1]; e[2] = m.at[w + 2] - m.at[f + 2]; frame(m.arm, m.lastAxis || [0, 1, 0], e, a); showArm(m.weapon, m.arm); }
  if (m.weapon === "bow") { fist(m, "L", a); const d = m.draw > 0 && m.mark ? m.mark : [Math.sin(m.angle), 0, Math.cos(m.angle)]; frame(m.arm, [0, 1, 0.0001], d, a); showArm("bow", m.arm); if (m.draw > 0.1) { fist(m, "R", v); const l = Math.hypot(...d) || 1, D = [d[0] / l, d[1] / l, d[2] / l]; frame(m.guardArm, D, [0, 1, 0], [v[0] + D[0] * 0.36, v[1] + D[1] * 0.36, v[2] + D[2] * 0.36]); showArm("arrow", m.guardArm); } }
  if (m.shield) {
    fist(m, "L", a); const s = Math.sin(m.angle), c = Math.cos(m.angle); let x = s, y = 0.08, z = c; if (m.hold?.face && m.hold.on) { [x, y, z] = m.hold.face; } else if (m.block) { const q = m.block.point; x = q[0] - a[0]; y = (q[1] - a[1]) * 0.8; z = q[2] - a[2]; } else if (!m.ready) { const t = m.running ? 0.35 : 0.22; x = s + c * t; z = c - s * t; }
    const n = Math.hypot(x, y, z) || 1; m.face ??= [x / n, y / n, z / n]; for (const [i, q] of [[0, x / n], [1, y / n], [2, z / n]]) m.face[i] += (q - m.face[i]) * 0.3;
    const F = m.face, up = [-F[0] * F[1], 1 - F[1] * F[1] * 0.5, -F[2] * F[1]]; const tilt = m.block ? 0 : 0.06; up[0] += c * tilt; up[2] -= s * tilt; frame(m.guardArm, up, F, a); showArm(m.shield, m.guardArm);
  }
  if (m.load) { fist(m, "L", a); frame(m.guardArm, [0, 1, 0], [0, 0, 1], [a[0], a[1] - 0.24, a[2]]); showArm("sack", m.guardArm); }
}
export function strikePoint(m, out) { fist(m, "R", out); const b = BITE[m.weapon] || 0.4; for (let k = 0; k < 3; k++) out[k] += (m.lastAxis?.[k] || 0) * b; return out; }
/** Knocked off his feet, but alive. What he holds stays in his hands. */
export function topple(m, dt, how, lying) { m.fall = startFall(m, m.before, dt, how); m.lying = lying; m.down = true; m.act = null; m.hold = null; m.leanTo = m.lean = 0; m.block = m.parry = null; m.draw = 0; }
/** From where he lies he gets back onto his feet */
export function getUp(m, ground) {
  const up = facesUp(m.fall), clip = up ? "rise2" : "rise", X = m.at; sample(clip, 0, other, otherRoot); place(other, otherRoot, was);
  // the recording is turned so that its body lies the way his does
  const c3 = chest * 3, angle = Math.atan2(X[c3] - X[0], X[c3 + 2] - X[2]) - Math.atan2(was[c3] - was[0], was[c3 + 2] - was[2]), c = Math.cos(angle), s = Math.sin(angle);
  m.angle = m.want = angle; m.x = X[0] - (c * otherRoot[0] + s * otherRoot[2]); m.z = X[2] - (-s * otherRoot[0] + c * otherRoot[2]); m.y = ground(m.x, m.z); m.vx = m.vz = m.speed = 0; m.kick.fill(0); m.fall = null; m.down = false; m.rising = true; m.gaze = null; m.face = null; m.shieldAt = m.arms = null; m.foot = null;
  act(m, clip, { rate: 1.75, fade: 0.5, done() { m.rising = false; } });
}
const was = new Float32Array(BONES * 3);
export function die(m, dt, how, ground, lying) {
  if (m.down) { showHeld(m); if (m.weapon) drop(m.weapon, m.arm.slice(), 0, 0.3, 0, ground); if (m.shield) drop(m.shield, m.guardArm.slice(), 0, 0.2, 0, ground); m.weapon = m.shield = m.load = null; m.down = false; m.task = "dead"; m.health = 0; jolt(m.fall, how.push); return; }
  if (m.fall) return;
  const r = Math.random; showHeld(m); // so that both frames are right when he lets go
  if (m.weapon) { drop(m.weapon, m.arm.slice(), m.vx * 0.5 + (how.push?.[0] || 0) * 0.2, 0.6 + r(), m.vz * 0.5 + (how.push?.[2] || 0) * 0.2, ground); }
  if (m.shield) drop(m.shield, m.guardArm.slice(), m.vx * 0.4 + (how.push?.[0] || 0) * 0.3, 0.4 + r() * 0.5, m.vz * 0.4 + (how.push?.[2] || 0) * 0.3, ground);
  m.weapon = m.shield = m.load = null; m.fall = startFall(m, m.before, dt, how); m.lying = lying; m.act = null; m.task = "dead"; m.health = 0;
}
export const asSolid = (m, out) => m.fall && fallen(m.fall, out);
export { hips, chest, head, handR };
