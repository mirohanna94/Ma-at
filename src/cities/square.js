// The places in Thebes where the pharaoh decides things: the granary, the temple gate, the governor with people who need
// something, the harbour, and the yard where the children learn. `look` is how the city stands (src/events/thebes-look.js), and
// `times` is when each thing was first seen, so that the donkeys set off when they're sent.
import * as THREE from "three";
import { Builder, ball, chance, copies, lathe, shared, tube } from "./tools.js";
import { river } from "./land.js";
import { cargoBoat } from "./houses.js";
import { soldiersGround } from "./soldiers-ground.js";
import { SPOTS } from "./spots.js";

const MUD = "#dcc199",
  LIME = "#f2e7d0",
  WOOD = "#6d4a2c",
  GRAIN = "#d8a53c";
const MOORING = 66; // the empty place on the quay
const DOCK = river(MOORING);

// ---- the granary: six open bins, so that you can see how much is left
const bin = (k) => [-35 - (k % 2) * 11, 0, 43 + Math.floor(k / 2) * 13];
function granary(look, times, g, life, r) {
  const b = new Builder();
  b.use("mud", MUD).box(-27, 0, 56, 1, 3, 46).box(-42, 0, 33.5, 31, 3, 1).box(-42, 0, 78.5, 31, 3, 1);
  for (const [z, d] of [
    [42, 17],
    [70, 17],
  ])
    b.box(-57.5, 0, z, 1, 2.6, d);
  for (const z of [51.2, 60.8]) b.use("mud", LIME).box(-57.5, 0, z, 1.8, 4.2, 1.8, { top: [1.5, 1.5] });
  for (let k = 0; k < 6; k++) {
    const [x, , z] = bin(k);
    b.use("mud", "#cfae80");
    for (const s of [-1, 1]) b.box(x + s * 4.2, 0, z, 0.6, 2.7, 9).box(x, 0, z + s * 4.2, 9, 2.7, 0.6);
    b.use("plain", k < look.bins ? GRAIN : "#8d6f4c").box(x, 0, z, 7.8, k < look.bins ? 2.1 : 0.12, 7.8);
    if (k < look.bins)
      b.add(
        lathe(
          [
            [4.1, 0],
            [2.6, 0.8],
            [1.1, 1.5],
            [0, 1.75],
          ],
          14,
        ),
        x,
        2.1,
        z,
      );
    for (let i = 0; i < 6; i++)
      b.use("mud", "#b89268").box(x + 4.8 + i * 0.05, 0, z - 3 + i * 0.55, 1, 0.45 * (i + 1), 0.55);
  }
  for (let k = 0; k < 26; k++)
    b.use("plain", r.pick(["#c69a66", "#b88a58"])).add(
      ball(7, 5),
      -54 + r.between(-1.5, 2),
      0.35,
      36 + r() * 12,
      { s: [0.6, 0.45, 0.5] },
    );
  b.meshes(g);
  for (const z of [38, 66, 73]) life.person([-53, 0, z], [-60, 0, z], { pose: "sit", woman: false });
  for (let k = 0; k < Math.min(5, look.bins); k++) {
    const [x, , z] = bin(k);
    life.person([x - 1, 2.6, z], [x, 2.6, z + 2], { pose: "work", woman: false });
  }
  for (let k = 0; k < 9; k++) life.person([-41, 0, 38 + k * 4], [-52, 0, 40 + k * 3.4], { pose: "carry" });
  for (const z of [51, 61]) life.lamp(-59, 3.4, z, 3);
  if (times.donkeys)
    for (let k = 0; k < 14; k++) {
      life.beast("donkey", [-60 - k * 3.1 + 34, 0.02, 56], [-236, 0.02, 56 + 60], {
        load: true,
        loop: 3,
        speed: 1.6,
        phase: times.donkeys,
      });
      if (k % 3 === 0)
        life.person([-60 - k * 3.1 + 34, 0.02, 58], [-236, 0.02, 118], {
          loop: 3,
          speed: 1.6,
          phase: times.donkeys,
          woman: false,
        });
    }
  if (times.bread)
    for (let k = 0; k < 70; k++) {
      const row = k % 5,
        back = Math.floor(k / 5);
      life.person(
        [-104 + r() * 8, 0.02, 36 + r() * 44],
        [-64 - back * 1.5 - r() * 0.5, 0.02, 50 + row * 2.6 + r()],
        { pose: k % 4 ? "walk" : "carry", loop: 2, speed: r.between(3.2, 5), phase: times.bread },
      );
    }
}

