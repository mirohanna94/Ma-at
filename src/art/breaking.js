// Breaks finished models: walls lose their tops, roofs come down, paint goes, and stone is chewed at the edges.
// Time does it softly. Men with axes do it badly, so what they leave is jagged, dented and black with smoke.
// The broken model keeps every corner of the whole one, in the same order, so that a city can fall down while you watch.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  IcosahedronGeometry,
  SphereGeometry,
} from "three";
import { cutUp, heights } from "./worn.js";
import { paint, placeShape } from "./shapes.js";

const RAW_STONE = new Color("#cdb48a");
const SOOT = new Color("#2b211b");
const SAND = "#e3c18a";

// The same number from 0 to 1 every time for the same place.
function chanceAt(x, y, z = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return value - Math.floor(value);
}
const smooth = (value) => value * value * (3 - 2 * value);
const mix = (from, to, share) => from + (to - from) * share;

// Soft hills of chance, from 0 to 1. `z` picks another set of hills.
export function hills(x, y, z = 0) {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  const partX = smooth(x - cellX);
  const near = mix(chanceAt(cellX, cellY, z), chanceAt(cellX + 1, cellY, z), partX);
  const far = mix(chanceAt(cellX, cellY + 1, z), chanceAt(cellX + 1, cellY + 1, z), partX);
  return mix(near, far, smooth(y - cellY));
}
const hills3 = (x, y, z, kind) =>
  (hills(x + z * 0.71, y - z * 0.43, kind) + hills(z + 9, y + x, kind + 5)) / 2;

// Which pieces a model was put together from: every triangle gets the number of its piece.
function piecesOf(places) {
  const parent = [];
  const find = (one) => {
    while (parent[one] !== one) {
      parent[one] = parent[parent[one]];
      one = parent[one];
    }
    return one;
  };
  const corners = new Map();
  const triangles = places.length / 9;
  for (let i = 0; i < triangles; i++) {
    parent.push(i);
    for (let k = 0; k < 3; k++) {
      const at = i * 9 + k * 3;
      const key = [0, 1, 2].map((axis) => Math.round(places[at + axis] * 500)).join();
      if (corners.has(key)) {
        parent[find(i)] = find(corners.get(key));
      } else {
        corners.set(key, i);
      }
    }
  }
  const pieces = new Map();
  for (let i = 0; i < triangles; i++) {
    const root = find(i);
    if (!pieces.has(root)) {
      pieces.set(root, { triangles: [], low: [1e9, 1e9, 1e9], high: [-1e9, -1e9, -1e9] });
    }
    const piece = pieces.get(root);
    piece.triangles.push(i);
    for (let k = 0; k < 9; k++) {
      piece.low[k % 3] = Math.min(piece.low[k % 3], places[i * 9 + k]);
      piece.high[k % 3] = Math.max(piece.high[k % 3], places[i * 9 + k]);
    }
  }
  return [...pieces.values()];
}

