// A small square between the houses of Thebes, where people live who belong to no guild: ovens, a well, a quarrel and a girl who
// draws. `home` is what the pharaoh has done here (src/events/thebes-street.js), and `times` is when each thing was first seen.
import * as THREE from "three";
import { Builder, ball, chance, lathe, tube } from "./tools.js";
import { HOMES } from "./land.js";

const MUD = "#dcc199",
  WOOD = "#6d4a2c",
  CLAY = "#a8623c",
  CRUST = "#b9803f";
const at = (x, y, z) => [HOMES.x + x, y, HOMES.z + z];

// The goose, as lines from one point to the next
const GOOSE = [
  [
    [0.02, 0.98],
    [0.2, 1.05],
    [0.3, 1.17],
    [0.44, 1.2],
    [0.55, 1.1],
    [0.55, 0.95],
    [0.47, 0.8],
    [0.48, 0.66],
    [0.6, 0.56],
    [0.85, 0.55],
    [1.2, 0.56],
    [1.55, 0.6],
    [1.85, 0.7],
    [2.05, 0.78],
    [1.9, 0.55],
    [1.65, 0.36],
    [1.35, 0.22],
    [1.0, 0.18],
    [0.7, 0.24],
    [0.47, 0.38],
    [0.35, 0.58],
    [0.34, 0.78],
    [0.4, 0.93],
    [0.32, 1.0],
    [0.2, 1.0],
    [0.02, 0.98],
  ],
  [
    [0.42, 1.09],
    [0.45, 1.09],
  ],
  [
    [0.8, 0.48],
    [1.0, 0.32],
    [1.35, 0.34],
    [1.75, 0.56],
  ],
  [
    [1.0, 0.47],
    [1.3, 0.44],
    [1.62, 0.55],
  ],
  [
    [0.98, 0.18],
    [0.95, -0.02],
    [0.8, -0.05],
  ],
  [
    [1.18, 0.19],
    [1.2, -0.02],
    [1.05, -0.05],
  ],
];
function goose(b, x, y, z, size, turn, colour, upright = false) {
  b.use("plain", colour);
  b.at(x, y, z, turn, () => {
    for (const line of GOOSE)
      for (let k = 1; k < line.length; k++) {
        const [x0, y0] = line[k - 1],
          [x1, y1] = line[k],
          long = Math.hypot(x1 - x0, y1 - y0) * size,
          a = Math.atan2(y1 - y0, x1 - x0),
          mx = ((x0 + x1) / 2 - 1) * size,
          my = ((y0 + y1) / 2) * size;
        upright
          ? b.at(mx, my, 0, 0, () => b.box(0, -0.025, 0, long + 0.04, 0.05, 0.03, { low: 1 }), 0, a)
          : b.at(mx, 0, -my, a, () => b.box(0, 0, 0, long + 0.03, 0.01, 0.045, { low: 1 }));
      }
  });
}
const jar = () =>
  lathe(
    [
      [0.12, 0],
      [0.32, 0.35],
      [0.28, 0.75],
      [0.12, 1],
      [0.17, 1.1],
    ],
    9,
  );
const loaf = () =>
  lathe(
    [
      [0.26, 0],
      [0.3, 0.07],
      [0.2, 0.16],
      [0, 0.2],
    ],
    10,
  );

function well(b, life, x, z, isNew) {
  b.use("mud", isNew ? "#efe2c6" : "#c9ab7e")
    .add(
      lathe(
        [
          [1.5, 0],
          [1.5, 0.75],
          [1.15, 0.75],
          [1.12, 0.1],
        ],
        18,
      ),
      x,
      0,
      z,
    )
    .use("plain", "#24343a")
    .add(tube(1.12, 1.12, 0.05, 18), x, 0.2, z);
  b.use("plain", WOOD);
  for (const s of [-1, 1]) b.add(tube(0.1, 0.13, 2.7, 6), x + 2.3, 0, z + s * 0.55);
  b.box(x + 2.3, 2.5, z, 0.16, 0.16, 1.4, { under: true });
  b.at(x + 2.3, 2.6, z, 0, () => b.box(-0.6, 0, 0, 6, 0.12, 0.12, { under: true }), 0, -0.2);
  b.use("mud", "#a5825a")
    .add(ball(9, 7), x + 4.7, 2.1, z, { s: 0.5 })
    .use("plain", "#cbb184")
    .add(tube(0.025, 0.025, 2.6, 4), x - 1.2, 0.9, z);
  for (let k = 0; k < 7; k++)
    b.use("plain", k % 2 ? CLAY : "#c08a5a").add(
      jar(),
      x - 2.4 + (k % 4) * 0.5,
      0,
      z + 1.9 + (k > 3 ? 0.55 : 0),
      { s: 0.8 },
    );
  life.person(at(x + 1.9, 0, z + 1), at(x, 0, z), { pose: "pull", still: true, woman: true });
}

