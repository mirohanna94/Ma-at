// What grows at still water: papyrus with its round heads, rushes, and the leaves and flowers of the lily.
import { BufferGeometry, Color, Float32BufferAttribute } from "three";
import { TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";

// Collects triangles with a colour at each corner.
function sheet() {
  const places = [];
  const colours = [];
  const paint = (hex) => new Color(hex).toArray();
  const three = (a, b, c, ...hexes) => {
    places.push(...a, ...b, ...c);
    [0, 1, 2].forEach((i) => colours.push(...paint(hexes[i] ?? hexes[0])));
  };
  const finish = (upright) => {
    const shape = new BufferGeometry();
    shape.setAttribute("position", new Float32BufferAttribute(places, 3));
    shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
    // Thin leaves take the light from above, whichever way they are turned.
    const facing = Array.from({ length: places.length / 3 }, (_, i) => {
      const [x, , z] = places.slice(i * 3, i * 3 + 3);
      const out = [x * (upright ? 1.4 : 0), 1, z * (upright ? 1.4 : 0)];
      const long = Math.hypot(...out);
      return out.map((value) => value / long);
    }).flat();
    shape.setAttribute("normal", new Float32BufferAttribute(facing, 3));
    return shape;
  };
  return { three, finish };
}

// A stem or a leaf with a bend in it: two blades that cross, so that it is seen from every side.
function blade({ three }, from, to, bend, wide, low, high, tip = 0) {
  const steps = 4;
  const at = (share) => [
    from[0] + (to[0] - from[0]) * share + bend[0] * share * share,
    from[1] + (to[1] - from[1]) * share - Math.hypot(...bend) * share * share * 0.5,
    from[2] + (to[2] - from[2]) * share + bend[1] * share * share,
  ];
  for (const [aX, aZ] of [
    [1, 0],
    [0, 1],
  ]) {
    for (let i = 0; i < steps; i++) {
      const [one, two] = [at(i / steps), at((i + 1) / steps)];
      const [w1, w2] = [i / steps, (i + 1) / steps].map((share) => (wide * (1 - share * (1 - tip))) / 2);
      const a = [one[0] - aX * w1, one[1], one[2] - aZ * w1];
      const b = [one[0] + aX * w1, one[1], one[2] + aZ * w1];
      const c = [two[0] - aX * w2, two[1], two[2] - aZ * w2];
      const d = [two[0] + aX * w2, two[1], two[2] + aZ * w2];
      const [below, above] = [i, i + 1].map(
        (n) => "#" + new Color(low).lerp(new Color(high), n / steps).getHexString(),
      );
      three(a, b, c, below, below, above);
      three(b, d, c, below, above, above);
    }
  }
  return at(1);
}

export function papyrusClump(number) {
  const made = sheet();
  const stems = 9;
  for (let i = 0; i < stems; i++) {
    const turn = i * 2.4 + number;
    const out = 0.026 * Math.sqrt(i + 0.4);
    const high = 0.34 + unevenness(i, number + 2) * 0.26;
    const lean = 0.05 + unevenness(number, i) * 0.08;
    const foot = [Math.cos(turn) * out, 0, Math.sin(turn) * out];
    const top = blade(
      made,
      foot,
      [foot[0] * 1.4, high, foot[2] * 1.4],
      [Math.cos(turn) * lean, Math.sin(turn) * lean],
      0.013,
      "#54702f",
      "#7d9a45",
      0.6,
    );
    // The head: fine green threads that hang over all round, gold at their ends.
    const threads = 15;
    const reach = 0.075 + unevenness(i, 31) * 0.03;
    for (let j = 0; j < threads; j++) {
      const way = j * 2.4;
      const rise = 0.1 + 0.9 * (j / threads);
      const flat = Math.sqrt(1 - (rise * 0.75) ** 2) * reach;
      const [x, z] = [Math.cos(way), Math.sin(way)];
      const middle = [top[0] + x * flat * 0.62, top[1] + reach * rise * 0.85, top[2] + z * flat * 0.62];
      const end = [top[0] + x * flat * 1.12, top[1] + reach * (rise * 0.95 - 0.28), top[2] + z * flat * 1.12];
      const [w, v] = [-z * 0.007, x * 0.007];
      const left = [middle[0] - w, middle[1], middle[2] - v];
      const right = [middle[0] + w, middle[1], middle[2] + v];
      made.three(top, left, right, "#6f8f3a", "#8dab4b", "#8dab4b");
      made.three(left, end, right, "#8dab4b", "#c9b25c", "#8dab4b");
    }
  }
  return made.finish(true);
}

export function rushClump() {
  const made = sheet();
  for (let i = 0; i < 13; i++) {
    const turn = i * 2.4;
    const out = 0.018 * Math.sqrt(i);
    const high = 0.13 + unevenness(i, 6) * 0.13;
    const lean = 0.03 + unevenness(6, i) * 0.07;
    const [x, z] = [Math.cos(turn), Math.sin(turn)];
    blade(
      made,
      [x * out, 0, z * out],
      [x * out * 1.5, high, z * out * 1.5],
      [x * lean, z * lean],
      0.014,
      "#5f7434",
      i % 4 ? "#93a552" : "#c2a65a",
    );
  }
  return made.finish(true);
}

// Round leaves with a slit, lying on the water, and the blue lily of the tomb paintings.
export function lilyLeaf(flowers) {
  const made = sheet();
  [
    [0, 0, 0.075],
    [0.13, 0.03, 0.055],
    [0.04, -0.12, 0.06],
  ].forEach(([x, z, size], leaf) => {
    const around = 14;
    for (let i = 0; i < around; i++) {
      const [one, two] = [i, i + 1].map((n) => leaf * 2 + 0.2 + (n / around) * (TAU - 0.4));
      const rim = (turn) => [x + Math.cos(turn) * size, 0.004, z + Math.sin(turn) * size];
      made.three([x, 0.001, z], rim(one), rim(two), "#6d8f4a", i % 2 ? "#93b45f" : "#87a857", "#93b45f");
    }
  });
  if (flowers) {
    for (const [petals, reach, high, colour, start] of [
      [9, 0.052, 0.045, "#7fa3d8", 0],
      [7, 0.034, 0.055, "#a9c3ea", 0.3],
      [5, 0.013, 0.036, "#efc64a", 0],
    ]) {
      for (let i = 0; i < petals; i++) {
        const turn = start + (i / petals) * TAU;
        const [x, z] = [Math.cos(turn), Math.sin(turn)];
        const wide = reach * 0.3;
        const side = (way) => [
          0.09 + x * reach * 0.5 - z * wide * way,
          0.012 + high * 0.4,
          -0.05 + z * reach * 0.5 + x * wide * way,
        ];
        const tip = [0.09 + x * reach, 0.012 + high, -0.05 + z * reach];
        made.three([0.09, 0.01, -0.05], side(1), side(-1), "#e9e6d2", colour, colour);
        made.three(side(1), tip, side(-1), colour);
      }
    }
  }
  return made.finish(false);
}
