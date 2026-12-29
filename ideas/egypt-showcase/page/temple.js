// The giant temple of Amun, at the size of the real one at Karnak, in metres. The front faces west (-x), to the river.
import * as THREE from "./three.js";
import {
  Builder,
  TAU,
  ball,
  chance,
  clouds,
  copies,
  lathe,
  look,
  mix,
  noise,
  rubble,
  shared,
  statue,
  tube,
} from "./lib.js";

const SAND = "#dcc095",
  PALE = "#efe0c2",
  RED = "#9c3c26",
  BLUE = "#2f5d7c",
  GOLD = "#c99a45",
  GREEN = "#4b7560",
  WOOD = "#7b5533",
  BRICK = "#c7a479";
export const HALL = { x0: 15, x1: 69, z: 51.5, side: 16.3, top: 23.6 };

// A gate of two towers. It looks along +z before it is turned. `ruin` 0 is whole, 1 is nearly gone.
export function pylon(
  b,
  r,
  { w, h, d, door = 7, doorH = h * 0.6, ruin = 0, wear = "", masts = 2, plain = false, unbuilt = 0 },
) {
  const tw = (w - door) / 2 - 1.2; // the two towers carry different pictures
  for (const side of [-1, 1]) {
    const cx = side * (door / 2 + 1.2 + tw / 2),
      skin = plain ? "stone" : (side < 0 ? "walls" : "walls2") + wear;
    if (!ruin && !unbuilt) {
      b.use(skin, "#ffffff").box(cx, 0, 0, tw, h, d, {
        top: [tw - h * 0.09, d - h * 0.09],
        fit: h > 20 ? 1 : 1,
        noTop: true,
        shift: side * 0.23,
      });
      const W = tw - h * 0.09,
        D = d - h * 0.09;
      b.use("stone", RED).box(cx, h, 0, W + 0.5, 0.45, D + 0.5);
      for (let k = 0; k < 5; k++)
        b.use("stone", ["#e9d3a4", BLUE, PALE, RED, PALE][k]).box(
          cx,
          h + 0.45 + k * h * 0.012,
          0,
          W + 0.2 + k * k * 0.075,
          h * 0.0125,
          D + 0.2 + k * k * 0.075,
          { low: 1, under: true },
        );
      b.use("stone", SAND).box(cx, h + 0.45 + h * 0.06, 0, W + 1.7, 0.7, D + 1.7, { under: true });
    } else {
      const n = 9,
        sw = tw / n;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n - 0.5,
          edge = 1 - Math.abs(u) * 0.35 * ruin,
          q = noise(k * 0.9 + side * 7, h),
          H = unbuilt
            ? h * unbuilt * (0.86 + (0.14 * Math.round(q * 4)) / 4)
            : h * Math.max(0.12, edge - ruin * (0.12 + q * 0.62));
        const lean = H * 0.045,
          x = cx + u * (tw - H * 0.09);
        b.use(unbuilt ? "stone" : skin, unbuilt ? SAND : "#ffffff").box(x, 0, 0, sw * 1.002, H, d, {
          top: [sw * 1.002 * (1 - (H * 0.09) / tw), d - H * 0.09],
          ox: 0,
          shift: (k * sw) / h,
          fit: unbuilt ? 0 : H / h,
          noTop: true,
        });
        b.use("stone", SAND).box(x, H - 0.05, 0, sw * 0.97, 0.3 + q * 0.7, (d - H * 0.09) * 0.98);
        if (!unbuilt && ruin > 0.3) b.box(x + q, H, (q - 0.5) * d * 0.4, sw * 0.6, 1 + q * 2.4, d * 0.4, {});
      }
      if (ruin > 0.2) rubble(b, r, cx, d * 0.9, tw * 0.6, d * 0.8, Math.round(30 * ruin), 2.6);
    }
    // Cedar masts with streamers, standing in slots in the front
    if (masts && !unbuilt && ruin < 0.3)
      for (let k = 0; k < masts; k++) {
        const x = cx + (k - (masts - 1) / 2) * tw * 0.42,
          mh = h * 1.22,
          lean = h * 0.045;
        b.use("plain", "#8a5a34").add(tube(0.28, 0.5, mh, 8), x, 0, d / 2 + 0.75, { rx: -0.022 });
        b.use("gold", "#ffffff").add(tube(0.02, 0.3, 1.6, 8), x, mh - 0.02, d / 2 + 0.75 - mh * 0.022);
        b.masts?.push([x, mh * 0.99, d / 2 + 0.7 - mh * 0.022, k + side]);
      }
  }
  if (ruin < 0.75) {
    const jamb = unbuilt ? doorH * unbuilt : doorH;
    b.use(plain ? "stone" : "walls" + wear, "#ffffff");
    for (const s of [-1, 1]) b.box(s * (door / 2 + 0.6), 0, 0, 1.3, jamb, d + 0.8, { fit: 0.5 });
    if (!unbuilt) {
      b.use("stone", SAND).box(0, doorH, 0, door + 2.6, 2.6, d + 0.8, { under: true });
      b.use("stone", BLUE).box(0, doorH + 2.6, 0, door + 3.1, 0.4, d + 1.2);
      b.use("stone", PALE).box(0, doorH + 3, 0, door + 3.8, 0.9, d + 1.9, { under: true });
      b.use("gold", "#ffffff").add(ball(14, 10), 0, doorH + 1.35, d / 2 + 0.5, { s: [0.8, 0.8, 0.25] });
      for (const s of [-1, 1])
        b.use("plain", s ? "#33698c" : BLUE).add(ball(10, 6), s * 2, doorH + 1.5, d / 2 + 0.42, {
          s: [1.7, 0.42, 0.12],
          rz: s * 0.08,
        });
      if (ruin < 0.2)
        for (const s of [-1, 1])
          b.at(s * (door / 2 - 0.1), 0, -d / 2 + 1, s * -1.25, () =>
            b
              .use("plain", "#6d4526")
              .box((-s * door) / 4, 0, 0, door / 2, doorH - 0.3, 0.3)
              .use("gold")
              .box((-s * door) / 4, doorH * 0.3, 0, door / 2 + 0.02, 0.5, 0.36)
              .box((-s * door) / 4, doorH * 0.7, 0, door / 2 + 0.02, 0.5, 0.36),
          );
    }
  }
}

