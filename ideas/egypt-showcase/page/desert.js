// The places outside the towns: cliff temple, rock giants, fortress, quarry, painters' village, pyramids and oasis.
import * as THREE from "./three.js";
import {
  Builder,
  TAU,
  ball,
  chance,
  clouds,
  copies,
  lathe,
  mix,
  noise,
  rubble,
  statue,
  tube,
} from "./lib.js";
import { height, river } from "./land.js";
import { budColumn, dune, longWall, pylon, ramSphinx, squarePillar } from "./temple.js";
import { blockSledge } from "./city.js";

const SAND = "#e6cda2",
  PALE = "#f4e9d2",
  MUD = "#cba87c",
  WOOD = "#7b5533";
const E = Math.PI / 2;
const spread = (r, n, f) => Array.from({ length: n }, (_, k) => f(k));

export function cliffTemple(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(4),
    old = state === "sand",
    wear = old ? "-old" : "",
    z0 = -100,
    y0 = 14,
    W = 118;
  const terrace = (x0, x1, y, h) => b.use("stone", SAND).box((x0 + x1) / 2, y - 1, z0, x1 - x0, h + 1, W);
  terrace(-1884, -1800, y0, 6);
  terrace(-1990, -1884, y0, 12.5); // two raised floors, against the cliff
  const pillars = [],
    rounds = [],
    ruin = old ? 0.4 : 0;
  const lost = (x, z) => old && noise(x * 0.3, z * 0.13) > 0.6;
  const porch = (x, y, h) => {
    for (let k = 0; k < 26; k++) {
      const z = z0 - W / 2 + 3 + k * 4.48;
      if (Math.abs(z - z0) < 7) continue;
      for (const d of [0, 3.6])
        if (!lost(x + d * 9, z))
          (d ? pillars : rounds).push([x + (d ? 3.6 : 0), y, z, 0, [0.75, h / 6, 0.75]]);
      if (!lost(x, z) && !lost(x + 32, z)) {
        b.use("stone", PALE)
          .box(x + 1.8, y + h, z, 6.4, 1, 4.5, { under: true })
          .box(x + 1.8, y + h + 1, z, 7, 0.5, 4.5, { under: true });
      }
    }
    b.use("walls" + wear, "#ffffff");
    for (const s of [-1, 1]) b.box(x - 2.4, y, z0 + s * (W / 4 + 3), 0.5, h, W / 2 - 7, { fit: 0.47 });
  };
  porch(-1799, y0, 5);
  porch(-1883, y0 + 6, 5.4);
  copies(squarePillar(6, wear), pillars, g);
  copies(squarePillar(6, wear), rounds, g);
  const giants = spread(r, 24, (k) => [-1915, y0 + 12.5, z0 - W / 2 + 4 + k * 4.8]).filter(
    (p) => Math.abs(p[2] - z0) > 5 && !lost(p[0], p[2]),
  );
  const god = new Builder();
  god
    .use("walls" + wear, "#ffffff")
    .box(-1.2, 0, 0, 1.4, 7.4, 2.2, { fit: 0.47 })
    .use("granite", "#e8d3ae")
    .add(statue("osiris", 7), 0, 0, 0, { ry: E });
  copies(god, giants, g);
  b.use("stone", PALE).box(-1917, y0 + 19.9, z0, 6, 1.6, W, { under: true });
  if (!old)
    b.use("stone", SAND)
      .box(-1950, y0 + 12.4, z0 - W / 2 + 2, 66, 9, 3)
      .box(-1950, y0 + 12.4, z0 + W / 2 - 2, 66, 9, 3);
  b.at(-1984, y0 + 12.4, z0, E, () =>
    pylon(b, r, { w: 20, h: 11, d: 5, door: 4, doorH: 7, masts: 0, wear, ruin }),
  );
  const ramp = (x, y, h, len) => {
    const n = 12;
    for (let k = 0; k < n; k++) {
      const H = h * (1 - (k + 0.5) / n);
      b.use("stone", PALE).box(x + ((k + 0.5) * len) / n, y - 0.6, z0, len / n + 0.03, H + 0.6, 10);
      for (const s of [-1, 1])
        b.use("stone", SAND).box(
          x + ((k + 0.5) * len) / n,
          y - 0.6,
          z0 + s * 5.4,
          len / n + 0.03,
          H + 1.7,
          0.9,
        );
    }
  };
  ramp(-1797, y0, 6, 46);
  ramp(-1881, y0 + 6, 6.5, 46);
  for (const s of [-1, 1])
    longWall(b, -1700, z0 + (s * W) / 2, -1800, z0 + (s * W) / 2, y0 + 3.2, 1.6, "stone", old ? 0.3 : 0);
  for (const s of [-1, 1])
    b.at(0, y0, 0, 0, () =>
      longWall(b, -1700, z0 + s * 8, -1700, z0 + (s * W) / 2, 4, 1.6, "stone", old ? 0.5 : 0),
    );
  b.at(-1699, y0, z0, E, () => pylon(b, r, { w: 22, h: 9, d: 4, door: 5, doorH: 6, masts: 1, wear, ruin }));
  const way = spread(r, 60, (k) => [
    -1520 - Math.floor(k / 2) * 5.9,
    0,
    z0 + (k % 2 ? -9 : 9),
    k % 2 ? 0 : Math.PI,
  ]);
  way.forEach((p) => (p[1] = height(p[0], p[2]) - (old ? 1.5 : 0)));
  copies(
    ramSphinx(),
    way.filter((p) => !lost(p[0], p[2])),
    g,
  );
  for (let k = 0; k < 60; k++) {
    const x = -1700 + k * 7;
    b.use("paving", "#dcc7a0").box(x, height(x, z0) - 0.35, z0, 7.2, 0.45, 12, { low: 1 });
  }
  b.meshes(g);
  const trees = [];
  if (!old)
    for (let k = 0; k < 40; k++)
      trees.push({
        x: -1712 - (k % 10) * 7,
        z: z0 + (k < 20 ? -1 : 1) * (18 + (Math.floor(k / 10) % 2) * 16),
        y: y0,
        kind: "tree",
        s: 0.7,
      });
  if (old)
    for (const [x, z, a, c, h] of [
      [-1850, -70, 40, 40, 7],
      [-1800, -130, 40, 34, 6],
      [-1905, -120, 34, 40, 10],
      [-1760, -80, 44, 26, 4],
    ])
      g.add(dune(x, z, a, c, h, x, () => (x < -1884 ? y0 + 12 : x < -1800 ? y0 + 5 : y0)));
  else {
    for (let k = 0; k < 90; k++) {
      const a = r.between(-1690, -1500),
        c = r.between(-1690, -1500),
        z = z0 + r.between(-4, 4),
        up = (x) => height(x, z0) + 0.12;
      life.person([a, up(a), z], [c, up(c), z], {
        priest: r() < 0.5,
        robe: true,
        cloth: "#f5eee0",
        pose: r() < 0.25 ? "carry" : "walk",
      });
    }
    life.gather(-1755, y0, z0, 30, 46, 90, {});
    for (let k = 0; k < 40; k++) {
      const z = z0 + r.between(-50, 50);
      life.person(
        [r.between(-1880, -1806), y0 + 6.02, z],
        [r.between(-1880, -1806), y0 + 6.02, z0 + r.between(-50, 50)],
        { priest: true, cloth: "#f5eee0" },
      );
    }
    for (let k = 0; k < 24; k++)
      (life.lamp(-1800, y0 + 3, z0 - 55 + k * 4.8, 2.4), life.lamp(-1884, y0 + 9, z0 - 55 + k * 4.8, 2.4));
  }
  return { group: g, trees };
}

