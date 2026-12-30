// Rough mock-up: all nine cities on a shortened Nile, each at the size it would be next to Thebes.
import * as THREE from "three";
import {
  Builder,
  ball,
  chance,
  clamp,
  clouds,
  copies,
  filesAt,
  loadStatues,
  look,
  mix,
  noise,
  pending,
  shared,
  smooth,
  statue,
  tube,
} from "../../src/cities/tools.js";
import { WATER, air, buildSky, plant, pool } from "../../src/cities/land.js";
import { buildTemple, dune, longWall, obelisk, pylon } from "../../src/cities/temple.js";
import { houseShapes, townPlan, cargoBoat } from "../../src/cities/houses.js";
// x runs north, z runs east
const SPLIT = 10500;
const main = (x) => 60 * Math.sin(x / 640) + 24 * Math.sin(x / 230 + 1);
const westArm = (x) => main(x) - 560 * smooth(SPLIT, SPLIT + 1500, x) - 0.02 * Math.max(0, x - SPLIT);
const eastArm = (x) => main(x) + 620 * smooth(SPLIT, SPLIT + 1500, x) + 0.02 * Math.max(0, x - SPLIT);
const river = (x) => (x < SPLIT ? main(x) : 0);
const W = 230;
const C = {
  elephantine: { x: 0, z: 0 },
  edfu: { x: 1300, z: main(1300) - 580 },
  thebes: { x: 2950, z: main(2950) + 640 },
  abydos: { x: 4700, z: main(4700) - 740 },
  hermopolis: { x: 6050, z: main(6050) - 715 },
  herakleopolis: { x: 7350, z: main(7350) - 680 },
  memphis: { x: 9200, z: main(9200) - 780 },
  sais: { x: 12000, z: westArm(12000) - 560 },
  bubastis: { x: 12300, z: eastArm(12300) + 560 },
};
const westEdge = (x) =>
  -mix(mix(620, 960, smooth(1700, 2700, x)), 1500, smooth(5000, 6000, x)) -
  2600 * smooth(SPLIT - 400, SPLIT + 1300, x) +
  120 * (clouds(x * 0.003, 2) - 0.5);
const eastEdge = (x) =>
  mix(mix(430, 1650, smooth(1100, 2100, x)), 720, smooth(3800, 4600, x)) +
  2600 * smooth(SPLIT - 700, SPLIT + 1200, x) +
  140 * (clouds(x * 0.003, 9) - 0.5);
const at = (c, x, z) => [x - C[c].x, z - C[c].z];
const island = (x, z) => {
  const u = (x + 20) / 560,
    v = (z - main(x)) / (150 * (1 - 0.35 * smooth(0, 1, u)));
  return 1 - Math.hypot(u, v) + (clouds(x * 0.012, z * 0.012) - 0.5) * 0.25;
};
function water(x, z) {
  // distance outside the water, below zero is in it
  let d;
  if (x < SPLIT) d = Math.abs(z - main(x)) - W - 210 * Math.exp(-(((x + 20) / 620) ** 2) * 1.4);
  else
    d = Math.min(
      Math.abs(z - westArm(x)) - mix(W, 120, smooth(SPLIT, SPLIT + 700, x)),
      Math.abs(z - eastArm(x)) - mix(W, 120, smooth(SPLIT, SPLIT + 700, x)),
    );
  // canals: to Abydos, to Herakleopolis, round the temple in Bubastis
  {
    const [u, v] = at("abydos", x, z);
    if (v > 130 && v < 600) d = Math.min(d, Math.abs(u - 30 - 14 * Math.sin(v / 90)) - 13);
  }
  d = Math.min(d, x > 6500 && x < 8300 ? Math.abs(z + 1190 - 60 * Math.sin(x / 300)) - 26 : 1e9);
  {
    const [u, v] = at("bubastis", x, z);
    const q = Math.max(Math.abs(u) - 95, Math.abs(v) - 130);
    if (q > 0 && !(Math.abs(u) < 14 && v < 0)) d = Math.min(d, Math.abs(q - 22) - 15);
  }
  if (island(x, z) > 0) d = Math.max(d, island(x, z) * 130);
  return d;
}
const mound = {
  sais: [430, 13],
  bubastis: [430, 11],
  herakleopolis: [470, 4],
  hermopolis: [500, 5],
  edfu: [330, 6],
};
function height(x, z) {
  let y = 0;
  const out = Math.max(westEdge(x) - z, z - eastEdge(x));
  if (out > 0) {
    y = Math.min(14, out * 0.05) + smooth(0, 200, out) * clouds(x * 0.008, z * 0.008) * 14;
    const cl =
      out -
      (z < 0 ? 330 : 420) -
      330 * clouds(x * 0.0025, z > 0 ? 3 : 8) -
      (z < 0 ? 1100 * smooth(7900, 8300, x) : 0);
    if (cl > 0)
      y +=
        smooth(0, 70, cl) * (60 + 30 * clouds(x * 0.003, z * 0.003)) +
        smooth(110, 200, cl) * (50 + 60 * clouds(x * 0.0016, z * 0.0016)) -
        smooth(0, 60, cl) * Math.abs(noise(x * 0.012, z * 0.018) - 0.5) * 40 * (1 - smooth(150, 320, cl));
  }
  for (const k in mound) {
    const [u, v] = at(k, x, z);
    const m = mound[k],
      q = Math.hypot(u, v) / m[0];
    const low = k === "bubastis" ? smooth(150, 210, Math.max(Math.abs(u), Math.abs(v) - 30)) : 1;
    y += m[1] * (1 - smooth(0.72, 1.02, q)) * low;
  }
  {
    const i = island(x, z);
    if (i > 0) y = Math.max(y, smooth(0, 0.35, i) * 9);
  }
  const d = water(x, z);
  return mix(-9, y, smooth(-12, 22, d));
}
const oval = (u, v, a, b, x, z, rough = 0.3) =>
  1 - Math.hypot(u / a, v / b) + (clouds(x * 0.006, z * 0.006) - 0.5) * rough;