export function obelisk(b, h) {
  const w = h * 0.092;
  b.use("stone", PALE)
    .box(0, 0, 0, w * 2, 0.9, w * 2)
    .use("granite", "#b0705a")
    .box(0, 0.9, 0, w * 1.45, w * 0.9, w * 1.45);
  const y = 0.9 + w * 0.9,
    H = h - y - w * 1.3,
    t = w * 0.66;
  b.use("obelisk", "#e9b7a2");
  const A = [
      [-w / 2, w / 2],
      [w / 2, w / 2],
      [w / 2, -w / 2],
      [-w / 2, -w / 2],
    ],
    n = Math.round(H / (w * 3.6));
  for (let k = 0; k < 4; k++) {
    const p = A[k],
      q = A[(k + 1) % 4],
      s = t / w;
    b.quad(
      [p[0], y, p[1]],
      [q[0], y, q[1]],
      [q[0] * s, y + H, q[1] * s],
      [p[0] * s, y + H, p[1] * s],
      [
        [0, 0],
        [1, 0],
        [1, n],
        [0, n],
      ],
      [0.75, 0.75, 1, 1],
    );
  }
  b.use("gold", "#ffffff").box(0, y + H, 0, t, w * 1.25, t, { top: [0.05, 0.05], low: 1 });
}

export function openColumn(h, wear = "") {
  const b = new Builder(),
    k = h / 21;
  b.use("stone", SAND).add(tube(2.35 * k, 2.5 * k, 0.45 * k, 24));
  b.use("column" + wear, "#ffffff").add(
    new THREE.CylinderGeometry(1.5 * k, 1.75 * k, 16 * k, 26, 1, true).translate(0, 8.45 * k, 0),
  );
  b.use("capital" + wear).add(
    lathe(
      [
        [1.5 * k, 16.4 * k],
        [1.6 * k, 17.2 * k],
        [1.95 * k, 18.3 * k],
        [2.7 * k, 19.3 * k],
        [3.35 * k, 19.75 * k],
        [3.3 * k, 19.95 * k],
      ],
      26,
    ),
    0,
    0,
    0,
    { uv: [3, 1] },
  );
  b.use("stone", PALE).add(tube(3.3 * k, 3.3 * k, 0.05, 26), 0, 19.92 * k);
  b.box(0, 19.9 * k, 0, 2.5 * k, 1.1 * k, 2.5 * k);
  return b;
}
export function budColumn(h, wear = "", top = 1) {
  const b = new Builder(),
    k = h / 14;
  b.use("stone", SAND).add(tube(1.85 * k, 1.95 * k, 0.4 * k, 20));
  const H = 10.3 * k * top;
  const shaft = new THREE.CylinderGeometry(mix(1.38, 1.22, top) * k, 1.4 * k, H, 20, 1, true).translate(
    0,
    H / 2 + 0.4 * k,
    0,
  );
  b.use("column" + wear, "#ffffff").add(shaft, 0, 0, 0, { uv: [1, top] });
  if (top === 1) {
    b.use("capital" + wear).add(
      lathe(
        [
          [1.22 * k, 10.7 * k],
          [1.62 * k, 11.3 * k],
          [1.6 * k, 11.8 * k],
          [1.4 * k, 12.6 * k],
          [1.18 * k, 13.1 * k],
        ],
        20,
      ),
      0,
      0,
      0,
      { uv: [2, 1] },
    );
    b.use("stone", PALE).box(0, 13.1 * k, 0, 2.3 * k, 0.95 * k, 2.3 * k, { low: 1 });
  } else b.use("stone", SAND).add(tube(1.1 * k, 1.36 * k, 0.4, 9), 0, H + 0.3 * k, 0, { rz: 0.08 });
  return b;
}
export function squarePillar(h, wear = "") {
  const b = new Builder();
  b.use("walls" + wear, "#ffffff").box(0, 0, 0, 1.5, h, 1.5, { fit: 0.47 });
  return b;
}

export function ramSphinx() {
  const b = new Builder(),
    s = ball(8, 6);
  b.use("stone", SAND).box(0, 0, 0, 2.1, 1.3, 5.6).use("stone", "#c9ab7c").box(0, 1.3, 0, 1.8, 0.2, 5.2);
  b.use("granite", "#d9bd90");
  b.add(s, 0, 2.45, -0.5, { s: [0.72, 0.85, 1.9] });
  for (const k of [-1, 1]) {
    b.add(s, k * 0.6, 2.15, -1.6, { s: [0.42, 0.72, 0.85] });
    b.box(k * 0.5, 1.5, 1.5, 0.4, 0.42, 2.1);
    b.add(s, k * 0.5, 1.75, 2.5, { s: [0.24, 0.25, 0.35] });
    b.box(k * 0.72, 1.5, -1.2, 0.35, 0.32, 1.7);
  }
  b.add(s, 0, 2.75, 1, { s: [0.72, 1.05, 0.72] })
    .add(s, 0, 3.75, 1.25, { s: [0.55, 0.62, 0.6] })
    .add(s, 0, 3.55, 1.95, { s: [0.32, 0.36, 0.6], rx: 0.35 });
  for (const k of [-1, 1])
    b.add(new THREE.TorusGeometry(0.42, 0.15, 5, 9, 4.9), k * 0.6, 3.65, 1.15, {
      ry: Math.PI / 2,
      rx: 0,
      rz: 0.6,
    });
  b.dye("#c7a87a")
    .add(tube(0.2, 0.24, 1.1, 8), 0, 1.5, 1.95)
    .add(s, 0, 2.7, 1.95, { s: [0.2, 0.22, 0.2] }); // the pharaoh under its chin
  return b;
}

// A long wall, broken into uneven pieces when it is ruined
export function longWall(b, x0, z0, x1, z1, h, t, skin, ruin = 0, fit = 0) {
  const len = Math.hypot(x1 - x0, z1 - z0),
    n = ruin ? Math.max(2, Math.round(len / 5)) : 1,
    turn = Math.atan2(-(z1 - z0), x1 - x0);
  b.at(x0, 0, z0, turn, () => {
    for (let k = 0; k < n; k++) {
      const q = noise(k * 0.7 + x0, z0 + k * 0.3),
        H = ruin ? h * Math.max(0.06, 1 - ruin * (0.15 + 1.2 * q)) : h,
        w = len / n;
      b.use(skin, skin.startsWith("mud") ? BRICK : skin.startsWith("walls") ? "#ffffff" : SAND).box(
        (k + 0.5) * w,
        0,
        0,
        w,
        H,
        t,
        { fit: fit && fit * (H / h), shift: fit ? (k * w) / (h / fit) : 0 },
      );
    }
    if (!ruin && !skin.startsWith("mud"))
      b.use("stone", PALE).box(len / 2, h, 0, len + 0.4, 0.7, t + 0.9, { under: true });
  });
}