export function giants(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(12),
    old = state === "sand",
    making = state === "building",
    wear = old ? "-old" : "";
  const X = -1112,
    Z = 1560,
    Y = 3;
  g.position.set(X, Y, Z);
  g.rotation.y = E; // from here on the front looks along +z
  b.use(making ? "stone" : "walls" + wear, making ? "#d9b888" : "#ffffff").box(0, -2, -21, 46, 34, 40, {
    top: [40, 34],
    fit: making ? 0 : 1,
    noTop: true,
    low: 0.8,
  });
  b.use("stone", SAND)
    .box(0, 32, -21, 41, 1, 35)
    .use("stone", "#2f5d7c")
    .box(0, 33, -21, 41.6, 0.5, 35.6, { low: 1 })
    .use("stone", PALE)
    .box(0, 33.5, -21, 43, 1.5, 37, { under: true });
  b.use("stone", SAND).box(0, -1.6, 4, 44, 3.2, 14);
  if (!making) {
    const ape = new Builder();
    ape
      .use("granite", "#d9bb8a")
      .add(ball(8, 6), 0, 0.8, 0, { s: [0.6, 0.9, 0.55] })
      .add(ball(8, 6), 0, 1.8, 0.1, { s: [0.42, 0.42, 0.5] });
    for (const s of [-1, 1]) ape.add(tube(0.12, 0.14, 1.1, 5), s * 0.5, 1, 0.35, { rx: -0.5 });
    copies(
      ape,
      spread(r, 20, (k) => [-19 + k * 2, 35, -3.8]),
      g,
    );
  }
  b.use("plain", "#120c08").box(0, 1.6, -0.35, 3.4, 8, 1.4, { low: 1 });
  b.use("stone", PALE).box(0, 9.6, 0.4, 5.4, 1.2, 1.4, { under: true });
  b.use("granite", "#e3c598").add(statue("amun", 6), 0, 11.4, 0.5);
  const xs = [-15.8, -6.9, 6.9, 15.8];
  const seated = (o) => {
    const q = new Builder();
    q.use("granite", making ? "#d6b284" : "#dfbd8c").add(statue("seated", 20.5, o));
    return q;
  };
  if (!making) {
    copies(
      seated({}),
      xs.filter((_, k) => !(old && k === 1)).map((x) => [x, 1.6, 4]),
      g,
    );
    if (old) {
      copies(seated({ headless: true }), [[xs[1], 1.6, 4]], g);
      b.use("granite", "#dfbd8c").at(
        -6,
        2.6,
        19,
        0.6,
        () => b.add(statue("seated", 20.5, { onlyHead: true }).translate(0, -17.5, 0)),
        1.4,
      );
      rubble(b, r, -7, 17, 8, 5, 26, 2.2);
    }
  } else {
    copies(
      seated({}),
      [
        [xs[0], 1.6, 4],
        [xs[1], 1.6, 4],
      ],
      g,
    );
    b.use("stone", "#d2ac7c");
    for (const [x, h] of [
      [xs[2], 15],
      [xs[3], 10],
    ]) {
      b.box(x, 1.6, 4.4, 7.4, h * 0.45, 9.4)
        .box(x, 1.6 + h * 0.45, 2.4, 6.6, h * 0.55, 5.4)
        .box(x, 1.6 + h, 1.6, 3.2, 4, 3.4);
    }
    for (const x of xs)
      for (const s of [-3.9, 3.9])
        for (const z of [-0.2, 4.6, 9.6]) b.use("plain", "#8a6238").add(tube(0.12, 0.14, 25, 5), x + s, 0, z);
    for (const x of xs)
      for (let y = 3.5; y < 25; y += 3.4) {
        for (const z of [-0.2, 4.6, 9.6]) b.use("plain", "#9b7142").box(x, y, z, 8.6, 0.14, 0.14, { low: 1 });
        b.use("plain", "#ab8453").box(x, y + 0.14, 9.2, 8.2, 0.09, 1.5, { low: 1, under: true });
        for (const s of [-1, 1]) b.box(x + s * 3.8, y + 0.14, 4.6, 1.3, 0.09, 9.4, { low: 1, under: true });
      }
    for (const x of xs)
      for (let y = 3.5; y < 25; y += 3.4)
        for (let k = 0; k < 4; k++)
          world(life, g, [x + r.between(-3.6, 3.6), y + 0.25, 9.2], [x, 0, 3], {
            pose: r() < 0.75 ? "work" : "stand",
            woman: false,
          });
    rubble(b, r, 0, 28, 26, 9, 90, 1.7);
    for (let k = 0; k < 90; k++)
      world(
        life,
        g,
        [r.between(-34, 34), 0.05, r.between(16, 60)],
        [r.between(-34, 34), 0.05, r.between(16, 90)],
        { pose: r.pick(["carry", "walk", "work"]), woman: false },
      );
    for (let k = 0; k < 5; k++)
      world(
        life,
        g,
        [0, 0, 0],
        [0, 0, 0],
        {},
        (p) => life.smoke(p[0], p[1] + 4, p[2], { size: 0.8, dark: 0.02, up: 0.4, count: 8 }),
        [xs[k % 4], 0, 10],
      );
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) b.use("stone", SAND).box(s * 27, -0.4, 16 + k * 13, 1.6, 2.2, 13);
  for (let k = 0; k < 12; k++)
    b.use("paving", "#dcc7a0").box(0, -0.35, 16 + k * 13, 9, 0.45, 13.1, { low: 1 });
  b.meshes(g);
  if (!making)
    copies(
      ramSphinx(),
      spread(r, 16, (k) => [(k % 2 ? 1 : -1) * 7.4, old ? -1.5 : 0, 24 + Math.floor(k / 2) * 9, 0]),
      g,
    );
  if (old) {
    g.add(dune(13, 6, 24, 26, 15, 4));
    g.add(dune(-18, 12, 20, 20, 7, 2));
    g.add(dune(2, 34, 34, 18, 3, 8));
    for (let k = 0; k < 5; k++)
      world(life, g, [-3 + k * 1.4, 1.6, 34], [0, 0, 5], { pose: k % 2 ? "sit" : "stand" });
    for (let k = 0; k < 3; k++)
      world(life, g, [6 + k * 2, 1.4, 38], [7 + k * 2, 1.4, 50], {}, (p, q) =>
        life.beast("donkey", p, q, { still: true, load: true }),
      );
  } else if (!making) {
    for (let k = 0; k < 120; k++)
      world(
        life,
        g,
        [r.between(-22, 22), 0.05, r.between(16, 120)],
        [r.between(-5, 5), 0.05, r.between(16, 120)],
        { priest: r() < 0.4 },
      );
    for (const x of [-22, 22, -3, 3])
      world(life, g, [x, 3.2, 11.6], [x, 0, 9], {}, (p) => {
        life.lamp(p[0], p[1], p[2], 12);
        life.smoke(p[0], p[1] - 0.6, p[2], { size: 0.45, fire: 1, count: 8 });
      });
  }
  return { group: g };
}
// Puts somebody at a place given in a turned group's own measurements
function world(life, g, a, z, o, instead, at) {
  g.updateMatrixWorld(true);
  const A = new THREE.Vector3(...(at || a)).applyMatrix4(g.matrixWorld).toArray(),
    B = new THREE.Vector3(...z).applyMatrix4(g.matrixWorld).toArray();
  instead ? instead(A, B) : life.person(A, B, o);
}

