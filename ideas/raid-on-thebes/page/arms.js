// Weapons and shields. They follow a hand while somebody holds them, and drop to the ground when he falls.
import * as THREE from "./three.js";
import { Builder, chance, copies, lathe, tube } from "./lib.js";

const WOOD = "#6e4c2f", BRONZE = "#c08a4a", DARK = "#3a2a1e";
const rod = (b, x, y0, y1, r0, r1, sides = 6) => b.add(tube(r1, r0, y1 - y0, sides), x, y0, 0);
// A flat blade from points down both edges: [height, front, back], in metres
function blade(b, points, thick) {
  for (let k = 0; k < points.length - 1; k++) {
    const [y0, f0, r0] = points[k], [y1, f1, r1] = points[k + 1], m0 = (f0 + r0) / 2, m1 = (f1 + r1) / 2, uv = [[0, 0], [0.2, 0], [0.2, 0.2], [0, 0.2]];
    for (const s of [-1, 1]) {
      const a = [0, y0, f0], c = [s * thick, y0, m0], d = [0, y0, r0], e = [0, y1, f1], g = [s * thick, y1, m1], h = [0, y1, r1];
      s > 0 ? (b.quad(c, a, e, g, uv), b.quad(d, c, g, h, uv)) : (b.quad(a, c, g, e, uv), b.quad(c, d, h, g, uv));
    }
  }
}
// Every weapon stands upright along y, with the hand at 0 and its edge towards +z
const MAKE = {
  spear(b) { b.use("plain", WOOD); rod(b, 0, -0.85, 1.15, 0.013, 0.012); b.use("gold", BRONZE); blade(b, [[1.13, 0.014, -0.014], [1.2, 0.034, -0.034], [1.27, 0.026, -0.026], [1.42, 0.001, -0.001]], 0.008); },
  khopesh(b) { b.use("plain", DARK); rod(b, 0, -0.07, 0.07, 0.016, 0.015); b.use("gold", BRONZE); blade(b, [[0.06, 0.013, -0.013], [0.2, 0.015, -0.011], [0.25, 0.05, 0.005], [0.32, 0.095, 0.045], [0.42, 0.105, 0.06], [0.5, 0.075, 0.04], [0.57, 0.012, 0.004]], 0.006); },
  axe(b) { b.use("plain", WOOD); rod(b, 0, -0.18, 0.5, 0.015, 0.013); b.use("gold", BRONZE); blade(b, [[0.36, 0.05, 0.0], [0.38, 0.115, -0.012], [0.43, 0.135, -0.012], [0.48, 0.115, -0.012], [0.5, 0.05, 0.0]], 0.007); },
  sword(b) { b.use("plain", DARK); rod(b, 0, -0.08, 0.08, 0.015, 0.014); b.use("gold", BRONZE).box(0, 0.08, 0, 0.03, 0.02, 0.12, { low: 1, under: true }); blade(b, [[0.09, 0.026, -0.026], [0.3, 0.023, -0.023], [0.62, 0.019, -0.019], [0.8, 0.001, -0.001]], 0.007); },
  club(b) { b.use("plain", WOOD).add(lathe([[0.012, -0.12], [0.015, 0], [0.018, 0.3], [0.034, 0.48], [0.04, 0.56], [0.02, 0.62], [0, 0.63]], 8)); },
  bow(b) { b.use("plain", "#7a5230"); const n = 10, at = (k) => { const t = (k / n) * 2 - 1; return [0, t * 0.66, 0.17 * (1 - t * t) - 0.03 * Math.max(0, Math.abs(t) - 0.8) * 5 - 0.0]; };
    for (let k = 0; k < n; k++) { const p = at(k), q = at(k + 1), d = Math.atan2(q[2] - p[2], q[1] - p[1]); b.add(tube(0.011, 0.012, Math.hypot(q[1] - p[1], q[2] - p[2]) + 0.01, 5), 0, p[1], p[2] - 0.17, { rx: d }); } },
  torch(b) { b.use("plain", WOOD); rod(b, 0, -0.2, 0.42, 0.014, 0.018); b.use("plain", "#1d130c").add(lathe([[0.02, 0.38], [0.045, 0.44], [0.05, 0.54], [0.03, 0.6], [0, 0.61]], 8)); },
  arrow(b) { b.use("plain", "#a9834f"); rod(b, 0, -0.4, 0.39, 0.0045, 0.0045, 5); b.use("cloth", "#e8dcc4").box(0, -0.36, 0, 0.002, 0.13, 0.04, { low: 1 }).box(0, -0.36, 0, 0.04, 0.13, 0.002, { low: 1 }); b.use("gold", BRONZE); blade(b, [[0.37, 0.004, -0.004], [0.385, 0.012, -0.012], [0.44, 0.001, -0.001]], 0.004); },
  // one metre of bowstring, to be drawn as long as it has to be
  string(b) { b.use("plain", "#d9c9a4"); rod(b, 0, 0, 1, 0.0028, 0.0028, 4); },
  quiver(b) { b.use("plain", "#8a4a2a").add(lathe([[0, -0.3], [0.04, -0.295], [0.047, -0.1], [0.056, 0.24], [0.06, 0.27], [0.052, 0.27], [0.03, 0.1]], 12)); b.use("plain", "#e4d2a6"); for (const y of [0.16, 0.235]) b.add(tube(0.0585, 0.0575, 0.022, 12), 0, y, 0); for (let k = 0; k < 7; k++) { const t = k * 0.9, x = Math.cos(t) * 0.03 * (k ? 1 : 0), z = Math.sin(t) * 0.03 * (k ? 1 : 0), y = 0.4 + (k % 3) * 0.02; b.use("plain", "#a9834f"); b.add(tube(0.0045, 0.0045, y - 0.05, 4), x, 0.05, z); b.use("cloth", k % 2 ? "#e8dcc4" : "#c9b48c").box(x, y - 0.11, z, 0.002, 0.1, 0.036, { low: 1 }).box(x, y - 0.11, z, 0.036, 0.1, 0.002, { low: 1 }); } },
  sack(b) { b.use("cloth", "#c8ae80").add(lathe([[0.02, -0.22], [0.17, -0.2], [0.2, -0.05], [0.15, 0.1], [0.05, 0.17], [0.08, 0.24]], 10)); },
  // the shield faces +z, with the grip at 0
  tower(b) { hide(b, 0.25, 0.46, true); },
  round(b) { hide(b, 0.29, 0.29, false); },
};
// A shield of cow hide over wood, gently curved, straight at the bottom and round at the top
function hide(b, wide, high, arch) {
  const N = 14, edge = (t) => { if (!arch) return [Math.sin(t * Math.PI * 2) * wide, -Math.cos(t * Math.PI * 2) * high]; const p = t * 4; if (p < 1) return [(p - 0.5) * 2 * wide * 0.92, -high]; if (p < 2) return [wide * (0.92 + 0.08 * (p - 1)), -high + (p - 1) * high * 1.25]; if (p < 3) { const a = (p - 2) * Math.PI; return [Math.cos(a) * wide, high * 0.25 + Math.sin(a) * high * 0.75]; } return [-wide * (1 - 0.08 * (p - 3)), high * 0.25 - (p - 3) * high * 1.25]; };
  const M = N * 4, bulge = (x, y) => 0.075 + 0.05 * (1 - (x / wide) ** 2) * (1 - 0.4 * (y / high) ** 2);
  for (const back of [0, 1]) {
    b.use("plain");
    for (let ring = 0; ring < 9; ring++) for (let k = 0; k < M; k++) {
      const p = edge(k / M), q = edge(((k + 1) / M) % 1), s0 = [0.002, 0.18, 0.34, 0.5, 0.64, 0.76, 0.86, 0.90, 0.925][ring], s1 = [0.18, 0.34, 0.5, 0.64, 0.76, 0.86, 0.90, 0.925, 1][ring], P = (e, s) => [e[0] * s, e[1] * s, bulge(e[0] * s, e[1] * s) - back * 0.012];
      b.dye(back ? "#7b5a3a" : ring === 8 ? "#5d3a22" : "#ffffff"); if (!back && ring < 8) b.dye(arch ? "#eadcc0" : "#c23a22"); if (!back && ring === 8 && !arch) b.dye("#5b1a12");
      const uv = [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]];
      back ? b.quad(P(p, s0), P(q, s0), P(q, s1), P(p, s1), uv) : b.quad(P(p, s0), P(p, s1), P(q, s1), P(q, s0), uv);
    }
  }
  // round spots, as on the shields in the game
  for (const [x, y, size, colour] of arch ? [[0.05, 0.13, 0.085, "#7a4526"], [-0.09, -0.12, 0.062, "#7a4526"], [0.08, -0.22, 0.054, "#7a4526"]] : [[0, 0, 0.075, "#d9a441"]]) {
    b.use("plain").dye(colour); const S = 18, on = (a, s) => { const px = x + Math.cos(a) * size * s, py = y + Math.sin(a) * size * s * 1.08; return [px, py, bulge(px, py) + (arch ? 0.004 : 0.004 + 0.03 * (1 - s * s))]; };
    for (let ring = 0; ring < 3; ring++) for (let k = 0; k < S; k++) { const a = (k / S) * Math.PI * 2, c = ((k + 1) / S) * Math.PI * 2, s0 = ring / 3 + 0.001, s1 = (ring + 1) / 3; b.quad(on(a, s0), on(a, s1), on(c, s1), on(c, s0), [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]]); }
  }
  b.use("plain", WOOD).box(0, -0.012, 0.02, 0.2, 0.024, 0.024, { low: 1, under: true });
}