export function buildTemple(state, life, city, ground) {
  const g = new THREE.Group(),
    r = chance(41),
    b = new Builder();
  b.masts = [];
  const old = state === "sand",
    hurt = state === "sacked",
    making = state === "building",
    fresh = state === "new";
  const wear = old ? "-old" : hurt ? "-used" : "",
    ruin = old ? 0.72 : hurt ? 0.16 : 0;
  const W = -Math.PI / 2;
  const masts = [];
  const gate = (x, z, turn, o) => {
    b.masts = [];
    b.at(x, 0, z, turn, () => pylon(b, r, { wear, ruin, ...o }));
    for (const [mx, my, mz, k] of b.masts) {
      const c = Math.cos(turn),
        s = Math.sin(turn);
      masts.push([x + mx * c + mz * s, my, z - mx * s + mz * c, k]);
    }
  };

  // The way in, from the quay to the front gate, and its fifty pairs of rams
  b.use("paving", "#dcc7a0").box(-122, -0.35, 0, 220, 0.42, 21, { low: 1 });
  const rams = [];
  for (let k = 0; k < 34; k++)
    for (const s of [-1, 1]) {
      const x = -24 - k * 6,
        gone = old && noise(k, s * 3) > 0.55;
      if (!gone) rams.push([x, old ? -1.1 - noise(k * 0.6, 2) * 2 : 0, s * 13.5, s > 0 ? Math.PI : 0]);
    }
  if (!making) copies(ramSphinx(), rams, g);

  // The front gate, and the two great statues before it
  gate(7, 0, W, { w: 98, h: 32, d: 13, door: 8, doorH: 20, masts: 2, unbuilt: making ? 0.72 : 0 });
  if (!making) {
    const giant = new Builder();
    giant
      .use("granite", "#d8b48e")
      .add(statue("seated", 13, { headless: old }))
      .use("granite", "#a9886a")
      .box(0, -2.2, 0, 7, 2.2, 9);
    copies(
      giant,
      [
        [-8, 2.2, -11.5, W],
        [-8, old ? 0 : 2.2, 11.5, W, 1, null, 0, old ? 0.12 : 0],
      ],
      g,
    );
    if (old)
      b.use("granite", "#d8b48e").at(
        -15,
        -0.6,
        -7,
        0.7,
        () => b.add(statue("seated", 13, { onlyHead: true }).translate(0, -10, 0)),
        1.2,
      );
  }

  // The hall of columns: twelve open flowers down the middle, 122 buds beside them
  const big = [],
    small = [],
    stumps = [],
    drums = [],
    xBig = (i) => HALL.x0 + 6 + i * 8.5,
    xSmall = (i) => HALL.x0 + 4.2 + i * 5.72;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) big.push([xBig(i), 0, s * 5.7]);
    for (let k = 0; k < 7; k++)
      for (let i = k ? 0 : 2; i < 9; i++) small.push([xSmall(i), 0, s * (13.2 + k * 5.6), k]);
  }
  b.use("paving", "#cdb48a").box((HALL.x0 + HALL.x1) / 2, -0.3, 0, HALL.x1 - HALL.x0 + 4, 0.36, HALL.z * 2, {
    low: 1,
  });
  const keep = (c) => !old || noise(c[0] * 0.21, c[2] * 0.17) > 0.36,
    standing = small.filter((c, k) =>
      making ? c[2] < 6 && noise(c[0] * 0.05, c[2] * 0.06) > 0.25 : keep(c),
    );
  copies(
    openColumn(21, wear),
    big
      .filter((c) => (making ? c[2] < 0 : !old || c[0] !== xBig(2) || c[2] < 0))
      .map((c) => [...c.slice(0, 3), noise(c[0], c[2]) * 6]),
    g,
  );
  copies(
    budColumn(14, wear),
    standing.map((c) => [c[0], 0, c[2], Math.floor(noise(c[0] * 3, c[2]) * 4) * 1.57]),
    g,
  );
  const rest = small.filter((c) => !standing.includes(c)).concat(making ? big.filter((c) => c[2] > 0) : []);
  if (rest.length)
    for (const top of [0.55, 0.3])
      copies(
        budColumn(14, making ? "" : wear, top),
        rest.filter((c) => noise(c[0] * 5, c[2] * 5) > 0.5 === (top === 0.55)).map((c) => [c[0], 0, c[2], 1]),
        g,
      );
  if (old)
    for (let k = 0; k < 46; k++) {
      const x = r.between(HALL.x0 + 3, HALL.x1 - 3),
        z = r.between(-48, 48);
      b.use("column-old", "#ffffff").at(
        x,
        r.between(0.6, 1.4),
        z,
        r() * TAU,
        () =>
          b.add(new THREE.CylinderGeometry(1.25, 1.25, 2.1, 16).rotateX(Math.PI / 2), 0, 0, 0, {
            uv: [1, 0.14],
          }),
        r.between(-0.3, 0.3),
      );
    }
  const hw = (z) =>
    longWall(
      b,
      HALL.x0 - 1,
      z,
      HALL.x1 + 1,
      z,
      making ? 7 : HALL.side,
      2.4,
      making ? "stone" : (z > 0 ? "walls" : "walls2") + wear,
      old ? 0.45 : hurt && z > 0 ? 0.2 : making ? 0.3 : 0,
      making ? 0 : 1,
    );
  hw(-HALL.z);
  hw(HALL.z);
  const roofed = (x, z) =>
    fresh || (hurt && noise(x * 0.09 + 3, z * 0.09) < 0.62) || (old && noise(x * 0.11, z * 0.13) > 0.74);
  if (!making) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++)
        for (let k = -1; k < 8; k++) {
          // side roof, one bay at a time
          const x = xSmall(i),
            z = s * (13.2 + (k + 0.5) * 5.6);
          if (k < 0 || !roofed(x, z)) continue;
          b.use("stone", PALE).box(x, 14, z, 1.7, 1.5, 5.62, { under: true, low: 0.9 });
          b.use("ceiling", "#ffffff").box(x + 2.86, 15.45, z, 5.86, 0.9, 5.7, { under: true, low: 1 });
          if (!i) b.box(x - 2.6, 15.45, z, 3.6, 0.9, 5.64, { under: true, low: 1 });
        }
      const zc = s * 13.2;
      for (let i = 0; i < 9; i++) {
        // the high windows between the two roofs
        const x = xSmall(i);
        if (!roofed(x, zc * 1.4)) continue;
        b.use("stone", PALE).box(x + 2.6, 14, zc, 5.9, 2.4, 2, { under: true, low: 0.9 });
        b.use("walls" + wear, "#ffffff").box(x, 16.3, zc, 1.5, 5, 1.5, { fit: 0.3, under: true });
        b.use("stone", PALE).box(x + 2.86, 21.2, zc, 5.9, 1.45, 2, { under: true, low: 0.9 });
        for (let q = 0; q < 6; q++)
          b.use("stone", SAND).box(x + 1.05 + q * 0.72, 16.3, zc, 0.24, 5, 0.6, { low: 1 });
        b.box(x + 2.86, 18.65, zc, 4.4, 0.3, 0.62, { low: 1 });
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = xBig(i);
      if (!roofed(x, 0)) continue;
      for (const s of [-1, 1])
        b.use("stone", PALE).box(x, 21, s * 5.7, 8.52, 1.6, 2, { under: true, low: 0.9 });
      b.use("ceiling", "#7f9cc4").box(x, 22.6, 0, 8.7, 1, 28.8, { under: true, low: 1 });
      if (i === 0) b.box(x - 5.3, 22.6, 0, 2.2, 1, 28.4, { under: true, low: 1 });
      if (i === 5) b.box(x + 5.2, 22.6, 0, 2, 1, 28.4, { under: true, low: 1 });
    }
  }

  // Behind it: four more gates, the obelisks, the holy rooms, and the festival hall at the back
  gate(77, 0, W, { w: 96, h: 29, d: 13, door: 7, doorH: 18, ruin: old ? 0.8 : ruin, masts: fresh ? 2 : 0 });
  // The winged goddess Ma'at, only here: on both sides of the doorway out of the hall, facing it
  if (!old)
    for (const z of [-8.6, 8.6]) {
      const x = 70.2,
        h = 6.4,
        u = z < 0 ? 0 : 0.5;
      b.use("stone", RED).box(x + 0.45, 2.6, z, 0.8, h + 0.5, h + 0.5);
      b.use("maat" + wear, "#ffffff").quad(
        [x, 2.85, z - h / 2],
        [x, 2.85, z + h / 2],
        [x, 2.85 + h, z + h / 2],
        [x, 2.85 + h, z - h / 2],
        [
          [u, 0],
          [u + 0.5, 0],
          [u + 0.5, 1],
          [u, 1],
        ],
      );
    }
  const needle = (x, z, h) => b.at(x, 0, z, 0, () => obelisk(b, h));
  needle(91, -9, 20);
  needle(91, 9, 20);
  if (!making) {
    needle(97, -8, 22);
    if (!old) needle(97, 8, 22);
    else b.at(100, 1.2, 14, 0.4, () => b.at(0, 0, 0, 0, () => obelisk(b, 22), 0, 1.55));
  }
  gate(107, 0, W, { w: 66, h: 22, d: 7, door: 6, doorH: 14, masts: 0 });
  needle(117, -9, 29.6);
  needle(117, 9, 29.6);
  gate(128, 0, W, { w: 58, h: 19, d: 6, door: 6, doorH: 12, masts: 0 });
  gate(148, 0, W, { w: 42, h: 13, d: 4, door: 5, doorH: 9, masts: 0 });
  for (const s of [-1, 1]) {
    longWall(b, 84, s * 46, 284, s * 46, 11, 2, (s > 0 ? "walls2" : "walls") + wear, old ? 0.55 : ruin, 0.7);
    copies(
      squarePillar(7, wear),
      Array.from({ length: 24 }, (_, k) => [
        112 + (k % 12) * 3.2 + (k % 12 > 4 ? 6 : 0),
        0,
        s * (k < 12 ? 19 : 25),
      ]).filter((c) => keep(c)),
      g,
    );
  }
  longWall(b, 284, -46, 284, 46, 11, 2, "walls" + wear, old ? 0.5 : 0, 0.7);
  const room = (x, z, w, d, h, tint = SAND) => {
    if (old) {
      longWall(b, x - w / 2, z - d / 2, x + w / 2, z - d / 2, h, 1, "walls-old", 0.6, 0.6);
      longWall(b, x - w / 2, z + d / 2, x + w / 2, z + d / 2, h, 1, "walls-old", 0.7, 0.6);
      return;
    }
    b.use((noise(x, z) > 0.5 ? "walls2" : "walls") + wear, "#ffffff").box(x, 0, z, w, h, d, {
      fit: 0.6,
      noTop: true,
    });
    b.use("stone", PALE)
      .box(x, h, z, w + 1, 0.7, d + 1, { under: true })
      .use("stone", tint)
      .box(x, h + 0.7, z, w - 1, 0.25, d - 1);
  };
  room(176, 0, 34, 13, 11);
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) room(158 + k * 9.6, s * 24, 8, 30 - (k % 2) * 6, 7 + (k % 3));
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) room(162 + k * 7, s * 42, 6.4, 6, 5);
  copies(
    budColumn(8, wear),
    Array.from({ length: 20 }, (_, k) => [208 + (k % 10) * 2.9, 0, (k < 10 ? -1 : 1) * 17]).filter(keep),
    g,
  );
  // festival hall
  if (!old) {
    b.use("ceiling", "#ffffff").box(258, 8.4, 0, 18, 0.8, 42, { under: true, low: 1 });
    b.use("stone", PALE)
      .box(249, 7, 0, 1.5, 1.4, 42, { under: true })
      .box(267, 7, 0, 1.5, 1.4, 42, { under: true });
    b.use("stone", SAND)
      .box(246, 6, 0, 7, 0.9, 44, { under: true })
      .box(270, 6, 0, 7, 0.9, 44, { under: true });
    b.box(258, 9.2, 0, 19, 0.5, 43);
  }
  copies(
    budColumn(8.4, wear),
    Array.from({ length: 20 }, (_, k) => [254 + (k % 2) * 8, 0, -19 + Math.floor(k / 2) * 4.2]).filter(keep),
    g,
  );
  copies(
    squarePillar(6, wear),
    Array.from({ length: 28 }, (_, k) => [243.5 + (k % 2) * 29, 0, -19.5 + Math.floor(k / 2) * 3]).filter(
      keep,
    ),
    g,
  );

  // The second road, to the south: four more gates with giants in front
  const south = [
    [104, 72, 58, 19],
    [100, 126, 48, 18],
    [92, 184, 60, 25],
    [86, 246, 54, 24],
  ];
  south.forEach(([x, z, w, h], k) => {
    gate(x, z, 0, {
      w,
      h,
      d: 8,
      door: 6,
      doorH: h * 0.62,
      masts: k > 1 ? 2 : 0,
      ruin: old ? 0.6 + k * 0.08 : hurt && k === 3 ? 0.35 : 0,
      unbuilt: making && k > 1 ? 0.4 : 0,
    });
    const next = south[k + 1];
    if (next)
      for (const s of [-1, 1])
        longWall(
          b,
          x + s * w * 0.42,
          z,
          next[0] + s * next[2] * 0.42,
          next[1],
          9,
          2,
          ((k + (s > 0)) % 2 ? "walls2" : "walls") + wear,
          old ? 0.6 : 0,
          0.55,
        );
  });
  if (!making)
    copies(
      (() => {
        const q = new Builder();
        return q
          .use("granite", "#cfae86")
          .add(statue("seated", 11, {}))
          .use("stone", SAND)
          .box(0, -1.4, 0, 6, 1.4, 7.6);
      })(),
      south
        .flatMap(([x, z], k) => [-1, 1].map((s) => [x + s * 8.5, old ? -1 : 1.4, z + 9, 0, k > 1 ? 1 : 0.8]))
        .filter((_, k) => !old || k % 3),
      g,
    );
  copies(
    ramSphinx(),
    Array.from({ length: 196 }, (_, k) => [
      86 + (k % 2 ? 11 : -11),
      old ? -1.6 : 0,
      268 + Math.floor(k / 2) * 6.5,
      ((k % 2 ? -1 : 1) * Math.PI) / 2,
    ]),
    g,
  );
  b.use("paving", "#d6c098").box(86, -0.35, 590, 17, 0.42, 680, { low: 1 });

  // The temple of Khonsu in the corner
  gate(8, 262, 0, { w: 33, h: 18, d: 7, door: 4, doorH: 10, masts: 2, ruin: old ? 0.3 : 0 });
  for (const s of [-1, 1])
    longWall(
      b,
      8 + s * 14,
      258,
      8 + s * 14,
      190,
      9,
      1.6,
      (s > 0 ? "walls2" : "walls") + wear,
      old ? 0.4 : 0,
      0.55,
    );
  longWall(b, -6, 190, 22, 190, 9, 1.6, "walls" + wear, old ? 0.4 : 0, 0.55);
  copies(
    budColumn(7.5, wear),
    Array.from({ length: 28 }, (_, k) => [
      8 + (k % 2 ? 9 : -9) + (k % 4 > 1 ? 0 : k % 2 ? -3.6 : 3.6),
      0,
      251 - Math.floor(k / 4) * 4.4,
    ]).filter(keep),
    g,
  );
  if (!old) {
    b.use("ceiling", "#ffffff");
    for (const s of [-1, 1]) b.box(8 + s * 10, 7.5, 238, 8, 0.8, 33, { under: true });
    b.use("stone", SAND).box(8, 8.4, 205, 27, 0.8, 32, { under: true });
  }

  // The holy lake
  b.use("stone", SAND);
  for (let k = 0; k < 6; k++) {
    const e = k * 1.1,
      y = -0.1 - k * 0.62;
    b.box(210, y - 0.6, 79 + e, 122 - 2 * e, 0.6, 1.2)
      .box(210, y - 0.6, 157 - e, 122 - 2 * e, 0.6, 1.2)
      .box(149.5 + e, y - 0.6, 118, 1.2, 0.6, 79 - 2 * e)
      .box(270.5 - e, y - 0.6, 118, 1.2, 0.6, 79 - 2 * e);
  }
  const water = [{ x: 210, z: 118, w: 111, d: 67, y: old ? -3.4 : -2.4 }];
  if (fresh || hurt) {
    const scarab = new Builder();
    scarab
      .use("granite", "#8c6a5c")
      .add(tube(1, 1.1, 1.6, 16))
      .add(ball(14, 10), 0, 1.9, 0, { s: [0.8, 0.55, 1.15] })
      .add(ball(), 0, 1.85, 1.05, { s: [0.5, 0.35, 0.4] });
    copies(scarab, [[143, 0, 74, 2.2]], g);
  }

  // The great brick wall round it all, laid in waves
  const [x0, x1, z0, z1] = [-6, 340, -190, 262],
    wallH = making ? 7 : 11,
    wr = old ? 0.55 : hurt ? 0.12 : 0.05;
  const brick = (a, c, d, e) => {
    const len = Math.hypot(d - a, e - c),
      n = Math.round(len / 22);
    for (let k = 0; k < n; k++) {
      const ax = mix(a, d, k / n),
        az = mix(c, e, k / n),
        bx = mix(a, d, (k + 1) / n),
        bz = mix(c, e, (k + 1) / n),
        q = noise(ax * 0.03, az * 0.05),
        H = wallH * (1 - wr * 1.4 * q) + (k % 2 ? 0.35 : 0);
      b.at(ax, 0, az, Math.atan2(-(bz - az), bx - ax), () => {
        b.use("mud", BRICK).box(len / n / 2, 0, 0, len / n + 0.02, H, 10 + (k % 2 ? 0.8 : 0), {
          top: [len / n + 0.02, 8.4],
          low: 0.65,
        });
        if (!old)
          for (const s of [-1, 1])
            for (let e2 = 0; e2 < 8; e2++)
              b.box(((e2 + 0.5) * len) / n / 8, H, s * 3.9, len / n / 8 - 0.7, 1.1, 0.6, { top: [1, 0.5] });
      });
    }
  };
  brick(x0, z0, x0, -50);
  brick(x0, 50, x0, z1);
  brick(x0, z1, -10, z1);
  brick(26, z1, 58, z1);
  brick(114, z1, x1, z1);
  brick(x1, z1, x1, 12);
  brick(x1, -12, x1, z0);
  brick(x1, z0, 122, z0);
  brick(98, z0, x0, z0);
  gate(x1, 0, Math.PI / 2, { w: 24, h: 17, d: 10, door: 6, doorH: 11, masts: 0, plain: old });
  gate(110, z0, Math.PI, { w: 24, h: 17, d: 10, door: 6, doorH: 11, masts: 0, plain: old });

  // Storehouses with round roofs, and the temple's grain
  if (!making) {
    const vault = new Builder();
    vault
      .use("mud", "#c8a678")
      .box(0, 0, 0, 6.6, 3, 34, { noTop: true })
      .add(
        new THREE.CylinderGeometry(3.3, 3.3, 34, 14, 1, false, -Math.PI / 2, Math.PI)
          .rotateX(Math.PI / 2)
          .scale(1, 0.75, 1),
        0,
        3,
        0,
        { uv: [2, 5], rx: 0 },
      )
      .use("plain", "#4a3220")
      .box(0, 0, 17.05, 1.6, 2.3, 0.1);
    copies(
      vault,
      Array.from({ length: 24 }, (_, k) => [
        26 + (k % 12) * 6.8 + (k % 12 > 5 ? 6 : 0),
        0,
        -162 + Math.floor(k / 12) * 44,
        k > 11 ? Math.PI : 0,
      ]).filter((c) => !old || noise(c[0], c[2]) > 0.55),
      g,
    );
    const silo = new Builder();
    silo
      .use("mud", "#d8c19a")
      .add(
        lathe(
          [
            [2.6, 0],
            [2.7, 1.6],
            [2.3, 3.4],
            [1.4, 4.8],
            [0.5, 5.4],
            [0, 5.5],
          ],
          14,
        ),
        0,
        0,
        0,
        { uv: [3, 1] },
      )
      .use("plain", "#5a3a22")
      .box(0, 3.1, 2.25, 0.7, 0.7, 0.3);
    copies(
      silo,
      Array.from({ length: 36 }, (_, k) => [
        128 + (k % 9) * 6.4,
        0,
        -168 + Math.floor(k / 9) * 6.6,
        k,
      ]).filter((c) => !old),
      g,
    );
  }

  b.meshes(g);
  if (masts.length && !old && !making) g.add(streamers(masts, hurt));

  // ---- what changes with its fate
  const flag = (x, y, z) => life.lamp(x, y, z, 1.6);
  if (fresh) g.add(beams(shared));
  if (making) scaffolds(g, r, life);
  if (old) dunes(g, r);
  if (hurt) {
    for (const [x, z, s] of [
      [30, 20, 2.6],
      [52, -30, 3],
      [180, 10, 2.4],
      [45, -140, 3.6],
      [150, -160, 3],
      [8, 226, 2.2],
      [120, 60, 1.8],
    ]) {
      life.smoke(x, 8, z, { size: s, up: 1.5, count: 26, dark: 1 });
      for (let k = 0; k < 3; k++)
        life.smoke(x + r.between(-4, 4), 1 + r() * 6, z + r.between(-4, 4), {
          size: 1.4 * s * 0.6,
          fire: 1,
          count: 9,
          up: 1,
        });
      life.lamp(x, 6, z, 14);
    }
    const junk = new Builder();
    rubble(junk, r, -14, 0, 14, 34, 60, 1.4);
    rubble(junk, r, 40, 22, 12, 12, 40, 1.8);
    junk.use("plain", "#2a1c13");
    for (let k = 0; k < 40; k++)
      junk.at(
        r.between(-30, 60),
        0.2,
        r.between(-45, 45),
        r() * 6,
        () => junk.box(0, 0, 0, r.between(2, 6), 0.3, 0.35),
        r() * 0.2,
      );
    junk.meshes(g);
  }

  // ---- people
  const P = (f, t, o) => life.person(f, t, o);
  if (fresh || hurt) {
    for (let k = 0; k < (fresh ? 60 : 22); k++) {
      const x = r.between(18, 66),
        z = r.pick([0, -9.5, 9.5, 2, -2]) + r.between(-1, 1),
        q = r.between(18, 66);
      P([x, 0.06, z], [q, 0.06, z], { priest: r() < 0.6, robe: true, cloth: "#f4eee0" });
    }
    for (let k = 0; k < (fresh ? 90 : 30); k++) {
      const row = r.pick([0, 1, 2, 3, 4, 5]),
        z = r.pick([-1, 1]) * (16 + row * 5.6),
        x = r.between(18, 66);
      r() < 0.5
        ? P([x, 0.06, z], [r.between(18, 66), 0.06, z], { priest: r() < 0.5 })
        : P([x, 0.06, z], [x + 1, 0, z + r() - 0.5], { pose: "stand", priest: r() < 0.6 });
    }
    for (let k = 0; k < 110; k++) {
      const s = r.pick([-1, 1]);
      P([r.between(88, 150), 0.02, s * r.between(3, 6)], [r.between(88, 150), 0.02, s * r.between(3, 6)], {
        priest: r() < 0.7,
        robe: true,
        cloth: "#f4eee0",
      });
    }
    for (let k = 0; k < 140; k++) {
      const x = r.between(16, 330),
        z = r.pick([-60, -72, -100, -184, 66, 168, 176, 214]) + r.between(-3, 3);
      P([x, 0, z], [r.between(16, 330), 0, z], { pose: r() < 0.3 ? "carry" : "walk", woman: r() < 0.2 });
    }
    for (let k = 0; k < 60; k++)
      P([r.between(145, 275), 0, r.pick([72, 74, 164, 162])], [210, 0, 118], {
        pose: r() < 0.3 ? "sit" : "stand",
        priest: true,
      });
    for (let k = 0; k < 40; k++)
      P(
        [-1.5 + (k % 2) * -1, 0.07, (k < 20 ? -1 : 1) * (6 + (k % 20) * 2)],
        [-100, 0, (k < 20 ? -1 : 1) * (6 + (k % 20) * 2)],
        { pose: "guard", woman: false, cloth: "#efe6d0" },
      );
    for (let k = 0; k < 120; k++) {
      const z = r.between(-9, 9),
        a = r.between(-230, -10);
      P([a, 0.08, z], [r.between(-230, -10), 0.08, z], {});
    }
    for (let k = 0; k < 16; k++)
      for (const s of [-1, 1]) {
        flag(-20 - k * 13, 2.8, s * 8.6);
      }
    for (const s of [-1, 1]) for (const z of [7, 20, 33, 46]) life.lamp(-4, 4, s * z, 11);
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) flag(HALL.x0 + 5 + k * 8, 2.4, s * 9.4);
    for (let k = 0; k < 40; k++) flag(r.between(90, 280), 3, r.between(-44, 44));
    for (let k = 0; k < 24; k++) flag(150 + (k % 12) * 11, 2.4, k < 12 ? 76 : 161);
  }
  if (hurt) {
    life.gather(-60, 0.08, 0, 40, 9, 90, { pose: "stand" });
    for (let k = 0; k < 60; k++)
      P([r.between(-20, 10), 0.08, r.between(-3, 3)], [r.between(-220, -120), 0.08, r.between(-8, 8)], {
        pose: "carry",
      });
  }
  if (old) {
    for (let k = 0; k < 26; k++)
      life.beast(
        "goat",
        [r.between(-40, 0), 0.4, r.between(-40, 40)],
        [r.between(-40, 0), 0.4, r.between(-40, 40)],
        { speed: 0.3 },
      );
    life.gather(-30, 0.4, 24, 6, 6, 8, { pose: "sit" });
    life.smoke(-30, 0.6, 24, { size: 0.5, count: 10, dark: 0.4 });
    life.lamp(-30, 1, 24, 4);
  }
  return { group: g, water, hall: fresh || hurt ? HALL : null };
}

