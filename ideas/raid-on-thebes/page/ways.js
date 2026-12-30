// How a man gets round what stands in his way. The city is a plan of squares of one metre; from every place where many are
// going, the distance is counted outwards once, and each man then walks downhill in those numbers, as far as he can see.
const FAR = 65535;

export function waysOver(plan, solids) {
  const { x: X0, z: Z0, wide: W, deep: D } = plan, stone = new Uint8Array(W * D), taken = new Uint8Array(W * D), near = new Uint8Array(W * D); let fields = [], used = 0, made = 0, extra = -1;
  plan.rows.forEach((r, z) => { if (!r) return; let x = 0; r.forEach((n, k) => { if (k % 2) stone.fill(1, z * W + x, z * W + x + n); x += n; }); });
  // places that the plan shows as taken although a man can walk there, such as a gate that stood shut when the plan was made
  for (const [x0, x1, z0, z1] of plan.clear || []) for (let z = Math.floor(z0 - Z0); z < z1 - Z0; z++) stone.fill(0, z * W + Math.floor(x0 - X0), z * W + Math.floor(x1 - X0));
  const cell = (x, z) => { const i = Math.floor(x - X0), j = Math.floor(z - Z0); return i < 1 || j < 1 || i >= W - 1 || j >= D - 1 ? -1 : j * W + i; }, midX = (c) => X0 + (c % W) + 0.5, midZ = (c) => Z0 + Math.floor(c / W) + 0.5;
  function renew() {
    if (extra === solids.length) return; extra = solids.length; taken.set(stone); fields = [];
    for (const [sx, sz, room, w = 0, h = 0] of solids) for (let j = Math.max(0, Math.floor(sz - h - room - Z0)); j <= Math.min(D - 1, sz + h + room - Z0); j++) for (let i = Math.max(0, Math.floor(sx - w - room - X0)); i <= Math.min(W - 1, sx + w + room - X0); i++) taken[j * W + i] = 1;
    near.set(taken); for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const c = j * W + i; if (!taken[c] && (taken[c - 1] || taken[c + 1] || taken[c - W] || taken[c + W])) near[c] = 1; }
  }
  const free = (x, z) => { const c = cell(x, z); return c < 0 || !taken[c]; };
  /** the nearest place where somebody can stand */
  function clearOf(x, z) { renew(); let c = cell(x, z); if (c < 0 || !near[c]) return [x, z]; for (const map of [near, taken]) for (let r = 1; r < 9; r++) { let best = -1, low = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const e = cell(x + i, z + j); if (e < 0 || map[e]) continue; const d = i * i + j * j; if (d < low) { low = d; best = e; } } if (best >= 0) return [midX(best), midZ(best)]; if (map === near && r > 2) break; } return [x, z]; }
  /** can he walk straight from here to there? */
  function sees(x, z, tx, tz) { const l = Math.hypot(tx - x, tz - z), n = Math.ceil(l / 0.5); for (let k = 1; k < n; k++) { const t = k / n, c = cell(x + (tx - x) * t, z + (tz - z) * t); if (c >= 0 && (t * l < 1.1 || (1 - t) * l < 1.1 ? taken[c] : near[c])) return false; } return true; }
  const open = (x, z, tx, tz) => { const l = Math.hypot(tx - x, tz - z), n = Math.ceil(l / 0.4); for (let k = 1; k < n; k++) { const c = cell(x + ((tx - x) * k) / n, z + ((tz - z) * k) / n); if (c >= 0 && taken[c]) return false; } return true; };
  const STEP = [[1, 10], [-1, 10], [W, 10], [-W, 10], [W + 1, 14], [W - 1, 14], [-W + 1, 14], [-W - 1, 14]];
  function count(goal) {
    const d = new Uint16Array(W * D).fill(FAR), rings = [[goal]]; d[goal] = 0;
    for (let at = 0; at < rings.length; at++) { const ring = rings[at]; if (!ring) continue; for (const c of ring) { if (d[c] !== at) continue; const x = c % W; if (x < 1 || x > W - 2 || c < W || c >= W * (D - 1)) continue; for (let k = 0; k < 8; k++) { const [s, cost] = STEP[k], n = c + s; if (taken[n] || (k > 3 && (taken[c + (Math.abs(s) > W ? Math.sign(s) * W : Math.sign(s) * W)] || taken[c + s - Math.sign(s) * W]))) continue; const e = at + cost + (near[n] ? 9 : 0); if (e < d[n] && e < FAR) { d[n] = e; (rings[e] ??= []).push(n); } } } rings[at] = null; }
    return d;
  }
  function towards(x, z) {
    for (const f of fields) if (Math.abs(f.x - x) < 5 && Math.abs(f.z - z) < 5 && open(f.x, f.z, x, z)) { f.used = ++used; return f; }
    if (made >= 2) return null; made++; const c = cell(x, z); if (c < 0) return null; const f = { x: midX(c), z: midZ(c), d: count(c), used: ++used }; fields.push(f); if (fields.length > 48) fields.splice(fields.indexOf(fields.reduce((a, b) => (a.used < b.used ? a : b))), 1); return f;
  }
  return {
    free, clearOf, open, blocked: (x, z) => !free(x, z), tick() { made = 0; renew(); },
    /** where to walk to now, on the way to (tx, tz). Returns null if there is no way, undefined if it isn't known yet. */
    guide(x, z, tx, tz) {
      renew(); if (sees(x, z, tx, tz)) return [tx, tz]; const [gx, gz] = clearOf(tx, tz), f = towards(gx, gz); if (!f) return undefined;
      let c = cell(x, z); if (c < 0) return [tx, tz]; if (taken[c]) { const [a, b] = clearOf(x, z); return [a, b]; } if (f.d[c] === FAR) return null; if (f.d[c] < 12) return [tx, tz];
      let to = null; for (let k = 0; k < 26; k++) { let low = f.d[c], n = -1; for (const [s] of STEP) if (f.d[c + s] < low) { low = f.d[c + s]; n = c + s; } if (n < 0) break; c = n; if (k > 0 && !sees(x, z, midX(c), midZ(c))) break; to = c; } return to === null ? [tx, tz] : [midX(to), midZ(to)];
    },
  };
}
