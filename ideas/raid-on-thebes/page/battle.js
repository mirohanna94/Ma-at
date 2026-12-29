// The battle: who stands where, who fights whom, one man against one man, and what every blow does. Nothing is planned beforehand.
import { chance, clamp } from "./lib.js";
import { MOVES } from "./moves.js";
import { BASH, CUTS, STABS, act, asSolid, chest, die, flinch, head, hips, isSpear, moveSoldier, showHeld, soldier, strikePoint } from "./soldier.js";
import { beginArms, endArms, frame, moveDropped, showArm } from "./arms.js";

export const OURS = 0, THEIRS = 1;
const GAP = { spear: 1.72, sword: 1.32, khopesh: 1.18, axe: 1.18, club: 1.2, torch: 1.2, bow: 1.1 };
const ROWS = 460;

export function battle(o) {
  const r = chance(o.seed ?? 1), ground = o.ground || (() => 0), solid = o.solid || [], happen = o.happen || (() => {});
  const b = { men: [], fights: [], arrows: [], now: 0, r, ground, power: [1, 1], left: [0, 0], lost: [0, 0], fled: [0, 0], slowest: 1, solidAt: null, events: [] };
  const free = Array.from({ length: ROWS }, (_, k) => ROWS - 1 - k);
  b.add = (side, x, z, angle, more = {}) => {
    if (!free.length && !recycle()) return null;
    const m = soldier(r, side, more); Object.assign(m, { x, z, y: ground(x, z), angle, want: angle, row: free.pop(), goal: more.goal || null, task: more.task || "stand", role: more.role || "fighter", next: r() * 0.5, post: more.post || null }); b.men.push(m); return m;
  };
  // the room of somebody who fell long ago, and whom nobody is looking at, is given to a newcomer
  function recycle() { const k = b.men.findIndex((m) => (m.fall && m.fall.still > 0.6 && b.now - m.fell > 14 && !m.seen) || m.gone); if (k < 0) return false; free.push(b.men[k].row); b.men.splice(k, 1); return true; }

  // ---- where the fallen lie, so that others fall on top of them
  const heaps = new Map(), heapKey = (x, z) => Math.floor(x / 2) + "," + Math.floor(z / 2);
  function lyingNear(m) { const out = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const h = heaps.get(heapKey(m.x + i * 2, m.z + j * 2)); if (h) out.push(...h); } return out; }
  function rest(m) { if (m.rested) return; m.rested = true; const p = []; asSolid(m, p); const k = heapKey(m.at[0], m.at[2]); heaps.has(k) ? heaps.get(k).push(...p) : heaps.set(k, p); }

  function kill(m, by, push, how = {}) {
    if (m.fall) return; const l = Math.hypot(push[0], push[2]) || 1, facing = (push[0] * Math.sin(m.angle) + push[2] * Math.cos(m.angle)) / l; // below 0: he is pushed backwards
    const kinds = [
      { tone: 0.16, legs: 0.2, where: chest }, // drops where he stands
      { tone: 0.55, legs: 0.25, where: chest, hold: 2 }, // goes to his knees, holding his belly, and then over
      { tone: 0.32, legs: 1.5, where: chest, strong: 1.5 }, // thrown back off his feet
      { tone: 0.42, legs: 0.6, where: head, strong: 1.15 }, // hit on the head, turns as he falls
      { tone: 0.8, legs: 0.45, where: hips, hold: 2 }, // folds up slowly
      { tone: 0.5, legs: 1.1, where: chest, hold: 1 }, // staggers, hands at his chest
    ];
    const pick = how.kind ?? (facing > 0.3 ? r.pick([0, 1, 3, 4]) : r.pick([0, 1, 2, 3, 4, 5])), k = kinds[pick], s = (k.strong || 1) * (how.strong || 1);
    m.blood = clamp(m.blood + r.between(0.1, 0.24), 0, 0.42); m.fell = b.now;
    die(m, o.step || 1 / 60, { ...k, push: [push[0] * s, (push[1] || 0) * s + (pick === 2 ? 1.1 : 0), push[2] * s] }, ground, lyingNear(m)); m.fallKind = pick;
    b.lost[m.side]++; happen("fall", m, by); if (m.fight) part(m.fight);
  }
  b.kill = kill;
  function part(f) { const k = b.fights.indexOf(f); if (k >= 0) b.fights.splice(k, 1); for (const m of f.men) { m.fight = null; m.foe = null; m.look = null; if (!m.fall && m.task === "fight") { m.task = m.role === "fighter" ? "seek" : "stand"; m.vx = m.vz = 0; m.alert = b.now + r.between(1.2, 2.6); } } }
  function pair(p, q) { const f = { men: [p, q], next: b.now + r.between(0.15, 0.8), turn: r() < 0.5 ? 0 : 1, blows: 0, since: b.now, circle: r.between(-0.5, 0.5) }; for (const [m, n] of [[p, q], [q, p]]) { m.fight = f; m.foe = n; m.task = "fight"; m.goal = null; } b.fights.push(f); happen("meet", p, q); return f; }
  b.pair = pair;

  // ---- one blow and its answer
  function blow(f, x = f.men[f.turn], y = f.men[1 - f.turn], first = 0) {
    const dx = y.x - x.x, dz = y.z - x.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    const bash = x.shield && r() < 0.13, clip = bash ? r.pick(BASH) : isSpear(x.weapon) ? r.pick(STABS) : r.pick(CUTS), rate = r.between(1.0, 1.22), hitIn = MOVES[clip].hit / rate;
    const edge = (x.skill * b.power[x.side] * (0.6 + 0.4 * x.health)) / (y.skill * b.power[y.side] * (0.55 + 0.45 * y.health)), deadly = clamp((bash ? 0.0 : 0.20) * edge * (f?.blows > 7 ? 1.7 : 1) * (y.exposed ? 1.6 : 1), 0, 0.7);
    let fate = r(); fate = fate < deadly ? "die" : fate < deadly + 0.17 * edge ? "wound" : y.shield || y.weapon ? (r() < 0.75 ? "stop" : "dodge") : "dodge"; if (bash && fate !== "dodge") fate = "shove";
    if (y.role === "general" && fate === "die" && !b.nobodySafe) fate = "stop"; if (y.role === "town") fate = "die"; const high = clip.startsWith("chop") || clip === "leap" || clip === "jab", at = b.now + hitIn - first;
    const where = high ? (fate === "die" && !isSpear(x.weapon) ? head : chest) : r() < 0.5 ? chest : hips, side = r.between(-0.09, 0.09), point = [0, 0, 0];
    const mark = () => { const k = where * 3, off = where === chest ? 0.16 : where === head ? 0.08 : 0.06; point[0] = y.at[k] - ux * 0.10 + uz * side; point[1] = y.at[k + 1] + off; point[2] = y.at[k + 2] - uz * 0.10 - ux * side; if (fate === "stop") { point[0] -= ux * 0.34; point[2] -= uz * 0.34; } if (fate === "dodge") { point[0] -= ux * 0.25; point[2] -= uz * 0.25; point[1] -= 0.05; } return point; };
    x.want = Math.atan2(dx, dz); act(x, clip, { rate, mark: bash ? null : mark, fade: 0.14, share: fate === "stop" ? 0.7 : 0.9 }); x.lunge = { at: b.now, until: at, ux, uz, far: clamp(l - GAP[x.weapon || "sword"] + (isSpear(x.weapon) ? 0.30 : 0.36), 0.1, 0.8) };
    if (fate === "stop") { if (y.shield) y.block = { at, point: mark() }; else y.parry = { at, high }; } if (fate === "dodge") y.lunge = { at: at - 0.28, until: at + 0.08, ux, uz, far: r.between(0.45, 0.7), lean: true };
    b.events.push({ at, do: () => {
      if (x.fall || y.fall) return; const from = strikePoint(x, [0, 0, 0]);
      if (fate === "die") { happen("cut", x, y, from); const s = r.between(1.5, 2.8); kill(y, x, [ux * s + uz * side * 9, r.between(-0.2, 0.7), uz * s - ux * side * 9]); x.idleUntil = b.now + r.between(0.3, 1.1); }
      else if (fate === "wound") { happen("cut", x, y, from); y.health = Math.max(0.15, y.health - r.between(0.2, 0.42)); y.blood = clamp(y.blood + r.between(0.05, 0.13), 0, 0.36); flinch(y, ux + uz * side * 5, (r() - 0.5) * 0.8, uz - ux * side * 5, r.between(0.9, 1.5)); y.lunge = { at: b.now, until: b.now + 0.35, ux, uz, far: r.between(0.25, 0.55) }; if (y.act && y.act.hit / y.act.rate > 0) y.act.mark = null; y.exposed = r() < 0.5; }
      else if (fate === "stop") { happen(y.shield ? "thud" : "clang", x, y, from); flinch(y, ux, 0, uz, y.shield ? 0.5 : 0.35); flinch(x, -ux, r() - 0.5, -uz, 0.35); y.lunge = { at: b.now, until: b.now + 0.25, ux, uz, far: r.between(0.05, 0.22) }; y.exposed = false; }
      else if (fate === "shove") { happen("thud", x, y, from); flinch(y, ux, 0, uz, 1.5); y.lunge = { at: b.now, until: b.now + 0.4, ux, uz, far: r.between(0.5, 0.9) }; y.exposed = true; }
      else happen("miss", x, y, from);
    } });
    x.hot = y.hot = b.now; if (!f) return;
    f.blows++; const answer = r() < 0.4; f.turn = r() < 0.68 ? 1 - f.turn : f.turn; f.next = at + (answer ? r.between(0.12, 0.3) : r.between(0.45, 1.3)); f.last = b.now;
  }

  b.strike = (x, y) => blow(null, x, y);

  // ---- arrows
  b.shoot = (x, y, z, tx, ty, tz, side, more = {}) => { const d = Math.hypot(tx - x, tz - z), t = clamp(d / (more.fast || 34), 0.35, 2.6), v = [(tx - x) / t, (ty - y) / t + 4.9 * t, (tz - z) / t]; b.arrows.push({ p: [x, y, z], v, side, m: new Float32Array(12), stuck: 0, burning: more.burning }); if (b.arrows.length > 380) b.arrows.splice(b.arrows.findIndex((a) => a.stuck), 1); };
  function moveArrows(dt) {
    for (const a of b.arrows) {
      if (a.on) { if (a.on.fall && a.on.fall.still > 0.6 && b.now - a.on.fell > 40) a.gone = true; }
      if (!a.stuck) {
        a.v[1] -= 9.8 * dt; for (let k = 0; k < 3; k++) a.p[k] += a.v[k] * dt; frame(a.m, a.v, [0, 1, 0], a.p); const g = ground(a.p[0], a.p[2]);
        if (a.v[1] < 2 && a.p[1] < g + 2.1) for (const m of b.men) { if (m.side === a.side || m.fall || m.gone) continue; const dx = m.x - a.p[0], dz = m.z - a.p[2]; if (dx * dx + dz * dz > 0.16 || a.p[1] > m.y + 1.75) continue; if (m.shield && r() < 0.8) { happen("thud", null, m, a.p); m.block = { at: b.now, point: a.p.slice() }; flinch(m, a.v[0] * 0.02, 0, a.v[2] * 0.02, 0.4); a.v = [a.v[0] * -0.1, 1.5, a.v[2] * -0.1]; break; } const s = 0.06; happen("cut", null, m, a.p); if (r() < 0.36 && m.role !== "general") kill(m, null, [a.v[0] * s, 0.2, a.v[2] * s]); else { m.health -= 0.35; m.blood += 0.08; flinch(m, a.v[0] * 0.04, 0, a.v[2] * 0.04, 0.9); } a.gone = true; break; }
        if (a.p[1] < g) { a.stuck = b.now; const n = Math.hypot(...a.v); for (let k = 0; k < 3; k++) a.p[k] -= (a.v[k] / n) * 0.22; frame(a.m, a.v, [0, 1, 0], a.p); if (r() < 0.3) happen("land", null, null, a.p); }
      }
      showArm("arrow", a.m);
    }
    if (b.arrows.some((a) => a.gone)) b.arrows = b.arrows.filter((a) => !a.gone);
  }

  // ---- finding somebody to fight
  let search = 0;
  function look() {
    const open = [[], []]; for (const m of b.men) if (!m.fall && !m.gone && !m.fight && ["seek", "charge", "hold"].includes(m.task) && m.role !== "general") open[m.side].push(m);
    for (const m of open[OURS]) { let best = null, far = (m.task === "hold" ? 4.2 : 16) ** 2; for (const n of open[THEIRS]) { if (n.fight) continue; const d = (n.x - m.x) ** 2 + (n.z - m.z) ** 2; if (d < far) { far = d; best = n; } } m.near = best; if (best && far < 3.4 ** 2 && !m.fight) pair(m, best); }
    for (const m of open[THEIRS]) { if (m.fight) continue; let best = null, far = 20 ** 2; for (const n of open[OURS]) { if (n.fight) continue; const d = (n.x - m.x) ** 2 + (n.z - m.z) ** 2; if (d < far) { far = d; best = n; } } m.near = best; }
    // nobody waits politely: a man without a foe strikes at one who is busy with his friend
    for (const m of [...open[OURS], ...open[THEIRS]]) { if (m.fight || m.act || b.now < (m.next || 0)) continue; m.next = b.now + r.between(0.5, 1.4); let best = null, far = (GAP[m.weapon] || 1.2) + 0.75; for (const f of b.fights) { const n = f.men[m.side === f.men[0].side ? 1 : 0]; if (n.side === m.side) continue; const d = Math.hypot(n.x - m.x, n.z - m.z); if (d < far) { far = d; best = n; } } if (best && r() < 0.5) blow(null, m, best); }
  }

  // ---- steps
  const cells = new Map();
  function steer(m, dt) {
    let gx = 0, gz = 0, pace = 0;
    const f = m.fight;
    if (f) {
      const n = m.foe, dx = n.x - m.x, dz = n.z - m.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; m.want = Math.atan2(dx, dz); m.look = [n.at[head * 3], n.at[head * 3 + 1], n.at[head * 3 + 2]];
      const gap = Math.max(GAP[m.weapon] || 1.2, GAP[n.weapon] || 1.2) + (f.ready ? 0 : 0.0), off = l - gap; if (Math.abs(off) < 0.3) f.ready = true;
      const push = clamp(off * 2.2, -1.4, l > 3 ? m.pace * 4 : 2.4); m.back = push < -0.1; gx = ux * push + uz * f.circle * 0.55; gz = uz * push - ux * f.circle * 0.55; if (m.act) { gx *= 0.15; gz *= 0.15; } pace = 1;
    } else if (m.goal) {
      const dx = m.goal[0] - m.x, dz = m.goal[1] - m.z, l = Math.hypot(dx, dz), top = (m.goal[2] || 3.6) * m.pace; const s = Math.min(top, l * 2.2); if (l < (m.goal[3] || 0.3)) { const done = m.goal.done; m.goal = null; done?.(m); } else { gx = (dx / l) * s; gz = (dz / l) * s; pace = 1; if (s > 0.4) m.want = Math.atan2(gx, gz); }
      m.look = null; m.back = false;
    } else if ((m.task === "seek" || m.task === "charge") && m.near && !m.near.fall && !m.near.fight) { const dx = m.near.x - m.x, dz = m.near.z - m.z, l = Math.hypot(dx, dz) || 1, s = clamp(l * 1.2, 1.2, 4.2 * m.pace); gx = (dx / l) * s; gz = (dz / l) * s; pace = 1; m.want = Math.atan2(dx, dz); }
    else if (m.task === "seek") { const p = b.press?.[m.side]; if (p) { const dx = p[0] - m.x + (m.seed - 0.5) * (p[2] || 8), dz = p[1] - m.z + (((m.seed * 7) % 1) - 0.5) * (p[3] || 14), l = Math.hypot(dx, dz) || 1; if (l > 2) { const s = clamp(l * 0.5, 1, 3.4 * m.pace); gx = (dx / l) * s; gz = (dz / l) * s; m.want = Math.atan2(dx, dz); } } }
    else if (m.task === "hold" && m.post) { const dx = m.post[0] - m.x, dz = m.post[1] - m.z, l = Math.hypot(dx, dz); if (l > 0.35) { const s = Math.min(3.2, l * 1.6); gx = (dx / l) * s; gz = (dz / l) * s; if (l > 1.6) m.want = Math.atan2(dx, dz); else m.want = m.post[2]; } else m.want = m.post[2]; if (m.near && l < 3) m.want = Math.atan2(m.near.x - m.x, m.near.z - m.z); }
    // room for each other
    const c = Math.floor(m.x / 1.5), d = Math.floor(m.z / 1.5); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const cell = cells.get((c + i) * 4096 + d + j); if (cell) for (const n of cell) { if (n === m || n === m.foe) continue; const dx = m.x - n.x, dz = m.z - n.z, l = dx * dx + dz * dz; if (l < 0.95 && l > 1e-6) { const q = Math.sqrt(l), s = ((0.975 - q) / q) * 3.4; gx += dx * s; gz += dz * s; } } }
    if (m.act && !m.lunge) { gx *= 0.3; gz *= 0.3; }
    const q = Math.min(1, dt * (pace ? 7 : 9)); m.vx += (gx - m.vx) * q; m.vz += (gz - m.vz) * q; let vx = m.vx, vz = m.vz;
    if (m.lunge) { const g = m.lunge; if (b.now >= g.until) m.lunge = null; else if (b.now >= g.at) { const s = g.far / Math.max(0.08, g.until - g.at); vx += g.ux * s; vz += g.uz * s; } }
    m.x += vx * dt; m.z += vz * dt;
    for (const [sx, sz, rad, dx2 = 0, dz2 = 0] of solid) { const x = m.x - sx, z = m.z - sz; if (dx2) { const px = clamp(x, -dx2, dx2), pz = clamp(z, -dz2, dz2), ex = x - px, ez = z - pz, l = Math.hypot(ex, ez); if (l < rad) { if (l > 1e-4) { m.x = sx + px + (ex / l) * rad; m.z = sz + pz + (ez / l) * rad; } else if (dz2 - Math.abs(z) < dx2 - Math.abs(x)) m.z = sz + Math.sign(z || 1) * (dz2 + rad); else m.x = sx + Math.sign(x || 1) * (dx2 + rad); } } else { const l = x * x + z * z; if (l < rad * rad && l > 1e-6) { const s = rad / Math.sqrt(l); m.x = sx + x * s; m.z = sz + z * s; } } }
    if (!f && !m.goal && Math.hypot(m.vx, m.vz) > 1.2 && m.task !== "hold") m.want = Math.atan2(m.vx, m.vz);
  }

  b.step = (dt) => {
    b.now += dt; o.step = dt; o.plan?.(b, dt);
    b.events = b.events.filter((e) => (e.at <= b.now ? (e.do(), false) : true));
    if ((search -= dt) < 0) { search = 0.15; look(); }
    cells.clear(); for (const m of b.men) { if (m.fall || m.gone) continue; const k = Math.floor(m.x / 1.5) * 4096 + Math.floor(m.z / 1.5), c = cells.get(k); c ? c.push(m) : cells.set(k, [m]); }
    for (const f of b.fights.slice()) { const [p, q] = f.men, l = Math.hypot(p.x - q.x, p.z - q.z); if (l > 9) { part(f); continue; } if (f.ready && b.now > f.next && l < 2.6 && !p.act && !q.act) blow(f); }
    b.left = [0, 0];
    for (const m of b.men) { if (m.gone) continue; if (!m.fall) { b.left[m.side]++; steer(m, dt); } else if (m.fall.still > 0.6) rest(m); moveSoldier(m, dt, b.now, ground); }
  };
  b.show = (dt) => { beginArms(); for (const m of b.men) if (!m.gone) showHeld(m); moveDropped(dt); moveArrows(dt); endArms(); };
  b.leave = (m) => { if (m.fight) part(m.fight); m.gone = true; b.fled[m.side]++; };
  return b;
}