// Cloth on the masts, moved by the wind in the shader
let clothLook;
export function streamers(masts, torn) {
  const geo = new THREE.PlaneGeometry(1.5, 9, 2, 14).translate(0.75, -4.5, 0),
    m = new THREE.InstancedMesh(
      geo,
      (clothLook ??= (() => {
        const k = look("cloth").clone(),
          first = look("cloth").onBeforeCompile;
        k.vertexColors = false;
        k.onBeforeCompile = (s, q) => {
          first(s, q);
          s.vertexShader = s.vertexShader
            .replace("#include <common>", "#include <common>\nuniform float uTime;")
            .replace(
              "#include <begin_vertex>",
              `vec3 transformed=position; { float d=-position.y/9.; float ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2; transformed.x+=d*3.2+sin(uTime*2.3+d*6.+ph)*d*.9; transformed.z+=cos(uTime*1.9+d*7.+ph)*d*1.1; transformed.y+=d*d*2.4; }`,
            );
        };
        k.customProgramCacheKey = () => "streamer";
        return k;
      })()),
      masts.length,
    );
  const o = new THREE.Object3D(),
    c = new THREE.Color();
  masts.forEach(([x, y, z, k], i) => {
    o.position.set(x, y, z);
    o.scale.setScalar(torn ? 0.6 : 1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.set(["#b23a26", "#2c6a94", "#e9dcc0", "#c98a2e"][Math.abs(Math.round(k * 2 + i)) % 4]));
  });
  m.frustumCulled = false;
  return m;
}