// ---- the temple gate
function gate(times, g, life, r) {
  if (times.paint) {
    const b = new Builder();
    b.use("plain", "#8b6a48");
    for (let i = 0; i < 8; i++)
      for (const x of [-9, -6.4]) b.add(tube(0.1, 0.13, 23, 5), x, 0, -13 - i * 4.4);
    for (let h = 1; h < 6; h++) {
      b.use("plain", "#a5814f")
        .box(-7.7, h * 4, -28.4, 2.7, 0.16, 32, { under: true })
        .use("plain", "#8b6a48")
        .box(-9, h * 4 + 1, -28.4, 0.12, 0.12, 32, { under: true });
      for (let k = 0; k < 6; k++)
        life.person([-7.4, h * 4 + 0.16, -14 - k * 5.3 - r() * 2], [-5, h * 4, -14 - k * 5.3], {
          pose: k % 3 ? "work" : "stand",
          woman: false,
        });
    }
    b.meshes(g);
    for (let k = 0; k < 12; k++)
      life.person([-30 - r() * 10, 0, -16 - r() * 20], [-10.5, 0, -14 - k * 2.6], {
        pose: "carry",
        woman: false,
      });
  }
  if (times.gifts) {
    for (let k = 0; k < 26; k++)
      life.person(
        [-62 - Math.floor(k / 2) * 2.2 + 28, 0.1, k % 2 ? 1.2 : -1.2],
        [-3, 0.1, (k % 2 ? 1 : -1) * 0.9],
        {
          pose: "carry",
          loop: 3,
          speed: 0.9,
          phase: times.gifts + Math.floor(k / 2) * 1.6,
          priest: k < 6,
          woman: false,
        },
      );
    for (const s of [-1, 1]) life.smoke(-7, 1, s * 4.6, { size: 0.55, count: 12, dark: 0.05, up: 0.9 });
  }
}

// ---- the mayor, with people who need something
function governor(look, times, life, r) {
  const there = [-62, 0.08, 5.5],
    done = look.street;
  life.person(there, [-74, 0, 1.5], {
    pose: "stand",
    woman: false,
    robe: true,
    cloth: "#c9a227",
    skin: "#7f4a29",
    size: 1.04,
  });
  if (!done) return; // nobody is waiting for an answer
  if (done === "god") {
    for (let k = 0; k < 24; k++)
      life.person([-58 + r() * 5, 0.08, 6 + r() * 5], [-112, 0.08, 30 + k * 3], {
        pose: k % 3 ? "walk" : "carry",
        loop: 3,
        speed: 0.9,
        phase: times.street + r() * 3,
        woman: r() < 0.5,
      });
    return;
  }
  for (let k = 0; k < 24; k++) {
    const x = -59.6 + (k % 5) * 1.15 + r() * 0.4,
      z = 3 + Math.floor(k / 5) * 1.3 + r() * 0.4;
    life.person([x, 0.08, z + 2.2], [-74, 0, 2 + r()], {
      pose: done === "stay" ? "cheer" : k % 9 === 2 ? "cheer" : "stand",
      woman: r() < 0.55,
      size: k % 4 === 1 ? 0.62 : undefined,
    });
  }
}

// ---- the harbour
function mooring(times, g, life) {
  const boat = new THREE.Group();
  copies(cargoBoat(true, "#c9553a"), [[0, 0, 0, 0]], boat);
  boat.traverse((m) => {
    m.castShadow = false;
    m.frustumCulled = false;
  });
  g.add(boat);
  life.person([DOCK + 142, 0.42, MOORING - 7], [DOCK + 142, 0.42, MOORING + 7], {
    pose: "stand",
    woman: false,
  });
  if (times.cedar)
    for (let k = 0; k < 8; k++)
      life.person([DOCK + 141, 0.42, MOORING - 6 + k * 1.6], [DOCK + 100, 0, MOORING - 30], {
        pose: "cheer",
      });
  return () => {
    boat.visible = !!times.cedar;
    if (!boat.visible) return;
    const t = Math.max(0, shared.uTime.value - times.cedar - 1),
      out = 1 - Math.exp(-t * 0.16),
      away = Math.max(0, t - 2) ** 1.6 * 0.9;
    if (away > 900) {
      boat.visible = false;
      return;
    }
    const z = MOORING - away;
    boat.position.set(river(z) + 130 - 88 * out, -3.2 + Math.sin(shared.uTime.value * 1.1) * 0.05, z);
    boat.rotation.y = Math.PI / 2;
    boat.scale.setScalar(1.15);
  };
}

