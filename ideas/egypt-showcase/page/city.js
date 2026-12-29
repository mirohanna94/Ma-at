// A crowded town: streets split into blocks, blocks into houses, and people in every street.
import * as THREE from "./three.js";
import {
  Builder,
  TAU,
  ball,
  chance,
  clamp,
  clouds,
  copies,
  lathe,
  look,
  mix,
  noise,
  rubble,
  tube,
} from "./lib.js";
import { guildLand, height, river, townAt } from "./land.js";
import { dune } from "./temple.js";

const MUD = "#d6b78c",
  LIME = "#f2e7d0",
  DARK = "#7a5c3f",
  WOOD = "#6d4a2c";
// A house on a plot of ten metres, with its door on +z. `plain` leaves out what can't be seen from far away.
function house(seed, { burnt = false, simple = false } = {}) {
  const b = new Builder(),
    r = chance(seed),
    M = "mud",
    h1 = r.between(3, 3.8),
    three = r() < 0.32,
    low = 0.62,
    tone = r.pick([MUD, MUD, LIME, "#dcc199", "#e6d2ad"]);
  const roof = (x, y, z, w, d, edge = 0.75) => {
    b.use(M, "#b08d63").box(x, y - 0.06, z, w - 0.2, 0.1, d - 0.2, { low: 1 });
    if (simple) return;
    b.use(M, tone);
    const t = 0.28;
    b.box(x, y, z + d / 2 - t / 2, w, edge, t, { low: 1 })
      .box(x, y, z - d / 2 + t / 2, w, edge, t, { low: 1 })
      .box(x + w / 2 - t / 2, y, z, t, edge, d, { low: 1 })
      .box(x - w / 2 + t / 2, y, z, t, edge, d, { low: 1 });
  };
  const hole = (x, y, z, w, h, side = 0) => {
    if (simple) return;
    b.use("plain", "#2a1c12");
    side ? b.box(x, y, z, 0.06, h, w, { low: 1 }) : b.box(x, y, z, w, h, 0.06, { low: 1 });
  };
  if (burnt) {
    b.use(M, "#7d6148");
    for (const [x, z, w, d] of [
      [0, 4.8, 9.8, 0.4],
      [0, -4.8, 9.8, 0.4],
      [4.8, 0, 0.4, 9.8],
      [-4.8, 0, 0.4, 9.8],
      [r.between(-1, 2), 0, 0.4, 9.4],
      [2, -0.5, 5, 0.4],
    ]) {
      const n = simple ? 2 : 4;
      for (let k = 0; k < n; k++) {
        const H = h1 * r.between(0.35, 1.5),
          u = (k + 0.5) / n - 0.5;
        b.dye(r() < 0.5 ? "#5a4433" : "#9a7a58").box(
          x + (w > d ? u * w : 0),
          0,
          z + (w > d ? 0 : u * d),
          w > d ? w / n : w,
          H,
          w > d ? d : d / n,
          { low: 0.5 },
        );
      }
    }
    if (!simple) {
      b.use("plain", "#1d130d");
      for (let k = 0; k < 8; k++)
        b.at(
          r.between(-4, 4),
          r.between(0.1, 1.6),
          r.between(-4, 4),
          r() * 6,
          () => b.box(0, 0, 0, r.between(2, 5), 0.16, 0.16),
          r.between(-0.5, 0.5),
        );
      b.use(M, "#6b5340");
      rubble(b, r, 0, 0, 4.4, 4.4, 14, 0.9);
    }
    return b;
  }
  const court = r() < 0.4,
    d0 = court ? 6.4 : 9.8,
    z0 = court ? -1.7 : 0;
  b.use(M, tone).box(0, 0, z0, 9.8, h1, d0, { noTop: true, low });
  roof(0, h1, z0, 9.8, d0);
  if (court) {
    b.use(M, "#c2a075");
    b.box(0, 0, 4.75, 9.8, 2, 0.35, { low })
      .box(4.72, 0, 3.2, 0.35, 2, 3.2, { low })
      .box(-4.72, 0, 3.2, 0.35, 2, 3.2, { low });
    hole(1, 0, 4.95, 1.1, 1.8);
    if (!simple)
      b.use(M, "#8b6748").add(
        lathe(
          [
            [0.6, 0],
            [0.55, 0.7],
            [0.25, 1],
          ],
          8,
        ),
        -3,
        0,
        3,
      );
  }
  const w2 = r.between(4.8, 8),
    d2 = r.between(4, d0 - 1),
    x2 = ((9.8 - w2) / 2) * r.pick([-1, 1]),
    z2 = z0 - (d0 - d2) / 2,
    h2 = r.between(2.7, 3.2);
  if (r() < 0.86) {
    b.use(M, tone).box(x2, h1, z2, w2, h2, d2, { noTop: true, low: 0.85 });
    roof(x2, h1 + h2, z2, w2, d2);
    for (let k = 0; k < 2; k++) hole(x2 - w2 / 4 + (k * w2) / 2, h1 + 1.4, z2 + d2 / 2 + 0.02, 0.6, 0.75);
    if (three) {
      b.use(M, r.pick([tone, LIME])).box(x2, h1 + h2, z2 - d2 * 0.12, w2 * 0.6, 2.7, d2 * 0.7, {
        noTop: true,
        low: 0.85,
      });
      roof(x2, h1 + h2 + 2.7, z2 - d2 * 0.12, w2 * 0.6, d2 * 0.7);
    }
  }
  if (simple) return b;
  const zf = z0 + d0 / 2 + 0.02;
  if (!court) {
    hole(r.between(-3, 3), 0, zf, 1.1, 2);
    b.use("plain", r.pick(["#8d3a24", WOOD, "#345e78"])).box(0, 0, 0, 0.01, 0.01, 0.01);
  }
  for (const x of [-3.4, 0.2, 3.2]) hole(x, 2.1, zf, 0.55, 0.55);
  for (const s of [-1, 1]) for (const z of [-2.6, 1]) hole(s * 4.92, 2, z0 + z * 0.6, 0.5, 0.5, 1);
  // what stands on the roof
  const y = h1;
  b.use(M, "#b18d63");
  for (let k = 0; k < 6; k++)
    b.box(
      -x2 * 0.6 + (k - 3) * 0.42 * Math.sign(x2 || 1),
      h1 * 0 + (k / 6) * 0 + h1,
      z0 + d0 / 2 - 0.9,
      0.42,
      0.42 * (k + 1),
      0.8,
      { low: 1 },
    );
  const free = -Math.sign(x2 || 1) * 2.9;
  const shade = r();
  if (shade < 0.55) {
    b.use("plain", WOOD);
    for (const [a, c] of [
      [-1.3, -1.2],
      [1.3, -1.2],
      [-1.3, 1.2],
      [1.3, 1.2],
    ])
      b.add(tube(0.05, 0.06, 2, 4, true), free + a * 0.8, y, z0 + c);
    b.use("cloth", r.pick(["#c8a76c", "#b9975e", "#d8c7a0", "#a9573a", "#e6dabd"])).box(
      free,
      y + 1.98,
      z0,
      2.7,
      0.08,
      3,
      { low: 1, under: true },
    );
  }
  for (let k = 0; k < 5; k++)
    b.use("plain", r.pick(["#a8623c", "#b87a4c", "#c69a66"])).add(
      lathe(
        [
          [0.1, 0],
          [0.24, 0.25],
          [0.22, 0.5],
          [0.1, 0.68],
          [0.14, 0.76],
        ],
        7,
      ),
      free + r.between(-1.6, 1.6),
      y,
      z0 + r.between(-2.4, 2.4),
      { s: r.between(0.8, 1.4) },
    );
  if (r() < 0.5)
    b.use("plain", r.pick(["#d9b45c", "#c7a54e", "#a83c22"])).box(
      free + r.between(-0.6, 0.6),
      y,
      z0 + 1.7,
      1.7,
      0.09,
      1.3,
      { low: 1 },
    );
  if (r() < 0.45) {
    b.use(M, tone).at(x2 * 0.8, h1 + h2, z2, 0, () => {
      b.box(0, 0, 0, 1.2, 1.4, 1.2, { top: [1.2, 0.2], oz: -0.5 });
    });
  } // the wind catcher
  if (r() < 0.5) {
    const yy = h1 + 1.75;
    b.use("plain", WOOD)
      .add(tube(0.03, 0.03, 1.9, 4), -4.4, h1, z0 + 2.4)
      .add(tube(0.03, 0.03, 1.9, 4), 0, h1, z0 + 2.4);
    b.use("cloth");
    for (let k = 0; k < 4; k++)
      b.dye(r.pick(["#f3ecdc", "#efe4cb", "#a5492f", "#477493", "#e9dcc0"])).box(
        -3.8 + k * 1,
        yy - 1.1,
        z0 + 2.4,
        0.8,
        1.1,
        0.03,
        { low: 1 },
      );
  }
  return b;
}
function garden() {
  const b = new Builder();
  b.use("mud", "#d9c09a");
  for (const [x, z, w, d] of [
    [0, 4.8, 9.8, 0.35],
    [0, -4.8, 9.8, 0.35],
    [4.8, 0, 0.35, 9.8],
    [-4.8, 0, 0.35, 9.8],
  ])
    b.box(x, 0, z, w, 2.3, d);
  b.use("plain", "#40592b")
    .box(0, 0, 0, 8.8, 0.06, 8.8)
    .use("plain", "#3d5f63")
    .box(0, 0.02, 0, 3.4, 0.1, 2.2)
    .use("stone", "#e6d5b0");
  for (const s of [-1, 1]) b.box(0, 0, s * 1.3, 4, 0.25, 0.4).box(s * 1.9, 0, 0, 0.4, 0.25, 2.6);
  const r = chance(9);
  for (const [x, z] of [
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
    [0, -3.4],
  ]) {
    b.use("plain", "#6b5038")
      .add(tube(0.08, 0.13, 1.8, 5), x, 0, z)
      .use("plain", r.pick(["#56702f", "#47622a"]));
    for (let k = 0; k < 3; k++)
      b.add(ball(7, 5), x + r.between(-0.5, 0.5), 2.3 + r() * 0.8, z + r.between(-0.5, 0.5), {
        s: r.between(0.8, 1.2),
      });
  }
  return b;
}