export function fortress(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(31),
    X = -230,
    Z = 1560,
    Y = 2,
    old = state === "sand",
    war = state === "attacked",
    W = 78,
    D = 64;
  g.position.set(X, Y, Z);
  const wall = old ? 0.55 : war ? 0.1 : 0;
  const tower = (x, z, h, w = 7.5) => {
    const H = old ? h * (0.3 + 0.6 * noise(x, z)) : h;
    b.use("mud", "#d8b88c").box(x, 0, z, w, H, w, { top: [w * 0.9, w * 0.9], low: 0.6 });
    if (!old)
      for (let k = 0; k < 3; k++)
        for (const s of [-1, 1])
          b.box(x + (k - 1) * w * 0.32, H, z + s * w * 0.42, 1.3, 1.3, 0.6, { top: [1.3, 0.3], low: 1 }).box(
            x + s * w * 0.42,
            H,
            z + (k - 1) * w * 0.32,
            0.6,
            1.3,
            1.3,
            { top: [0.3, 1.3], low: 1 },
          );
  };
  const run = (w, d, h, t, step, th, tw) => {
    for (const s of [-1, 1]) {
      longWall(b, -w, s * d, w, s * d, h, t, "mud", wall);
      longWall(b, s * w, -d, s * w, s < 0 ? -9 : d, h, t, "mud", wall);
      if (s < 0) longWall(b, -w, 9, -w, d, h, t, "mud", wall);
      for (let k = -Math.floor(w / step); k <= Math.floor(w / step); k++)
        tower(k * step, s * (d + t * 0.4), th, tw);
      for (let k = -Math.floor(d / step); k <= Math.floor(d / step); k++)
        if (s > 0 || Math.abs(k * step) > 13) tower(s * (w + t * 0.4), k * step, th, tw);
      if (!old) {
        b.use("mud", "#d3b083");
        for (let k = 0; k < w; k++)
          if (k % 1 === 0)
            b.box(-w + 1 + k * 2, h, s * (d + t * 0.4), 1.2, 1.2, 0.6, { top: [1.2, 0.3], low: 1 });
      }
    }
  };
  run(W, D, 11, 5, 15.5, 14.5, 7.5);
  run(W + 17, D + 17, 4.4, 2.6, 10.6, 5.4, 4.6);
  for (const s of [-1, 1])
    for (const x of [-W - 3, -W - 18]) tower(x, s * 9, x < -W - 10 ? 9 : 19, x < -W - 10 ? 7 : 10.5);
  b.use("plain", "#6d4526")
    .box(-W - 2, 0, 0, 0.6, 9, 8)
    .use("mud", "#d8b88c")
    .box(-W - 2, 9.2, 0, 5, 4.6, 9, { under: true });
  const barn = new Builder();
  barn
    .use("mud", "#d9bc90")
    .box(0, 0, 0, 26, 3.6, 5.4, { noTop: true })
    .use("mud", "#b08c62")
    .box(0, 3.5, 0, 25.4, 0.15, 5);
  for (const [x, z, w, d] of [
    [0, 2.55, 26, 0.3],
    [0, -2.55, 26, 0.3],
    [12.85, 0, 0.3, 5.4],
    [-12.85, 0, 0.3, 5.4],
  ])
    barn.use("mud", "#d9bc90").box(x, 3.6, z, w, 0.7, d);
  barn.use("plain", "#2a1c12");
  for (let k = 0; k < 6; k++) barn.box(-10.6 + k * 4.2, 0, 2.71, 1.1, 2, 0.06);
  if (!old)
    copies(
      barn,
      spread(r, 18, (k) => [
        2 + (k % 3) * 29 - 8,
        0,
        -52 + Math.floor(k / 3) * 9.5 + (k > 8 ? 34 : 0),
        0,
        1,
        r.pick(["#ffffff", "#ead7b6", "#f7ecd8"]),
      ]).filter((p) => Math.abs(p[2]) > 15 && Math.abs(p[2]) < 58),
      g,
    );
  else
    for (let k = 0; k < 14; k++)
      longWall(b, -60 + (k % 4) * 32, -48 + k * 7, -36 + (k % 4) * 32, -48 + k * 7, 3, 0.5, "mud", 0.6);
  b.at(-38, 0, 38, Math.PI, () =>
    pylon(b, r, {
      w: 20,
      h: 9,
      d: 4,
      door: 3,
      doorH: 5.6,
      masts: old ? 0 : 1,
      wear: old ? "-old" : "",
      ruin: old ? 0.5 : 0,
    }),
  );
  b.meshes(g);
  const pit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  pit.visible = false;
  const P = (a, z, o) => world(life, g, a, z, o),
    top = 11.2;
  if (old) {
    for (const [x, z, a, c, h] of [
      [60, -50, 50, 40, 9],
      [-70, 50, 40, 36, 8],
      [20, 30, 50, 34, 5],
    ])
      g.add(dune(x, z, a, c, h, x));
    for (let k = 0; k < 20; k++)
      world(
        life,
        g,
        [r.between(-60, 40), 0.3, r.between(-40, 30)],
        [r.between(-60, 40), 0.3, r.between(-40, 30)],
        {},
        (p, q) => life.beast("goat", p, q, { speed: 0.25 }),
      );
    return { group: g };
  }
  const SOLDIER = { woman: false, cloth: "#eadfc6" },
    NUBIAN = { woman: false, skin: "#4a2718", cloth: "#b5532f" };
  for (let k = 0; k < 130; k++) {
    const s = k % 4,
      u = r.between(-1, 1);
    P(
      s < 2 ? [u * W, top, (s ? 1 : -1) * D] : [(s === 2 ? 1 : -1) * W, top, u * D],
      s < 2 ? [u * W, top, (s ? 9 : -9) * D] : [(s === 2 ? 9 : -9) * W, top, u * D],
      { pose: war && r() < 0.6 ? "work" : "guard", ...(r() < 0.5 ? SOLDIER : NUBIAN) },
    );
  }
  if (!war)
    for (const [cx, cz, t] of [
      [-46, 0, SOLDIER],
      [-20, 0, NUBIAN],
    ])
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 10; j++)
          P([cx + i * 2, 0.03, -9 + j * 1.9], [cx + i * 2, 0.03, -9 + j * 1.9 + 9], {
            pose: "march",
            speed: 0.8,
            phase: 0.3,
            ...t,
          });
  if (!war) {
    for (let k = 0; k < 14; k++)
      for (let i = 0; i < 2; i++)
        world(
          life,
          g,
          [-330 + k * 3.4, height(X - 330 + k * 3.4, Z) - Y > -1 ? 0 : 0, 0],
          [0, 0, 0],
          {},
          (p, q) => 0,
        );
    const n = 34;
    for (let k = 0; k < n; k++) {
      const z = 7 + (k % 2) * 1.6;
      world(life, g, [100 + k * 0.01, 0.05, 330 - 0], [0, 0, 0], {}, () => 0);
      life.beast(
        "donkey",
        [X + 330, height(X + 330, Z + 104) + 0.1, Z + 104],
        [X - W - 26, height(X - W - 26, Z + 104) + 0.1, Z + 104],
        { load: true, loop: true, speed: 0.75, phase: k / n / 2 },
      );
      if (k % 3 === 0)
        life.person(
          [X + 330, height(X + 330, Z + 106) + 0.1, Z + 106],
          [X - W - 26, height(X - W - 26, Z + 106) + 0.1, Z + 106],
          { loop: true, speed: 0.75, phase: k / n / 2, woman: false },
        );
    }
  }
  // the round huts of the people who live outside
  const hut = new Builder();
  hut
    .use("mud", "#cda678")
    .add(tube(2.4, 2.6, 2.1, 14, true), 0, 0, 0, { uv: [3, 0.5] })
    .use("cloth", "#b8965a")
    .add(
      lathe(
        [
          [3.1, 1.9],
          [1.6, 3.5],
          [0, 4.5],
        ],
        14,
      ),
    )
    .use("plain", "#24170f")
    .box(0, 0, 2.5, 1, 1.7, 0.25);
  const huts = spread(r, 46, () => [r.between(-60, 90), 0, -D - 34 - r() * 62, r() * 6, r.between(0.8, 1.3)]);
  if (!war) copies(hut, huts, g);
  if (!war) {
    for (const h of huts) {
      P([h[0] + 3, 0, h[2] + 4], [h[0] + r.between(-14, 14), 0, h[2] + r.between(-14, 14)], {
        skin: "#4a2718",
        cloth: r.pick(["#b5532f", "#d6a04a", "#e9dcc0", "#8a3a2a"]),
        pose: r.pick(["walk", "carry", "stand", "sit"]),
      });
      life.smoke(X + h[0], Y + 3.8, Z + h[2], { size: 0.35, count: 6, dark: 0.2, up: 0.8 });
      life.lamp(X + h[0], Y + 1, Z + h[2] + 3, 3);
    }
    for (let k = 0; k < 50; k++)
      world(
        life,
        g,
        [r.between(-60, -30), 0, r.between(-130, -100)],
        [r.between(-60, -30), 0, r.between(-130, -100)],
        {},
        (p, q) => life.beast("ox", p, q, { still: r() < 0.6, speed: 0.3 }),
      );
  }
  for (let k = 0; k < 40; k++)
    world(life, g, [0, 0, 0], [0, 0, 0], {}, (p) => life.lamp(p[0], p[1], p[2], 2.6), [
      (k % 2 ? 1 : -1) * W * (k < 20 ? 1 : r()),
      12.6,
      k < 20 ? r.between(-D, D) : (k % 4 > 1 ? 1 : -1) * D,
    ]);
  if (war) {
    const FOE = { woman: false, cloth: "#7d3f86", skin: "#9a5a34" },
      L = new Builder();
    L.use("plain", "#8a6238");
    for (const s of [-0.5, 0.5]) L.box(s, 0, 0, 0.14, 13.4, 0.14, { low: 1 });
    for (let k = 0; k < 20; k++) L.box(0, 0.6 + k * 0.64, 0, 1, 0.1, 0.1, { low: 1 });
    const ladders = spread(r, 13, (k) => [-70 + k * 11.6 + 4, 0, -D - 9.6, 0, 1, null, 0.42]);
    copies(L, ladders, g);
    for (const l of ladders)
      for (let k = 0; k < 6; k++) {
        const t = 0.12 + k * 0.15;
        P([l[0], t * 12 - 0.2, -D - 9.6 + t * 5.3], [l[0], 0, 0], { pose: "work", ...FOE });
      }
    for (let k = 0; k < 620; k++) {
      const x = r.between(-110, 110),
        z = -D - r.between(11, 90);
      P([x, 0.03, z], [x * 0.8, 0.03, -D - r.between(9, 16)], {
        pose: r() < 0.55 ? "march" : r() < 0.5 ? "guard" : "work",
        speed: 1.8,
        ...FOE,
        cloth: r.pick(["#7d3f86", "#a23c2c", "#caa15a", "#3d5f78"]),
      });
    }
    for (let k = 0; k < 160; k++)
      P([r.between(-60, 60), 0.03, r.between(-46, 40)], [r.between(-60, 60), 0.03, -50], {
        pose: "march",
        speed: 2.1,
        ...(r() < 0.5 ? SOLDIER : NUBIAN),
      });
    for (let k = 0; k < 11; k++) {
      const x = r.between(-70, 70),
        z = r.between(-58, 50);
      life.smoke(X + x, Y + 3, Z + z, { size: r.between(1.6, 3.4), up: 1.7, dark: 1, count: 22 });
      for (let i = 0; i < 4; i++)
        life.smoke(X + x + r.between(-5, 5), Y + 2, Z + z + r.between(-3, 3), {
          size: r.between(0.8, 1.5),
          fire: 1,
          count: 9,
        });
      life.lamp(X + x, Y + 4, Z + z, 15);
    }
  }
  return { group: g };
}