const box = (u, v, a, b) => Math.min(1 - Math.abs(u) / a, 1 - Math.abs(v) / b);
const hole = (u, v, a, b) => Math.abs(u) < a && Math.abs(v) < b;
// where houses stand: [half x, half z, test, tints, how big the plots are]
const TOWNS = {
  elephantine: {
    r: [620, 330],
    in: (u, v, x, z) => island(x, z) > 0.16 && !hole(u + 330, v, 70, 60) && !hole(u - 60, v, 60, 60),
    hues: ["#d9c2ae", "#c9ac95", "#e6d3bf", "#b99a84"],
  },
  edfu: {
    r: [340, 300],
    in: (u, v, x, z) =>
      oval(u, v, 335, 290, x, z, 0.12) > 0 && !hole(u, v + 20, 105, 110) && !hole(u, v - 190, 9, 120),
    hues: ["#ffffff", "#f3e4cc", "#e2cba8", "#cfae84"],
  },
  abydos: {
    r: [560, 260],
    in: (u, v, x, z) =>
      oval(u, v - 40, 560, 230, x, z, 0.45) > 0 &&
      !hole(u, v + 40, 130, 200) &&
      !hole(u - 30, v - 210, 34, 170) &&
      !hole(u + 330, v + 50, 70, 70),
    hues: ["#fff6e6", "#f7e9d4", "#ead9b8", "#dcbf98"],
  },
  hermopolis: {
    r: [480, 430],
    in: (u, v) =>
      box(u, v, 470, 420) > 0 && !hole(u, v, 150, 190) && !hole(u, v - 300, 12, 140) && !hole(u, v, 480, 9),
    hues: ["#e6cfa8", "#d8bb90", "#f0dfc0", "#c9a47a"],
  },
  herakleopolis: {
    r: [560, 420],
    in: (u, v, x, z) =>
      oval(u, v + 30, 540, 400, x, z, 0.5) > 0 &&
      !hole(u - 40, v, 120, 120) &&
      clouds(x * 0.011, z * 0.011) < 0.62,
    hues: ["#fff6e6", "#eadac0", "#e2cba8", "#d9b58c"],
  },
  memphis: {
    r: [1000, 520],
    in: (u, v, x, z) =>
      oval(u, v, 990, 500, x, z, 0.3) > 0 &&
      !hole(u + 330, v, 170, 230) &&
      !hole(u - 330, v - 20, 200, 180) &&
      !hole(u, v - 200, 1e3, 10) &&
      !hole(u - 330, v - 330, 40, 160),
    hues: ["#ffffff", "#ffffff", "#fff8ec", "#f4ead8"],
  },
  sais: {
    r: [430, 430],
    in: (u, v, x, z) => Math.hypot(u, v) < 415 && !hole(u, v, 150, 150) && !hole(u, v - 300, 10, 170),
    hues: ["#d8bd9a", "#c7a47c", "#e8d5b6", "#b98f68"],
  },
  bubastis: {
    r: [430, 430],
    in: (u, v, x, z) =>
      Math.hypot(u, v) < 415 + 40 * (clouds(x * 0.01, z * 0.01) - 0.5) &&
      !hole(u, v, 150, 185) &&
      !hole(u, v + 300, 16, 170),
    hues: ["#e8cfae", "#d9b48c", "#f3e2c6", "#c99872"],
  },
};
function plotsOf(name, seed) {
  const {
      r: [a, b],
      in: inside,
    } = TOWNS[name],
    r = chance(seed),
    out = [],
    cx = C[name].x,
    cz = C[name].z;
  const split = (x0, z0, x1, z1, deep) => {
    const w = x1 - x0,
      d = z1 - z0;
    if (w < 9 || d < 9) return;
    if (Math.max(w, d) < 58 && Math.min(w, d) < 30) {
      const along = w > d,
        L = along ? w : d,
        S = along ? d : w,
        rows = S > 15 ? 2 : 1,
        n = Math.max(1, Math.round(L / r.between(8.6, 11.5)));
      for (let q = 0; q < rows; q++)
        for (let k = 0; k < n; k++) {
          const s = (k + 0.5) / n,
            t = (q + 0.5) / rows,
            u = along ? x0 + s * w : x0 + t * w,
            v = along ? z0 + t * d : z0 + s * d,
            x = cx + u,
            z = cz + v;
          if (!inside(u, v, x, z) || water(x, z) < 16) continue;
          out.push({
            x,
            z,
            y: height(x, z) - 0.2,
            turn: along ? (q ? 0 : Math.PI) : q ? Math.PI / 2 : -Math.PI / 2,
            sx: (along ? w / n : d / n) / 10,
            sz: S / rows / 10,
            sy: r.between(0.85, 1.25),
            kind: r() < 0.05 ? 9 : Math.floor(r() * 9),
            hue: r.pick(TOWNS[name].hues),
          });
        }
      return;
    }
    const wide = deep < 3 ? 9 : deep < 5 ? 5.5 : deep < 7 ? 3.6 : 2.6,
      c = r.between(0.36, 0.64);
    if (w > d) {
      const m = x0 + w * c;
      split(x0, z0, m - wide / 2, z1, deep + 1);
      split(m + wide / 2, z0, x1, z1, deep + 1);
    } else {
      const m = z0 + d * c;
      split(x0, z0, x1, m - wide / 2, deep + 1);
      split(x0, m + wide / 2, x1, z1, deep + 1);
    }
  };
  split(-a - 40, -b - 40, a + 40, b + 40, a > 700 ? 1 : 2);
  return out;
}
function putHouses(list, scene) {
  const S = houseShapes(),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  for (let kind = 0; kind < 10; kind++) {
    const l = list.filter((p) => p.kind === kind);
    if (l.length)
      for (const [g, m] of S.rough[kind]) {
        const mesh = new THREE.InstancedMesh(g, m, l.length);
        l.forEach((p, k) => {
          o.position.set(p.x, p.y, p.z);
          o.rotation.y = p.turn;
          o.scale.set(p.sx, p.sy, p.sz);
          o.updateMatrix();
          mesh.setMatrixAt(k, o.matrix);
          mesh.setColorAt(k, c.set(p.hue).multiplyScalar(1.75));
        });
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        scene.add(mesh);
      }
  }
}
function buildGround(x0, x1, z0, z1, step) {
  const nx = Math.round((x1 - x0) / step) + 1,
    nz = Math.round((z1 - z0) / step) + 1,
    p = new Float32Array(nx * nz * 3),
    land = new Float32Array(nx * nz * 3),
    uv = new Float32Array(nx * nz * 2),
    idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let k = 0,
    q = 0;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++, k++) {
      const x = x0 + i * step,
        z = z0 + j * step,
        y = height(x, z);
      p.set([x, y, z], k * 3);
      uv.set([x / 9, z / 9], k * 2);
      let town = 0;
      for (const n in TOWNS) {
        const [u, v] = at(n, x, z),
          t = TOWNS[n];
        if (
          Math.abs(u) < t.r[0] + 20 &&
          Math.abs(v) < t.r[1] + 20 &&
          (t.in(u, v, x, z) || (Math.abs(u) < t.r[0] * 0.6 && Math.abs(v) < t.r[1] * 0.6))
        )
          town = 1;
      }
      {
        const u = -(x - C.thebes.x),
          v = z - C.thebes.z;
        if (v > -440 && Math.hypot((v - 250) / 700, (u - 40) / 930) < 0.92) town = 1;
      }
      if (island(x, z) > 0.1) town = Math.max(town, 0.7);
      const green = smooth(-30, 30, Math.min(z - westEdge(x), eastEdge(x) - z));
      land.set([town, town > 0.5 ? 0 : green, 1 - smooth(WATER, WATER + 1.7, y)], k * 3);
      if (i < nx - 1 && j < nz - 1) {
        idx.set([k, k + nx, k + 1, k + 1, k + nx, k + nx + 1], q);
        q += 6;
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("land", new THREE.BufferAttribute(land, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, look("ground"));
  m.receiveShadow = m.castShadow = true;
  return m;
}
function trees() {
  const r = chance(5),
    out = [],
    put = (x, z, kind, s = r.between(0.9, 1.5)) => {
      const y = height(x, z);
      if (y > -1.6) out.push({ x, z, y, kind: kind || (r() < 0.2 ? "tree" : "palm"), s });
    };
  const taken = (x, z) => {
    for (const n in TOWNS) {
      const [u, v] = at(n, x, z);
      if (TOWNS[n].in(u, v, x, z)) return 1;
      if (Math.abs(u) < 160 && Math.abs(v) < 190) return 1;
    }
    return Math.hypot((z - C.thebes.z - 250) / 720, (x - C.thebes.x + 40) / 950) < 1 && z > C.thebes.z - 440;
  };
  for (let k = 0; k < 60000; k++) {
    const x = r.between(-700, 15500),
      z = r.between(-2900, 2900),
      w = water(x, z);
    if (z < westEdge(x) || z > eastEdge(x)) continue;
    const near = w > 14 && w < 80;
    if ((near ? clouds(x * 0.012, z * 0.012) > 0.42 : clouds(x * 0.006, z * 0.006) > 0.6) && !taken(x, z))
      put(x, z);
  }
  const ring = (n, a, b, count, kind) => {
    for (let k = 0; k < count; k++) {
      const s = r() * 4,
        t = r.between(-1, 1),
        side = Math.floor(s),
        u = side < 2 ? (side ? a : -a) : t * a,
        v = side < 2 ? t * b : side === 2 ? b : -b;
      if (Math.abs(u) > 16)
        put(C[n].x + u + r.between(-6, 6), C[n].z + v + r.between(-6, 6), kind, r.between(0.9, 1.4));
    }
  };
  ring("bubastis", 80, 115, 260, "tree");
  ring("bubastis", 142, 178, 260);
  ring("sais", 120, 120, 110);
  ring("hermopolis", 128, 168, 260, "palm");
  for (let k = 0; k < 900; k++) {
    const x = C.herakleopolis.x + r.between(-520, 520),
      z = C.herakleopolis.z + r.between(-400, 380);
    if (clouds(x * 0.011, z * 0.011) >= 0.62) put(x, z);
  }
  return out;
}
// ---- the great buildings of each city
function landmarks(scene) {
  const b = new Builder(),
    r = chance(7);
  b.masts = [];
  const place = (n, u, v, turn, f) => {
    const x = C[n].x + u,
      z = C[n].z + v;
    b.at(x, Math.max(0, height(x, z)) - 0.3, z, turn, f);
  };
  const wall = (n, a, b0, h, t, skin, u = 0, v = 0) => {
    for (const [x0, z0, x1, z1] of [
      [-a, b0, -12, b0],
      [12, b0, a, b0],
      [a, b0, a, -b0],
      [a, -b0, -a, -b0],
      [-a, -b0, -a, b0],
    ]) {
      const len = Math.hypot(x1 - x0, z1 - z0),
        c = Math.ceil(len / 30);
      for (let k = 0; k < c; k++) {
        const X = mix(x0, x1, k / c),
          Z = mix(z0, z1, k / c),
          X2 = mix(x0, x1, (k + 1) / c),
          Z2 = mix(z0, z1, (k + 1) / c),
          y = Math.max(0, height(C[n].x + u + (X + X2) / 2, C[n].z + v + (Z + Z2) / 2));
        if (skin === "white") {
          b.use("stone", "#ffffff");
          const turn = Math.atan2(-(Z2 - Z), X2 - X);
          b.at(C[n].x + u + (X + X2) / 2, y - 1, C[n].z + v + (Z + Z2) / 2, turn, () => {
            b.box(0, 0, 0, len / c + 0.3, h, t, { low: 1, top: [len / c + 0.3, t * 0.8] });
            b.box(0, 0, 0, 9, h * 1.35, t * 2, { low: 1, top: [8, t * 1.7] });
          });
        } else longWall(b, C[n].x + u + X, C[n].z + v + Z, C[n].x + u + X2, C[n].z + v + Z2, h + y, t, skin);
      }
    }
  };
  // a temple: gates, a court with columns, a dark hall at the back. The front is at +z
  const temple = (
    n,
    u,
    v,
    turn,
    { gate = 24, wide = 48, deep = 100, tint = "#e2c493", gates = 1, roof = tint, sunk = 0 } = {},
  ) =>
    place(n, u, v, turn, () => {
      pylon(b, r, { w: wide * 1.25, h: gate, d: gate * 0.3, masts: 2 });
      let z = -gate * 0.15;
      for (let g = 1; g < gates; g++) {
        z -= deep * 0.3;
        b.at(0, 0, z, 0, () =>
          pylon(b, r, { w: wide * 1.1, h: gate * (1 - g * 0.18), d: gate * 0.25, masts: 0 }),
        );
      }
      const court = deep * 0.38;
      for (const s of [-1, 1]) {
        b.use("walls", "#ffffff").box((s * wide) / 2, 0, z - court / 2, 1.6, gate * 0.45, court);
        for (let k = 0; k < 9; k++)
          b.use("column", "#ffffff").add(
            tube(0.9, 1.1, gate * 0.4, 10),
            s * (wide / 2 - 5),
            0,
            z - ((k + 0.5) * court) / 9,
          );
        b.use("stone", roof).box(s * (wide / 2 - 3), gate * 0.4, z - court / 2, 7, 1.2, court);
      }
      b.use("walls", "#ffffff").box(0, 0, z - court - deep * 0.18, wide, gate * 0.62, deep * 0.36, {
        fit: 1,
        noTop: true,
      });
      b.use("stone", roof).box(0, gate * 0.62, z - court - deep * 0.18, wide + 1.5, 1.2, deep * 0.36 + 1.5);
      b.use("walls", "#ffffff").box(0, 0, z - court - deep * 0.48, wide * 0.8, gate * 0.45, deep * 0.24, {
        fit: 1,
        noTop: true,
      });
      b.use("stone", roof).box(
        0,
        gate * 0.45,
        z - court - deep * 0.48,
        wide * 0.8 + 1.5,
        1.1,
        deep * 0.24 + 1.5,
      );
    });
  const obel = (n, u, v, h) => place(n, u, v, 0, () => obelisk(b, h));
  const stands = (n, u, v, turn, what, h, tint = "#d9bd90", mat = "granite") => {
    const y = Math.max(0, height(C[n].x + u, C[n].z + v));
    b.use("stone", "#e6d0a2").box(C[n].x + u, y, C[n].z + v, h * 0.55, h * 0.14, h * 0.7);
    b.use(mat, tint).add(statue(what, h, {}), C[n].x + u, y + h * 0.14, C[n].z + v, { ry: turn });
  };
  // Edfu: a small round town with one very tall gate, for the falcon
  temple("edfu", 0, 50, 0, { gate: 38, wide: 62, deep: 130 });
  wall("edfu", 100, 105, 11, 6, "mud", 0, -20);
  // Abydos: long low white temple against the desert, and the great Osiris
  wall("abydos", 125, 95, 12, 7, "mud", 0, -140);
  for (const s of [0])
    temple("abydos", s, -65, 0, {
      gate: 16,
      wide: 90,
      deep: 120,
      gates: 2,
      tint: "#fbf3e2",
      roof: "#fbf3e2",
    });
  stands("abydos", -330, -50, 0, "osiris", 62, "#5f8f6a");
  // Hermopolis: a square of thick walls full of palms, with two baboons' worth of tall columns
  wall("hermopolis", 485, 435, 15, 14, "mud");
  wall("hermopolis", 145, 185, 12, 8, "mud");
  temple("hermopolis", 0, 90, 0, { gate: 22, wide: 50, deep: 170, gates: 2 });
  obel("hermopolis", -28, 115, 24);
  obel("hermopolis", 28, 115, 24);
  // Herakleopolis: gardens and a low temple beside the canal
  wall("herakleopolis", 105, 110, 10, 6, "mud", 40, 0);
  temple("herakleopolis", 40, 55, 0, { gate: 18, wide: 44, deep: 100 });
  // Memphis: white walls, two great temples, and pyramids on the desert behind it
  wall("memphis", 200, 185, 19, 9, "white", 330, 0);
  temple("memphis", 330, 110, 0, { gate: 32, wide: 74, deep: 210, gates: 3 });
  wall("memphis", 165, 225, 13, 8, "white", -330, 0);
  temple("memphis", -330, 130, 0, { gate: 25, wide: 60, deep: 170, gates: 2 });
  stands("memphis", 280, 235, 0, "amun", 26);
  stands("memphis", 380, 235, 0, "amun", 26);
  for (const [x, z, s, t] of [
    [8250, -1830, 62, 1],
    [8600, -2080, 105, 0],
    [8950, -1880, 60, 0],
    [9350, -1960, 70, 0],
    [10050, -2030, 136, 0],
    [10330, -2230, 143, 0],
    [9850, -1870, 65, 0],
  ]) {
    const y = height(x, z) - 14;
    b.use("stone", "#f0dcb4");
    if (t)
      for (let k = 0; k < 6; k++)
        b.box(x, y + (k * s) / 6, z, 125 - k * 19, s / 6, 109 - k * 17, {
          top: [122 - k * 19, 106 - k * 17],
        });
    else b.box(x, y, z, s * 1.57, s, s * 1.57, { top: [0.1, 0.1], low: 0.95 });
  }
  // Elephantine: a rocky island with a small temple at its southern tip and boulders in the water
  temple("elephantine", -330, 0, -Math.PI / 2, { gate: 15, wide: 32, deep: 66 });
  temple("elephantine", 60, 30, 0, { gate: 13, wide: 30, deep: 58 });
  b.use("granite");
  for (let k = 0; k < 420; k++) {
    const a = r() * 6.28,
      q = r.between(0.98, 1.25),
      x = -20 + Math.cos(a) * 590 * q,
      z = main(x) + Math.sin(a) * 170 * q * r.between(0.8, 1.6);
    if (water(x, z) > 40 && island(x, z) < 0) continue;
    const s = r.between(3, 15) * (r() < 0.15 ? 2 : 1);
    b.dye(r.pick(["#8a6a58", "#75594b", "#9d7862"])).add(ball(7, 5), x, -3, z, {
      s: [s, s * r.between(0.5, 0.9), s * r.between(0.6, 1)],
      ry: r() * 6,
    });
  }
  // Sais: a tight round mound with a big square enclosure
  wall("sais", 145, 145, 18, 13, "mud");
  temple("sais", 0, 75, 0, { gate: 26, wide: 56, deep: 130, gates: 2 });
  obel("sais", -34, 105, 28);
  obel("sais", 34, 105, 28);
  // Bubastis: the temple of the cat lies low in the middle, with water and trees all round it
  temple("bubastis", 0, -70, Math.PI, { gate: 20, wide: 44, deep: 120, gates: 2 });
  stands("bubastis", -45, 60, Math.PI, "lioness", 16, "#c99a78");
  stands("bubastis", 45, 60, Math.PI, "lioness", 16, "#c99a78");
  b.meshes(scene);
}
function boats(scene) {
  const r = chance(3),
    list = [];
  for (let k = 0; k < 330; k++) {
    const x = r.between(-600, 15000),
      z = (x < SPLIT + 300 ? main(x) : r() < 0.5 ? westArm(x) : eastArm(x)) + r.between(-190, 190);
    if (water(x, z) < -14) list.push([x, WATER, z, r() < 0.5 ? 0 : Math.PI, r.between(0.9, 1.4)]);
  }
  const b = new Builder();
  b.use("plain", "#8a5f3a")
    .add(ball(8, 6), 0, 0.6, 0, { s: [11, 1.5, 2.6] })
    .use("plain", "#5d3d24")
    .add(tube(0.18, 0.2, 13, 5), 1, 0, 0);
  b.use("cloth", "#f7eedb").box(1, 5, 0, 0.2, 8.5, 10, { low: 1 });
  copies(b, list, scene);
}
export async function start(canvas, files) {
  filesAt.url = files;
  filesAt.version = "";
  filesAt.size = "large";
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: true,
    preserveDrawingBuffer: true,
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  await loadStatues();
  const scene = new THREE.Scene(),
    way = new THREE.Vector3(-0.62, 0.62, 0.5).normalize();
  shared.uSun.value.copy(way);
  shared.uHaze.value = 0.00007;
  shared.uSeason.value.set(0, 0.35, 0);
  air.zenith.set("#2b68b8");
  air.horizon.set("#cfd3d0");
  shared.uGlow.value.set("#ffe0b0");
  air.light.set("#ffe2b8");
  scene.fog = new THREE.FogExp2("#c9c9c2", 0.0001);
  const sun = new THREE.DirectionalLight("#ffe2b8", 3.6),
    sky = new THREE.HemisphereLight("#9fc0e6", "#c79d6c", 1.15);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(8192);
  scene.add(sun, sun.target, sky, buildSky());
  scene.add(buildGround(-2600, 16500, -5000, 4600, 14));
  scene.add(pool({ x: 8000, z: 0, w: 22000, d: 10000, y: WATER }));
  const all = [];
  let seed = 11;
  const counts = {};
  for (const n in TOWNS) {
    const l = plotsOf(n, seed++);
    counts[n] = l.length;
    all.push(...l);
  }
  // Thebes is the real one from the game, turned to stand on this river
  const thebes = new THREE.Group();
  thebes.rotation.y = -Math.PI / 2;
  thebes.position.set(C.thebes.x, 0, C.thebes.z);
  const plan = townPlan().plots,
    tints = ["#ffffff", "#f3e4cc", "#e2cba8", "#fff6e6", "#cfae84", "#eadac0"];
  counts.thebes = plan.length;
  putHouses(
    plan
      .filter((p) => water(C.thebes.x - p.z, C.thebes.z + p.x) > 18)
      .map((p) => ({ ...p, y: 0, hue: tints[Math.floor(p.hue * 6)] })),
    thebes,
  );
  const { Life } = await import("../../src/cities/life.js");
  const life = new Life(3);
  life.sledges = [];
  thebes.add(buildTemple("new", life).group);
  scene.add(thebes);
  shared.uHallTop.value = 0;
  putHouses(all, scene);
  landmarks(scene);
  boats(scene);
  plant(trees(), scene, 4000);
  await Promise.all(pending);
  return {
    counts,
    C,
    shot({ look: to, from, fov = 30, w, h, wide, haze = 0.00007 }) {
      shared.uHaze.value = haze;
      renderer.setSize(w, h, false);
      const cam = new THREE.PerspectiveCamera(fov, w / h, 20, 40000);
      cam.position.set(...from);
      cam.lookAt(...to);
      cam.updateMatrixWorld();
      const c = new THREE.Vector3(...to);
      sun.target.position.copy(c);
      sun.position.copy(c).addScaledVector(way, 9000);
      const s = sun.shadow.camera;
      Object.assign(s, { left: -wide, right: wide, top: wide, bottom: -wide, near: 10, far: 20000 });
      s.updateProjectionMatrix();
      sun.shadow.bias = -0.0002;
      sun.shadow.normalBias = wide / 4096;
      renderer.render(scene, cam);
      renderer.render(scene, cam);
      const out = {};
      for (const n in C) {
        const p = new THREE.Vector3(C[n].x, 0, C[n].z).project(cam);
        out[n] = [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h];
      }
      return { labels: out, picture: canvas.toDataURL("image/png") };
    },
  };
}