let shapes;
export function houseShapes() {
  if (shapes) return shapes;
  const pack = (b) => Object.keys(b.sets).map((n) => [b.geometry(n), look(n)]);
  shapes = {
    fine: [],
    rough: [],
    burnt: pack(house(5, { burnt: true })),
    burnt2: pack(house(8, { burnt: true })),
    far: {
      burnt: pack(house(5, { burnt: true, simple: true })),
      burnt2: pack(house(8, { burnt: true, simple: true })),
    },
  };
  for (let k = 0; k < 9; k++) {
    shapes.fine.push(pack(house(100 + k * 13)));
    shapes.rough.push(pack(house(100 + k * 13, { simple: true })));
  }
  shapes.fine.push(pack(garden()));
  shapes.rough.push(shapes.fine[9]);
  return shapes;
}

// Streets and plots are worked out once
let plan;
export function townPlan() {
  if (plan) return plan;
  const r = chance(2024),
    plots = [],
    streets = [];
  const split = (x0, z0, x1, z1, deep) => {
    const w = x1 - x0,
      d = z1 - z0;
    if (w < 12 || d < 12) return;
    if (Math.max(w, d) < 58 && Math.min(w, d) < 30) {
      const cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2;
      if (!townAt(cx, cz) && !guildLand(cx, cz)) return;
      const alongX = w > d,
        L = alongX ? w : d,
        S = alongX ? d : w,
        rows = S > 15 ? 2 : 1,
        n = Math.max(1, Math.round(L / r.between(8.6, 11.5)));
      for (let q = 0; q < rows; q++)
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5) / n,
            v = (q + 0.5) / rows,
            x = alongX ? x0 + u * w : x0 + v * w,
            z = alongX ? z0 + v * d : z0 + u * d;
          const guild = guildLand(x, z);
          if (!guild && !townAt(x, z)) continue;
          const face = alongX ? (q ? 0 : Math.PI) : q ? Math.PI / 2 : -Math.PI / 2;
          plots.push({
            guild,
            x,
            z,
            y: Math.max(0, height(x, z)),
            turn: face,
            sx: (alongX ? w / n : d / n) / 10,
            sz: S / rows / 10,
            sy: r.between(0.85, 1.2),
            kind: r() < 0.045 ? 9 : Math.floor(r() * 9),
            hue: r(),
            rank: clamp((Math.hypot(x - 100, (z - 40) * 0.8) / 900) * 0.8 + r() * 0.2),
          });
        }
      return;
    }
    const wide = deep < 3 ? 9 : deep < 5 ? 5.5 : deep < 7 ? 3.6 : 2.6,
      a = r.between(0.36, 0.64),
      j = () => r.between(-1.5, 1.5);
    if (w > d) {
      const c = x0 + w * a;
      streets.push({ x0: c, z0, x1: c, z1, wide });
      split(x0, z0, c - wide / 2, z1, deep + 1);
      split(c + wide / 2, z0, x1, z1, deep + 1);
    } else {
      const c = z0 + d * a;
      streets.push({ x0, z0: c, x1, z1: c, wide });
      split(x0, z0, x1, c - wide / 2, deep + 1);
      split(x0, c + wide / 2, x1, z1, deep + 1);
    }
  };
  // the town is cut up round the temple, so that streets meet its walls squarely
  for (const [a, b, c, d] of [
    [-470, -900, -30, -24],
    [-470, 24, -30, 980],
    [-26, -900, 352, -208],
    [-26, 278, 67, 980],
    [105, 278, 352, 980],
    [357, -900, 1010, 980],
  ])
    split(a, b, c, d, 1);
  return (plan = { plots, streets });
}
const HUES = ["#ffffff", "#f3e4cc", "#e2cba8", "#fff6e6", "#cfae84", "#eadac0", "#dcbf98", "#f7e9d4"];
export function buildCity(state, life, full) {
  const { plots, streets } = townPlan(),
    S = houseShapes(),
    g = new THREE.Group(),
    cells = new Map(),
    o = new THREE.Object3D(),
    c = new THREE.Color(),
    r = chance(88),
    hurt = state === "raided",
    dead = state === "sand",
    cell = 170;
  const here = plots.filter((p) => (!p.guild || hurt || dead) && p.rank <= full && (!dead || p.hue > 0.3));
  for (const p of here) {
    const key = Math.floor(p.x / cell) + "," + Math.floor(p.z / cell);
    cells.has(key) ||
      cells.set(key, {
        x: (Math.floor(p.x / cell) + 0.5) * cell,
        z: (Math.floor(p.z / cell) + 0.5) * cell,
        kinds: new Map(),
        near: new THREE.Group(),
        far: new THREE.Group(),
      });
    const q = cells.get(key).kinds,
      bad = dead || (hurt && noise(p.x * 0.012, p.z * 0.012) > 0.36 && p.kind !== 9),
      k = bad ? (p.hue < 0.6 ? "burnt" : "burnt2") : p.kind;
    q.has(k) ? q.get(k).push(p) : q.set(k, [p]);
  }
  for (const q of cells.values()) {
    for (const [k, list] of q.kinds)
      for (const [level, set] of [
        ["near", S.fine[k] || S[k]],
        ["far", S.rough[k] || S.far[k]],
      ])
        for (const [geo, mat] of set) {
          const m = new THREE.InstancedMesh(geo, mat, list.length);
          list.forEach((p, i) => {
            o.position.set(p.x, p.y - (dead ? 0.4 + 2.2 * noise(p.x * 0.03, p.z * 0.03) : 0), p.z);
            o.rotation.y = p.turn;
            o.scale.set(p.sx * 1.005, p.sy, p.sz * 1.005);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            m.setColorAt(i, dead ? c.setRGB(2.9, 2.6, 2.2) : c.set(HUES[Math.floor(p.hue * HUES.length)]));
          });
          m.castShadow = m.receiveShadow = true;
          q[level].add(m);
        }
    g.add(q.near, q.far);
    q.near.visible = false;
  }
  const inside = (x, z) =>
    townAt(x, z) > 0 && clamp((Math.hypot(x - 100, (z - 40) * 0.8) / 900) * 0.8 + 0.1) <= full;
  // people: how many depends on how wide and long each street is
  const party = state === "festival";
  if (!dead)
    for (const s of streets) {
      const L = Math.hypot(s.x1 - s.x0, s.z1 - s.z0),
        n = Math.round(L * (s.wide > 5 ? 0.16 : 0.055) * (hurt ? 0.3 : 1)),
        ux = (s.x1 - s.x0) / L,
        uz = (s.z1 - s.z0) / L;
      for (let k = 0; k < n; k++) {
        const a = r() * L,
          e = clamp(a + r.between(20, 90) * r.pick([-1, 1]), 0, L),
          off = r.between(-0.38, 0.38) * s.wide,
          A = [s.x0 + ux * a - uz * off, 0.02, s.z0 + uz * a + ux * off],
          B = [s.x0 + ux * e - uz * off, 0.02, s.z0 + uz * e + ux * off];
        if (!inside(A[0], A[2]) || !inside(B[0], B[2])) continue;
        const q = r();
        if (q < 0.05 && s.wide > 3) life.beast("donkey", A, B, { load: r() < 0.7, speed: 0.8 });
        else if (q < 0.08) {
          for (let i = 0; i < 4; i++)
            life.beast("goat", [A[0] + r(), 0, A[2] + i], [B[0] + r(), 0, B[2] + i], {
              speed: 0.6,
              phase: 0.2,
            });
        } else if (q < 0.3)
          life.person(A, [A[0] + r() - 0.5, 0, A[2] + r() - 0.5], {
            pose: r() < 0.35 ? "sit" : "stand",
            woman: r() < 0.5,
          });
        else if (q < 0.45) life.person(A, B, { pose: "carry", woman: r() < 0.6 });
        else life.person(A, B, { size: r() < 0.16 ? 0.62 : undefined });
      }
    }
  if (!dead)
    for (const p of here) {
      if (r() < (hurt ? 0.02 : 0.13)) {
        const y = p.y + 3.4 * p.sy;
        life.person(
          [p.x + r.between(-1, 1), y, p.z + r.between(-1, 1)],
          [p.x + 3 * Math.cos(p.hue * 40), y, p.z + 3 * Math.sin(p.hue * 40)],
          { pose: r.pick(["sit", "stand", "work", party ? "cheer" : "sit"]), woman: r() < 0.6 },
        );
      }
      if (r() < 0.3)
        life.lamp(
          p.x + Math.sin(p.turn) * 5.4 * p.sz,
          2,
          p.z + Math.cos(p.turn) * 5.4 * p.sz,
          r.between(1.3, 2.6),
        );
      if (r() < (hurt ? 0.01 : 0.022))
        life.smoke(p.x, p.y + 3.5, p.z, { size: 0.5, count: 9, dark: 0.25, up: 0.9 });
    }
  if (dead) {
    for (let k = 0; k < 46; k++) {
      const p = r.pick(here);
      g.add(dune(p.x, p.z, r.between(24, 60), r.between(24, 60), r.between(3, 7), k));
    }
    for (let k = 0; k < 40; k++) {
      const p = r.pick(here);
      life.beast("goat", [p.x, 1, p.z], [p.x + 12, 1, p.z + 9], { speed: 0.3 });
    }
    return done();
  }
  if (hurt) {
    const bad = here.filter((p) => noise(p.x * 0.012, p.z * 0.012) > 0.5);
    for (let k = 0; k < 46 && bad.length; k++) {
      const p = r.pick(bad);
      life.smoke(p.x, 4, p.z, { size: r.between(1.6, 3.6), up: 1.7, count: 20, dark: 1 });
      for (let i = 0; i < 3; i++)
        life.smoke(p.x + r.between(-4, 4), 1.5, p.z + r.between(-4, 4), {
          size: r.between(0.6, 1.2),
          fire: 1,
          count: 8,
        });
      life.lamp(p.x, 4, p.z, 13);
    }
  }
  market(g, life, r, state);
  harbour(g, life, r, state);
  if (party) festival(g, life, r);
  return done();
  function done() {
    return {
      group: g,
      houses: here.length,
      see(eye, reach) {
        for (const q of cells.values()) {
          const d = Math.max(0, Math.hypot(eye.x - q.x, eye.z - q.z, eye.y * 0.9) - cell * 0.7);
          q.near.visible = d < 215 * reach;
          q.far.visible = !q.near.visible;
        }
      },
    };
  }
}

