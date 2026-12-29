// What happens when two men come closer than a sword's length: they lock weapons, shove shield against shield, kick, grab, tear a
// shield away, run each other over. Each clash moves both men together, and the stronger of the two usually comes out better.
import { clamp } from "./lib.js";
import { act, chest, flinch, handR, hips, isSpear } from "./soldier.js";
import { drop } from "./arms.js";

const LONG = { lock: [1.3, 2.7], shields: [1.4, 3], grab: [1.1, 2.1], tear: [0.55, 0.75], kick: [0.35, 0.45] }, GAP = { lock: 1.06, shields: 1.2, grab: 0.8, tear: 1.12, kick: 1.12 };
const blade = (m) => m.weapon && !isSpear(m.weapon) && m.weapon !== "bow";

/** Which clashes these two could have now, the likeliest several times */
export function choices(x, y) {
  const list = []; if (x.weapon && y.weapon && x.weapon !== "bow" && y.weapon !== "bow") list.push("lock", "lock"); if (x.shield && y.shield) list.push("shields", "shields", "shields"); list.push("kick", "kick");
  if (!x.shield && blade(x)) list.push("grab", "grab"); if (y.shield && (x.weapon === "axe" || x.weapon === "khopesh")) list.push("tear"); return list;
}
export function begin(b, f, kind, x, y) {
  const r = b.r, [lo, hi] = LONG[kind], worth = (m) => m.skill * b.might(m) * (0.5 + 0.5 * m.health), a = worth(x) ** 1.6, c = worth(y) ** 1.6;
  f.clash = { kind, x, y, at: b.now, lasts: r.between(lo, hi), gap: GAP[kind], wins: r() < a / (a + c) ? x : y, side: r() < 0.5 ? 1 : -1, phase: r() * 6, push: 0, close: false }; f.circle = r.between(-0.5, 0.5); x.hot = y.hot = b.now; b.count[kind] = (b.count[kind] || 0) + 1;
}
const ease = (m, to) => (m.hold = { ...to, k: m.hold?.k || 0, on: true });
const loose = (...men) => { for (const m of men) { if (m.hold) m.hold.on = false; m.leanTo = 0; } };
const at = (m, joint, dy = 0) => [m.at[joint * 3], m.at[joint * 3 + 1] + dy, m.at[joint * 3 + 2]];
const stagger = (b, m, ux, uz, far, lasts = 0.45) => { m.lunge = { at: b.now, until: b.now + lasts, ux, uz, far }; };