export function dune(cx, cz, rx, rz, h, seed = 1, base = () => 0) {
  const n = 26,
    p = [],
    idx = [],
    land = [];
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        v = (j / n) * 2 - 1,
        d = Math.min(1, Math.hypot(u, v)),
        x = cx + u * rx,
        z = cz + v * rz,
        f = (1 - d * d) ** 1.5;
      p.push(x, base(x, z) - 0.6 + (h + 0.6) * f * (0.6 + 0.8 * clouds(x * 0.05 + seed, z * 0.05)), z);
      land.push(-1, 0, 0);
      if (i < n && j < n) {
        const a = j * (n + 1) + i;
        idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("land", new THREE.Float32BufferAttribute(land, 3));
  g.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      p.flatMap((_, k) => (k % 3 ? [] : [p[k] / 9, p[k + 2] / 9])),
      2,
    ),
  );
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, look("ground"));
  m.receiveShadow = m.castShadow = true;
  return m;
}
function dunes(g, r) {
  for (const [x, z, a, b, h] of [
    [40, -22, 34, 34, 7],
    [52, 30, 26, 30, 5],
    [-6, -36, 26, 30, 8],
    [-10, 34, 22, 26, 5],
    [98, 26, 30, 30, 5],
    [170, 0, 60, 50, 6],
    [255, 10, 44, 44, 5],
    [104, 90, 36, 30, 7],
    [90, 160, 40, 40, 6],
    [60, -120, 70, 50, 4],
    [250, -110, 80, 60, 5],
    [8, 225, 24, 40, 5],
    [-110, -16, 60, 9, 2.4],
    [-170, 15, 50, 9, 2.2],
    [300, 180, 50, 70, 5],
  ])
    g.add(dune(x, z, a, b, h, x));
}