function market(g, life, r, state) {
  const hurt = state === "raided",
    stall = (seed) => {
      const b = new Builder(),
        q = chance(seed);
      b.use("plain", WOOD);
      for (const [x, z] of [
        [-1.7, -1.3],
        [1.7, -1.3],
        [-1.7, 1.3],
        [1.7, 1.3],
      ])
        b.add(tube(0.05, 0.06, z > 0 ? 2.1 : 2.5, 4, true), x, 0, z);
      b.use("cloth", "#ffffff").at(
        0,
        2.3,
        0,
        0,
        () => b.box(0, 0, 0, 4, 0.05, 3.2, { low: 1, under: true }),
        0.14,
      );
      b.use("plain", "#94704a").box(0, 0, 0.6, 3.3, 0.75, 1.1);
      for (let k = 0; k < 12; k++)
        b.use(
          "plain",
          q.pick(["#b0472a", "#d5a83f", "#6d8a3a", "#e4d2a4", "#7b3f5c", "#c77f3a", "#9c5a34"]),
        ).add(ball(7, 5), -1.4 + (k % 6) * 0.56, 0.82, 0.35 + Math.floor(k / 6) * 0.5, {
          s: [0.24, 0.15, 0.22],
        });
      for (let k = 0; k < 4; k++)
        b.use("plain", "#a8623c").add(
          lathe(
            [
              [0.12, 0],
              [0.32, 0.35],
              [0.28, 0.75],
              [0.12, 1],
              [0.17, 1.1],
            ],
            8,
          ),
          -1.5 + k * 1,
          0,
          -0.9,
        );
      return b;
    };
  const spots = [];
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 7; j++)
      if (r() < 0.86)
        spots.push([
          -228 + i * 12.4 + r.between(-1, 1),
          0,
          36 + j * 12 + r.between(-1, 1),
          r.pick([0, Math.PI]) + r.between(-0.1, 0.1),
          1,
          r.pick(["#d9c7a0", "#b5553a", "#3f7391", "#e9dec6", "#c98f3e", "#cdb27c"]),
          0,
          hurt && r() < 0.6 ? 0.9 : 0,
        ]);
  for (let k = 0; k < 3; k++)
    copies(
      stall(k + 3),
      spots.filter((_, i) => i % 3 === k),
      g,
    );
  if (hurt) return;
  for (const [x, , z] of spots) {
    life.person([x, 0, z - 0.4], [x, 0, z + 3], { pose: "stand" });
    life.gather(x, 0, z + 2.8, 2.6, 1.3, 5, { face: [x, 0, z] });
    life.lamp(x, 2, z, 2.4);
  }
  for (let k = 0; k < 230; k++) {
    const z = 30 + Math.floor(r() * 8) * 12,
      a = r.between(-234, -122);
    life.person([a, 0, z + r.between(-2, 2)], [r.between(-234, -122), 0, z + r.between(-2, 2)], {
      pose: r() < 0.25 ? "carry" : "walk",
    });
  }
}

