// The two quarters of Thebes that a guild can have. A city holds two guilds at most, so what stands here depends on what was
// decided. A quarter is empty, young, thriving or fading, and each trade fills it with its own yards and its own great work.
import * as THREE from "./three.js";
import { Builder, TAU, ball, chance, copies, lathe, look, statue, tube } from "./lib.js";
import { houseShapes, hull } from "./city.js";

const MUD = "#dcc199",
  LIME = "#f2e7d0",
  WOOD = "#6d4a2c",
  CLAY = "#a8623c";
// Where each one lies. People come in on its side towards the road of rams.
export const GROUND = {
  south: { x: -150, z: 214, turn: 0, name: "The southern quarter" },
  north: { x: -150, z: -118, turn: Math.PI, name: "The northern quarter" },
};
export const place = (side, x, y, z) => {
  const q = GROUND[side],
    s = q.turn ? -1 : 1;
  return [q.x + s * x, y, q.z + s * z];
};

// What stands in each, in your Thebes and in somebody else's
const fresh = () => ({
  mine: { south: { trade: "artists", level: "thriving" }, north: { trade: "", level: "empty" } },
  other: { south: { trade: "smiths", level: "thriving" }, north: { trade: "weavers", level: "thriving" } },
});
export const quarters = fresh();

export const COLOURS = {
  artists: ["#5b7f8c", "#e9dfc4", "#8b9a8c"],
  smiths: ["#c56a2a", "#a8462a", "#d89a3c"],
  weavers: ["#b5342f", "#e0a83a", "#2f7f8c"],
  boatmen: ["#d9c79c", "#c2a56c", "#efe4c8"],
  winemakers: ["#74283c", "#8f3a4a", "#a8784a"],
  scribes: ["#f3ecd8", "#7f9a56", "#dccf9e"],
};
const INK = ["#b5342f", "#2f6f96", "#e0a83a", "#4f8a55", "#efe4cb", "#7b3f5c"];
const jar = () =>
  lathe(
    [
      [0.12, 0],
      [0.32, 0.35],
      [0.28, 0.75],
      [0.12, 1],
      [0.17, 1.1],
    ],
    8,
  );