const MOST = 520, sets = {};
export const arms = new THREE.Group();
export function makeArms() {
  for (const [name, make] of Object.entries(MAKE)) {
    const b = new Builder(); make(b);
    const g = new THREE.Group(), meshes = copies(b, Array.from({ length: name === "arrow" ? 400 : MOST }, () => [0, -50, 0, 0]), g);
    for (const m of meshes) { m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    arms.add(g); sets[name] = { meshes, n: 0, most: name === "arrow" ? 400 : MOST };
  }
}
export function beginArms() { for (const s of Object.values(sets)) s.n = 0; }
// m: 12 numbers, three axes and a place
export function showArm(name, m) {
  const s = sets[name];
  if (!s || s.n >= s.most) return;
  const o = s.n++ * 16;
  for (const mesh of s.meshes) { const a = mesh.instanceMatrix.array; a[o] = m[0]; a[o + 1] = m[1]; a[o + 2] = m[2]; a[o + 3] = 0; a[o + 4] = m[3]; a[o + 5] = m[4]; a[o + 6] = m[5]; a[o + 7] = 0; a[o + 8] = m[6]; a[o + 9] = m[7]; a[o + 10] = m[8]; a[o + 11] = 0; a[o + 12] = m[9]; a[o + 13] = m[10]; a[o + 14] = m[11]; a[o + 15] = 1; }
}
export function endArms() { for (const s of Object.values(sets)) for (const m of s.meshes) { m.count = s.n; m.visible = s.n > 0; m.instanceMatrix.needsUpdate = s.n > 0; } }

/** Fills m with a frame whose y runs along `axis` and whose z is as near as it can be to `edge`. */
export function frame(m, axis, edge, at) {
  let [ax, ay, az] = axis, l = 1 / (Math.hypot(ax, ay, az) || 1); ax *= l; ay *= l; az *= l;
  let [ex, ey, ez] = edge; const d = ex * ax + ey * ay + ez * az; ex -= d * ax; ey -= d * ay; ez -= d * az; l = Math.hypot(ex, ey, ez); if (l < 1e-4) { ex = az; ey = 0; ez = -ax; l = Math.hypot(ex, ez) || 1; } ex /= l; ey /= l; ez /= l;
  m[0] = ay * ez - az * ey; m[1] = az * ex - ax * ez; m[2] = ax * ey - ay * ex; m[3] = ax; m[4] = ay; m[5] = az; m[6] = ex; m[7] = ey; m[8] = ez; m[9] = at[0]; m[10] = at[1]; m[11] = at[2];
  return m;
}

// ---- things that have been dropped, or are flying
export const REACH = { spear: [-0.85, 1.42], khopesh: [-0.07, 0.57], axe: [-0.18, 0.5], sword: [-0.08, 0.8], club: [-0.12, 0.63], bow: [-0.66, 0.66], torch: [-0.2, 0.6], arrow: [-0.4, 0.44], tower: [-0.46, 0.46], round: [-0.29, 0.29], sack: [-0.2, 0.2] };
const dropped = [], r = chance(77);
export const clearDropped = () => (dropped.length = 0);
/** A held thing falls: it is two points joined by a stick, which is enough for it to tumble and lie flat. */
export function drop(name, m, vx, vy, vz, ground) {
  const [lo, hi] = REACH[name], p = [], v = [];
  for (const y of [lo, hi]) { p.push(m[9] + m[3] * y, m[10] + m[4] * y, m[11] + m[5] * y); const s = y === lo ? -1 : 1; v.push(vx + s * r.between(-0.7, 0.7), vy + s * r.between(-0.5, 0.9), vz + s * r.between(-0.7, 0.7)); }
  if (dropped.length > 420) dropped.splice(0, 1);
  dropped.push({ name, p, v, edge: [m[6], m[7], m[8]], long: hi - lo, lo, ground, still: 0, m: new Float32Array(12), thick: name === "tower" || name === "round" ? 0.05 : 0.02 });
}
export function moveDropped(dt) {
  for (const d of dropped) {
    if (d.still < 0.5) {
      const { p, v } = d; let quick = 0;
      for (const i of [0, 3]) {
        v[i + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) p[i + k] += v[i + k] * dt;
        const g = d.ground(p[i], p[i + 2]) + d.thick; if (p[i + 1] < g) { p[i + 1] = g; v[i + 1] = Math.abs(v[i + 1]) * 0.25; const f = Math.exp(-dt * 9); v[i] *= f; v[i + 2] *= f; }
        quick += Math.hypot(v[i], v[i + 1], v[i + 2]);
      }
      const x = p[3] - p[0], y = p[4] - p[1], z = p[5] - p[2], l = Math.hypot(x, y, z) || 1, s = ((l - d.long) / l) * 0.5;
      const c = [x * s, y * s, z * s]; for (let k = 0; k < 3; k++) { p[k] += c[k]; p[3 + k] -= c[k]; if (dt > 0) { v[k] += (c[k] / dt) * 0.8; v[3 + k] -= (c[k] / dt) * 0.8; } }
      d.still = quick < 0.7 ? d.still + dt : 0;
      const flat = Math.min(1, dt * 5); if (d.thick > 0.04) for (let k = 0; k < 3; k++) d.edge[k] += ([0, Math.sign(d.edge[1]) || 1, 0][k] - d.edge[k]) * flat;
      const t = -d.lo / d.long; frame(d.m, [x, y, z], d.edge, [p[0] + x * t, p[1] + y * t, p[2] + z * t]);
    }
    showArm(d.name, d.m);
  }
}