// ---- boats
export function hull(b, L, W, H, colour, rise = 1) {
  const n = 12,
    ring = (t) => {
      const u = t * 2 - 1,
        w = (W / 2) * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 0.6) + 0.03,
        y = Math.abs(u) ** 3 * H * 1.5 * rise;
      return { x: (u * L) / 2, w, y };
    };
  b.dye(colour);
  for (let k = 0; k < n; k++) {
    const a = ring(k / n),
      c = ring((k + 1) / n);
    for (const s of [-1, 1]) {
      const A = [a.x, a.y + H, s * a.w],
        C = [c.x, c.y + H, s * c.w],
        a2 = [a.x, a.y * 0.9 + H * 0.35, s * a.w * 0.8],
        c2 = [c.x, c.y * 0.9 + H * 0.35, s * c.w * 0.8],
        a3 = [a.x, a.y * 0.8, 0],
        c3 = [c.x, c.y * 0.8, 0],
        uv = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ];
      s > 0 ? b.quad(a2, c2, C, A, uv, [0.7, 0.7, 1, 1]) : b.quad(c2, a2, A, C, uv, [0.7, 0.7, 1, 1]);
      s > 0
        ? b.quad(a3, c3, c2, a2, uv, [0.5, 0.5, 0.7, 0.7])
        : b.quad(c3, a3, a2, c2, uv, [0.5, 0.5, 0.7, 0.7]);
    }
    b.quad(
      [a.x, a.y + H * 0.8, a.w],
      [c.x, c.y + H * 0.8, c.w],
      [c.x, c.y + H * 0.8, -c.w],
      [a.x, a.y + H * 0.8, -a.w],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      [0.85, 0.85, 0.85, 0.85],
    );
  }
}
export function cargoBoat(sail = true, cloth = "#eadfc6") {
  const b = new Builder();
  b.use("cloth");
  hull(b, 21, 5.6, 1.7, "#a87b4a");
  b.use("plain", "#8b5e36")
    .box(-2, 1.4, 0, 4.5, 2, 3.2)
    .use("cloth", "#c9ab74")
    .box(-2, 3.4, 0, 4.9, 0.12, 3.6, { under: true });
  b.use("plain", "#7b5432").add(tube(0.1, 0.17, 12.5, 7), 2.4, 1.2, 0);
  for (const s of [-1, 1]) b.add(tube(0.05, 0.08, 5, 5), -8.6, 0.6, s * 1.5, { rz: 0.7 });
  if (sail) {
    const n = 7;
    b.use("cloth", cloth);
    b.at(2.7, 3.2, 0, 0, () => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const f = (u, v) => [
            1.7 * Math.sin(v * Math.PI) * Math.cos((u - 0.5) * 2.4),
            v * 8.6,
            (u - 0.5) * 10.5,
          ];
          b.quad(f(i / n, j / n), f((i + 1) / n, j / n), f((i + 1) / n, (j + 1) / n), f(i / n, (j + 1) / n), [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ]);
        }
    });
    b.use("plain", "#7b5432")
      .add(tube(0.08, 0.08, 11, 5).clone().translate(0, -5.5, 0), 2.6, 11.8, 0, { rx: Math.PI / 2 })
      .add(tube(0.08, 0.08, 11, 5).clone().translate(0, -5.5, 0), 2.6, 3.2, 0, { rx: Math.PI / 2 });
  } else
    b.use("cloth", "#d8c8a4").add(tube(0.35, 0.35, 10, 7).clone().translate(0, -5, 0), 2.6, 4.4, 0, {
      rx: Math.PI / 2,
    });
  for (let k = 0; k < 8; k++)
    b.use("plain", ["#b0683e", "#c69a66", "#9c7446"][k % 3]).add(
      ball(7, 5),
      4.4 + (k % 4) * 0.95,
      1.9,
      k < 4 ? -0.8 : 0.8,
      { s: [0.5, 0.62, 0.55] },
    );
  return b;
}
function amunsBarge() {
  const b = new Builder();
  b.use("gold", "#ffffff");
  hull(b, 62, 9.5, 3, "#ffffff", 1.25);
  b.use("walls", "#ffffff").box(0, 2.6, 0, 12, 6, 5.4, { fit: 0.47 });
  b.use("gold").box(0, 8.6, 0, 13, 0.7, 6.2, { under: true }).box(0, 9.3, 0, 13.8, 0.5, 6.9, { under: true });
  for (const x of [-10, 10]) {
    for (const s of [-1, 1])
      b.add(tube(0.14, 0.16, 5, 8), x, 2.6, s * 2.6).add(tube(0.14, 0.16, 5, 8), x * 0.8, 2.6, s * 2.6);
    b.use("cloth", "#a23a28")
      .box(x * 0.9, 7.6, 0, 3.4, 0.2, 6, { under: true })
      .use("gold", "#ffffff");
  }
  for (const s of [-1, 1]) {
    b.add(ball(12, 9), s * 30.4, 9.4, 0, { s: [1.5, 1.2, 0.9] }).add(ball(10, 7), s * 31.9, 9, 0, {
      s: [0.9, 0.7, 0.6],
    });
    for (const q of [-1, 1]) b.add(new THREE.TorusGeometry(0.9, 0.26, 7, 16, 5), s * 30.2, 9.4, q * 0.9, {});
    b.add(
      tube(1.5, 1.5, 0.25, 20)
        .clone()
        .rotateX(Math.PI / 2),
      s * 30.4,
      12,
      -0.1,
    );
  }
  for (const x of [-15, 15]) b.use("obelisk", "#ffd98a").box(x, 2.4, 0, 0.9, 9, 0.9, { top: [0.6, 0.6] });
  return b;
}
function harbour(g, life, r, state) {
  const b = new Builder(),
    Q = 30;
  for (let k = 0; k < Q; k++) {
    const z0 = -210 + k * 14,
      z = z0 + 7,
      x = river(z) + 136,
      turn = Math.atan2(river(z0 + 14) - river(z0), 14);
    if (Math.abs(z) < 22) continue;
    b.at(x, -7, z, turn, () =>
      b
        .use("stone", "#d6bf97")
        .box(0, 0, 0, 5, 7.4, 14.2)
        .box(16, 0, 0, 28, 7.03, 14.6)
        .use("plain", "#7b5736")
        .box(-2.2, 7.4, 0, 0.35, 0.8, 0.35),
    );
  }
  for (const s of [-1, 1])
    b.use("stone", "#dcc7a0")
      .box(-268, -8, s * 38, 66, 8.3, 4)
      .box(-393, -8, s * 17, 188, 8.2, 3.4);
  b.box(-235, -8, 0, 5, 8.3, 78);
  for (let k = 0; k < 8; k++) b.box(-238 - k * 0.7, -8, 0, 0.8, 8 - k * 0.5, 14);
  b.use("plain");
  for (let k = 0; k < 420; k++) {
    const z = r.between(-205, 205),
      x = river(z) + r.between(141, 170);
    if (Math.abs(z) < 26) continue;
    const q = r();
    b.dye(r.pick(["#a8623c", "#c69a66", "#8f6b45", "#d9c39a"]));
    q < 0.5
      ? b.add(
          lathe(
            [
              [0.12, 0],
              [0.34, 0.35],
              [0.3, 0.75],
              [0.12, 1],
              [0.17, 1.1],
            ],
            7,
          ),
          x,
          0,
          z,
        )
      : q < 0.8
        ? b.add(ball(6, 4), x, 0.35, z, { s: [0.6, 0.42, 0.45] })
        : b.box(x, 0, z, r.between(0.8, 1.6), 0.9, 1);
  }
  b.meshes(g);
  const berths = Array.from({ length: 22 }, (_, k) => -200 + k * 19).filter(
    (z) => Math.abs(z) > 34 && z !== 66,
  );
  copies(
    cargoBoat(false),
    berths.map((z) => [river(z) + 130.5, -3.2, z, Math.PI / 2 + 0.1 * r(), r.between(0.8, 1.25)]),
    g,
  );
  copies(amunsBarge(), [[-268, -3.6, 0, 0, 0.95]], g);
  if (state === "raided") return;
  for (const z of berths) {
    const x = river(z);
    for (let k = 0; k < 7; k++)
      life.person(
        [x + 134 + r() * 2, 0.4, z + r.between(-3, 3)],
        [x + 168 + r() * 20, 0.1, z + r.between(-6, 6)],
        { pose: r() < 0.65 ? "carry" : "walk", woman: false },
      );
    for (let k = 0; k < 3; k++)
      life.person([x + 130 + r.between(-1, 1), -1.5, z + r.between(-6, 6)], [x + 134, 0, z], {
        pose: r.pick(["work", "stand"]),
        woman: false,
      });
    life.lamp(x + 138, 2, z, 3);
  }
}