// ---- one workshop, 18 metres wide and 22 deep, open to the street on +z
function shop(trade, kind, open) {
  const b = new Builder(),
    r = chance(kind * 31 + trade.length * 7),
    tone = [MUD, LIME, "#e6d2ad"][kind],
    cloth = COLOURS[trade];
  const roof = (x, y, z, w, d) => {
    b.use("mud", "#b08d63").box(x, y, z, w, 0.1, d, { low: 1 });
    b.use("mud", tone);
    for (const s of [-1, 1])
      b.box(x, y, z + s * (d / 2 - 0.15), w, 0.8, 0.3, { low: 1 }).box(
        x + s * (w / 2 - 0.15),
        y,
        z,
        0.3,
        0.8,
        d,
        { low: 1 },
      );
  };
  b.use("mud", tone).box(0, 0, -6.5, 17.8, 4.4, 9, { noTop: true });
  roof(0, 4.4, -6.5, 17.8, 9);
  const up = kind === 1 ? 4.6 : -4.4;
  b.use("mud", tone).box(up, 4.5, -7.4, 8, 3, 6.6, { noTop: true, low: 0.85 });
  roof(up, 7.5, -7.4, 8, 6.6);
  b.use("plain", "#2a1c12").box(-3, 0, -1.97, 1.6, 2.5, 0.06).box(4.4, 0, -1.97, 1.6, 2.5, 0.06);
  for (const x of [-6.6, 0.8, 7.4]) b.box(x, 2.9, -1.97, 0.7, 0.6, 0.06);
  for (const x of [-2, 2]) b.box(up + x, 6, -4.07, 0.7, 0.8, 0.06);
  b.use("mud", "#cfae80");
  for (const s of [-1, 1]) b.box(s * 8.7, 0, 4.4, 0.45, 2.2, 13).box(s * 6.6, 0, 10.8, 4.4, 1.7, 0.45);
  if (!open) {
    b.use("mud", "#d9bc8c");
    for (let k = 0; k < 9; k++)
      b.add(ball(9, 6), r.between(-7.5, 7.5), -0.1, r.between(-1, 9), {
        s: [r.between(1.6, 3.4), r.between(0.4, 1.3), r.between(1.4, 3)],
      });
    b.use("plain", "#8b6a48").at(-3, 1, -1.8, 0, () => b.box(0, 0, 0, 2.4, 0.25, 0.1), 0, 0.3);
    b.use("plain", WOOD).add(tube(0.08, 0.1, 3, 5), 6, 0, 3, { rz: 0.5 });
    return b;
  }
  b.use("plain", WOOD);
  for (const x of [-7.6, -2.6, 2.6, 7.6]) b.add(tube(0.09, 0.12, 3.2, 6), x, 0, 3.6);
  b.use("cloth", cloth[kind]).at(
    0,
    3.75,
    0.9,
    0,
    () => b.box(0, 0, 0, 16.4, 0.07, 6.2, { low: 1, under: true }),
    0.12,
  );
  const stand = (n, x0, x1, z0, z1, fn) => {
    for (let k = 0; k < n; k++) fn(r.between(x0, x1), r.between(z0, z1), k);
  };
  if (trade === "artists") {
    if (kind === 0) {
      b.use("granite", "#d2ab84")
        .add(statue("seated", 4.4), -4.6, 0.7, 5.2)
        .add(statue("kneeling", 2.6), 1.4, 0.6, 6.4)
        .use("granite", "#a9886a")
        .box(-4.6, 0, 5.2, 2.8, 0.7, 3.4)
        .box(1.4, 0, 6.4, 1.6, 0.6, 2)
        .use("stone", "#eadabb")
        .box(5.6, 0, 5.6, 2, 3.2, 2);
    } else if (kind === 1) {
      b.use("walls", "#ffffff");
      for (const [x, z, t] of [
        [-5.2, 4.6, 0.3],
        [0, 5.4, 0],
        [5.2, 4.6, -0.3],
      ])
        b.at(x, 0.5, z, t, () => b.box(0, 0, 0, 4.2, 3.4, 0.35, { fit: 0.47 }), -0.12);
      INK.forEach((c, k) =>
        b
          .use("plain", CLAY)
          .add(
            lathe(
              [
                [0.2, 0],
                [0.4, 0.35],
                [0.36, 0.5],
              ],
              10,
            ),
            -5 + k * 1.9,
            0,
            8.2,
          )
          .use("plain", c)
          .add(tube(0.35, 0.35, 0.05, 10), -5 + k * 1.9, 0.47, 8.2),
      );
    } else {
      b.use("granite", "#c99c74")
        .add(statue("sphinx", 2.5), -3.2, 0.7, 6)
        .use("granite", "#a9886a")
        .box(-3.2, 0, 6, 2.4, 0.7, 6);
      b.use("obelisk", "#e0b48c").box(4.6, 0.4, 5, 1.2, 1.2, 8);
      b.use("plain", WOOD).box(4.6, 0, 3, 2, 0.4, 0.4).box(4.6, 0, 7, 2, 0.4, 0.4);
    }
  } else if (trade === "smiths") {
    if (kind === 0)
      for (const x of [-5, 0, 5])
        b.use("mud", "#8d6748")
          .add(
            lathe(
              [
                [1.2, 0],
                [1.1, 0.9],
                [0.7, 1.5],
                [0.6, 1.5],
              ],
              12,
            ),
            x,
            0,
            5.4,
          )
          .use("gold", "#ff9a3a")
          .add(ball(8, 6), x, 1.35, 5.4, { s: [0.55, 0.25, 0.55] });
    else if (kind === 1) {
      for (let k = 0; k < 24; k++)
        b.use("plain", r.pick(["#b5602f", "#a4552b", "#c9743c"])).box(
          -5.6 + (k % 4) * 1.1,
          Math.floor(k / 12) * 0.35,
          4 + Math.floor((k % 12) / 4) * 0.8,
          0.95,
          0.3,
          0.6,
        );
      stand(9, 2.5, 7, 3.6, 7.6, (x, z) =>
        b.use("plain", "#2b2420").add(ball(7, 5), x, 0.2, z, { s: [0.9, 0.6, 0.8] }),
      );
    } else {
      b.use("plain", "#8a5f3a")
        .box(-3.6, 0, 6, 7, 0.8, 1.6)
        .box(4.4, 0, 6, 4.4, 0.8, 1.6)
        .use("gold", "#ffffff");
      for (let k = 0; k < 9; k++)
        b.add(
          k % 2
            ? ball(10, 7)
            : lathe(
                [
                  [0.12, 0],
                  [0.3, 0.16],
                  [0.24, 0.5],
                  [0.34, 0.7],
                ],
                12,
              ),
          -6.6 + k * 1.4,
          k % 2 ? 1.05 : 0.8,
          6,
          { s: k % 2 ? [0.32, 0.28, 0.32] : 1 },
        );
      b.use("plain", "#b5602f");
      for (let k = 0; k < 8; k++)
        b.add(tube(0.03, 0.03, 2.8, 4), 7.4, 0, 3 + k * 0.3, { rz: 0.12 }).add(
          ball(5, 4),
          7.06,
          2.9,
          3 + k * 0.3,
          { s: [0.1, 0.35, 0.05] },
        );
    }
  } else if (trade === "weavers") {
    if (kind === 0)
      for (let k = 0; k < 8; k++) {
        const x = -5.7 + (k % 4) * 3.8,
          z = 4 + Math.floor(k / 4) * 3.4;
        b.use("mud", "#b08258")
          .add(
            lathe(
              [
                [1.15, 0],
                [1.3, 0.9],
                [1.05, 0.95],
                [1.02, 0.6],
              ],
              14,
            ),
            x,
            0,
            z,
          )
          .use("plain", INK[k % 6])
          .add(tube(1.05, 1.05, 0.06, 14), x, 0.74, z);
      }
    else if (kind === 1)
      for (const x of [-5.4, 0, 5.4]) {
        b.use("plain", WOOD);
        for (const e of [-1.7, 1.7]) b.add(tube(0.08, 0.08, 2.8, 5), x + e, 0, 5.6);
        b.box(x, 2.7, 5.6, 3.7, 0.14, 0.14, { under: true })
          .box(x, 0.4, 5.6, 3.7, 0.14, 0.14, { under: true })
          .use("cloth", INK[((x + 6) % 4) | 0])
          .box(x, 0.5, 5.6, 2.9, 1.2, 0.05, { low: 1 })
          .use("cloth", "#f3ecdc")
          .box(x, 1.7, 5.6, 2.9, 1, 0.04, { low: 1 });
      }
    else {
      for (const z of [4.6, 6.6, 8.6]) {
        b.use("plain", WOOD).add(tube(0.04, 0.04, 15, 4), 7.5, 3, z, { rz: Math.PI / 2 });
        for (const x of [-7.5, 0, 7.5]) b.add(tube(0.07, 0.08, 3, 5), x, 0, z);
        for (let k = 0; k < 6; k++)
          b.use("cloth", INK[((k * 2 + z * 5) | 0) % 6]).box(-6.2 + k * 2.5, 0.7, z, 2.1, 2.3, 0.05, {
            low: 0.9,
          });
      }
    }
  } else if (trade === "boatmen") {
    if (kind === 0)
      for (let k = 0; k < 22; k++)
        b.use("plain", r.pick(["#a87b4a", "#8b5e36", "#b98a55", "#9b5f3a"])).box(
          -3.6 + (k % 6) * 0.95 - 0.1 * Math.floor(k / 6),
          Math.floor(k / 6) * 0.42,
          6,
          0.85,
          0.4,
          7.6,
        );
    else if (kind === 1) {
      b.use("cloth", "#a87b4a").at(0, 0.7, 6, 0, () => hull(b, 14, 3.4, 1.2, "#a87b4a"));
      b.use("plain", WOOD);
      for (const x of [-4, 0, 4]) b.box(x, 0, 6, 0.4, 0.7, 2.6);
    } else {
      for (let k = 0; k < 7; k++)
        b.use("plain", "#c9ab74").add(
          new THREE.TorusGeometry(0.85, 0.3, 6, 14),
          -6 + (k % 4) * 2.2,
          0.3 + (k > 3 ? 0.5 : 0),
          4.4 + (k > 3 ? 0.4 : 0),
          { rx: Math.PI / 2 },
        );
      b.use("cloth", "#efe4c8").box(4, 0.1, 6.4, 6, 0.15, 5).use("plain", WOOD);
      for (let k = 0; k < 8; k++)
        b.add(tube(0.06, 0.06, 6.5, 5), -7 + k * 0.35, 0.2, 8.6 + (k % 3) * 0.3, { rz: -Math.PI / 2 + 0.03 });
    }
  } else if (trade === "winemakers") {
    if (kind === 1) {
      b.use("mud", LIME)
        .box(0, 0, 5.8, 9, 1, 5.4)
        .use("plain", "#6a1f34")
        .box(0, 1, 5.8, 8, 0.05, 4.4)
        .use("plain", WOOD);
      for (const x of [-4.2, 4.2]) for (const z of [3.4, 8.2]) b.add(tube(0.08, 0.1, 3.3, 5), x, 0, z);
      b.box(0, 3.2, 5.8, 9, 0.14, 0.14, { under: true });
    } else {
      stand(kind ? 46 : 60, 0, 0, 0, 0, (x, z, k) =>
        b
          .use("plain", r.pick([CLAY, "#b87a4c", "#c98a5a"]))
          .add(jar(), -7 + (k % 12) * 1.25, 0, 3.6 + Math.floor(k / 12) * 1.05, { s: r.between(0.95, 1.15) }),
      );
      if (kind)
        stand(8, -6, 6, 8.6, 9.6, (x, z, k) =>
          b
            .use("plain", "#b98d52")
            .add(
              lathe(
                [
                  [0.4, 0],
                  [0.62, 0.5],
                ],
                10,
              ),
              -6 + k * 1.7,
              0,
              9.2,
            )
            .use("plain", "#4a2140")
            .add(ball(8, 5), -6 + k * 1.7, 0.5, 9.2, { s: [0.56, 0.35, 0.56] }),
        );
    }
  } else {
    if (kind === 0)
      for (const z of [4.4, 6.8, 9]) {
        b.use("plain", WOOD).box(0, 0.5, z, 14.6, 0.08, 0.08, { under: true });
        for (let k = 0; k < 7; k++)
          b.use("cloth", r.pick(["#f1e6c2", "#e8d9ab", "#f6eed4"])).at(
            -6.2 + k * 2.05,
            0.2,
            z,
            0,
            () => b.box(0, 0, 0, 1.7, 1.5, 0.05, { low: 1 }),
            -0.5,
          );
      }
    else if (kind === 1) {
      b.use("plain", "#8b6a48")
        .box(-4.4, 0, 3.4, 7, 2.6, 0.7)
        .box(4.6, 0, 3.4, 6, 2.6, 0.7)
        .use("cloth", "#f1e6c2");
      for (let k = 0; k < 66; k++)
        b.add(tube(0.13, 0.13, 0.8, 6), -7.4 + (k % 22) * 0.7, 0.5 + Math.floor(k / 22) * 0.8, 3.3, {
          rx: Math.PI / 2,
        });
      b.use("plain", "#cdb27c");
      for (let k = 0; k < 8; k++) b.box(-6 + (k % 4) * 4, 0, 6 + Math.floor(k / 4) * 2.4, 1.5, 0.05, 1.3);
    } else {
      b.use("plain", "#6d8a3a");
      stand(70, -7, 0, 4, 9, (x, z) => b.at(x, 0.1, z, r() * 0.5, () => b.box(0, 0, 0, 0.16, 0.16, 3), 0.04));
      b.use("mud", LIME).box(4.4, 0, 6, 5, 0.8, 4).use("cloth", "#e8d9ab").box(4.4, 0.8, 6, 4.4, 0.05, 3.4);
    }
  }
  return b;
}
// Where people work in a workshop, by kind
const HANDS = [
  [
    [-5, 7.4],
    [0.4, 8],
    [5, 7.6],
    [-1.6, 3.6],
  ],
  [
    [-4.6, 7.6],
    [0.6, 8],
    [5.2, 7.4],
    [2.4, 3],
  ],
  [
    [-5.6, 3],
    [0, 3.4],
    [6, 9.6],
    [2, 8.6],
  ],
];

