// The camera works like a small film crew: it picks its next place from what is happening, and never the same way twice.
import * as THREE from "./three.js";
import { clamp, smooth } from "./lib.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function directorFor(war, { ground, random }) {
  const F = war.field, LINE = F.line, GATE = F.gate.x, P = F.front, r = random, any = (a, b) => a + r() * (b - a), pick = (l) => l[Math.floor(r() * l.length)], b = war.b;
  const d = { view: { eye: V(-4, 9, 3), look: V(-90, 1, 0), lens: 40, roll: 0 }, mine: false, shot: null, fresh: true, subjects: [] }, eye = V(0, 0, 0), look = V(0, 0, 0); let time = 0, lasts = 0, recent = [], held = null, shut = 0, yaw = 0, pitch = 0.3, dist = 10; const centre = V(0, 1, 0);
  const tall = () => innerHeight > innerWidth, wide = (lens) => (tall() ? Math.min(75, lens * 1.55) : lens);
  const spot = (m, up = 1.25) => V(m.at[6], m.y + up, m.at[8]);
  const middle = (list) => { const c = V(0, 1.2, 0); if (!list.length) return V(LINE, 1.2, 0); for (const m of list) { c.x += m.x / list.length; c.z += m.z / list.length; } return c; };
  const foes = () => b.men.filter((m) => m.side === 1 && !m.fall && !m.gone), us = () => b.men.filter((m) => m.side === 0 && !m.fall && !m.gone && m.role !== "town" && !m.within);
  // how many men stand between the camera and what it wants to see
  const blocked = (from, to, not) => { const dx = to.x - from.x, dz = to.z - from.z, l = Math.hypot(dx, dz) || 1; let n = 0; for (const m of b.men) { if (m.fall || m.gone || not.includes(m)) continue; const x = m.x - from.x, z = m.z - from.z, t = (x * dx + z * dz) / l; if (t < -0.3 || t > l - 0.4) continue; const off = Math.abs(x * dz - z * dx) / l; if (off < 0.55) n += t < 1.2 ? 4 : 1; } for (const [sx, sz, , w = 0, h = 0] of war.solids || []) if (Math.abs(from.x - sx) < w + 1.9 && Math.abs(from.z - sz) < h + 1.9) n += 90; for (let k = 1; k < 5; k++) if (war.ways && from.y < 2.6 && !war.ways.open(from.x, from.z, to.x, to.z)) n += 12; for (let k = 1; k < 5; k++) if (within(from.x + dx * k * 0.2, from.y, from.z + dz * k * 0.2)) n += 12; return n; };

  // is that place inside a wall, a statue or a gate?
  const within = (x, y, z, room = 0.3) => (y < 2.6 && war.ways && Math.abs(z) > 5 && war.ways.blocked(x, z)) || (x > F.hall.x1 + 12 || (x > P.x0 && Math.abs(z) > F.gate.half - 0.2 + (x > P.x1 ? 40 : 0)) ? y < P.high : false) || (war.solids || []).some(([sx, sz, , w = 0, h = 0]) => Math.abs(x - sx) < w + room && Math.abs(z - sz) < h + room && y < (Math.abs(sx - GATE) < 1 ? P.high : 4.6));

  const SHOTS = {
    // before they meet
    road() { const z = any(-5, 5), s = pick([-1, 1]); return { lasts: any(5, 6.5), lens: 46, at(t, e, l) { const f = Math.max(war.front, F.camp - 38); e.set(LINE + 28 - t * 1.4, 26 - t * 1.5, z + s * (20 - t * 1.2)); l.set(f - 6, 1, 0); } }; },
    runners() { const z = any(-3, 3), low = any(0.55, 1.3); if (war.front > LINE - 28) return null; return { lasts: any(3.2, 4.4), lens: 24, at(t, e, l) { const f = war.front; if (f > LINE - 20) return true; e.set(f + 17 - t * 0.4, low, z); l.set(f - 4, 1.35, z * 0.4); } }; },
    beside() { const s = pick([-1, 1]); return { lasts: any(3, 4.2), lens: 34, at(t, e, l) { const f = Math.min(war.front, LINE - 6); e.set(f + 3.5, 1.5, s * (F.road.half + 0.2)); l.set(f - 4.5 - t, 1.3, -s * 2); } }; },
    line() { const z = any(-6, 6), s = pick([-1, 1]); return { lasts: any(3, 4.2), lens: 38, at(t, e, l) { e.set(LINE + 3.6, 2.15, z + s * t * 0.35); l.set(LINE - 30, 1.2, z * 0.5 - s * 3); } }; },
    faces() { const s = pick([-1, 1]), z = any(-4, 4); return { lasts: any(3, 4), lens: 27, at(t, e, l) { e.set(LINE - 6.5, 1.35, z + s * (5 - t * 0.5)); l.set(LINE, 1.42, z - s * (1 - t * 0.5)); } }; },
    bows() { const m = pick(b.men.filter((m) => m.role === "archer" && !m.fall)); if (!m) return null; const s = pick([-1, 1]); return { lasts: any(3, 4), lens: 32, at(t, e, l) { e.set(m.x - 3.2, m.y + 1.5, m.z + s * (3.4 - t * 0.2)); l.set(m.x + 0.4, m.y + 1.45, m.z); } }; },
    // the fight
    duel(only) {
      // two men who are really at it, best of all while they're locked together or one of them is down; nobody who is stuck somewhere
      const all = b.fights.filter((f) => f.ready && !f.men.some((m) => m.stuck > 0.3 || m.gone)), hot = all.filter((f) => (f.clash?.close && b.now - f.clash.at < 0.9) || f.men.some((m) => m.down)), fresh = (l) => l.filter((f) => !recent.includes(f)), open = only ? [only] : fresh(hot).length && r() < 0.8 ? fresh(hot) : fresh(all); if (!open.length) return null; let best = null, low = 1e9;
      for (let k = 0; k < 70; k++) { const f = pick(open), [p, q] = f.men, c = spot(p).lerp(spot(q), 0.5), turn = any(0, 6.283), far = any(2.7, 4.6), up = any(-0.3, 0.95), e = V(c.x + Math.cos(turn) * far, 0, c.z + Math.sin(turn) * far); e.y = ground(e.x, e.z) + 1.25 + up; const across = Math.abs(Math.cos(turn) * (q.z - p.z) - Math.sin(turn) * (q.x - p.x)) / (Math.hypot(q.x - p.x, q.z - p.z) || 1), toSun = Math.cos(turn) * 0.9; const bad = blocked(e, c, [p, q]) * 2.2 + b.men.filter((m) => !m.fall && !m.gone && m !== p && m !== q && Math.hypot(m.x - e.x, m.z - e.z) < 1.7).length * 5 + (1 - across) * 1.6 - toSun * 0.5 + r() * 0.5 - (b.now - (p.hot || 0) < 1.5 ? 0.6 : 0); if (bad < low) { low = bad; best = { f, turn, far, up }; } }
      if (!only && low > 19) return null; const { f, turn, far, up } = best, way = pick([-1, 1]) * any(0.05, 0.16), [p, q] = f.men; recent.push(f); if (recent.length > 6) recent.shift(); const c = spot(p).lerp(spot(q), 0.5), goal = c.clone();
      return { lasts: only ? 14 : any(3.4, 6), who: [p, q], lens: any(33, 42), at(t, e, l, dt) { const fell = (p.fall && !p.down) || (q.fall && !q.down) || p.gone || q.gone; const a = spot(p, 1.2), z = spot(q, 1.2); if (p.fall) a.y = p.at[7]; if (q.fall) z.y = q.at[7]; goal.copy(a).lerp(z, p.fall ? 0.4 : q.fall ? 0.6 : 0.5); if (a.distanceTo(z) > 5) goal.copy(p.fall ? z : a); c.lerp(goal, Math.min(1, dt * 3)); const w = turn + way * t; e.set(c.x + Math.cos(w) * far, 0, c.z + Math.sin(w) * far); e.y = ground(e.x, e.z) + 1.25 + up; l.copy(c); l.y = Math.max(l.y, 0.7); if (fell && !this.end) this.end = t + 1.7; return this.end && t > this.end; } };
    },
    crash() { const m = middle(b.fights.length ? b.fights.flatMap((f) => f.men) : us().filter((q) => q.role === "fighter")); if (m.x > GATE - 27) return SHOTS.door(); const s = pick([-1, 1]); return { lasts: any(3.4, 4.8), lens: 40, at(t, e, l) { const z = m.z + s * (12 - t * 0.8), most = F.road.half - 0.8; e.set(m.x + 5 - t * 0.5, 3.4 - t * 0.1, Math.abs(m.z) < most ? clamp(z, -most, most) : z); l.set(m.x - 1, 1, m.z - s * 1.5); } }; },
    above() { const m = middle(b.fights.flatMap((f) => f.men)), a = m.x > GATE - 41 ? any(2.6, 3.7) : any(-0.8, 0.8); return { lasts: any(4, 5.2), lens: 44, at(t, e, l) { e.set(m.x + Math.cos(a + t * 0.05) * 30, 17 - t * 0.7, m.z + Math.sin(a + t * 0.05) * 30); l.set(m.x - 4 * Math.cos(a), 0, m.z); } }; },
    gateTop() { return { lasts: any(4, 5), lens: 40, at(t, e, l) { e.set(P.x0 - 6, 21 - t * 0.5, 4.5); l.set(LINE - 12, 0, 0); } }; },
    band() { const m = war.band.filter((m) => !m.fall && !m.gone && !(m.stuck > 0.3)); if (m.length < 3) return null; const c = middle(m), s = pick([-1, 1]); return { lasts: any(3.6, 4.6), lens: 36, at(t, e, l, dt) { c.lerp(middle(m.filter((q) => !q.fall && !q.gone)), Math.min(1, dt * 2)); e.set(c.x + 11, 2.1 + t * 0.2, c.z + s * 5); if (within(e.x, e.y, e.z, 1.2)) e.set(c.x - 10, 6, c.z + s * 5); l.copy(c); } }; },
    fire() { const f = war.burning[war.burning.length - 1]; if (!f) return null; return { lasts: any(3.6, 5), lens: 42, at(t, e, l) { e.set(f.at[0] - 26, 5 + t * 0.6, f.at[2] - 9); if (f.at[0] > P.x0 - 10) e.set(f.at[0] - 44, 6 + t * 0.5, f.at[2] * 0.5); l.set(f.at[0], 6, f.at[2]); } }; },
    door() { const s = pick([-1, 1]), y = any(1.5, 4); return { lasts: any(3.4, 4.6), lens: 40, at(t, e, l) { e.set(GATE - 32 + t * 0.7, y, s * 4.5); l.set(GATE - 4, 3.6, 0); } }; },
    inside() { return { lasts: any(3, 4), lens: 46, at(t, e, l) { e.set(F.hall.x0 + 13 - t * 0.5, 1.75, 1.4); l.set(GATE - 1, 2.6, 0); } }; },
    cheer() { const all = us().filter((m) => m.cheers), m = pick(all); if (!m) return null; const c = spot(m, 1.35), s = pick([-1, 1]); return { lasts: any(3.4, 4.6), lens: 34, at(t, e, l) { e.set(c.x - 5.2, 1.2, c.z + s * (2.6 - t * 0.5)); l.copy(c); } }; },
    fallen() { const m = pick(b.men.filter((m) => m.fall && !m.down && m.fall.still > 0.6)); if (!m) return null; const a = any(0, 6.28), x = m.at[0], z = m.at[2]; return { lasts: any(3.6, 5), lens: 36, at(t, e, l) { e.set(x + Math.cos(a + t * 0.05) * 3.6, 0.75 + t * 0.12, z + Math.sin(a + t * 0.05) * 3.6); l.set(x, 0.35 + t * 0.05, z); } }; },
    after() { return { lasts: any(4.5, 6), lens: 42, at(t, e, l) { e.set(LINE + 14 + t * 1.3, 4 + t * 1.1, 9); l.set(LINE - 14, 0.5, -2); } }; },
    chief() { const g = war.chief; if (!g || g.fall || g.gone) return null; const s = pick([-1, 1]); return { lasts: 2.6, who: [g], lens: 30, at(t, e, l) { const c = spot(g, 1.45); e.set(c.x + 4.4, c.y - 0.1, c.z + s * (2.2 - t * 0.3)); l.copy(c); return g.fall; } }; },
    champions() { const f = b.fights.find((f) => f.sworn); return f ? SHOTS.duel(f) : null; },
    captives() { const m = pick(b.men.filter((m) => m.task === "yield")); if (!m) return null; const a = any(0, 6.28); return { lasts: any(3.4, 4.6), lens: 34, at(t, e, l) { const c = spot(m, 0.95); e.set(c.x + Math.cos(a + t * 0.06) * 4, 1.5, c.z + Math.sin(a + t * 0.06) * 4); l.copy(c); } }; },
    chase() { const m = b.men.filter((m) => m.task === "chase" && !m.fall && m.speed > 2.5); if (m.length < 2) return null; const q = pick(m), s = pick([-1, 1]); return { lasts: any(3, 4), who: [q], lens: 32, at(t, e, l, dt) { const c = spot(q, 1.2); e.set(c.x - 5.5, 1.25, c.z + s * 2.4); l.set(c.x + 0.5, c.y - 0.1, c.z); return q.fall || q.speed < 1; } }; },
    general() { const g = war.speaker(), s = pick([-1, 1]); return { lasts: 1e9, who: [g], lens: 34, at(t, e, l) { const c = spot(g, 1.5), x = g.within ? -1 : 1; e.set(c.x + 2.1 * x, c.y + 0.28, c.z + s * (0.95 + t * 0.012)); l.set(c.x - 14 * x, c.y - 0.35, c.z - s * 1.3); } }; },
  };
  function next() {
    let list; if (!war.contact && !war.shutting) list = ["runners", "beside", "line", "faces", "bows", "road"]; else if (war.over) list = war.won ? war.chasing && b.now < war.chasing + 11 ? ["chase", "chase", "chase", "duel", "road"] : war.prisoners ? ["captives", "captives", "cheer", "after"] : ["cheer", "cheer", "cheer", "fallen", "after"] : war.waiting ? ["fire", "after", "road"] : ["fire", "door", "above", "after"];
    else if (war.shutting && !war.out) list = war.gate < 0.3 ? ["door", "inside", "band", "fire", "gateTop"] : ["door", "gateTop", "runners"]; else { list = ["duel", "duel", "duel", "duel", "crash", "above"]; if (war.band.some((m) => !m.fall && !m.gone)) list.push("band"); if (war.burning.length) list.push("fire"); if (b.fights.length > 12) list.push("gateTop"); }
    for (let k = 0; k < 14; k++) { const name = pick(list); if (name === d.name && name !== "duel") continue; const s = SHOTS[name](); if (!s) continue; s.at(0, eye, look, 1); if (within(eye.x, eye.y, eye.z)) continue; cut(name, s); return; } cut("above", SHOTS.above());
  }
  function cut(name, s) { d.shot = s; d.name = name; time = 0; lasts = s.lasts; d.fresh = true; d.subjects = s.who || []; s.at(0, eye, look, 1); }
  d.begin = () => cut("road", SHOTS.road());
  d.general = () => { if (!d.mine) cut("general", SHOTS.general()); }; d.chosen = (k) => { if (d.mine) return; const n = { hold: "line", charge: "line", shut: "gateTop", duel: "chief", arrows: "bows", back: "door", axes: "bows", chase: "chase", captives: "above", letgo: "cheer", people: "band", grain: "band", out: "door" }[k], s = n && SHOTS[n]?.(); s ? cut(n, s) : next(); };
  d.happened = (what) => { if (d.mine) return; if (what === "duel" && d.name !== "general") cut("champions", SHOTS.champions()); if (what === "contact" && d.name !== "general") cut("crash", SHOTS.crash()); if (what === "fire" && war.burning.length < 2 && r() < 0.8 && d.name !== "general") held = "fire"; if (d.name === "champions" && time < 14 && what !== "lost") return; if (what === "won" || what === "lost" || what === "left") held = what === "won" ? "crash" : "fire"; };
  d.take = () => { if (d.mine) return; d.mine = true; const v = d.view, w = v.eye.clone().sub(v.look); dist = clamp(w.length(), 3, 60); centre.copy(v.eye).addScaledVector(w.normalize(), -dist); yaw = Math.atan2(w.z, w.x); pitch = Math.asin(clamp(w.y, -0.05, 1)); };
  d.release = () => { d.mine = false; next(); };
  d.turn = (x, y) => { yaw += x * 0.005; pitch = clamp(pitch + y * 0.004, 0.02, 1.45); }; d.zoom = (k) => { dist = clamp(dist * k, 1.8, 170); };
  d.pan = (x, y) => { const k = dist * 0.0016, c = Math.cos(yaw), s = Math.sin(yaw); centre.x = clamp(centre.x + (s * x - c * y) * k, -240, 60); centre.z = clamp(centre.z + (-c * x - s * y) * k, -110, 110); };
  d.move = (dt, now, shake) => {
    const v = d.view; time += dt;
    if (d.mine) { eye.set(centre.x + Math.cos(yaw) * Math.cos(pitch) * dist, centre.y + Math.sin(pitch) * dist, centre.z + Math.sin(yaw) * Math.cos(pitch) * dist); eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 0.4); v.eye.lerp(eye, Math.min(1, dt * 12)); v.look.lerp(centre, Math.min(1, dt * 12)); v.lens += (wide(40) - v.lens) * Math.min(1, dt * 4); v.roll = 0; return; }
    if (!d.shot) { v.lens = wide(40); return; }
    if (held && time > 1.2 && d.name !== "general") { const s = SHOTS[held](); held = null; if (s) cut(d.name, s); }
    let done = d.shot.at(time, eye, look, dt); { const near = d.name !== "general" && b.men.some((m) => !m.fall && !m.gone && !m.hidden && Math.hypot(m.x - eye.x, m.z - eye.z) < 0.6 && Math.abs(m.y + 1 - eye.y) < 1.1); shut = near ? shut + dt : d.name !== "general" && within(eye.x, eye.y, eye.z, 0.15) ? shut + dt * 4 : 0; } if (shut > 0.25) { shut = 0; next(); d.shot.at(0, eye, look, dt); done = false; } if (d.name !== "general" && (time > lasts || done)) { next(); d.shot.at(0, eye, look, dt); }
    // held in the hand: it is never quite still
    const n = 0.5 + shake * 3, far = eye.distanceTo(look); eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 0.35); v.eye.copy(eye); v.look.copy(look); v.look.x += (Math.sin(now * 1.3) + Math.sin(now * 2.9 + 1) * 0.5 + shake * Math.sin(now * 41) * 2) * far * 0.0016 * n; v.look.y += (Math.sin(now * 1.7 + 2) + Math.sin(now * 3.7) * 0.4 + shake * Math.sin(now * 37 + 1) * 2) * far * 0.0015 * n; v.look.z += Math.sin(now * 1.1 + 4) * far * 0.0014 * n; v.roll = Math.sin(now * 0.9) * 0.0035 * n; v.lens = wide(d.shot.lens) * (1 - 0.03 * smooth(0, 6, time));
  };
  return d;
}