// The god is carried from his temple to his barge, and the whole town comes to see
function festival(g, life, r) {
  const speed = 0.42,
    A = [-6, 0.08],
    B = [-232, 0.08],
    walk = (back, side, o) =>
      life.person([A[0] + back, 0.08, side], [B[0] + back, 0.08, side], {
        speed,
        phase: 0.18,
        loop: true,
        ...o,
      });
  for (let k = 0; k < 14; k++)
    for (const s of [-2.6, -0.9, 0.9, 2.6])
      walk(-34 + k * 1.0 - (k > 6 ? -7 : 0), s, { priest: true, cloth: "#f8f2e4", woman: false }); // bearers
  for (let k = 0; k < 40; k++)
    walk(-78 + (k % 10) * 1.7, -3.6 + Math.floor(k / 10) * 2.4, {
      pose: "cheer",
      woman: true,
      cloth: r.pick(["#f4ecd8", "#c2452c", "#3c7698", "#e0a83e"]),
    });
  for (let k = 0; k < 36; k++)
    walk(-56 + (k % 9) * 1.8, -3.3 + Math.floor(k / 9) * 2.2, {
      priest: true,
      pose: r() < 0.3 ? "carry" : "walk",
      cloth: "#f8f2e4",
    });
  for (let k = 0; k < 60; k++)
    walk(8 + Math.floor(k / 5) * 1.9, -4 + (k % 5) * 2, { pose: "march", woman: false });
  life.sledges.push({
    from: [A[0] - 27, 1.55, 0],
    to: [B[0] - 27, 1.55, 0],
    speed,
    phase: 0.18,
    kind: "shrine",
  });
  for (const s of [-1, 1]) {
    for (let k = 0; k < 760; k++) {
      const x = -10 - r() * 224,
        z = s * (7.6 + r() * 4.6 + (r() < 0.45 ? 8.5 + r() * 9 : 0));
      if (Math.abs(Math.abs(z) - 13.5) < 1.3) continue;
      life.person([x, 0.06, z], [x + r.between(-4, 4), 0, 0], {
        pose: r() < 0.6 ? "cheer" : "stand",
        woman: r() < 0.5,
        size: r() < 0.15 ? 0.6 : undefined,
      });
    }
    for (let k = 0; k < 40; k++)
      life.person([-14 - k * 5.5, 0.08, s * 6.6], [-14 - k * 5.5, 0, 0], { pose: "guard", woman: false });
  }
  const b = new Builder();
  for (let k = 0; k < 16; k++)
    for (const s of [-1, 1]) {
      const x = -21 - k * 13.6;
      b.use("plain", "#8a5a34")
        .add(tube(0.07, 0.09, 6.4, 5), x, 0, s * 10.9)
        .use("cloth", ["#b23a26", "#2c6a94", "#d8a23c", "#efe4cb"][k % 4])
        .box(x, 3.2, s * 10.9, 1.2, 3.1, 0.05, { low: 1 });
    }
  b.meshes(g);
  life.gather(-268, 0, 60, 34, 14, 260, { pose: "cheer", face: [-268, 0, 0] });
  life.gather(-268, 0, -60, 34, 14, 260, { pose: "cheer", face: [-268, 0, 0] });
}
export function shrine() {
  const b = new Builder();
  b.use("gold", "#ffffff");
  hull(b, 9, 1.7, 0.6, "#ffffff", 1.6);
  b.box(0, 0.5, 0, 2.4, 2.1, 1.3).box(0, 2.6, 0, 2.8, 0.25, 1.6, { under: true });
  for (const s of [-1, 1]) b.add(ball(), s * 4.5, 2, 0, { s: [0.45, 0.4, 0.3] });
  b.use("cloth", "#f3ead4").box(0, 0.55, 0, 2.5, 1.4, 1.42, { low: 1 });
  b.use("plain", "#8a5a34");
  for (const z of [-2.6, -0.9, 0.9, 2.6]) b.box(0, -0.12, z, 21, 0.14, 0.14, { low: 1, under: true });
  for (const x of [-3, 0, 3]) b.box(x, -0.1, 0, 0.14, 0.14, 5.6, { low: 1 });
  return b;
}
export function blockSledge() {
  const b = new Builder();
  b.use("plain", "#7b5432");
  for (const s of [-1, 1]) b.box(0, 0, s * 0.8, 4.2, 0.3, 0.25);
  b.box(1.2, 0.3, 0, 0.3, 0.15, 1.9).box(-1.2, 0.3, 0, 0.3, 0.15, 1.9);
  b.use("stone", "#ead6ae").box(0, 0.45, 0, 3, 1.4, 1.7);
  b.use("plain", "#cbb184");
  for (const s of [-1, 1]) b.box(8.5, 0.8, s * 0.75, 13, 0.05, 0.05, { low: 1 });
  return b;
}