export function quarry(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(19),
    X = 1500,
    Z = -420,
    Y = 9,
    ROCK = ["#b08b78", "#a37e6c", "#bd9a86", "#94705f", "#a88876"];
  g.position.set(X, Y, Z);
  // steps cut into the hill, block by block
  for (let ring = 0; ring < 6; ring++)
    for (let k = 0; k < 46; k++) {
      const a = -1.75 + (k / 45) * 3.5,
        q = 132 + ring * 15 + (noise(k * 0.8, ring) - 0.5) * 16,
        h = 6 + ring * 7.2 + noise(k * 0.5, ring * 3) * 6;
      if (noise(k * 0.4 + 5, ring * 2) > 0.8) continue;
      b.use("granite", r.pick(ROCK)).at(Math.cos(a) * q, -3, Math.sin(a) * q * 0.8, -a, () =>
        b.box(0, 0, 0, 19, h + 3, 15.6 + ring * 1.6, { top: [18, 15.2 + ring * 1.6], low: 0.6 }),
      );
    }
  // the great obelisk that was never lifted out: still joined to the rock
  b.at(58, 0, 14, 0.24, () => {
    b.use("granite", "#b98a72")
      .box(0, -0.4, -7, 60, 1.7, 7)
      .box(0, -0.4, 7, 60, 1.9, 7)
      .box(33, -0.4, 0, 7, 2, 20);
    b.use("granite", "#d3a189")
      .box(0, -1, 0, 43, 3.7, 4.3, { top: [42.6, 4] })
      .box(-23.6, -1, 0, 5, 3.7, 4, { top: [0.4, 0.6], ox: 0 });
    for (let k = 0; k < 80; k++)
      if (r() < 0.8) {
        const s = k % 2 ? 1 : -1,
          x = -22 + Math.floor(k / 2) * 1.08;
        world(life, g, [0, 0, 0], [0, 0, 0], {}, () => 0);
        const c = Math.cos(0.24),
          q = Math.sin(0.24),
          lx = x,
          lz = s * 3;
        world(life, g, [58 + lx * c + lz * q, -0.2, 14 - lx * q + lz * c], [58 + lx * c, 0, 14 - lx * q], {
          pose: "work",
          woman: false,
        });
      }
  });
  for (let k = 0; k < 90; k++) {
    const x = r.between(-60, 96),
      z = r.pick([-1, 1]) * r.between(26, 88);
    b.use("granite", r.pick(ROCK)).at(x, -0.2, z, r() * 3, () =>
      b.box(0, 0, 0, r.between(1.6, 6), r.between(1, 2.6), r.between(1.4, 3)),
    );
    if (r() < 0.7)
      for (let i = 0; i < 2; i++)
        world(life, g, [x + 2.6, 0, z + i * 2 - 1], [x, 0, z], { pose: "work", woman: false });
  }
  rubble(b, r, 40, 0, 90, 80, 420, 0.9);
  const tent = new Builder();
  tent.use("cloth", "#ffffff");
  tent.quad(
    [-3, 0, 2.6],
    [3, 0, 2.6],
    [3, 2.5, 0],
    [-3, 2.5, 0],
    [
      [0, 0],
      [2, 0],
      [2, 1],
      [0, 1],
    ],
  );
  tent.quad(
    [3, 0, -2.6],
    [-3, 0, -2.6],
    [-3, 2.5, 0],
    [3, 2.5, 0],
    [
      [0, 0],
      [2, 0],
      [2, 1],
      [0, 1],
    ],
  );
  const tents = spread(r, 34, (k) => [
    -120 + (k % 9) * 10 + r() * 3,
    0,
    62 + Math.floor(k / 9) * 10,
    r.between(-0.3, 0.3),
    1,
    r.pick(["#d9c7a0", "#cbb184", "#e6dabd", "#a8734a"]),
  ]);
  copies(tent, tents, g);
  for (const t of tents) {
    life.lamp(X + t[0], Y + 1, Z + t[2] + 4, 3);
    if (r() < 0.3) life.smoke(X + t[0], Y + 0.3, Z + t[2] + 5, { size: 0.35, count: 7, dark: 0.3 });
    world(life, g, [t[0] + 1, 0, t[2] + 4], [t[0] + 2, 0, t[2] + 9], {
      pose: r.pick(["sit", "stand", "walk"]),
    });
  }
  b.meshes(g);
  for (let k = 0; k < 130; k++)
    world(
      life,
      g,
      [r.between(-120, 100), 0.05, r.between(-60, 58)],
      [r.between(-120, 100), 0.05, r.between(-60, 58)],
      { pose: r() < 0.55 ? "carry" : "walk", woman: false },
    );
  for (let k = 0; k < 8; k++)
    life.smoke(X + r.between(20, 110), Y + 1, Z + r.between(-50, 60), {
      size: 0.9,
      dark: 0.02,
      count: 8,
      up: 0.4,
    });
  // 172 men and one enormous statue, as painted in the tomb of Djehutihotep
  const A = [X - 60, Y + 0.05, Z - 34],
    B = [X - 330, height(X - 330, Z - 34) + 0.1, Z - 34],
    mid = [X - 195, height(X - 195, Z - 34) + 0.1, Z - 34],
    speed = 0.3,
    phase = 0.12;
  B[1] = Math.max(B[1], mid[1]);
  const L = A[0] - B[0],
    dy = (B[1] - A[1]) / L;
  for (let k = 0; k < 172; k++) {
    const f = 9 + Math.floor(k / 4) * 1.18,
      s = (k % 4) * 2.1 - 3.15 + (k % 2 ? 0.35 : -0.35);
    life.person([A[0] - f, A[1] + f * dy, A[2] + s], [B[0] - f, B[1] + f * dy, B[2] + s], {
      pose: "pull",
      speed,
      phase,
      loop: true,
      woman: false,
    });
  }
  life.person([A[0] - 5.4, A[1] + 0.4, A[2]], [B[0] - 5.4, B[1] + 0.4, B[2]], {
    pose: "carry",
    speed,
    phase,
    loop: true,
    woman: false,
  });
  life.sledges.push({ from: A, to: B, speed, phase, kind: "giant" });
  for (let k = 0; k < 30; k++) {
    const f = r.between(-8, 60),
      s = r.pick([-1, 1]) * r.between(6, 11);
    life.person([A[0] - f, A[1] + f * dy, A[2] + s], [B[0] - f, B[1] + f * dy, B[2] + s], {
      pose: r() < 0.4 ? "carry" : r() < 0.4 ? "march" : "walk",
      speed,
      phase,
      loop: true,
      woman: false,
    });
  }
  return { group: g };
}
export function giantSledge() {
  const b = new Builder();
  b.use("plain", "#7b5432");
  for (const s of [-1, 1]) b.box(0, 0, s * 1.7, 9.5, 0.6, 0.5);
  for (const x of [-3, 0, 3]) b.box(x, 0.6, 0, 0.5, 0.25, 4.2);
  b.use("granite", "#ead9b8")
    .box(0, 0.85, 0, 7.6, 1.1, 4)
    .add(statue("seated", 8.6), 0, 1.95, 0, { ry: Math.PI / 2 });
  b.use("plain", "#d6bf8e");
  for (let k = 0; k < 4; k++) b.box(32, 0.95, k * 2.1 - 3.15, 54, 0.07, 0.07, { low: 1 });
  for (const y of [3.4, 6]) b.box(0, y, 0, 5.4, 0.12, 4.4, { low: 1 });
  return b;
}