// `low` and `high` say how much of each wall is left standing, from 0 to 1. `grain` is how close together the high and low
// parts are, `jag` how ragged the edge is, `dent` how deep the blows go, `bare` how much paint is gone and `soot` how black it is.
export function breakDown(
  whole,
  {
    seed = 1,
    low = 0.3,
    high = 1,
    grain = 2,
    jag = 0.05,
    dent = 0.01,
    bare = 0.4,
    soot = 0,
    finer = 0,
    keep = 0.06, // whatever is lower than this is ground, and stays
    scatterOut = 0.25,
    level = 0, // for a figure: how high it is all over, so that it isn't cut in steps
    raw = RAW_STONE,
  } = {},
) {
  const flat = whole.index ? whole.toNonIndexed() : whole;
  const [places, colours] = finer
    ? cutUp(flat, finer)
    : [flat.attributes.position.array.slice(), flat.attributes.color.array.slice()];
  const before = places.slice();
  const tallAt = heights(places);
  const tallAround = (x, z) =>
    level ||
    Math.max(tallAt(x, z), tallAt(x + 0.1, z), tallAt(x - 0.1, z), tallAt(x, z + 0.1), tallAt(x, z - 0.1));
  const left = (x, z) => {
    const share = hills(x * grain + seed * 3.1, z * grain - seed * 1.7, seed);
    const ragged =
      hills(x * (level ? 6 : 14), z * (level ? 6 : 14), seed + 2) -
      0.5 +
      (level ? 0 : (chanceAt(x, z, seed) - 0.5) * 0.35);
    return tallAround(x, z) * mix(low, high, share) + ragged * jag;
  };
  const cut = new Uint8Array(places.length / 9);
  // When each piece comes down, from 0 to 1: nearest to the gate first.
  const when = new Float32Array(places.length / 3);
  const colour = new Color();
  piecesOf(places).forEach((piece, number) => {
    const [x, y, z] = [0, 1, 2].map((axis) => (piece.low[axis] + piece.high[axis]) / 2);
    const first = Math.min(1, Math.max(0, 0.5 - z * 0.22 + (chanceAt(number, seed) - 0.5) * 0.5));
    const falls = piece.low[1] > keep && piece.low[1] > left(x, z) - 0.02;
    const lies = falls && {
      turn: (chanceAt(number, seed, 2) - 0.5) * 2.4,
      tip: (chanceAt(number, seed, 3) - 0.5) * 0.9,
      x: x + (chanceAt(number, seed, 4) - 0.5) * 2 * scatterOut,
      z: z + (chanceAt(number, seed, 5) - 0.5) * 2 * scatterOut,
      size: Math.max(piece.high[0] - piece.low[0], piece.high[2] - piece.low[2]) > 0.5 ? 0.62 : 0.85,
    };
    for (const i of piece.triangles) {
      for (let k = 0; k < 3; k++) {
        const at = i * 9 + k * 3;
        when[i * 3 + k] = first;
        const [px, py, pz] = [places[at], places[at + 1], places[at + 2]];
        if (lies) {
          const cos = Math.cos(lies.turn);
          const sin = Math.sin(lies.turn);
          const [dx, dy, dz] = [px - x, py - y, pz - z].map((away) => away * lies.size);
          places[at] = lies.x + dx * cos + dz * sin;
          places[at + 2] = lies.z - dx * sin + dz * cos;
          places[at + 1] = Math.max(0.012, 0.05 + dy * 0.55 + dx * Math.sin(lies.tip) * 0.35);
          continue;
        }
        if (py <= keep) {
          continue;
        }
        const top = Math.max(keep, left(px, pz));
        if (py > top) {
          // A corner far over the edge would pull the stone out into a sheet, so closeUp leaves those triangles out.
          places[at + 1] = top;
          cut[i] = 1;
        }
        const blow = Math.max(0, hills3(px * 7, py * 7, pz * 7, seed + 3) - 0.55) * 2.2;
        const inwards = 1 - (blow * dent * 10) / Math.max(0.3, Math.hypot(px - x, pz - z) * 4 + 0.3);
        const shake = level ? 0 : dent * (cut[i] ? 1.6 : 0.6);
        places[at] = x + (px - x) * inwards + (chanceAt(px, py, pz) - 0.5) * shake;
        places[at + 2] = z + (pz - z) * inwards + (chanceAt(pz, px, py) - 0.5) * shake;
      }
    }
    for (const i of piece.triangles) {
      for (let k = 0; k < 3; k++) {
        const at = i * 9 + k * 3;
        const [px, py, pz] = [before[at], before[at + 1], before[at + 2]];
        if (py <= 0.012) {
          continue;
        }
        colour.fromArray(colours, at);
        const flaked = smooth(
          Math.min(1, Math.max(0, (hills3(px * 5, py * 5, pz * 5, seed + 7) - 1 + bare * 1.15) * 4)),
        );
        const light = 0.75 + chanceAt(px, py, pz) * 0.3;
        const shade = Math.min(1, (colour.r + colour.g + colour.b) / 1.5 + 0.25);
        colour.lerp(raw.clone().multiplyScalar(light * shade), cut[i] ? Math.max(0.7, flaked) : flaked);
        if (soot) {
          const black = Math.max(0, hills3(px * 1.6, py * 0.7, pz * 1.6, seed + 9) - 0.42) * 3.4 * soot;
          colour.lerp(SOOT, Math.min(0.88, black));
        }
        colour.toArray(colours, at);
      }
    }
  });
  if (level) {
    return closeUp(places, colours, before, left, raw, seed);
  }
  const broken = new BufferGeometry();
  broken.setAttribute("position", new BufferAttribute(places, 3));
  broken.setAttribute("color", new BufferAttribute(colours, 3));
  broken.computeVertexNormals();
  return { shape: broken, before, cut, when };
}