// ---- the great work in the middle of the quarter. `done` is after you ordered it
const GREAT = {
  artists(b, r, life, P, done) {
    b.use("granite", "#a9886a")
      .box(0, 0, 12, 11, 2.4, 15)
      .use("granite", done ? "#efc292" : "#d8b48e")
      .add(statue("seated", 17), 0, 2.4, 12, { ry: Math.PI });
    if (done) {
      b.use("gold", "#ffffff").box(0, 1.2, 4.4, 10, 0.5, 0.3).use("cloth", "#2f6f96");
      for (const s of [-1, 1])
        b.use("plain", WOOD)
          .add(tube(0.14, 0.18, 15, 6), s * 10, 0, 18)
          .use("cloth", s > 0 ? "#b5342f" : "#2f6f96")
          .box(s * 10 + 1.2, 9, 18, 2.2, 5.6, 0.06, { low: 1 });
      for (let k = 0; k < 90; k++)
        life.person(P(r.between(-24, 24), 0, r.between(-16, -3)), P(0, 0, 12), {
          pose: r() < 0.6 ? "cheer" : "stand",
        });
      return;
    }
    b.use("plain", "#8b6a48");
    for (const s of [-1, 1])
      for (const z of [3, 9, 15, 21]) for (const o of [6.8, 9.2]) b.add(tube(0.11, 0.14, 19, 5), s * o, 0, z);
    for (let h = 1; h < 5; h++)
      for (const s of [-1, 1]) {
        b.use("plain", "#a5814f").box(s * 8, h * 4, 12, 2.6, 0.16, 20, { under: true });
        for (let k = 0; k < 4; k++)
          life.person(P(s * 8, h * 4 + 0.16, 4 + k * 5 + r()), P(0, h * 4, 4 + k * 5), {
            pose: "work",
            woman: false,
          });
      }
    for (let k = 0; k < 6; k++)
      b.use("stone", "#eadabb").at(-28 + (k % 3) * 5.5, 0, 4 + Math.floor(k / 3) * 9, r() * 0.6, () =>
        b.box(0, 0, 0, 3.4, r.between(1.6, 3), 2.4),
      );
    b.use("obelisk", "#e0b48c").box(26, 0.7, 12, 2, 2, 24).use("plain", WOOD);
    for (const z of [3, 12, 21]) b.box(26, 0, z, 3.6, 0.7, 0.6);
    for (let k = 0; k < 16; k++) {
      const s = k % 2 ? 1 : -1;
      life.person(P(26 + s * 2, 0, 1 + k * 1.4), P(26, 0, 1 + k * 1.4), { pose: "work", woman: false });
    }
    for (let k = 0; k < 14; k++)
      life.person(
        P(-28 + (k % 3) * 5.5 + r.between(-2.6, 2.6), 0, 6.4 + Math.floor((k % 6) / 3) * 9),
        P(-28 + (k % 3) * 5.5, 0, 4 + Math.floor((k % 6) / 3) * 9),
        { pose: "work", woman: false },
      );
  },
  smiths(b, r, life, P, done) {
    for (let k = 0; k < 10; k++) {
      const a = -28 + k * 6.2,
        z = 30;
      b.use("mud", "#8d6748")
        .add(
          lathe(
            [
              [1.7, 0],
              [1.6, 1.6],
              [1, 2.8],
              [0.85, 2.8],
            ],
            14,
          ),
          a,
          0,
          z,
        )
        .use("gold", "#ff8a2a")
        .add(ball(8, 6), a, 2.7, z, { s: [0.8, 0.3, 0.8] });
      life.smoke(...P(a, 2.9, z), { fire: 1, size: 0.8, count: 9 });
      if (k % 2) life.smoke(...P(a, 4.6, z), { size: 1.4, count: 14, dark: 0.8, up: 1.5 });
      life.lamp(...P(a, 3, z), 7);
      for (const s of [-1, 1])
        life.person(P(a + s * 2.3, 0, z - 1.4), P(a, 0, z), { pose: "work", woman: false });
    }
    if (done) {
      b.use("stone", "#eadabb");
      for (const s of [-1, 1]) b.box(s * 7.4, 0, 6, 2.6, 14, 3);
      b.box(0, 14, 6, 17.6, 2.2, 3.2, { under: true }).use("gold", "#ffffff");
      for (const s of [-1, 1]) {
        b.box(s * 3, 0.2, 6, 5.7, 13.6, 0.5);
        for (let h = 0; h < 4; h++)
          b.box(s * 3, 1.4 + h * 3.2, 5.68, 4.6, 0.3, 0.2).box(s * 3, 1.4 + h * 3.2, 6.32, 4.6, 0.3, 0.2);
      }
      for (let k = 0; k < 80; k++)
        life.person(P(r.between(-24, 24), 0, r.between(-17, -2)), P(0, 0, 6), {
          pose: r() < 0.6 ? "cheer" : "stand",
        });
    } else {
      for (const s of [-1, 1]) {
        b.use("mud", "#a77c52")
          .box(s * 7, 0, 6, 9, 1, 16)
          .use("gold", "#ff9a3a")
          .box(s * 7, 1, 6, 7.4, 0.06, 14);
        life.lamp(...P(s * 7, 2, 6), 12);
        for (let k = 0; k < 14; k++)
          life.person(
            P(s * 7 + (k % 2 ? 5.6 : -5.6), 0, -1.5 + Math.floor(k / 2) * 2.4),
            P(s * 7, 0, -1.5 + Math.floor(k / 2) * 2.4),
            { pose: "work", woman: false },
          );
      }
      for (let k = 0; k < 14; k++)
        life.person(P(-26 + k * 4, 0, 27), P(k % 2 ? 7 : -7, 0, 14), { pose: "carry", woman: false });
    }
    for (let k = 0; k < 40; k++)
      b.use("plain", "#2b2420").add(ball(7, 5), r.between(-33, -20), 0.3, r.between(-8, 12), {
        s: [r.between(0.8, 2), r.between(0.6, 1.5), r.between(0.8, 2)],
      });
  },
  weavers(b, r, life, P, done) {
    for (let row = 0; row < 6; row++) {
      const z = -10 + row * 7;
      b.use("plain", WOOD);
      for (let k = 0; k < 6; k++) b.add(tube(0.12, 0.16, 7.4, 6), -31 + k * 12.4, 0, z);
      b.add(tube(0.06, 0.06, 62, 4), 31, 7.2, z, { rz: Math.PI / 2 });
      for (let k = 0; k < 15; k++) {
        if (r() < 0.08) continue;
        const long = r.between(5, 6.6);
        b.use(
          "cloth",
          done
            ? INK[(k + row * 2) % 6]
            : (k + row) % 4
              ? r.pick(["#f6efdf", "#eee3ca", "#fbf6ea"])
              : INK[(k + row) % 3],
        ).box(-29 + k * 4.14, 7.1 - long, z, 3.5, long, 0.06, { low: 0.86 });
      }
      for (let k = 0; k < 9; k++)
        life.person(P(r.between(-30, 30), 0, z + 1.6), P(r.between(-30, 30), 0, z), {
          pose: r.pick(["work", "carry", "stand"]),
          woman: r() < 0.75,
        });
    }
    for (let k = 0; k < 14; k++) {
      const a = -29 + (k % 7) * 9.6,
        z = 31 + Math.floor(k / 7) * 5;
      b.use("mud", "#b08258")
        .add(
          lathe(
            [
              [1.8, 0],
              [2, 1.1],
              [1.7, 1.15],
              [1.66, 0.7],
            ],
            16,
          ),
          a,
          0,
          z,
        )
        .use("plain", INK[k % 6])
        .add(tube(1.7, 1.7, 0.06, 16), a, 0.95, z);
      life.person(P(a + 2.6, 0, z), P(a, 0, z), { pose: "work" });
    }
  },
  boatmen(b, r, life, P, done) {
    b.use("cloth", "#9b6238").at(0, 2.2, 10, 0, () => hull(b, 60, 13, 4.4, "#a56a3c", 1.1));
    b.use("plain", "#c08a54");
    if (done) b.box(0, 6.6, 10, 40, 0.2, 9);
    else
      for (let k = 0; k < 13; k++)
        b.box(-24 + k * 4, 6, 10, 0.45, 0.4, 9.6 - Math.abs(k - 6) * 0.5, { under: true });
    b.use("plain", WOOD);
    for (let k = 0; k < 9; k++) {
      b.box(-22 + k * 5.5, 0, 10, 0.7, 2.4, 6);
      for (const s of [-1, 1])
        b.at(-22 + k * 5.5, 0, 10 + s * 7.2, 0, () =>
          b.add(tube(0.14, 0.18, 6.4, 5), 0, 0, 0, { rx: -s * 0.3 }),
        );
    }
    if (done) {
      b.use("plain", "#7b5432").add(tube(0.3, 0.5, 27, 9), 4, 6, 10);
      b.use("cloth", "#b5342f").at(4.8, 12, 10, 0, () => {
        const n = 8,
          f = (u, v) => [3 * Math.sin(v * Math.PI) * Math.cos((u - 0.5) * 2.4), v * 17, (u - 0.5) * 22];
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++)
            b.quad(
              f(i / n, j / n),
              f((i + 1) / n, j / n),
              f((i + 1) / n, (j + 1) / n),
              f(i / n, (j + 1) / n),
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ],
            );
      });
      b.use("mud", LIME)
        .box(-10, 6.8, 10, 11, 4, 6.4)
        .use("cloth", "#c9ab74")
        .box(-10, 10.8, 10, 12, 0.2, 7.2, { under: true });
    }
    for (let k = 0; k < 52; k++) {
      const s = k % 2 ? 1 : -1,
        x = -25 + Math.floor(k / 2) * 2;
      life.person(P(x, 0, 10 + s * r.between(8.4, 10)), P(x, 0, 10), {
        pose: done && k % 3 ? "cheer" : "work",
        woman: false,
      });
    }
    for (let k = 0; k < 16; k++)
      life.person(
        P(-20 + k * 2.6, done ? 6.8 : 5.4, 10 + r.between(-2.6, 2.6)),
        P(-20 + k * 2.6, 0, 10 + r.between(-1, 1)),
        { pose: "work", woman: false },
      );
    for (let k = 0; k < 60; k++)
      b.use("plain", r.pick(["#a4552f", "#8b5e36", "#b06a3c", "#96502e"])).box(
        -30 + (k % 10) * 1.3,
        Math.floor(k / 10) * 0.62,
        32,
        1.15,
        0.6,
        14,
      );
    for (let k = 0; k < 12; k++)
      life.person(P(-16 + r() * 6, 0, 27 + r() * 8), P(-6 + r() * 14, 0, 18), {
        pose: "carry",
        woman: false,
      });
  },
  winemakers(b, r, life, P, done) {
    for (let row = 0; row < 8; row++) {
      const z = -8 + row * 5;
      b.use("plain", WOOD);
      for (let k = 0; k < 9; k++)
        for (const s of [-1, 1]) b.add(tube(0.07, 0.1, 2.7, 4), -33 + k * 4.8, 0, z + s * 1.2);
      b.use("plain", "#5b7a30");
      for (let k = 0; k < 40; k++)
        b.dye(r.pick(["#5b7a30", "#4a6a28", "#6f8c3a"])).add(
          ball(6, 5),
          -33 + k + r.between(-0.4, 0.4),
          2.75 + r() * 0.3,
          z + r.between(-1.1, 1.1),
          { s: [0.95, 0.42, 0.8] },
        );
      b.use("plain", "#43203c");
      for (let k = 0; k < 34; k++)
        b.add(ball(6, 5), -32.6 + k * 1.15, 2.2, z + r.between(-1, 1), { s: [0.2, 0.36, 0.2] });
      for (let k = 0; k < 6; k++)
        life.person(P(r.between(-32, 5), 0, z + 2.5), P(r.between(-32, 5), 0, z), {
          pose: k % 2 ? "carry" : "work",
        });
    }
    b.use("mud", LIME)
      .box(22, 0, 8, 19, 1.5, 11)
      .use("plain", "#6a1f34")
      .box(22, 1.5, 8, 17.6, 0.05, 9.6)
      .use("plain", WOOD);
    for (const x of [13, 22, 31]) for (const z of [2.2, 13.8]) b.add(tube(0.16, 0.2, 5.2, 6), x, 0, z);
    b.box(22, 5, 8, 19, 0.22, 0.22, { under: true });
    b.use("cloth", COLOURS.winemakers[0]).box(22, 5.3, 8, 20, 0.08, 13, { low: 1, under: true });
    for (let k = 0; k < 22; k++)
      life.person(P(14.6 + (k % 11) * 1.5, 1.5, 6 + Math.floor(k / 11) * 4), P(15 + (k % 11) * 1.5, 1.5, 8), {
        pose: "cheer",
        woman: false,
      });
    for (let k = 0; k < (done ? 260 : 70); k++)
      b.use("plain", r.pick([CLAY, "#b87a4c", "#c98a5a"])).add(
        jar(),
        12 + (k % 20) * 1.05,
        0,
        18 + Math.floor(k / 20) * 1.1,
        { s: 1.15 },
      );
    if (done)
      for (let k = 0; k < 8; k++)
        life.beast("donkey", P(4, 0, 36 - k * 4), P(1, 0, -78), {
          load: true,
          speed: 1.1,
          loop: 1,
          phase: k / 8,
        });
  },
  scribes(b, r, life, P, done) {
    b.use("paving", "#e9dcc0").box(0, 0, 10, 62, 0.35, 42);
    b.use("stone", "#f0e2c4");
    for (let k = 0; k < 11; k++)
      for (const s of [-1, 1]) {
        const x = -28 + k * 5.6;
        b.use("column", "#ffffff")
          .add(tube(0.62, 0.75, 7, 12), x, 0.35, 10 + s * 19)
          .use("stone", "#f0e2c4")
          .box(x, 7.35, 10 + s * 19, 1.9, 0.6, 1.9);
      }
    for (const s of [-1, 1]) b.box(0, 7.95, 10 + s * 19, 60, 1.3, 2.4, { under: true });
    b.use("mud", "#2f6f96").box(-22, 0, 10, 9, 0.4, 16); // a pool with papyrus
    b.use("plain", "#6d8a3a");
    for (let k = 0; k < 70; k++) {
      const x = -22 + r.between(-4, 4),
        z = 10 + r.between(-7.4, 7.4),
        h = r.between(1.6, 3);
      b.add(tube(0.03, 0.05, h, 4), x, 0.4, z).add(ball(6, 4), x, h + 0.4, z, { s: [0.35, 0.25, 0.35] });
    }
    for (let k = 0; k < 90; k++)
      life.person(P(-10 + (k % 10) * 2.7, 0.35, -4 + Math.floor(k / 10) * 3), P(3, 0.35, -40), {
        pose: "sit",
        woman: false,
        size: r() < 0.6 ? 0.66 : undefined,
        cloth: "#f8f2e4",
      });
    for (let k = 0; k < 7; k++)
      life.person(P(-8 + k * 4, 0.35, -8), P(-8 + k * 4, 0, 10), { pose: "stand", woman: false, robe: true });
    if (done) {
      b.use("walls", "#ffffff")
        .box(3, 0.35, 24, 26, 13, 2, { fit: 0.47 })
        .use("stone", "#f0e2c4")
        .box(3, 13.35, 24, 28, 1.2, 3, { under: true });
      for (let k = 0; k < 40; k++)
        life.person(P(r.between(-10, 16), 0.35, r.between(23, 27) - 9), P(3, 0, 24), { pose: "stand" });
    }
  },
};