// Brick ramps, timber, sledges and gangs
function scaffolds(g, r, life) {
  const b = new Builder(),
    ramp = (x, z, w, len, h, turn) =>
      b.at(x, 0, z, turn, () => {
        b.use("mud", "#b5905f");
        const n = 14;
        for (let k = 0; k < n; k++) {
          const H = h * (1 - (k + 0.5) / n);
          b.box(0, 0, ((k + 0.5) * len) / n, w + H * 0.5, H, len / n + 0.05, { top: [w, len / n + 0.05] });
        }
      });
  ramp(-0.5, -28, 15, 92, 22, -Math.PI / 2);
  ramp(14, 30, 16, 60, 20, Math.PI / 2);
  ramp(92, 184 + 5, 12, 60, 9, 0);
  const pole = (x, y, z, h) => b.use("plain", "#8a6238").add(tube(0.09, 0.11, h, 5), x, y, z);
  const frame = (x, z, w, h, turn) =>
    b.at(x, 0, z, turn, () => {
      for (let i = 0; i <= w / 2.6; i++) for (const d of [0, 1.6]) pole(i * 2.6 - w / 2, 0, d, h + 1.4);
      for (let y = 2; y < h; y += 2.2) {
        for (const d of [0, 1.6]) b.use("plain", "#9b7142").box(0, y, d, w + 0.8, 0.12, 0.12, { low: 1 });
        b.use("plain", "#a57f50").box(0, y + 0.12, 0.8, w, 0.07, 1.5, { low: 1, under: true });
      }
    });
  frame(-3.6, 24, 40, 22, -Math.PI / 2);
  for (let k = 0; k < 6; k++) frame(HALL.x0 + 6 + k * 8.5, -2.2, 5, 20, 0);
  frame(40, -HALL.z - 3.4, 50, 6, Math.PI);
  for (let y = 2.2; y < 21; y += 2.2)
    for (let k = 0; k < 9; k++)
      if (r() < 0.6)
        life.person([-4.6, y + 0.2, 6 + k * 4.4 + r()], [7, 0, 6 + k * 4.4], {
          pose: r() < 0.7 ? "work" : "stand",
          woman: false,
        });
  for (let k = 0; k < 6; k++)
    for (let y = 4.4; y < 20; y += 4.4)
      life.person([HALL.x0 + 6 + k * 8.5 + r() * 2 - 1, y + 0.2, -3], [HALL.x0 + 6 + k * 8.5, 0, -6], {
        pose: "work",
        woman: false,
      });
  // the yard of cut stone
  b.use("stone", SAND);
  for (let k = 0; k < 230; k++) {
    const row = k % 23,
      x = -60 - row * 5.4,
      z = 26 + Math.floor(k / 23) * 5.2;
    if (r() < 0.8)
      b.at(x, 0, z, r.between(-0.1, 0.1), () => {
        b.dye(r.pick([SAND, PALE, "#d6b98a"])).box(
          0,
          0,
          0,
          r.between(2, 4),
          r.between(1, 1.7),
          r.between(1.4, 2.2),
        );
        if (r() < 0.25) b.box(0.2, 1.5, 0, 2, 1.1, 1.5);
      });
  }
  for (let k = 0; k < 14; k++)
    b.use("column", "#ffffff").at(-70 - k * 7, 1.4, 84, r(), () =>
      b.add(new THREE.CylinderGeometry(1.4, 1.4, 1.9, 16).rotateX(Math.PI / 2), 0, 0, 0, { uv: [1, 0.12] }),
    );
  b.meshes(g);
  for (let k = 0; k < 170; k++)
    life.person(
      [-58 - r() * 120, 0, 23.5 + Math.floor(r() * 10) * 5.2],
      [-60 - r() * 120, 0, 26 + r() * 40],
      { pose: "work", woman: false },
    );
  // gangs dragging blocks up the ramps and along the road
  const gang = (from, to, men, phase, speed = 0.45) => {
    const dx = to[0] - from[0],
      dy = to[1] - from[1],
      dz = to[2] - from[2],
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L;
    for (let k = 0; k < men; k++) {
      const back = -(4 + Math.floor(k / 2) * 1.15),
        side = k % 2 ? 0.75 : -0.75,
        sx = -ux * back - uz * side,
        sz = -uz * back + ux * side,
        sy = (-back * dy) / L;
      life.person([from[0] + sx, from[1] + sy, from[2] + sz], [to[0] + sx, to[1] + sy, to[2] + sz], {
        pose: "pull",
        speed,
        phase,
        loop: true,
        woman: false,
      });
    }
    life.sledges.push({ from, to, speed, phase, kind: "block" });
  };
  for (let k = 0; k < 3; k++)
    gang([-91, 0.4, -28 + (k % 2) * 5 - 2], [-18, 18, -28 + (k % 2) * 5 - 2], 20, k / 6);
  for (let k = 0; k < 4; k++) gang([-225, 0.1, -5 + (k % 2) * 9], [-32, 0.1, -5 + (k % 2) * 9], 24, k / 8);
  gang([92, 0.4, 247], [92, 7.5, 200], 16, 0.1);
  for (let k = 0; k < 130; k++) {
    const z = r.between(-34, -23),
      t = r();
    life.person([-90, 0.6, z], [-8, 20.6, z], { pose: r() < 0.7 ? "carry" : "walk", woman: false });
  }
  for (let k = 0; k < 160; k++)
    life.person(
      [r.between(16, 330), 0, r.pick([-100, -80, -60, 60, 66])],
      [r.between(16, 330), 0, r.pick([-100, -80, -60, 60, 66])],
      { pose: r() < 0.5 ? "carry" : "walk", woman: false },
    );
  for (let k = 0; k < 6; k++)
    life.smoke(r.between(-150, -40), 0.4, r.between(30, 80), { size: 0.7, count: 8, dark: 0.05, up: 0.4 });
}