export function paintersVillage(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(66),
    X = -1770,
    Z = 520,
    Y = 17;
  g.position.set(X, Y, Z);
  const home = new Builder();
  home
    .use("mud", "#f0e4cb")
    .box(0, 0, 0, 5, 3.1, 14, { noTop: true })
    .use("mud", "#b89368")
    .box(0, 3.05, 0, 4.7, 0.12, 13.7);
  for (const [x, z, w, d] of [
    [2.36, 0, 0.28, 14],
    [-2.36, 0, 0.28, 14],
    [0, 6.86, 5, 0.28],
    [0, -6.86, 5, 0.28],
    [0, 1, 5, 0.25],
  ])
    home.use("mud", "#ead9b8").box(x, 3.1, z, w, 0.8, d);
  home
    .use("plain", "#8d3a24")
    .box(0, 0, 7.02, 1.1, 2, 0.08)
    .use("cloth", "#c9ab74")
    .box(0, 5, -3, 3.8, 0.08, 4, { under: true, low: 1 })
    .use("plain", WOOD);
  for (const [x, z] of [
    [-1.7, -4.8],
    [1.7, -4.8],
    [-1.7, -1.2],
    [1.7, -1.2],
  ])
    home.add(tube(0.05, 0.06, 1.9, 4), x, 3.1, z);
  const homes = spread(r, 68, (k) => [
    -68 + (k % 34) * 5.05 - 15,
    0,
    k < 34 ? -8.9 : 8.9,
    k < 34 ? 0 : Math.PI,
    1,
    r.pick(["#ffffff", "#f6e8cd", "#e6d0a8", "#fff8ea"]),
  ]);
  copies(home, homes, g);
  for (const s of [-1, 1]) longWall(b, -88, s * 19, 90, s * 19, 3.4, 1, "mud");
  longWall(b, 90, -19, 90, 19, 3.4, 1, "mud");
  longWall(b, -88, -19, -88, 19, 3.4, 1, "mud");
  // tomb chapels with small pyramids climb the hill behind
  const tomb = new Builder();
  tomb
    .use("mud", "#f5ebd6")
    .box(0, 0, 0, 7, 3.6, 6)
    .box(0, 3.6, 0, 5.4, 6.6, 5.4, { top: [0.2, 0.2], low: 0.9 })
    .use("plain", "#24170f")
    .box(0, 0, 3.02, 1.5, 2.4, 0.1)
    .use("walls", "#ffffff")
    .box(-2.3, 0.3, 3.02, 2.1, 2.9, 0.1, { fit: 0.47 })
    .box(2.3, 0.3, 3.02, 2.1, 2.9, 0.1, { fit: 0.47 })
    .use("granite", "#8f8279")
    .box(0, 9.6, 0, 0.9, 0.9, 0.9, { top: [0.05, 0.05] });
  const tombs = spread(r, 44, (k) => {
    const x = -1840 - Math.floor(k / 9) * 13 - r() * 3,
      z = Z - 96 + (k % 9) * 23 + r() * 6;
    return [x - X, height(x, z) - Y - 0.6, z - Z, E, r.between(0.75, 1.15)];
  });
  copies(tomb, tombs, g);
  b.meshes(g);
  const P = (a, z, o) => world(life, g, a, z, o);
  for (let k = 0; k < 90; k++)
    P([r.between(-80, 80), 0.03, r.between(-1.4, 1.4)], [r.between(-80, 80), 0.03, r.between(-1.4, 1.4)], {
      pose: r.pick(["walk", "carry", "walk", "stand"]),
      size: r() < 0.25 ? 0.62 : undefined,
    });
  for (const h of homes)
    if (r() < 0.6)
      P([h[0], 3.15, h[2] + (h[2] < 0 ? -3 : 3)], [h[0] + 1, 3.15, h[2]], {
        pose: r.pick(["sit", "work", "stand"]),
      });
  for (const h of homes) life.lamp(X + h[0], Y + 1.6, Z + (h[2] < 0 ? -1.2 : 1.2), 1.6);
  for (let k = 0; k < 24; k++)
    world(
      life,
      g,
      [r.between(-70, 80), 0, r.between(24, 40)],
      [r.between(-70, 80), 0, r.between(24, 40)],
      {},
      (p, q) => life.beast(r() < 0.5 ? "donkey" : "goat", p, q, { load: r() < 0.7, speed: 0.6 }),
    );
  for (const t of tombs)
    if (r() < 0.5) {
      P([t[0] + 5, height(X + t[0] + 5, Z + t[2]) - Y + 0.05, t[2] + 2], [t[0], 0, t[2]], {
        pose: "work",
        woman: false,
      });
      life.lamp(X + t[0] + 4, Y + t[1] + 2, Z + t[2], 2);
    }
  // a funeral: oxen, the coffin, the family, and women who weep
  const Zf = Z + 46,
    A = [X + 200, height(X + 200, Zf) + 0.1, Zf],
    B = [X - 60, height(X - 60, Zf) + 0.1, Zf],
    L = A[0] - B[0],
    dy = (B[1] - A[1]) / L,
    speed = 0.36,
    ph = 0.2,
    go = (f, s, o) =>
      life.person([A[0] - f, A[1] + f * dy, A[2] + s], [B[0] - f, B[1] + f * dy, B[2] + s], {
        speed,
        phase: ph,
        loop: true,
        ...o,
      });
  for (const s of [-1, 1])
    for (const f of [7, 10.5])
      life.beast("ox", [A[0] - f, A[1] + f * dy, A[2] + s], [B[0] - f, B[1] + f * dy, B[2] + s], {
        speed,
        phase: ph,
        loop: true,
      });
  life.sledges.push({ from: A, to: B, speed, phase: ph, kind: "coffin" });
  for (let k = 0; k < 22; k++)
    go(16 + Math.floor(k / 4) * 1.5, (k % 4) * 1.3 - 2, { pose: "cheer", woman: true, cloth: "#e9e4d4" });
  for (let k = 0; k < 10; k++) go(-4 - k, (k % 2) * 2 - 1, { priest: true, cloth: "#f6efe0" });
  for (let k = 0; k < 44; k++)
    go(-15 - Math.floor(k / 3) * 1.6, (k % 3) * 1.6 - 1.6, { pose: k % 2 ? "carry" : "walk" });
  return { group: g };
}
export function coffinSledge() {
  const b = new Builder();
  b.use("plain", "#7b5432");
  for (const s of [-1, 1]) b.box(0, 0, s * 0.8, 4.4, 0.3, 0.25);
  b.use("cloth", "#b8963f")
    .box(0, 0.3, 0, 3.6, 0.35, 1.7)
    .use("walls", "#ffffff")
    .box(0, 0.65, 0, 2.8, 1.5, 1.2, { fit: 0.45 })
    .use("gold", "#ffffff")
    .box(0, 2.15, 0, 3, 0.2, 1.4, { under: true });
  b.use("plain", "#8a3a24");
  for (const x of [-1.7, 1.7]) for (const s of [-1, 1]) b.add(tube(0.05, 0.06, 2.8, 5), x, 0.6, s * 0.8);
  b.use("cloth", "#a23a28").box(0, 3.35, 0, 4, 0.12, 2, { under: true, low: 1 });
  b.use("plain", "#cbb184").box(5.6, 0.7, 0, 7, 0.05, 0.05);
  return b;
}