// ---- the whole quarter, seen from its own middle. The gate is at z = -83
const SHOPS = [
  ...[-70, -50, -30].flatMap((z) => [-1, 1].map((s) => [s * 19, z, (-s * Math.PI) / 2])),
  ...[-9, 10.5, 30].flatMap((z) => [-1, 1].map((s) => [s * 50, z, (-s * Math.PI) / 2])),
  ...[-62, -42, -22, 22, 42, 62].map((x) => [x, 55, Math.PI]),
];
const HOMES = [
  ...[-76, -66, -56, -46, -36].flatMap((z) =>
    [-1, 1].flatMap((s) =>
      [37, 47, 60.5, 70.5].map((x, k) => [s * x, z, ((k % 2 ? 1 : -1) * s * Math.PI) / 2]),
    ),
  ),
  ...[-20, -10, 0, 10, 20, 30, 40].flatMap((z) => [-1, 1].map((s) => [s * 72, z, (s * Math.PI) / 2])),
  ...Array.from({ length: 16 }, (_, k) => -75 + k * 10)
    .filter((x) => Math.abs(x) > 12)
    .flatMap((x) => [
      [x, 72, Math.PI],
      [x, 82, 0],
    ]),
];
const LANES = [
  [0, -80, 0, -18, 5],
  [0, 44, 0, 84, 5],
  [-78, -22.5, 78, -22.5, 2],
  [-54, -80, -54, -24, 1.6],
  [54, -80, 54, -24, 1.6],
  [-78, 45, 78, 45, 2],
  [-32, -80, -32, -24, 0.6],
  [32, -80, 32, -24, 0.6],
  [-64, -20, -64, 44, 1.6],
  [64, -20, 64, 44, 1.6],
  [-32, -14, 32, -14, 3],
];