// Dusty beams that fall through the high windows of the hall
export function beams(shared) {
  const g = new THREE.InstancedBufferGeometry(),
    p = [],
    t = [],
    idx = [];
  const c = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let k = 0; k < 4; k++) {
    const a = c[k],
      b = c[(k + 1) % 4],
      n = p.length / 3;
    p.push(a[0], a[1], 0, b[0], b[1], 0, b[0], b[1], 1, a[0], a[1], 1);
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  const at = [];
  for (let i = 0; i < 9; i++)
    for (let q = 0; q < 5; q++)
      for (const s of [-1, 1]) at.push(HALL.x0 + 4.2 + i * 5.72 + 1.41 + q * 0.72, 18.8, s * 13.2, s);
  g.setAttribute("at", new THREE.InstancedBufferAttribute(Float32Array.from(at), 4));
  g.instanceCount = at.length / 4;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneMinusDstColorFactor,
      blendDst: THREE.OneFactor,
      vertexShader:
        "attribute vec4 at; uniform vec3 uSun; varying float vT; varying vec3 vW; varying float vOn; void main(){ vec3 d=-uSun; float len=17.6/max(uSun.y,.12); vOn=step(0.,uSun.z*at.w)*smoothstep(.12,.4,uSun.y); vec3 p=at.xyz+vec3(position.x*.22,position.y*2.2,0.)+d*len*position.z; vT=position.z; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
      fragmentShader:
        "uniform float uNight,uTime; varying float vT,vOn; varying vec3 vW; void main(){ float dust=.7+.3*sin(vW.y*1.7+uTime*.3+vW.x)*sin(vW.z*1.3-uTime*.2); float near=smoothstep(1.,7.,distance(vW,cameraPosition)); gl_FragColor=vec4(vec3(1.,.80,.52)*.06*vOn*dust*near*(1.-uNight)*(1.-vT*.75),1.); }",
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 7;
  return m;
}
