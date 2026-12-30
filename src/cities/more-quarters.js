// Nine more trades for the guild quarters of Thebes: what lies about in their workshops, and the great work in the middle
// of the quarter. Everything here is drawn the way quarters.js explains, seen from the middle of the quarter.
import * as THREE from "three";
import { ball, lathe, statue, tube } from "./tools.js";

const LIME = "#f2e7d0";
const WOOD = "#6d4a2c";
const CLAY = "#a8623c";
const STONE = "#eadabb";
const LEAVES = ["#5b7a30", "#4a6a28", "#6f8c3a", "#7d9140"];

export const MORE_COLOURS = {
  builders: ["#d8c39a", "#b98a55", "#efe4cb"],
  woodcutters: ["#6f8c3a", "#a5713f", "#d9b27c"],
  soldiers: ["#a8342a", "#efe4cb", "#c98f3a"],
  merchants: ["#3f6d86", "#c98f3a", "#b5523a"],
  keepers: ["#23201f", "#c9a24a", "#efe4cb"],
  physicians: ["#6f8c3a", "#f3ecd8", "#b5342f"],
  canalmen: ["#2f7f8c", "#cdb27c", "#4f8a55"],
  papyrusmakers: ["#8fa552", "#f1e6c2", "#d8c06a"],
  miners: ["#c9822f", "#8a6f5a", "#e0b04a"],
};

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
const basket = () =>
  lathe(
    [
      [0.4, 0],
      [0.62, 0.5],
      [0.56, 0.5],
    ],
    10,
  );

function heap(b, r, colours, x, z, wide, count) {
  for (let k = 0; k < count; k++) {
    const angle = r() * 6.28;
    const out = Math.sqrt(r()) * wide;
    b.use("plain", r.pick(colours)).add(
      ball(6, 4),
      x + Math.cos(angle) * out,
      (1 - out / wide) * wide * 0.5,
      z + Math.sin(angle) * out,
      { s: [r.between(0.4, 0.9), r.between(0.3, 0.6), r.between(0.4, 0.9)] },
    );
  }
}
const awning = (b, colour, x, z, wide, deep, high) => {
  b.use("plain", WOOD);
  for (const across of [-1, 1]) {
    for (const along of [-1, 1]) {
      b.add(tube(0.09, 0.12, high, 6), x + (across * wide) / 2, 0, z + (along * deep) / 2);
    }
  }
  b.use("cloth", colour).box(x, high, z, wide + 1, 0.07, deep + 1, { low: 1, under: true });
};
const coffin = (b, x, y, z, turn, colour, upright) =>
  b.at(x, y, z, turn, () => {
    const lie = (width, height, along) =>
      upright
        ? b.box(0, along, 0, width, height, 0.7, { low: 1 })
        : b.box(0, 0, along, width, 0.7, height, { low: 1 });
    b.use("plain", colour);
    lie(0.95, 1.7, 0);
    b.use("plain", "#e8d9ab");
    lie(0.7, 0.5, upright ? 1.7 : 1.1);
  });
const shaduf = (b, x, z, turn) =>
  b.at(x, 0, z, turn, () => {
    b.use("plain", WOOD);
    for (const side of [-1, 1]) b.add(tube(0.12, 0.16, 3, 6), 0, 0, side * 0.6);
    b.box(0, 2.8, 0, 0.2, 0.2, 1.6, { under: true });
    b.at(0, 2.95, 0, 0, () => b.box(1.2, 0, 0, 7.4, 0.14, 0.14, { under: true }), 0, 0.22);
    b.use("mud", "#a5825a").add(ball(8, 6), -2.3, 2.1, 0, { s: 0.6 });
    b.use("plain", "#cbb184")
      .add(tube(0.03, 0.03, 3, 4), 4.6, 0.8, 0)
      .use("plain", CLAY)
      .add(jar(), 4.6, 0, 0);
  });

const logs = (b, r, x, z, rows, long) => {
  for (let row = 0; row < rows; row++) {
    for (let k = 0; k < rows - row; k++) {
      b.use("plain", r.pick(["#7a5230", "#8a6038", "#6d4a2c"])).add(
        tube(0.42, 0.42, long, 7),
        x + long / 2,
        0.42 + row * 0.74,
        z + (k + row / 2) * 0.88,
        { rz: Math.PI / 2 },
      );
    }
  }
};
const acacia = (b, r, x, z, high) => {
  b.use("plain", WOOD).add(tube(0.16, 0.34, high, 6), x, 0, z);
  b.use("plain", r.pick(LEAVES));
  for (let k = 0; k < 7; k++) {
    b.add(ball(6, 4), x + r.between(-1.7, 1.7), high + r.between(-0.3, 0.5), z + r.between(-1.7, 1.7), {
      s: [r.between(1.1, 1.8), r.between(0.4, 0.7), r.between(1.1, 1.8)],
    });
  }
};