function gateway(b, trade, alive) {
  b.use("mud", LIME);
  for (const s of [-1, 1]) b.box(s * 9.4, 0, -83, 5, 8.4, 3.4, { top: [4.2, 2.6] });
  b.use("walls", "#ffffff");
  for (const s of [-1, 1]) b.box(s * 9.4, 1, -84.75, 3.6, 6, 0.2, { fit: 0.47 });
  b.use("mud", LIME).box(0, 6.4, -83, 15, 1.5, 2.2, { under: true });
  if (alive)
    for (const s of [-1, 1])
      COLOURS[trade].forEach((c, k) => {
        const x = s * (13.6 + k * 3.4);
        b.use("plain", WOOD)
          .add(tube(0.08, 0.12, 11 - k, 6), x, 0, -84.5)
          .use("cloth", c)
          .box(x + 0.85, 5.6 - k, -84.5, 1.5, 4.8, 0.05, { low: 0.95 });
      });
}

export function quarter(side, { trade, level, done }, life) {
  const g = new THREE.Group(),
    q = GROUND[side],
    r = chance(side === "south" ? 71 : 113),
    P = (x, y, z) => place(side, x, y, z);
  g.position.set(q.x, 0, q.z);
  g.rotation.y = q.turn;
  const b = new Builder();
  if (level === "empty") {
    // old walls in the ground, goats, and children who have all this to themselves
    for (const [x, z, t] of [...SHOPS, ...HOMES])
      if (r() < 0.8)
        b.use("mud", r.pick(["#cdab7c", "#c2a075", "#d6b78c"])).at(x, 0, z, t, () => {
          const w = r.between(6, 14);
          b.box(0, 0, 0, w, r.between(0.3, 2.1), 0.6).box(
            w / 2,
            0,
            r.between(2, 4),
            0.6,
            r.between(0.3, 1),
            r.between(4, 8),
          );
        });
    b.meshes(g);
    for (let k = 0; k < 60; k++) {
      const x = r.between(-20, 20),
        z = r.between(-40, 10);
      life.person(P(x, 0, z), P(x + r.between(-14, 14), 0, z + r.between(-14, 14)), {
        size: 0.62,
        speed: r.between(1.8, 3),
      });
    }
    for (let k = 0; k < 30; k++) {
      const x = r.between(-70, 70),
        z = r.between(-70, 70);
      life.beast("goat", P(x, 0, z), P(x + 9, 0, z + 6), { speed: 0.4 });
    }
    for (let k = 0; k < 40; k++) {
      const x = r.between(-76, 76);
      life.person(P(x, 0, r.between(-78, 78)), P(r.between(-76, 76), 0, r.between(-78, 78)), {
        pose: k % 3 ? "walk" : "carry",
      });
    }
    return { group: g };
  }
  const young = level === "young",
    fading = level === "fading";
  gateway(b, trade, !fading);
  // the great work, or what is there before and after it
  if (young) {
    b.use("mud", "#cdab7c").box(0, 0, 12, 40, 0.5, 26);
    for (let k = 0; k < 120; k++)
      life.person(P(-19 + (k % 15) * 2.6, 0.5, 1 + Math.floor(k / 15) * 3), P(0, 0.5, -40), {
        pose: "sit",
        size: 0.64,
        woman: r() < 0.3,
      });
    for (let k = 0; k < 5; k++)
      life.person(P(-12 + k * 6, 0, -4), P(-12 + k * 6, 0, 12), { pose: "stand", woman: false, robe: true });
  } else if (fading) {
    b.use("mud", "#cdab7c").box(0, 0, 12, 40, 0.5, 26).use("mud", "#d9bc8c");
    for (let k = 0; k < 16; k++)
      b.add(ball(9, 6), r.between(-30, 30), -0.2, r.between(-14, 34), {
        s: [r.between(3, 8), r.between(0.6, 2), r.between(3, 7)],
      });
    for (let k = 0; k < 5; k++) life.person(P(-14 + k * 7, 0, -8), P(0, 0, -40), { pose: "sit" });
  } else GREAT[trade](b, r, life, P, done);
  // workshops
  const live = [],
    shut = [];
  SHOPS.forEach(([x, z, t], k) => {
    const p = [x, 0, z, t];
    if (young && k > 5) {
      b.use("mud", "#c2a075").at(x, 0, z, t, () =>
        b
          .box(0, 0, -6.5, 17.8, r.between(0.6, 2.4), 0.5)
          .box(-8.7, 0, 2, 0.5, r.between(0.5, 1.8), 17)
          .box(8.7, 0, 2, 0.5, r.between(0.5, 1.8), 17),
      );
      for (let i = 0; i < 4; i++)
        life.person(
          P(x + r.between(-8, 8), 0, z + r.between(-8, 8)),
          P(x + r.between(-8, 8), 0, z + r.between(-8, 8)),
          { pose: i % 2 ? "work" : "carry", woman: false },
        );
      return;
    }
    (fading && k % 6 ? shut : live).push([p, k % 3]);
  });
  for (const [list, open] of [
    [live, true],
    [shut, false],
  ])
    for (let kind = 0; kind < 3; kind++) {
      const at = list.filter((l) => l[1] === kind).map((l) => l[0]);
      if (at.length) copies(shop(trade, kind, open), at, g);
    }
  for (const [[x, , z, t], kind] of live) {
    const c = Math.cos(t),
      s = Math.sin(t),
      L = (a, d) => P(x + a * c + d * s, 0, z - a * s + d * c);
    for (const [a, d] of HANDS[kind])
      life.person(L(a, d), L(a * 0.6, d + (d > 6 ? -2 : 2)), {
        pose: "work",
        woman: trade === "weavers" ? r() < 0.8 : trade === "winemakers" && r() < 0.4,
      });
    for (let k = 0; k < 3; k++)
      life.person(L(r.between(-7, 7), 12.4), L(r.between(-7, 7), 6), { pose: k ? "stand" : "carry" });
    life.person(
      L(-4 + r() * 8, -6).map((v, i) => (i === 1 ? 4.5 : v)),
      L(0, 6),
      { pose: r.pick(["sit", "work", "stand"]) },
    );
    life.lamp(...L(-6, 4).map((v, i) => (i === 1 ? 3 : v)), 3.2);
    life.lamp(...L(5, 10).map((v, i) => (i === 1 ? 2.4 : v)), 2.6);
    if (trade === "smiths" && kind === 0)
      for (const a of [-5, 0, 5]) {
        life.smoke(...L(a, 5.4).map((v, i) => (i === 1 ? 1.5 : v)), { fire: 1, size: 0.5, count: 7 });
        if (!a)
          life.smoke(...L(a, 5.4).map((v, i) => (i === 1 ? 4.4 : v)), {
            size: 1.1,
            count: 14,
            dark: 0.75,
            up: 1.4,
          });
        life.lamp(...L(a, 5.4).map((v, i) => (i === 1 ? 1.8 : v)), 5);
      }
  }
  // cloth across the street, in the colours of the guild
  if (!young && !fading)
    for (let k = 0; k < 4; k++) {
      const z = -45 + k * 7;
      b.use("cloth", COLOURS[trade][k % 3]).at(0, 5.6, z, 0, () => {
        for (const s of [-1, 1])
          b.at(s * 3.9, 0, 0, 0, () => b.box(0, 0, 0, 8, 0.05, 1.7, { low: 1, under: true }), 0, s * 0.13);
      });
    }
  b.meshes(g);
  // homes of the people who belong to it
  const S = houseShapes(),
    near = new THREE.Group(),
    far = new THREE.Group(),
    o = new THREE.Object3D(),
    c = new THREE.Color(),
    kinds = new Map();
  const homes = HOMES.filter((_, k) => !young || k % 5 < 2);
  homes.forEach(([x, z, t], k) => {
    const kind = Math.floor(r() * 9);
    (kinds.get(kind) || kinds.set(kind, []).get(kind)).push([x, z, t, r.between(0.9, 1.25), r()]);
    if (fading && r() < 0.7) return;
    if (r() < 0.55)
      life.person(P(x + r.between(-2, 2), 3.5, z + r.between(-2, 2)), P(x + 3, 3.5, z + 3), {
        pose: r.pick(["sit", "stand", "work"]),
      });
    if (r() < 0.45) life.lamp(...P(x + Math.sin(t) * 5.4, 2, z + Math.cos(t) * 5.4), 2.2);
    if (r() < 0.06) life.smoke(...P(x, 4, z), { size: 0.5, count: 9, dark: 0.25, up: 0.9 });
  });
  for (const [kind, list] of kinds)
    for (const [set, into] of [
      [S.fine[kind], near],
      [S.rough[kind], far],
    ])
      for (const [geo, mat] of set) {
        const m = new THREE.InstancedMesh(geo, mat, list.length);
        geo.userData.keep = true;
        list.forEach(([x, z, t, h, hue], i) => {
          o.position.set(x, 0, z);
          o.rotation.y = t;
          o.scale.set(1.005, h, 1.005);
          o.updateMatrix();
          m.setMatrixAt(i, o.matrix);
          m.setColorAt(i, c.set(hue < 0.4 ? "#ffffff" : hue < 0.7 ? "#eadac0" : "#dcbf98"));
        });
        m.castShadow = m.receiveShadow = true;
        into.add(m);
      }
  g.add(near, far);
  near.visible = false;
  for (const [x0, z0, x1, z1, wide] of LANES) {
    const long = Math.hypot(x1 - x0, z1 - z0),
      n = Math.round(long * (wide > 4 ? 1.5 : 0.36) * (young ? 0.5 : fading ? 0.12 : 1));
    for (let k = 0; k < n; k++) {
      const at = (u) => {
          const w = r.between(-wide, wide),
            along = z0 === z1;
          return P(x0 + (x1 - x0) * u + (along ? 0 : w), 0.02, z0 + (z1 - z0) * u + (along ? w : 0));
        },
        u = r(),
        v = Math.max(0, Math.min(1, u + r.between(0.2, 0.6) * r.pick([-1, 1])));
      if (k % 19 === 7 && wide > 1.5) life.beast("donkey", at(u), at(v), { load: true, speed: 0.8 });
      else
        life.person(at(u), at(v), {
          pose: r() < 0.36 ? "carry" : "walk",
          size: r() < 0.14 ? 0.62 : undefined,
        });
    }
  }
  return {
    group: g,
    see(eye, reach) {
      near.visible = Math.hypot(eye.x - q.x, eye.y * 0.9, eye.z - q.z) < 240 * reach;
      far.visible = !near.visible;
    },
  };
}