// A figure is one smooth skin with nothing inside. What was over the edge is left out, and the hole is closed with rough stone.
function closeUp(places, colours, before, left, raw, seed) {
  const newPlaces = [];
  const newColours = [];
  const newCut = [];
  const rims = [];
  const over = (at) => before[at + 1] > left(before[at], before[at + 2]);
  for (let at = 0; at < places.length; at += 9) {
    const high = [0, 3, 6].filter((k) => over(at + k));
    if (high.length === 3) {
      continue;
    }
    if (high.length === 2) {
      rims.push(high.map((k) => Array.from(places.subarray(at + k, at + k + 3))));
    }
    newPlaces.push(...places.subarray(at, at + 9));
    newColours.push(...colours.subarray(at, at + 9));
    newCut.push(0);
  }
  // The edges that touch each other go round the same hole.
  const nameOf = (place) => place.map((value) => Math.round(value * 300)).join();
  const holes = new Map();
  for (const rim of rims) {
    const touching = new Set(rim.map((place) => holes.get(nameOf(place))).filter(Boolean));
    const [hole = { edges: [], names: new Set() }, ...others] = touching;
    others.forEach((other) => {
      hole.edges.push(...other.edges);
      other.names.forEach((name) => hole.names.add(name));
    });
    hole.edges.push(rim);
    rim.forEach((place) => hole.names.add(nameOf(place)));
    hole.names.forEach((name) => holes.set(name, hole));
  }
  const triangle = (...corners) => {
    for (const order of [corners, [...corners].reverse()]) {
      const light = 0.86 + hills3(...corners[0].map((value) => value * 14), seed) * 0.16;
      order.forEach((corner) => {
        newPlaces.push(...corner);
        newColours.push(raw.r * light, raw.g * light, raw.b * light);
      });
      newCut.push(1);
    }
  };
  for (const { edges } of new Set(holes.values())) {
    const corners = edges.flat();
    const middle = [0, 1, 2].map(
      (axis) => corners.reduce((sum, corner) => sum + corner[axis], 0) / corners.length,
    );
    // A wide break is rough, but it isn't a mountain.
    const wide = Math.min(
      0.13,
      Math.max(...corners.map((corner) => Math.hypot(corner[0] - middle[0], corner[2] - middle[2]))),
    );
    middle[1] += (chanceAt(middle[0], middle[2], seed) - 0.4) * wide * 0.4;
    const inside = (corner) => {
      const at = corner.map((value, axis) => mix(value, middle[axis], 0.45));
      at[1] += (hills3(at[0] * 9, 0, at[2] * 9, seed) - 0.5) * wide * 0.9;
      return at;
    };
    for (const [one, other] of edges) {
      const [near, far] = [inside(one), inside(other)];
      triangle(one, other, far);
      triangle(one, far, near);
      triangle(near, far, middle);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(newPlaces), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(newColours), 3));
  shape.computeVertexNormals();
  return { shape, cut: newCut };
}

// A piece out of the middle of a figure, ragged at both ends. `from` and `to` are parts of its height.
export function chunkOf(figure, height, from, to, how) {
  const top = breakDown(figure, { ...how, level: height, low: to - 0.03, high: to + 0.03, keep: -1 }).shape;
  top.rotateX(Math.PI).translate(0, height, 0);
  return breakDown(top, {
    ...how,
    level: height,
    low: 0.97 - from,
    high: 1.03 - from,
    keep: -1,
    bare: 0,
    soot: 0,
  })
    .shape.translate(0, -height * (1 - (from + to) / 2), 0)
    .rotateX(Math.PI);
}

// Loose stones lying round something. `out` is how far, from the inner edge to the outer one.
export function rubble(seed, count, [inner, outer], colours, { size = 0.09, squeeze = 1 } = {}) {
  return Array.from({ length: count }, (_, i) => {
    const angle = chanceAt(i, seed) * Math.PI * 2;
    const far = mix(inner, outer, chanceAt(i, seed, 1) ** 1.4);
    const big = size * (0.35 + chanceAt(i, seed, 2) ** 2);
    const lump = i % 3 ? new BoxGeometry(big * 1.5, big * 1.3, big * 1.4) : new IcosahedronGeometry(big, 0);
    const stone = paint(lump, colours[i % colours.length]);
    stone.scale(1.2, 0.75, 0.6 + chanceAt(i, seed, 3) * 0.7);
    return placeShape(
      stone,
      Math.cos(angle) * far,
      big * 0.35,
      Math.sin(angle) * far * squeeze,
      chanceAt(i, seed, 4),
      angle,
      chanceAt(i, seed, 5),
    ).toNonIndexed();
  });
}

// Sand that the wind has blown against something. Each is [x, z, how wide, how high, how deep].
export const drifts = (places) =>
  places.map(([x, z, wide, high, deep = wide]) => {
    const heap = paint(new SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), SAND);
    heap.scale(wide, high, deep);
    return placeShape(heap, x, -0.02, z).toNonIndexed();
  });

// Everything in one shape: some shapes have an index and some a texture place, and those can't be put together.
export function plain(shape) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  const only = new BufferGeometry();
  only.setAttribute("position", flat.attributes.position);
  only.setAttribute("color", flat.attributes.color);
  only.setAttribute("normal", flat.attributes.normal);
  return only;
}
