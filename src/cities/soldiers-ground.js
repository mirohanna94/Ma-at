// The soldiers' camp in Thebes, on the open ground south of the granary, while any soldiers live there: tents, standards, fires,
// and the men between them. `tents` is how many there are, and it only shows roughly how big the camp is.
import { Builder, tube } from "./tools.js";

const LINEN = ["#efe4cb", "#e2cfa6", "#d9c39a"];
const WOOD = "#6d4a2c";
const CAMP = { x: -33, z: 107 };
const TENT = { wide: 4.6, deep: 6.4, tall: 3 };
const EACH_ROW = 4;
const CLOTH = [
  [0, 0],
  [2, 0],
  [2, 1.2],
  [0, 1.2],
];

function tent(b, x, z, cloth) {
  const w = TENT.wide / 2;
  const d = TENT.deep / 2;
  b.use("cloth", cloth);
  for (const s of [-1, 1]) {
    const [near, far] = [z - s * d, z + s * d]; // so that the outside of the cloth faces out
    b.quad([x + s * w, 0, far], [x + s * w, 0, near], [x, TENT.tall, near], [x, TENT.tall, far], CLOTH);
  }
  b.use("plain", WOOD);
  for (const s of [-1, 1]) {
    b.add(tube(0.06, 0.08, TENT.tall + 0.3, 5), x, 0, z + s * d);
  }
}

export function soldiersGround(tents, group, life, r) {
  if (!tents) {
    return;
  }
  const b = new Builder();
  for (let k = 0; k < tents; k++) {
    const x = CAMP.x - 11 + (k % EACH_ROW) * 7.4;
    const z = CAMP.z + (Math.floor(k / EACH_ROW) ? 11 : -11);
    tent(b, x + r.between(-0.5, 0.5), z, LINEN[k % LINEN.length]);
  }
  for (const [x, cloth] of [
    [-17, "#a8342a"],
    [17, "#2f6f96"],
  ]) {
    b.use("plain", WOOD).add(tube(0.07, 0.1, 6.4, 6), CAMP.x + x, 0, CAMP.z);
    b.use("cloth", cloth).box(CAMP.x + x, 4.2, CAMP.z + 0.9, 0.05, 1.9, 1.6, { low: 1 });
  }
  for (const x of [-7, 6]) {
    const fire = CAMP.x + x;
    b.use("plain", "#3a2a20").box(fire, 0, CAMP.z, 1.1, 0.25, 1.1);
    life.smoke(fire, 0.4, CAMP.z, { size: 0.4, count: 9, dark: 0.1, up: 0.8 });
    life.lamp(fire, 0.7, CAMP.z, 4);
    for (let k = 0; k < 7; k++) {
      const turn = (k / 7) * Math.PI * 2;
      const place = [fire + Math.cos(turn) * 2.6, 0, CAMP.z + Math.sin(turn) * 2.6];
      life.person(place, [fire, 0, CAMP.z], { pose: k % 3 ? "sit" : "stand", woman: false });
    }
  }
  for (let k = 0; k < tents * 2; k++) {
    const place = [CAMP.x + r.between(-14, 14), 0, CAMP.z + (k % 2 ? 1 : -1) * r.between(4.4, 6.6)];
    life.person(place, [place[0] + r.between(-5, 5), 0, CAMP.z], {
      pose: k % 3 ? "stand" : "work",
      woman: false,
    });
  }
  for (const z of [-5, 5]) {
    life.person([CAMP.x - 18, 0, CAMP.z + z], [CAMP.x - 40, 0, CAMP.z + z], { pose: "guard", woman: false });
  }
  b.meshes(group);
}