export function pyramids(state, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(51),
    Y = 20,
    Z = -1180,
    old = state === "sand",
    making = state === "building";
  const whole = (x, z, w, h, worn) => {
    const n = worn ? Math.round(h / 1.7) : 1;
    if (!worn) {
      b.use("plain", "#fff6e4")
        .box(x, Y - 1, z, w, h * 0.9, w, { top: [w * 0.1, w * 0.1], low: 0.93, noTop: true })
        .use("gold", "#ffffff")
        .box(x, Y - 1 + h * 0.9, z, w * 0.102, h * 0.1, w * 0.102, { top: [0.1, 0.1], low: 1 });
      return;
    }
    for (let k = 0; k < n; k++) {
      const s = w * (1 - k / n),
        jag = (noise(k * 0.9, x) - 0.5) * 1.6;
      b.use("stone", k > n * 0.8 ? "#ecd9b2" : r.pick(["#c9a878", "#d2b283", "#bf9c6c"])).box(
        x + jag,
        Y - 1 + (k * h) / n,
        z - jag,
        s,
        h / n,
        s,
        { low: 0.62 },
      );
    }
  };
  if (old) {
    whole(-1880, Z, 210, 132, true);
    whole(-2080, Z + 150, 150, 92, true);
    whole(-1700, Z - 120, 90, 52, true);
    for (const [x, z, a, c, h] of [
      [-1790, Z + 10, 40, 110, 22],
      [-1880, Z + 110, 110, 34, 16],
      [-1700, Z - 70, 60, 34, 12],
    ])
      g.add(dune(x, z, a, c, h, x, () => Y));
    rubble(b, r, -1880, Z, 125, 125, 420, 2.4, () => Y - 1);
  } else if (making) {
    const w = 210,
      h = 132,
      done = 0.46,
      n = 38;
    for (let k = 0; k < n * done; k++) {
      const s = w * (1 - k / n);
      b.use("stone", r.pick(["#dcbf90", "#e4c99c", "#d3b482"])).box(
        -1880,
        Y - 1 + (k * h) / n,
        Z,
        s,
        h / n,
        s,
        { low: 0.62 },
      );
    }
    const top = Y - 1 + h * done,
      s = w * (1 - done);
    b.use("mud", "#b5905f");
    for (let k = 0; k < 40; k++) {
      const t = (k + 0.5) / 40,
        H = h * done * (1 - t);
      b.box(-1880 + w * 0.27 + t * 250, Y - 1, Z, 6.4, H, 15 + H * 0.55, { top: [6.4, 15] });
    }
    for (let k = 0; k < 700; k++)
      b.use("stone", r.pick([SAND, PALE, "#d9bd90"])).box(
        -1880 + r.between(-0.46, 0.46) * s,
        top,
        Z + r.between(-0.46, 0.46) * s,
        2.6,
        1.5,
        1.9,
      );
    for (let k = 0; k < 260; k++)
      life.person(
        [-1880 + r.between(-0.47, 0.47) * s, top + 0.1, Z + r.between(-0.47, 0.47) * s],
        [-1880, top, Z],
        { pose: r.pick(["work", "work", "stand", "carry"]), still: r() < 0.7, woman: false },
      );
    for (let e = 0; e < 7; e++) {
      const z = Z + (e % 2 ? 3.4 : -3.4),
        A = [-1880 + w * 0.27 + 285, Y + 0.1, z],
        B = [-1880 + w * 0.27 + 18, top - 4, z],
        L = A[0] - B[0],
        dy = (B[1] - A[1]) / L,
        ph = e / 14;
      for (let k = 0; k < 20; k++) {
        const f = 4 + Math.floor(k / 2) * 1.2,
          q = (k % 2) * 1.5 - 0.75;
        life.person([A[0] - f, A[1] + f * dy, z + q], [B[0] - f, B[1] + f * dy, z + q], {
          pose: "pull",
          speed: 0.5,
          phase: ph,
          loop: true,
          woman: false,
        });
      }
      life.sledges.push({ from: A, to: B, speed: 0.5, phase: ph, kind: "block" });
    }
    for (let k = 0; k < 420; k++) {
      const x = r.between(-1730, -1570),
        z = Z + r.between(-150, 150);
      if (Math.abs(z - Z) < 40) continue;
      life.person(
        [x, height(x, z) + 0.05, z],
        [x + r.between(-6, 6), height(x, z) + 0.05, z + r.between(-6, 6)],
        { pose: r.pick(["work", "carry", "walk", "stand"]), woman: false },
      );
      if (k % 2) b.use("stone", r.pick([SAND, PALE])).box(x + 1.5, height(x, z) - 0.2, z, 2.6, 1.5, 1.9);
    }
    whole(-2080, Z + 150, 150, 92, false);
  } else {
    whole(-1880, Z, 210, 132, false);
    whole(-2080, Z + 150, 150, 92, false);
    whole(-1700, Z - 120, 90, 52, false);
  }
  if (!making) {
    b.at(-1750, Y - 0.6, Z, E, () =>
      pylon(b, r, {
        w: 40,
        h: 13,
        d: 6,
        door: 5,
        doorH: 8,
        masts: old ? 0 : 1,
        wear: old ? "-old" : "",
        ruin: old ? 0.6 : 0,
      }),
    );
    const m = new Builder();
    m.use("stone", old ? "#c6a677" : PALE)
      .box(0, 0, 0, 13, 4.4, 7, { top: [12, 6] })
      .use("plain", "#24170f")
      .box(3, 0, 3.42, 1.2, 2.2, 0.2);
    copies(
      m,
      spread(r, 70, (k) => {
        const x = -1700 + (k % 7) * 18,
          z = Z + 60 + Math.floor(k / 7) * 13;
        return [x, height(x, z) - 0.4, z, 0];
      }).filter((p) => !old || noise(p[0], p[2]) > 0.3),
      g,
    );
    if (!old) {
      for (let k = 0; k < 130; k++) {
        const a = r.between(-1740, -1600),
          c = r.between(-1740, -1600),
          z = Z + r.between(-7, 7);
        life.person([a, height(a, z) + 0.05, z], [c, height(c, z) + 0.05, z], {
          priest: r() < 0.6,
          robe: true,
          cloth: "#f5eee0",
        });
      }
      for (let k = 0; k < 14; k++) life.lamp(-1742 + k * 9, Y + 2, Z + (k % 2 ? 9 : -9), 3);
    } else
      for (let k = 0; k < 16; k++)
        life.beast("donkey", [-1500, height(-1500, Z + 70) + 0.1, Z + 40], [-1760, Y + 0.4, Z + 40], {
          load: true,
          loop: true,
          phase: k / 60,
          speed: 0.7,
        });
  }
  b.meshes(g);
  return { group: g };
}