// ---- the yard north of the road of rams: children on mats, and the House of Life behind them if there is one
function schoolYard(look, g, life, r) {
  const b = new Builder(),
    X = -34,
    Z = -56;
  b.use("mud", MUD)
    .box(X, 0, Z - 25, 44, 3, 1)
    .box(X - 22, 0, Z, 1, 2.4, 50)
    .box(X + 22, 0, Z, 1, 2.4, 50);
  for (const s of [-1, 1]) b.box(X + s * 13.5, 0, Z + 25, 17, 2.4, 1);
  if (look.books) {
    b.use("stone", "#f0e2c4")
      .box(X, 0, Z - 16, 30, 7, 13)
      .box(X, 7, Z - 16, 31.4, 0.8, 14.4, { under: true });
    b.use("paving", "#e9dcc0").box(X, 0, Z - 6.5, 30, 0.4, 7);
    for (let k = 0; k < 6; k++)
      b.use("column", "#ffffff").add(tube(0.55, 0.66, 5.6, 12), X - 12.5 + k * 5, 0.4, Z - 4.4);
    b.use("stone", "#f0e2c4").box(X, 6, Z - 6.4, 30, 1, 6, { under: true });
    b.use("walls", "#ffffff");
    for (const s of [-1, 1]) b.box(X + s * 8.6, 0.6, Z - 9.4, 10, 5, 0.2, { fit: 0.47 });
    b.use("plain", "#241810").box(X, 0.4, Z - 9.42, 3, 4.4, 0.16);
  }
  b.use("plain", WOOD);
  for (const x of [-15, -5, 5, 15]) for (const z of [2, 11]) b.add(tube(0.09, 0.12, 3.4, 6), X + x, 0, Z + z);
  b.use("cloth", "#cdb27c").at(
    X,
    3.5,
    Z + 6.5,
    0,
    () => b.box(0, 0, 0, 33, 0.07, 11, { low: 1, under: true }),
    0.08,
  );
  for (let k = 0; k < 60; k++) {
    const x = X - 16 + (k % 12) * 2.9,
      z = Z + 2.5 + Math.floor(k / 12) * 2.3;
    b.use("plain", "#b99a62").box(x, 0, z, 1.5, 0.05, 1.3, { low: 1 });
    if (r() < 0.86)
      life.person([x, 0.06, z], [X, 0, Z - 40], {
        pose: r() < 0.75 ? "sit" : "work",
        size: r.between(0.56, 0.7),
        woman: r() < 0.35,
      });
  }
  b.meshes(g);
  for (const x of [-9, 3])
    life.person([X + x, 0, Z - 1.4], [X + x, 0, Z + 9], { pose: "stand", woman: false, robe: true });
  if (!look.books) return;
  for (let k = 0; k < 8; k++)
    life.person([X - 11 + k * 3.2, 0.4, Z - 6 + r()], [X - 11 + k * 3.2 + r() * 4, 0.4, Z - 5], {
      pose: k % 3 ? "stand" : "carry",
      woman: false,
      priest: k % 2 === 0,
    });
  for (const x of [-12, 12]) life.lamp(X + x, 3, Z - 4, 3);
}

export function square(look, times, life) {
  const g = new THREE.Group(),
    r = chance(417);
  granary(look, times, g, life, r);
  gate(times, g, life, r);
  governor(look, times, life, r);
  schoolYard(look, g, life, r);
  soldiersGround(look.tents, g, life, r);
  const tick = mooring(times, g, life);
  // whoever has come out to talk to you
  for (const id in times.met) {
    const s = SPOTS[id];
    if (s.from)
      life.person(s.from, s.stand, {
        loop: 2,
        speed: 2.6,
        phase: times.met[id],
        woman: !!s.woman,
        priest: s.priest,
        cloth: s.cloth,
        size: 1.02,
        robe: true,
      });
  }
  return { group: g, tick };
}