/** One step of a clash. True while it goes on. */
export function move(b, f) {
  const c = f.clash, { x, y } = c, r = b.r; if (x.fall || y.fall || !x.fight || !y.fight) { loose(x, y); f.clash = null; return false; }
  const dx = y.x - x.x, dz = y.z - x.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, sx = uz * c.side, sz = -ux * c.side, t = b.now - c.at, other = c.wins === x ? y : x, way = c.wins === x ? 1 : -1, shake = Math.sin(b.now * 23 + c.phase) * 0.012 + Math.sin(b.now * 37) * 0.007;
  if (!c.close) { if (l < c.gap + 0.22) { c.close = true; c.at = b.now; if (c.kind === "lock" || c.kind === "shields") { b.happen(c.kind === "lock" ? "clang" : "thud", x, y, [(x.at[6] + y.at[6]) / 2, x.y + 1.4, (x.at[8] + y.at[8]) / 2]); flinch(x, -ux, 0, -uz, 0.7); flinch(y, ux, 0, uz, 0.7); } b.happen("clash", x, y, null, c.kind); } else if (t > 1.6) { f.clash = null; loose(x, y); return false; } else return true; }
  // who gives ground: to and fro at first, and then the winner's way
  const late = clamp(t / c.lasts), mx = (x.at[chest * 3] + y.at[chest * 3]) / 2, mz = (x.at[chest * 3 + 2] + y.at[chest * 3 + 2]) / 2, ground = Math.min(x.y, y.y);
  c.push = c.kind === "kick" || c.kind === "tear" ? 0 : (Math.sin(t * 3.1 + c.phase) * 0.55 * (1 - late) + way * late * late * 1.5);
  if (c.kind === "lock") {
    const high = ground + 1.36 + Math.sin(t * 2.2 + c.phase) * 0.07 + shake;
    for (const [m, s] of [[x, 1], [y, -1]]) { const spear = isSpear(m.weapon), back = 0.2, q = spear ? 0.16 : 0.13; m.leanTo = 0.15 + (m === c.wins ? 0.08 : -0.1) * late; ease(m, { R: [mx - ux * s * back - sx * s * q, high - (spear ? 0.02 : 0.14), mz - uz * s * back - sz * s * q], axis: spear ? [sx * s * 0.86, 0.5, sz * s * 0.86] : [sx * s * 0.62 + ux * s * 0.18, 0.8, sz * s * 0.62 + uz * s * 0.18], L: m.shield ? null : spear ? [mx - ux * s * back + sx * s * 0.34, high + 0.2, mz - uz * s * back + sz * s * 0.34] : (() => { const n = m === x ? y : x, p = at(n, handR, -0.12); return [p[0] - ux * s * 0.05, p[1], p[2] - uz * s * 0.05]; })() }); }
  } else if (c.kind === "shields") {
    for (const [m, s] of [[x, 1], [y, -1]]) { m.leanTo = 0.24 + (m === c.wins ? 0.06 : -0.16) * late; ease(m, { L: [mx - ux * s * 0.1 + shake, ground + 1.13 + shake, mz - uz * s * 0.1], face: [ux * s, 0.05, uz * s], R: [m.x - ux * s * 0.12 + sx * s * 0.34, ground + 1.32, m.z - uz * s * 0.12 + sz * s * 0.34], axis: isSpear(m.weapon) ? [ux * s, -0.12, uz * s] : [ux * s * 0.4, 0.9, uz * s * 0.4] }); }
    if (r() < 0.03) b.happen("dust", x, y, [mx, ground + 0.1, mz]);
  } else if (c.kind === "grab") {
    // he holds the other's weapon arm up in the air, and his own blade looks for a way in
    const p = [mx + sx * 0.22, ground + 1.72 + Math.sin(t * 2.7) * 0.05 + shake, mz + sz * 0.22], stab = c.wins === x ? Math.max(0, (late - 0.78) / 0.22) : 0, w = at(y, hips, 0.14); x.leanTo = 0.06; y.leanTo = -0.04 - 0.1 * late;
    ease(y, { R: p, axis: [sx * 0.4 - ux * 0.3, 0.8, sz * 0.4 - uz * 0.3], L: [x.at[chest * 3] - ux * 0.02 + ux * 0.14, x.y + 1.34, x.at[chest * 3 + 2] + uz * 0.14] });
    const pull = 0.84 - stab * 0.42; ease(x, { L: [p[0], p[1] - 0.1, p[2]], R: [w[0] - ux * pull - sx * 0.14, w[1] - 0.04, w[2] - uz * pull - sz * 0.14], axis: [ux, 0.18, uz] });
  } else if (c.kind === "tear") {
    const p = y.shieldAt ? [y.x + y.shieldAt[0], y.y + y.shieldAt[1] + 0.3, y.z + y.shieldAt[2]] : at(y, chest), k = clamp(t / 0.3), back = clamp((t - 0.3) / 0.3); ease(x, { R: [p[0] - ux * (0.3 + back * 0.3), p[1] + 0.1 - back * 0.35, p[2] - uz * (0.3 + back * 0.3)], axis: [ux * 0.9, 0.4 - k * 0.5, uz * 0.9] }); x.leanTo = 0.2 - back * 0.4; y.leanTo = back * 0.25;
  } else if (c.kind === "kick" && !c.kicked) { c.kicked = true; x.want = Math.atan2(dx, dz); const k = act(x, r.pick(["kick", "kick2", "kick3"]), { rate: 1.25, fade: 0.12 }); c.lasts = k + 0.02; }
  if (t < c.lasts) return true;
  // ---- how it ends
  loose(x, y); f.clash = null; const X = c.wins, Y = other, vx = X === x ? ux : -ux, vz = X === x ? uz : -uz, p = at(Y, chest); f.turn = f.men.indexOf(X); f.next = b.now + r.between(0.08, 0.3);
  const down = (m, s, how) => b.topple(m, [vx * s, 0.5, vz * s], X, how), sure = (m) => m.role === "general" || m.role === "chief";
  if (c.kind === "lock") { const q = r(); b.happen("clang", X, Y, [mx, ground + 1.4, mz]); if (q < 0.24 && !sure(Y) && Y.weapon) { throwAway(b, Y, "R", [vx * 1.5 + sx * 2.2, 2.6, vz * 1.5 + sz * 2.2]); Y.exposed = true; flinch(Y, vx, 0, vz, 0.8); } else if (q < 0.5) down(Y, 2.1); else { flinch(Y, vx, 0, vz, 1.6); stagger(b, Y, vx, vz, r.between(0.7, 1.1)); Y.exposed = true; } }
  if (c.kind === "shields") { b.happen("thud", X, Y, p); if (r() < 0.6) down(Y, 2.6); else { flinch(Y, vx, 0, vz, 1.9); stagger(b, Y, vx, vz, r.between(1, 1.6), 0.6); Y.exposed = true; } }
  if (c.kind === "grab") {
    if (X === x) { b.happen("cut", x, y, at(y, hips, 0.15)); if (r() < 0.72 && !(sure(y) && !f.mortal)) b.kill(y, x, [vx * 0.8, 0, vz * 0.8], { kind: 4 }); else { y.health = Math.max(0.15, y.health - 0.4); y.blood += 0.15; flinch(y, vx, 0, vz, 1.4); stagger(b, y, vx, vz, 0.8); y.exposed = true; } x.idleUntil = b.now + 0.6; }
    else { flinch(x, vx, 0, vz, 2); b.happen("thud", y, x, at(x, chest)); r() < 0.4 ? b.topple(x, [vx * 2, 0.4, vz * 2], y) : (stagger(b, x, vx, vz, 1.1), (x.exposed = true)); }
  }
  if (c.kind === "tear") { if (X === x && y.shield) { b.happen("thud", x, y, p); throwAway(b, y, "L", [-ux * 2.4 + sx, 1.6, -uz * 2.4 + sz]); flinch(y, -ux, 0, -uz, 1.2); y.exposed = true; } else { f.turn = f.men.indexOf(y); x.exposed = true; } }
  if (c.kind === "kick") { b.happen("thud", x, y, at(y, hips, 0.2)); f.turn = f.men.indexOf(x); flinch(y, ux, 0.2, uz, 1.8); if (r() < (y.shield ? 0.3 : 0.45) * (X === x ? 1.3 : 0.6) && !sure(y)) b.topple(y, [ux * 2.7, 0.3, uz * 2.7], x, { legs: 0.7 }); else { stagger(b, y, ux, uz, r.between(0.8, 1.4), 0.5); y.exposed = true; } f.next = b.now + 0.75; }
  return false;
}
/** His weapon or his shield flies out of his hand */
export function throwAway(b, m, hand, [x, y, z]) { if (hand === "R") { if (!m.weapon) return; drop(m.weapon, m.arm.slice(), x, y, z, b.ground); m.weapon = null; } else { if (!m.shield) return; drop(m.shield, m.guardArm.slice(), x, y, z, b.ground); m.shield = null; } }
