// A golden god that a crowd or an enemy has been at, and that still stands. The gold is dented by hammers, scored by axes and
// torn off in strips, down to pale stone. Then nobody has swept for years, so sand lies wherever it can lie.
// Nothing here is dark: on gold, anything dark reads as burnt or rotten.
import { BufferAttribute, BufferGeometry, Color, LatheGeometry, Vector2 } from "three";
import { hills } from "./breaking.js";
import { paint } from "./shapes.js";

const STONE = new Color("#fff6e6");
const FOLDS = new Color("#c9a675"); // in the folds of the bare stone
const SAND = new Color("#f3d9ae");
const FINE = 0.022; // the longest side a triangle may have, so that dents are round and torn edges are thin

const clamp = (value) => Math.min(1, Math.max(0, value));

function chances(seed) {
  let state = seed * 7919 + 13;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

// Every side that is too long is halved, in both of the triangles that share it, so no gaps open between them.
function finer(places, colours) {
  const newPlaces = [];
  const newColours = [];
  const add = (corners) => {
    const lengths = corners.map((one, i) => {
      const other = corners[(i + 1) % 3];
      return Math.hypot(one[0] - other[0], one[1] - other[1], one[2] - other[2]);
    });
    const longest = Math.max(...lengths);
    if (longest <= FINE) {
      for (const corner of corners) {
        newPlaces.push(corner[0], corner[1], corner[2]);
        newColours.push(corner[3], corner[4], corner[5]);
      }
      return;
    }
    const side = lengths.indexOf(longest);
    const [from, to, other] = [0, 1, 2].map((k) => corners[(side + k) % 3]);
    const middle = from.map((value, k) => (value + to[k]) / 2);
    add([from, middle, other]);
    add([middle, to, other]);
  };
  for (let i = 0; i < places.length; i += 9) {
    add([0, 3, 6].map((k) => [...places.slice(i + k, i + k + 3), ...colours.slice(i + k, i + k + 3)]));
  }
  return [new Float32Array(newPlaces), new Float32Array(newColours)];
}

// Corners at the same place lean the same way, so that the skin looks smooth although every triangle is on its own.
function smoothNormals(places, names) {
  const sums = new Map();
  for (let i = 0; i < places.length; i += 9) {
    const [ax, ay, az] = [0, 1, 2].map((k) => places[i + 3 + k] - places[i + k]);
    const [bx, by, bz] = [0, 1, 2].map((k) => places[i + 6 + k] - places[i + k]);
    const across = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    for (let k = 0; k < 3; k++) {
      const name = names[i / 3 + k];
      const sum = sums.get(name) ?? sums.set(name, [0, 0, 0]).get(name);
      across.forEach((value, axis) => (sum[axis] += value));
    }
  }
  const normals = new Float32Array(places.length);
  names.forEach((name, i) => {
    const sum = sums.get(name);
    const length = Math.hypot(...sum) || 1;
    normals.set(
      sum.map((value) => value / length),
      i * 3,
    );
  });
  return normals;
}

// Where hammers have hit: round hollows with a raised rim.
function dent(places, normals, height, chance) {
  const corners = places.length / 3;
  const moved = places.slice();
  for (let blow = 0; blow < 24; blow++) {
    const at = Math.floor(chance() * corners) * 3;
    const middle = places.slice(at, at + 3);
    const inwards = normals.slice(at, at + 3);
    const wide = height * (0.028 + chance() * 0.04);
    const deep = wide * (0.2 + chance() * 0.14);
    for (let i = 0; i < places.length; i += 3) {
      const far =
        Math.hypot(places[i] - middle[0], places[i + 1] - middle[1], places[i + 2] - middle[2]) / wide;
      const same = normals[i] * inwards[0] + normals[i + 1] * inwards[1] + normals[i + 2] * inwards[2];
      if (far < 1.4 && same > 0) {
        const hollow = far < 1 ? -deep * (1 - far * far) : 0;
        const rim = deep * 0.22 * Math.max(0, 1 - Math.abs(far - 1.05) / 0.35);
        for (let axis = 0; axis < 3; axis++) {
          moved[i + axis] += inwards[axis] * (hollow + rim) * Math.min(1, same * 1.5);
        }
      }
    }
  }
  return moved;
}

// Axes leave long thin scores, most of them slanting the same way, because most people hit from the right.
function scoresOn(places, normals, height, chance) {
  return Array.from({ length: 16 }, () => {
    const at = Math.floor((chance() * places.length) / 3) * 3;
    const slant = 0.6 + chance() * 0.7;
    const long = height * (0.05 + chance() * 0.06);
    const [nx, , nz] = normals.slice(at, at + 3);
    return {
      middle: places.slice(at, at + 3),
      way: [nz * Math.cos(slant), Math.sin(slant), -nx * Math.cos(slant)],
      long,
      thin: height * (0.0045 + chance() * 0.004),
    };
  });
}
const isScored = (scores, x, y, z) =>
  scores.some(({ middle, way, long, thin }) => {
    const away = [x - middle[0], y - middle[1], z - middle[2]];
    const along = away.reduce((sum, value, axis) => sum + value * way[axis], 0);
    const share = Math.abs(along) / long;
    return (
      share < 1 &&
      Math.hypot(...away.map((value, axis) => value - along * way[axis])) < thin * (1.15 - share) + 0.002
    );
  });

// A low heap of sand that runs out flat at its edge. Each is [x, y, z, how wide, how high, how deep].
const SLOPE = Array.from({ length: 13 }, (_, i) => new Vector2(1 - i / 12, (1 - (1 - i / 12) ** 2) ** 2));
const heapsOf = (list) =>
  list.map(([x, y, z, wide, high, deep]) =>
    paint(new LatheGeometry(SLOPE, 40), SAND).scale(wide, high, deep).translate(x, y, z).toNonIndexed(),
  );

// `figure` stands with its feet at 0. Gives what is still gold, and what is stone or sand.
export function batteredGod(figure, height, seed) {
  const chance = chances(seed + 1);
  const { position, color } = figure.attributes;
  const [smooth, colours] = finer(Array.from(position.array), Array.from(color.array));
  const names = Array.from({ length: smooth.length / 3 }, (_, i) =>
    [0, 1, 2].map((axis) => Math.round(smooth[i * 3 + axis] * 2000)).join(),
  );
  const before = smoothNormals(smooth, names);
  const places = dent(smooth, before, height, chance);
  const normals = smoothNormals(places, names);
  const scores = scoresOn(places, normals, height, chance);
  const sides = { gold: [[], [], []], stone: [[], [], []] };
  const shade = new Color();
  // How much sand lies at a corner, from 0 to 1: on whatever faces the sky, and blown up against the feet.
  const sandAt = (i) => {
    const [x, y, z] = places.subarray(i, i + 3);
    const patch = hills(x * 13 + z * 5, y * 10, seed + 21) - 0.5;
    const lies = (before[i + 1] - 0.5 + patch * 0.35) * 5;
    const blown = (0.09 + patch * 0.1 - y / height) * 16;
    return clamp(Math.max(lies, blown));
  };
  for (let i = 0; i < places.length; i += 9) {
    const [x, y, z] = [0, 1, 2].map(
      (axis) => (smooth[i + axis] + smooth[i + 3 + axis] + smooth[i + 6 + axis]) / 3,
    );
    const torn = (hills((x + z) * 7, y * 4.4, seed) + hills(x * 19 - z * 13, y * 17, seed + 1) * 0.5) / 1.5;
    const sand = [0, 3, 6].map((k) => sandAt(i + k));
    const bare = torn > 0.6 || isScored(scores, x, y, z);
    const side = bare || sand[0] + sand[1] + sand[2] > 1.2 ? sides.stone : sides.gold;
    for (let k = 0; k < 3; k++) {
      const at = i + k * 3;
      side[0].push(places[at], places[at + 1], places[at + 2]);
      side[1].push(normals[at], normals[at + 1], normals[at + 2]);
      if (side === sides.stone) {
        // How light the fold is here, with the dark of the gold's folds taken out.
        shade.lerpColors(FOLDS, STONE, clamp((colours[at + 2] - 0.1) / 0.9)).lerp(SAND, sand[k]);
        side[2].push(shade.r, shade.g, shade.b);
      } else {
        // Folds stay a warm gold, because small dark ones look like holes.
        side[2].push(...[0, 1, 2].map((k) => 0.2 + 0.8 * colours[at + k]));
      }
    }
  }
  return Object.fromEntries(
    Object.entries(sides).map(([name, lists]) => {
      const shape = new BufferGeometry();
      ["position", "normal", "color"].forEach((attribute, k) =>
        shape.setAttribute(attribute, new BufferAttribute(new Float32Array(lists[k]), 3)),
      );
      return [name, shape];
    }),
  );
}

// Sand round the feet and against the plinth. `top` is how high the plinth is and `deep` how far it goes back.
export const sandRound = (top, deep) =>
  heapsOf([
    [-0.08, top - 0.004, 0.06, 0.23, 0.05, deep * 0.42],
    [0.12, top - 0.004, -0.05, 0.19, 0.035, deep * 0.38],
    [-0.3, -0.01, deep * 0.36, 0.5, 0.11, 0.42],
    [0.24, -0.01, deep * 0.42, 0.5, 0.075, 0.4],
    [0.32, -0.01, -deep * 0.2, 0.36, 0.09, 0.5],
  ]);