export function oasis(state, life) {
  const g = new THREE.Group(),
    r = chance(71),
    X = 1530,
    Z = 620,
    tent = new Builder();
  tent.use("cloth", "#ffffff");
  const T = (a, b, c, d) =>
    tent.quad(a, b, c, d, [
      [0, 0],
      [2, 0],
      [2, 1],
      [0, 1],
    ]);
  T([-4, 1.4, 3], [4, 1.4, 3], [4, 2.8, 0], [-4, 2.8, 0]);
  T([4, 1.4, -3], [-4, 1.4, -3], [-4, 2.8, 0], [4, 2.8, 0]);
  T([-4, 0, -3.8], [4, 0, -3.8], [4, 1.4, -3], [-4, 1.4, -3]);
  tent.use("plain", WOOD);
  for (const x of [-4, 0, 4])
    for (const [z, h] of [
      [3, 1.4],
      [0, 2.8],
      [-3, 1.4],
    ])
      tent.add(tube(0.05, 0.06, h, 4), x, 0, z);
  const place = (a, q) => {
      const x = X + Math.cos(a) * q * 1.35,
        z = Z + Math.sin(a) * q;
      return [x, height(x, z), z];
    },
    tents = spread(r, 26, () => [
      ...place(r() * TAU, r.between(52, 96)),
      r() * 6,
      r.between(0.8, 1.2),
      r.pick(["#6e4a34", "#a8734a", "#d8c7a0", "#87392a", "#3f3028"]),
    ]);
  copies(tent, tents, g);
  for (const t of tents) {
    life.lamp(t[0] + 5, t[1] + 0.8, t[2] + 4, 5);
    if (r() < 0.6) {
      life.smoke(t[0] + 5, t[1] + 0.2, t[2] + 4, { size: 0.45, count: 8, dark: 0.35 });
      life.smoke(t[0] + 5, t[1] + 0.1, t[2] + 4, { size: 0.3, count: 6, fire: 1 });
    }
    for (let k = 0; k < 4; k++) {
      const x = t[0] + 5 + Math.cos(k * 1.6) * 1.8,
        z = t[2] + 4 + Math.sin(k * 1.6) * 1.8;
      life.person([x, height(x, z), z], [t[0] + 5, 0, t[2] + 4], {
        pose: r() < 0.7 ? "sit" : "stand",
        cloth: r.pick(["#7d3f2c", "#c98f3e", "#e6dabd", "#3d5f78"]),
        robe: true,
      });
    }
  }
  for (let k = 0; k < 150; k++) {
    const p = place(r() * TAU, r.between(33, 90)),
      q = place(r() * TAU * 0.02 + Math.atan2(p[2] - Z, (p[0] - X) / 1.35), r.between(33, 90));
    r() < 0.5
      ? life.beast("goat", p, q, { speed: 0.35, still: r() < 0.3 })
      : r() < 0.4
        ? life.beast(r() < 0.5 ? "donkey" : "ox", p, q, { still: r() < 0.5, speed: 0.4 })
        : life.person(p, q, { pose: r() < 0.5 ? "carry" : "walk" });
  }
  for (let k = 0; k < 46; k++) {
    const A = [1180, height(1180, Z + 50) + 0.1, Z + 50],
      M = [1395, height(1395, Z + 50) + 0.1, Z + 50];
    life.beast("donkey", A, M, { load: true, loop: true, speed: 0.7, phase: k / 110 });
    if (k % 4 === 0)
      life.person([A[0], A[1], A[2] + 1.6], [M[0], M[1], M[2] + 1.6], {
        loop: true,
        speed: 0.7,
        phase: k / 110,
        woman: false,
      });
  }
  return { group: g, water: [{ x: X, z: Z, w: 150, d: 90, y: -1.1 }] };
}