// ---- what lies in the three kinds of workshop yard
export const MORE_SHOPS = {
  builders(b, r, kind, stand) {
    if (kind === 0) {
      for (let k = 0; k < 9; k++) {
        b.use("stone", STONE).box(-5.6 + (k % 4) * 2.7, Math.floor(k / 4) * 1.1, 5.6, 2.4, 1.05, 1.7);
      }
    } else if (kind === 1) {
      for (let k = 0; k < 60; k++) {
        b.use("mud", r.pick(["#b8895c", "#a97c50"])).box(
          -6.6 + (k % 12) * 1.15,
          0,
          3.8 + Math.floor(k / 12) * 1.05,
          0.9,
          0.35,
          0.5,
        );
      }
    } else {
      b.use("plain", WOOD).box(-4, 0.3, 6, 5, 0.4, 0.4).box(-4, 0.3, 7.6, 5, 0.4, 0.4);
      for (let k = 0; k < 5; k++) b.box(-6 + k, 0.5, 6.8, 0.3, 0.2, 2.2);
      b.use("stone", STONE).box(-4, 0.7, 6.8, 2.8, 1.6, 1.8);
      stand(12, 1, 7, 4, 9, (x, z) =>
        b
          .use("plain", "#c9ab74")
          .add(new THREE.TorusGeometry(0.5, 0.14, 5, 12), x, 0.16, z, { rx: Math.PI / 2 }),
      );
    }
  },
  woodcutters(b, r, kind, stand) {
    if (kind === 0) {
      logs(b, r, -7, 4.6, 4, 6);
      logs(b, r, 1, 4.6, 3, 5.4);
    } else if (kind === 1) {
      // young trees in pots, and a rack of axes
      stand(18, 0, 0, 0, 0, (x, z, k) => {
        const [across, along] = [-6.4 + (k % 9) * 1.6, 4.8 + Math.floor(k / 9) * 2.6];
        b.use("plain", CLAY).add(jar(), across, 0, along, { s: 0.6 });
        b.use("plain", LEAVES[k % 4]).add(ball(6, 4), across, 1.1, along, { s: [0.45, 0.6, 0.45] });
      });
    } else {
      b.use("plain", WOOD).box(0, 1.5, 6, 13, 0.16, 0.16, { under: true });
      for (const x of [-6, 0, 6]) b.add(tube(0.09, 0.11, 1.6, 6), x, 0, 6);
      for (let k = 0; k < 11; k++) {
        b.use("plain", "#a5713f").box(-5.6 + k * 1.1, 0.35, 5.8, 0.1, 1.5, 0.1);
        b.use("gold", "#c98a5a").box(-5.45 + k * 1.1, 1.5, 5.8, 0.42, 0.3, 0.08);
      }
    }
  },
  soldiers(b, r, kind) {
    if (kind === 0) {
      for (let k = 0; k < 14; k++) {
        const x = -6.6 + k;
        b.use("plain", "#6b4526").add(tube(0.025, 0.025, 2.4, 4), x, 0, 3.6, { rx: 0.12 });
        b.use("plain", "#b06a3a").add(tube(0.002, 0.07, 0.3, 4), x, 2.35, 3.88, { rx: 0.12 });
      }
      b.use("plain", WOOD).box(0, 1.5, 3.8, 14.6, 0.1, 0.1);
    } else if (kind === 1) {
      for (let k = 0; k < 10; k++) {
        const x = -6 + (k % 5) * 3;
        const z = 4.4 + Math.floor(k / 5) * 3;
        b.use("cloth", k % 3 ? "#eadcc0" : "#8a5a38").at(
          x,
          0.05,
          z,
          0,
          () => b.box(0, 0, 0, 1, 1.5, 0.12, { low: 1, top: [0.8, 0.1] }),
          -0.3,
        );
        b.use("plain", "#3a2a20").add(ball(6, 4), x + 0.2, 0.7, z + 0.02, { s: [0.2, 0.24, 0.1] });
      }
    } else {
      for (const x of [-5, 0, 5]) {
        b.use("plain", WOOD).add(tube(0.12, 0.14, 2.6, 6), x, 0, 8.6);
        b.use("plain", "#c9ab74").add(tube(0.9, 0.9, 0.3, 16), x, 1.9, 8.6, { rx: Math.PI / 2 });
        b.use("plain", "#a8342a").add(tube(0.35, 0.35, 0.34, 12), x, 1.9, 8.56, { rx: Math.PI / 2 });
      }
    }
  },
  merchants(b, r, kind, stand) {
    if (kind === 0) {
      stand(40, 0, 0, 0, 0, (x, z, k) =>
        b
          .use("plain", r.pick([CLAY, "#b87a4c", "#5b7f8c"]))
          .add(jar(), -7 + (k % 10) * 1.5, 0, 3.8 + Math.floor(k / 10) * 1.3),
      );
    } else if (kind === 1) {
      const colours = ["#b5342f", "#2f6f96", "#e0a83a", "#efe4cb", "#7b3f5c"];
      for (let k = 0; k < 45; k++) {
        b.use("cloth", colours[k % 5]).box(-6 + (k % 9) * 1.5, Math.floor(k / 9) * 0.32, 5, 1.3, 0.3, 2.2, {
          low: 0.9,
        });
      }
    } else {
      b.use("plain", "#f1e8d2");
      for (let k = 0; k < 9; k++)
        b.add(new THREE.TorusGeometry(0.9, 0.09, 5, 10, 2), -5.5 + k * 0.6, 0.2, 5, { ry: 0.3 });
      stand(14, 0, 7, 4, 9, (x, z, k) =>
        b
          .use("plain", k % 2 ? "#b98d52" : "#a67c44")
          .add(basket(), x, 0, z)
          .use("plain", r.pick(["#c98f3a", "#6d8a3a", "#7b3f5c", "#2b2420"]))
          .add(ball(8, 5), x, 0.48, z, { s: [0.52, 0.25, 0.52] }),
      );
    }
  },
  keepers(b, r, kind) {
    if (kind === 0) {
      ["#c9a24a", "#efe4cb", "#2f6f96", "#c9a24a", "#b5523a"].forEach((colour, k) =>
        coffin(b, -6 + k * 3, 0, 4.4, 0, colour, true),
      );
    } else if (kind === 1) {
      for (const x of [-5, 0, 5]) {
        b.use("stone", STONE).box(x, 0, 6, 2, 0.8, 4.2);
        b.use("cloth", LIME).add(ball(10, 6), x, 1, 6, { s: [0.42, 0.34, 1.7] });
      }
    } else {
      for (let k = 0; k < 24; k++) {
        b.use("plain", "#ede2c4").add(
          lathe(
            [
              [0.2, 0],
              [0.32, 0.5],
              [0.24, 0.8],
            ],
            9,
          ),
          -6 + (k % 8) * 1.7,
          0,
          4.4 + Math.floor(k / 8) * 1.7,
        );
        b.use("plain", r.pick(["#23201f", "#c9a24a", "#b5523a", "#7d5a38"])).add(
          ball(7, 5),
          -6 + (k % 8) * 1.7,
          0.95,
          4.4 + Math.floor(k / 8) * 1.7,
          { s: [0.2, 0.24, 0.22] },
        );
      }
    }
  },
  physicians(b, r, kind, stand) {
    if (kind === 0) {
      for (const z of [4.4, 6.6, 8.8]) {
        b.use("mud", "#7a5a3a").box(0, 0, z, 14.4, 0.3, 1.4);
        for (let k = 0; k < 26; k++)
          b.use("plain", r.pick([...LEAVES, "#8d7bb0", "#d9b04a"])).add(
            ball(5, 4),
            -6.8 + k * 0.54,
            0.5,
            z + r.between(-0.4, 0.4),
            { s: r.between(0.2, 0.42) },
          );
      }
    } else if (kind === 1) {
      for (let k = 0; k < 6; k++)
        b.use("cloth", LIME).box(-5 + (k % 3) * 5, 0, 5 + Math.floor(k / 3) * 3.4, 1.4, 0.35, 2.8);
    } else {
      b.use("plain", "#8b6a48").box(0, 0, 4.4, 13, 1.1, 1).box(0, 1.7, 4, 13, 0.1, 0.6);
      stand(26, 0, 0, 0, 0, (x, z, k) =>
        b
          .use("plain", r.pick([CLAY, "#5b7f8c", "#efe4cb"]))
          .add(jar(), -6 + (k % 13), k < 13 ? 1.1 : 1.8, k < 13 ? 4.4 : 4, { s: 0.5 }),
      );
    }
  },
  canalmen(b, r, kind) {
    if (kind === 0) {
      b.use("mud", "#2f6f7c").box(0, 0, 7, 15, 0.12, 3.6);
      for (const x of [-4.6, 3]) shaduf(b, x, 4.6, Math.PI / 2 + Math.PI);
    } else if (kind === 1) {
      for (let k = 0; k < 16; k++)
        b.use("plain", k % 2 ? "#b98d52" : "#a67c44").add(
          basket(),
          -6.4 + (k % 8) * 1.8,
          0,
          4.6 + Math.floor(k / 8) * 2,
        );
    } else {
      b.use("plain", WOOD);
      for (let k = 0; k < 13; k++) {
        b.add(tube(0.05, 0.05, 1.7, 5), -6 + k, 0, 4, { rx: 0.15 }).box(-6 + k, 0, 4.1, 0.4, 0.12, 0.7);
      }
      b.use("plain", "#8b5e36").box(0, 0, 7.4, 6, 2.4, 0.35);
    }
  },
  papyrusmakers(b, r, kind) {
    if (kind === 0) {
      for (let k = 0; k < 60; k++)
        b.use("plain", r.pick(LEAVES)).at(
          -6.6 + (k % 15) * 0.95,
          0.1 + Math.floor(k / 30) * 0.3,
          6,
          r() * 0.1,
          () => b.box(0, 0, 0, 0.3, 0.28, 5),
        );
    } else if (kind === 1) {
      for (const x of [-5, 0, 5]) {
        b.use("plain", "#8b6a48")
          .box(x, 0, 6, 3.6, 0.9, 3)
          .use("cloth", "#e3d79c")
          .box(x, 0.9, 6, 3, 0.06, 2.4)
          .use("stone", STONE)
          .box(x + 1, 0.96, 5.4, 0.8, 0.5, 0.8);
      }
    } else {
      for (const z of [4.4, 7, 9.4]) {
        b.use("plain", WOOD).box(0, 0.6, z, 14.6, 0.08, 0.08, { under: true });
        for (let k = 0; k < 7; k++)
          b.use("cloth", r.pick(["#f1e6c2", "#e8d9ab", "#dfe0a6"])).at(
            -6.2 + k * 2.05,
            0.2,
            z,
            0,
            () => b.box(0, 0, 0, 1.7, 1.6, 0.05, { low: 1 }),
            -0.5,
          );
      }
    }
  },
  miners(b, r, kind, stand) {
    if (kind === 0) {
      heap(b, r, ["#8a6f5a", "#a08468", "#b98d52", "#6b5a4c"], -3.6, 6, 3, 46);
      stand(8, 1.5, 7, 4, 8, (x, z) =>
        b
          .use("plain", "#b98d52")
          .add(basket(), x, 0, z)
          .use("plain", "#8a6f5a")
          .add(ball(7, 5), x, 0.5, z, { s: [0.5, 0.3, 0.5] }),
      );
    } else if (kind === 1) {
      for (let k = 0; k < 8; k++)
        b.use("granite", "#9c8b7a").at(
          -6 + (k % 4) * 4,
          0.3,
          4.6 + Math.floor(k / 4) * 3,
          0.2,
          () => b.box(0, 0, 0, 1.8, 0.35, 0.9),
          0,
          0.12,
        );
    } else {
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
          -4,
          0,
          5.4,
        )
        .use("gold", "#ff9a3a")
        .add(ball(8, 6), -4, 1.35, 5.4, { s: [0.55, 0.25, 0.55] });
      b.use("gold", "#ffffff");
      for (let k = 0; k < 14; k++) b.box(1 + (k % 5) * 1.1, Math.floor(k / 5) * 0.3, 6, 0.95, 0.28, 0.5);
    }
  },
};