export function neighbourhood(home, times, life) {
  const g = new THREE.Group(),
    b = new Builder(),
    r = chance(518),
    old = home.grown;
  g.position.set(HOMES.x, 0, HOMES.z);
  // a low wall here and there, washing, mats, and what people leave outside their doors
  b.use("mud", MUD)
    .box(-19, 0, 19, 12, 1.5, 0.45)
    .box(20, 0, -19, 13, 1.4, 0.45)
    .box(-24.5, 0, -4, 0.45, 1.5, 12);
  b.use("plain", WOOD);
  for (const x of [-22, -14]) b.add(tube(0.07, 0.09, 2.6, 5), x, 0, 14.5);
  b.add(tube(0.025, 0.025, 8, 4), -14, 2.45, 14.5, { rz: Math.PI / 2 });
  ["#f3ecdc", "#e9dcc0", "#9c5a3a", "#f3ecdc", "#5b7f8c"].forEach((c, k) =>
    b.use("cloth", c).box(-20.9 + k * 1.45, 1.1, 14.5, 1.1, 1.35, 0.04, { low: 0.95 }),
  );
  for (let k = 0; k < 34; k++) {
    const a = r() * 6.28,
      q = r.between(17, 23),
      x = Math.cos(a) * q * 1.12,
      z = Math.sin(a) * q * 0.92;
    b.use("plain", r.pick([CLAY, "#b87a4c", "#c69a66"]));
    k % 3
      ? b.add(jar(), x, 0, z, { s: r.between(0.6, 1) })
      : b.add(ball(7, 5), x, 0.25, z, { s: [0.55, 0.36, 0.45] });
  }
  for (const [x, z] of [
    [4, 12],
    [-8, 15],
    [17, 13],
  ])
    b.use("plain", r.pick(["#c9ab74", "#b9975e"])).box(x, 0.02, z, 2.6, 0.04, 1.7, { low: 1 });

  // the ovens and the grindstones
  b.use("mud", "#9a6f4c");
  for (const [x, z] of [
    [-17, -12],
    [-14, -13],
    [-11, -12.4],
  ]) {
    b.add(
      lathe(
        [
          [0.95, 0],
          [1, 0.5],
          [0.72, 1.15],
          [0.5, 1.3],
          [0.46, 1.25],
        ],
        14,
      ),
      x,
      0,
      z,
    );
    life.smoke(...at(x, 1.35, z), { size: 0.45, count: 9, dark: 0.4, up: 0.9 });
    life.smoke(...at(x, 0.9, z), { size: 0.35, count: 5, fire: 1 });
    life.lamp(...at(x, 1.4, z), 4);
  }
  b.use("plain", WOOD);
  for (const x of [-18.4, -9.4]) for (const z of [-9.6, -5.4]) b.add(tube(0.08, 0.1, 2.7, 5), x, 0, z);
  b.use("cloth", "#c8a76c").at(
    -13.9,
    2.9,
    -7.5,
    0,
    () => b.box(0, 0, 0, 10, 0.06, 5, { low: 1, under: true }),
    0.1,
  );
  b.use("plain", "#8a5f3a").box(-13.6, 0, -7, 6.4, 0.8, 1.2);
  const loaves = home.bread === "shared" ? 58 : 26;
  for (let k = 0; k < loaves; k++)
    b.use("plain", r.pick([CRUST, "#a87236", "#c8924e"])).add(
      loaf(),
      -16.4 + (k % 13) * 0.46,
      0.8 + Math.floor(k / 26) * 0.18,
      -7.3 + (Math.floor(k / 13) % 2) * 0.5,
      { s: 0.85 },
    );
  for (const x of [-20.5, -20.9]) {
    b.use("granite", "#9c8b7a").at(
      x,
      0.25,
      x === -20.5 ? -3 : -6,
      0.2,
      () => b.box(0, 0, 0, 0.9, 0.18, 0.55),
      0,
      0.15,
    );
    life.person(at(x + 0.95, 0, x === -20.5 ? -3 : -6), at(x, 0, x === -20.5 ? -3 : -6), {
      pose: "work",
      woman: true,
    });
  }
  life.person(at(-12.2, 0, -8.4), at(-9, 0, -4), { pose: "stand", woman: true, cloth: "#efe4cb" });
  life.person(at(-15.4, 0, -10.6), at(-15, 0, -13), { pose: "work", woman: true });
  if (home.bread === "shared")
    for (let k = 0; k < 40; k++)
      life.person(
        at(r.between(-20, 20), 0, r.between(14, 20)),
        at(-17 + (k % 10) * 0.95, 0, -4.4 + Math.floor(k / 10) * 1.2),
        {
          pose: k % 3 ? "walk" : "cheer",
          loop: 2,
          speed: r.between(2.6, 4),
          phase: times.loaves,
          size: k % 2 ? 0.62 : undefined,
        },
      );
  if (home.bread === "checked") {
    b.use("plain", WOOD)
      .add(tube(0.07, 0.09, 1.9, 5), -8, 0, -4)
      .box(-8, 1.85, -4, 2.2, 0.08, 0.08);
    for (const s of [-1, 1])
      b.use("plain", "#c69a66").add(ball(8, 6), -8 + s, 0.9, -4, { s: [0.42, 0.36, 0.42] });
    for (const s of [-1, 1])
      life.person(at(-8 + s * 1.5, 0, -3.2), at(-8, 0, -4), { pose: "work", woman: false, robe: true });
  }

  // the well, and the second one
  well(b, life, 0, 3, false);
  for (let k = 0; k < (home.well ? 3 : 9); k++)
    life.person(at(-2.2 - k * 0.85, 0, 3.4 + Math.sin(k) * 0.4), at(0, 0, 3), {
      pose: k % 2 ? "carry" : "stand",
      still: true,
      woman: true,
    });
  for (let k = 0; k < 5; k++)
    life.person(at(-1.8, 0, 2), at(r.pick([-22, 22]), 0, r.between(-14, 14)), { pose: "carry", woman: true });
  if (home.well) {
    well(b, life, 9.5, 15, true);
    for (let k = 0; k < 6; k++)
      life.person(at(7 - k * 0.8, 0, 16.2), at(9.5, 0, 15), {
        pose: k % 2 ? "cheer" : "carry",
        still: true,
        woman: k !== 2,
      });
  }

  // the quarrel about the donkey
  const over = home.fight,
    stand = (x, z, o) =>
      over
        ? life.person(at(x, 0, z), at(x * 2.4, 0, z < -6 ? -26 : 24), {
            loop: 3,
            speed: 1.3,
            phase: times.fight + 1,
            ...o,
          })
        : life.person(at(x, 0, z), at(13, 0, -7), { pose: "stand", ...o });
  if (!old && !home.quiet) {
    stand(12, -7, { pose: over ? "walk" : "cheer", woman: false, cloth: "#efe4cb" });
    stand(14.2, -7, { pose: over ? "walk" : "cheer", woman: false, cloth: "#c9a06a" });
    for (let k = 0; k < 17; k++) {
      const a = 0.3 + (k / 17) * 4.6;
      stand(13 + Math.cos(a) * (3.7 + r()), -7 + Math.sin(a) * (3.4 + r()), {
        woman: r() < 0.5,
        size: k % 5 === 1 ? 0.62 : undefined,
        pose: over ? "walk" : k % 6 === 2 ? "cheer" : "stand",
      });
    }
  }
  if (!over || over !== "back") life.beast("donkey", at(16.6, 0, -9.6), at(18, 0, -9), { still: true });
  b.use("mud", "#b8895c");
  for (let k = 0; k < 16; k++)
    b.box(19 + (k % 4) * 0.5, Math.floor(k / 8) * 0.2, -11 + Math.floor((k % 8) / 4) * 0.4, 0.44, 0.18, 0.3);

  // the girl and her drawings
  if (!old) {
    life.person(at(13.1, 0, 6.5), at(12.3, 0, 7.4), {
      pose: "work",
      woman: true,
      size: 0.66,
      cloth: "#efe4cb",
    });
    for (let k = 0; k < 5; k++)
      life.person(at(15.4 + (k % 3) * 0.8, 0, 8.6 + Math.floor(k / 3)), at(12, 0, 7.5), {
        pose: k % 2 ? "sit" : "stand",
        size: 0.6,
      });
  }
  if (home.child !== "home") {
    goose(b, 12.1, 0.02, 7.9, 0.85, -0.3, "#6b4c33");
    goose(b, 14.5, 0.02, 5.2, 0.7, -0.5, "#7a5a3e");
    if (home.goose) goose(b, 10.7, 0.02, 9.4, 1.05, -0.35, "#4f3625");
  }
  if (old && home.child && home.child !== "home") {
    b.use("mud", "#f4ead4").box(21, 0, 5, 0.5, 3.4, 11);
    b.at(20.7, 0, 5, -Math.PI / 2, () =>
      ["#2f6f96", "#b5342f", "#4f8a55", "#c98f3a"].forEach((c, k) =>
        goose(b, -3.7 + k * 2.6, 1.3 + (k % 2) * 0.4, 0, 1, 0, c, true),
      ),
    );
  }
  if (old) {
    life.person(at(3.6, 0, 15), at(-3, 0, 30), { pose: "stand", woman: true, cloth: "#f4eddc" });
    for (let k = 0; k < 16; k++)
      life.person(
        at(r.between(-18, 18), 0, r.between(-12, 16)),
        at(r.between(-18, 18), 0, r.between(-12, 16)),
        { size: k % 2 ? 0.62 : undefined, pose: k % 5 ? "walk" : "carry" },
      );
  }

  // everybody else: children running, an old man on a mat, goats
  for (let k = 0; k < 12; k++)
    life.person(at(r.between(-6, 20), 0, r.between(8, 18)), at(r.between(-20, 6), 0, r.between(10, 18)), {
      size: 0.6,
      speed: r.between(2, 3.2),
    });
  for (const [x, z] of [
    [4, 12],
    [4.8, 11.6],
    [-8, 15],
    [17, 13],
  ])
    life.person(at(x, 0.05, z), at(0, 0, 3), { pose: "sit" });
  for (let k = 0; k < 26; k++)
    life.person(at(r.pick([-24, 24]), 0, r.between(-16, 18)), at(r.between(-22, 22), 0, r.pick([-19, 19])), {
      pose: r() < 0.3 ? "carry" : "walk",
    });
  for (let k = 0; k < 7; k++)
    life.beast(
      "goat",
      at(r.between(-22, 0), 0, r.between(15, 18)),
      at(r.between(-22, 0), 0, r.between(15, 18)),
      { speed: 0.4 },
    );
  for (const [x, z] of [
    [-24, 16],
    [23, -16],
    [-23, -16],
    [23, 17],
  ])
    life.lamp(...at(x, 2.2, z), 3);
  b.meshes(g);
  return {
    group: g,
    trees: [
      { x: HOMES.x - 7, y: 0, z: HOMES.z + 9.5, kind: "tree", s: old ? 1 : 0.72 },
      { x: HOMES.x + 22, y: 0, z: HOMES.z + 0.5, kind: "palm", s: 0.8 },
      ...(old
        ? [
            { x: HOMES.x + 5, y: 0, z: HOMES.z + 17, kind: "palm", s: 0.7 },
            { x: HOMES.x - 20, y: 0, z: HOMES.z + 6, kind: "palm", s: 0.9 },
          ]
        : []),
    ],
  };
}