// ---- the great work, before and after the pharaoh has ordered it
export const MORE_GREAT = {
  builders(b, r, life, P, done) {
    const high = done ? 21 : 13;
    for (const side of [-1, 1]) {
      const top = done ? [13, 4.4] : [14.6, 5.6];
      b.use("walls", "#ffffff").box(side * 13, 0, 16, 17, high, 7, { top, fit: 0.47 });
      if (done) {
        b.use("stone", STONE).box(side * 13, high, 16, 14.4, 0.9, 5.6, { under: true });
        b.use("plain", WOOD).add(tube(0.2, 0.3, 27, 7), side * 8, 0, 11.4);
        b.use("cloth", side > 0 ? "#b5342f" : "#2f6f96").box(side * 8 + 1.4, 20, 11.4, 2.6, 6, 0.06, {
          low: 1,
        });
      } else {
        for (let k = 0; k < 9; k++) {
          b.use("stone", STONE).box(
            side * 13 - 6 + (k % 5) * 2.8,
            high + Math.floor(k / 5) * 1.3,
            16,
            2.4,
            1.25,
            4.4,
          );
        }
      }
    }
    b.use("stone", STONE).box(0, done ? 11 : 7, 16, 10, 2.2, 6, { under: true });
    if (done) {
      for (let k = 0; k < 80; k++) {
        life.person(P(r.between(-26, 26), 0, r.between(-16, 4)), P(0, 0, 16), {
          pose: r() < 0.6 ? "cheer" : "stand",
        });
      }
      return;
    }
    // the ramp of earth that the blocks are pulled up
    b.use("mud", "#b08d63").quad(
      [-31, 0, -8],
      [-23, 0, -8],
      [-17, high, 13],
      [-22, high, 13],
      [
        [0, 0],
        [1, 0],
        [1, 3],
        [0, 3],
      ],
    );
    b.box(-19.6, 0, 16, 5, high, 6);
    for (let k = 0; k < 40; k++) {
      const way = r();
      life.person(P(-27 + way * 7.6 + r.between(-1.6, 1.6), way * high, -8 + way * 21), P(-20, high, 13), {
        pose: "pull",
        still: true,
        woman: false,
      });
    }
    for (const side of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        life.person(P(side * 13 - 6 + k, high, 13.6 + r() * 1.2), P(side * 13, high, 16), {
          pose: k % 3 ? "work" : "carry",
          still: true,
          woman: false,
        });
      }
    }
    for (let k = 0; k < 10; k++) {
      b.use("stone", STONE).at(8 + (k % 5) * 5, 0, k > 4 ? 0 : -7, r() * 0.3, () =>
        b.box(0, 0, 0, 3.2, 1.7, 2.2),
      );
      life.person(P(8 + (k % 5) * 5, 0, k > 4 ? -1.8 : -8.8), P(8 + (k % 5) * 5, 0, 4), {
        pose: "work",
        woman: false,
      });
    }
  },

  woodcutters(b, r, life, P, done) {
    for (const [x, z] of [
      [-27, -4],
      [-27, 10],
      [-27, 24],
      [21, -4],
      [21, 10],
      [21, 24],
    ]) {
      logs(b, r, x, z, 5, 7);
    }
    // the ground in the middle, with stumps to split wood on, or with the trees that nobody may cut
    b.use("mud", done ? "#8b7a45" : "#b98d5c").box(0, 0, 11, 24, 0.12, 36);
    for (let k = 0; k < 15; k++) {
      const x = -9 + (k % 3) * 9;
      const z = -3 + Math.floor(k / 3) * 7;
      if (done) {
        acacia(b, r, x + r.between(-1, 1), z + r.between(-1, 1), r.between(4.4, 6.4));
        if (k % 2) {
          for (const side of [-1, 1]) {
            life.person(P(x + 2.4, 0.12, z + side * 1.3), P(x + 2.4, 0, z), { pose: "sit" });
          }
        }
      } else {
        b.use("plain", "#7a5230").add(tube(0.8, 0.9, 0.8, 9), x, 0.1, z);
        life.person(P(x + 1.9, 0.12, z), P(x, 0, z), { pose: "work", woman: false });
      }
    }
    for (let k = 0; k < 26; k++) {
      const side = k % 2 ? 1 : -1;
      life.person(P(side * r.between(13, 17), 0, r.between(-10, 32)), P(side * 24, 0, r.between(-4, 28)), {
        pose: k % 3 ? "carry" : "stand",
        woman: false,
      });
    }
  },

  soldiers(b, r, life, P, done) {
    b.use("mud", "#d0b083").box(0, 0, 11, 64, 0.12, 46);
    const linen = done ? "#a8342a" : "#efe4cb";
    for (let block = 0; block < 4; block++) {
      const middle = -24 + block * 16;
      for (let k = 0; k < 48; k++) {
        const x = middle - 5 + (k % 6) * 2;
        const z = 2 + Math.floor(k / 6) * 2.4;
        life.person(P(x, 0.12, z), P(x, 0.12, -40), {
          pose: "guard",
          woman: false,
          size: 1,
          cloth: block % 2 ? "#efe4cb" : linen,
        });
      }
      b.use("plain", WOOD)
        .add(tube(0.06, 0.08, 6.4, 6), middle, 0, -1)
        .use("cloth", MORE_COLOURS.soldiers[block % 3])
        .box(middle + 0.8, 4.4, -1, 1.5, 1.8, 0.05, { low: 1 });
      if (done) b.use("gold", "#ffffff").add(ball(10, 7), middle, 6.7, -1, { s: 0.42 });
    }
    for (let k = 0; k < 12; k++) {
      life.person(P(-22 + k * 4, 0.12, 30 + (k % 2) * 2.4), P(-20 + k * 4, 0.12, 30), {
        pose: k % 2 ? "guard" : "work",
        woman: false,
      });
    }
    for (let k = 0; k < 24; k++) {
      life.person(P(-32 + k * 0.5, 0.12, -8), P(32, 0.12, -8), {
        pose: "march",
        speed: 1.5,
        phase: 0.1,
        loop: 1,
        woman: false,
        cloth: linen,
      });
    }
    if (done) {
      for (let k = 0; k < 70; k++) {
        life.person(P(r.between(-30, 30), 0, r.between(-17, -11)), P(0, 0, 10), {
          pose: k % 3 ? "cheer" : "stand",
        });
      }
    }
  },

  merchants(b, r, life, P, done) {
    const colours = ["#b5342f", "#e0a83a", "#2f6f96", "#efe4cb"];
    for (let k = 0; k < 8; k++) {
      const x = -26 + (k % 4) * 17;
      const z = 4 + Math.floor(k / 4) * 20;
      awning(b, colours[k % 4], x, z, 9, 7, 3.4);
      for (let i = 0; i < 18; i++) {
        b.use("plain", r.pick([CLAY, "#b87a4c", "#5b7f8c", "#c98f3a"])).add(
          i % 3 ? jar() : basket(),
          x - 3.6 + (i % 6) * 1.4,
          0,
          z - 2 + Math.floor(i / 6) * 1.5,
        );
      }
      for (let i = 0; i < 7; i++) {
        life.person(P(x + r.between(-4, 4), 0, z - 5 - r() * 1.6), P(x, 0, z), {
          pose: i % 3 ? "stand" : "carry",
          still: true,
        });
      }
    }
    for (let k = 0; k < (done ? 22 : 10); k++) {
      life.beast("donkey", P(-3 + (k % 2) * 3, 0, 40), P(-3 + (k % 2) * 3, 0, -78), {
        load: true,
        speed: 1.1,
        loop: 1,
        phase: k / (done ? 22 : 10),
      });
    }
    if (done) {
      // what came home: cedar, tusks and a great deal of gold
      for (let k = 0; k < 15; k++) {
        b.use("plain", r.pick(["#9b5f3a", "#8b5e36"])).add(
          tube(0.5, 0.55, 16, 8),
          24,
          0.6 + Math.floor(k / 5) * 1,
          -9 + (k % 5) * 1.15,
          { rz: Math.PI / 2 },
        );
      }
      b.use("plain", "#f1e8d2");
      for (let k = 0; k < 14; k++)
        b.add(new THREE.TorusGeometry(1.5, 0.15, 6, 12, 2), -30 + k * 0.7, 0.3, -9);
      b.use("gold", "#ffffff");
      for (let k = 0; k < 30; k++)
        b.add(
          tube(0.5, 0.5, 0.18, 12),
          -14 + (k % 6) * 1.1,
          0.1 + Math.floor(k / 12) * 0.2,
          -10 + Math.floor((k % 12) / 6) * 1.2,
        );
      for (let k = 0; k < 50; k++)
        life.person(P(r.between(-28, 28), 0, r.between(-18, -13)), P(0, 0, -6), {
          pose: k % 3 ? "stand" : "cheer",
        });
    }
  },

  keepers(b, r, life, P, done) {
    // the white tent where the dead are made ready, and the coffins that wait
    for (const x of [-20, 20]) {
      awning(b, LIME, x, 12, 20, 22, 4.6);
      b.use("cloth", LIME).box(x, 0, 23, 20, 4.4, 0.1, { low: 1 });
      for (let k = 0; k < 8; k++) {
        const place = [x - 6 + (k % 4) * 4, 5 + Math.floor(k / 4) * 9];
        b.use("stone", STONE).box(place[0], 0, place[1], 1.8, 0.9, 4);
        b.use("cloth", "#f6efdf").add(ball(10, 6), place[0], 1.15, place[1], { s: [0.44, 0.36, 1.75] });
        for (const side of [-1, 1]) {
          life.person(P(place[0] + side * 1.6, 0, place[1]), P(place[0], 0, place[1]), {
            pose: "work",
            priest: true,
            woman: false,
          });
        }
      }
    }
    for (let k = 0; k < 13; k++)
      coffin(b, -9 + k * 1.5, 0, 34, 0, ["#c9a24a", "#efe4cb", "#2f6f96", "#b5523a"][k % 4], true);
    b.use("plain", "#f4efe2");
    for (let k = 0; k < 40; k++)
      b.add(ball(7, 5), r.between(-5, 5), 0.1, r.between(22, 30), {
        s: [r.between(0.8, 2), r.between(0.4, 1.1), r.between(0.8, 2)],
      });
    if (done) {
      b.use("stone", STONE).box(0, 0, 9, 7, 1.6, 11);
      b.use("gold", "#ffffff")
        .box(0, 1.6, 9, 2.6, 1.7, 6)
        .add(ball(12, 8), 0, 3.4, 7, { s: [1.1, 0.6, 1.1] });
      for (const side of [-1, 1]) {
        for (const z of [4.6, 13.4]) b.add(tube(0.18, 0.22, 7, 8), side * 2.9, 1.6, z);
      }
      b.box(0, 8.6, 9, 7.4, 0.5, 10.4, { under: true });
      for (let k = 0; k < 40; k++) {
        const side = k % 2 ? 1 : -1;
        life.person(P(side * (4.6 + r() * 2.4), 0, 2 + r() * 14), P(0, 0, 9), {
          pose: k % 4 ? "stand" : "cheer",
          priest: k % 3 === 0,
        });
      }
      for (const side of [-1, 1])
        life.smoke(...P(side * 4.4, 1, 3), { size: 0.55, count: 12, dark: 0.05, up: 0.9 });
    }
  },

  physicians(b, r, life, P, done) {
    b.use("paving", "#e9dcc0").box(0, 0, 14, 60, 0.3, 40);
    for (let bed = 0; bed < 10; bed++) {
      const x = -25 + (bed % 5) * 12.5;
      const z = bed > 4 ? 28 : 2;
      b.use("mud", "#7a5a3a").box(x, 0.3, z, 9.4, 0.5, 7);
      for (let k = 0; k < 46; k++) {
        b.use("plain", r.pick(bed % 2 ? LEAVES : [...LEAVES, "#8d7bb0", "#d9b04a", "#c9574a"])).add(
          ball(5, 4),
          x + r.between(-4.2, 4.2),
          1,
          z + r.between(-3, 3),
          { s: r.between(0.35, 0.8) },
        );
      }
      for (let k = 0; k < 3; k++) life.person(P(x - 3 + k * 3, 0.3, z - 4.4), P(x, 0.3, z), { pose: "work" });
    }
    b.use("mud", "#2f6f96").box(0, 0.3, 15, 12, 0.16, 9).use("stone", STONE);
    for (const side of [-1, 1])
      b.box(side * 6.4, 0.3, 15, 0.8, 0.6, 10).box(0, 0.3, 15 + side * 4.9, 12, 0.6, 0.8);
    // people who have come to be looked at
    for (let k = 0; k < 40; k++) {
      const x = -27 + (k % 10) * 6;
      if (Math.abs(x) < 9) continue;
      life.person(P(x + r(), 0.35, 12 + Math.floor(k / 10) * 2.4), P(x, 0.35, 0), {
        pose: k % 4 === 1 ? "stand" : "sit",
        size: r() < 0.3 ? 0.64 : undefined,
      });
    }
    if (done) {
      b.use("granite", "#4c4a4e");
      for (const x of [-21, -14, 14, 21]) b.add(statue("lioness", 6.4), x, 0.3, 21.5, { ry: Math.PI });
      for (let k = 0; k < 40; k++)
        life.person(P(r.between(-24, 24), 0.35, r.between(-15, -5)), P(0, 0, 20), {
          pose: k % 3 ? "stand" : "cheer",
        });
    }
  },

  canalmen(b, r, life, P, done) {
    // the basin where they practise: a canal with a gate, and beams that lift the water
    b.use("mud", "#a77c52");
    for (const side of [-1, 1]) b.box(side * 7.5, 0, 12, 3, 1.8, 46);
    b.use("mud", done ? "#2f7480" : "#8a6a44").box(0, 0, 12, 12, done ? 1.3 : 0.1, 46);
    b.use("stone", STONE);
    for (const side of [-1, 1]) b.box(side * 7, 0, 10, 3.4, 5.2, 3);
    b.use("plain", WOOD)
      .box(0, done ? 3.4 : 0.1, 10, 11, 3.6, 0.5, { under: true })
      .box(0, 5.2, 10, 18, 0.5, 0.7, { under: true });
    for (let k = 0; k < 10; k++) {
      const side = k % 2 ? 1 : -1;
      const z = -6 + Math.floor(k / 2) * 9;
      shaduf(b, side * 11.5, z, side > 0 ? Math.PI : 0);
      life.person(P(side * 8.6, 1.8, z + 1), P(0, 0, z), { pose: "pull", still: true, woman: false });
      b.use("plain", LEAVES[k % 4]);
      for (let i = 0; i < 40; i++)
        b.add(ball(5, 4), side * r.between(18, 31), 0.3, z + r.between(-3.4, 3.4), {
          s: [r.between(0.4, 0.8), r.between(0.3, 0.6), r.between(0.4, 0.8)],
        });
    }
    if (done) {
      for (let k = 0; k < 60; k++) {
        const side = k % 2 ? 1 : -1;
        life.person(P(side * r.between(6.6, 8.4), 1.8, r.between(-10, 34)), P(0, 1, r.between(-10, 34)), {
          pose: k % 3 ? "cheer" : "stand",
        });
      }
    } else {
      for (let k = 0; k < 44; k++) {
        life.person(
          P(r.between(-5, 5), 0.1, r.between(-9, 34)),
          P(r.between(-5, 5), 0.1, r.between(-9, 34)),
          { pose: k % 3 ? "work" : "carry", woman: false },
        );
      }
    }
  },

  papyrusmakers(b, r, life, P, done) {
    for (const side of [-1, 1]) {
      b.use("mud", "#3b6a62").box(side * 22, 0, 13, 18, 0.25, 40);
      for (let k = 0; k < 170; k++) {
        const x = side * 22 + r.between(-8.4, 8.4);
        const z = 13 + r.between(-19, 19);
        const high = r.between(2.4, 4.6);
        b.use("plain", r.pick(LEAVES))
          .add(tube(0.05, 0.08, high, 4), x, 0.2, z)
          .add(ball(6, 4), x, high + 0.2, z, { s: [0.55, 0.4, 0.55] });
      }
      for (let k = 0; k < 16; k++)
        life.person(P(side * (12.4 + r() * 1.4), 0, -5 + k * 2.4), P(side * 22, 0, -5 + k * 2.4), {
          pose: k % 3 ? "work" : "carry",
          still: true,
        });
    }
    if (done) {
      // the longest roll that anybody has made, on a table of its own
      b.use("plain", "#8b6a48")
        .box(0, 0, 13, 4.6, 1, 44)
        .use("cloth", "#f1e6c2")
        .box(0, 1, 13, 4, 0.05, 43, { low: 1 });
      for (const z of [-8.6, 34.6]) b.add(tube(0.6, 0.6, 4.4, 12), 2.2, 1.6, z, { rz: Math.PI / 2 });
      b.use("plain", "#2b2420");
      for (let k = 0; k < 90; k++)
        b.box(r.between(-1.7, 1.7), 1.06, -6 + k * 0.44, r.between(0.4, 0.9), 0.02, 0.1);
      for (let k = 0; k < 60; k++)
        life.person(
          P((k % 2 ? 1 : -1) * r.between(3.2, 6), 0, -8 + (k / 60) * 42),
          P(0, 0, -8 + (k / 60) * 42),
          { pose: k % 3 ? "stand" : "cheer" },
        );
      return;
    }
    for (let k = 0; k < 24; k++) {
      const x = -5 + (k % 3) * 5;
      const z = -6 + Math.floor(k / 3) * 5;
      b.use("plain", WOOD)
        .box(x, 0.2, z, 4.2, 0.08, 0.08)
        .use("cloth", r.pick(["#f1e6c2", "#e8d9ab", "#dfe0a6"]))
        .at(x, 0.2, z, 0, () => b.box(0, 0, 0, 3.8, 2.6, 0.05, { low: 1 }), -0.7);
      life.person(P(x + 1, 0, z - 1.6), P(x, 0, z), { pose: "work" });
    }
  },

  miners(b, r, life, P, done) {
    // everything that the desert sends: rock, the stones that grind it, and the water that washes it
    for (const [x, z] of [
      [-24, 4],
      [-22, 26],
      [23, 28],
    ]) {
      heap(b, r, ["#8a6f5a", "#a08468", "#b98d52", "#6b5a4c", "#c9b08c"], x, z, 7.5, 130);
    }
    for (let k = 0; k < 24; k++) {
      const x = -8 + (k % 6) * 3.4;
      const z = 4 + Math.floor(k / 6) * 6;
      b.use("granite", "#9c8b7a").at(x, 0.3, z, 0.1, () => b.box(0, 0, 0, 1.9, 0.4, 1), 0, 0.12);
      life.person(P(x + 1.5, 0, z), P(x, 0, z), { pose: "work", woman: k % 3 === 0 });
    }
    b.use("mud", "#cfae80")
      .box(22, 0, 6, 12, 0.9, 14)
      .use("mud", "#4d7d84")
      .box(22, 0.9, 6, 10.6, 0.05, 12.6);
    for (let k = 0; k < 14; k++)
      life.person(P(22 + (k % 2 ? 7 : -7), 0, k * 0.9), P(22, 0, k * 0.9), { pose: "work" });
    for (let k = 0; k < 30; k++)
      life.person(P(r.between(-20, -14), 0, r.between(-12, 32)), P(r.between(-6, 10), 0, r.between(-2, 26)), {
        pose: "carry",
        woman: false,
      });
    if (done) {
      b.use("stone", STONE).box(0, 0, -7, 13, 1.4, 6).use("gold", "#ffffff");
      for (let k = 0; k < 70; k++) {
        const row = Math.floor(k / 14);
        b.box(-5 + (k % 7) * 1.65, 1.4 + row * 0.55, -8.2 + Math.floor((k % 14) / 7) * 2, 1.5, 0.5, 0.9);
      }
      for (let k = 0; k < 60; k++)
        life.person(P(r.between(-20, 20), 0, r.between(-19, -12)), P(0, 1, -7), {
          pose: k % 3 ? "stand" : "cheer",
        });
    }
  },
};
