// The shape of the country beyond the river valley, after the real map: the arms of the Nile in the Delta, the Fayum and its
// lake, the coasts, the Red Sea and the oases of the western desert. The river runs straight here, so distances to its sides
// are measured from the river and drawn a little shorter than they are.
import { clamp } from "../lib/maths.js";
import { riverZ, WIDER } from "./geography.js";
import { fieldEdge, riverHalfWidth } from "./river-shape.js";

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

// The height of a line of points at a place along it.
function along(line, at) {
  if (at <= line[0][0]) {
    return line[0][1];
  }
  for (let i = 1; i < line.length; i++) {
    if (at < line[i][0]) {
      const [fromAt, from] = line[i - 1];
      const [toAt, to] = line[i];
      return from + ((to - from) * (at - fromAt)) / (toAt - fromAt);
    }
  }
  return line.at(-1)[1];
}

// The northern coast. It bulges out where the river has built the Delta, and at Gaza it turns north along Canaan.
export const GAZA_Z = 54;
const CANAAN_SLANT = 3.4; // how far the coast of Canaan goes north for each step that it goes east
const CANAAN_ENDS = 72;
export const canaanCoastZ = (x) => GAZA_Z + Math.max(0, -24.3 - x) / CANAAN_SLANT;
const turnsNorth = (z) =>
  Math.max(0, Math.min(z, CANAAN_ENDS) - GAZA_Z) * CANAAN_SLANT + Math.max(0, z - CANAAN_ENDS) * 60;
export const coastAt = (z) =>
  Math.min(-24.3, -28.4 + z * z * 0.0055) +
  Math.sin(z * 0.55) * 0.5 +
  Math.sin(z * 0.23 + 1) * 0.7 -
  turnsNorth(z);

// Rounds the corners off a line of points.
function curve(points, steps = 9) {
  const line = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [before, from, to, after] = [-1, 0, 1, 2].map(
      (step) => points[clamp(i + step, 0, points.length - 1)],
    );
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      line.push(
        [0, 1].map(
          (axis) =>
            0.5 *
            (2 * from[axis] +
              (to[axis] - before[axis]) * t +
              (2 * before[axis] - 5 * from[axis] + 4 * to[axis] - after[axis]) * t * t +
              (3 * from[axis] - before[axis] - 3 * to[axis] + after[axis]) * t * t * t),
        ),
      );
    }
  }
  return [...line, points.at(-1)];
}

// Where the river begins is already right. The rest has moved out with the banks.
const movedOut = ([start, ...line]) => {
  const side = Math.sign(line[0][1] - riverZ(line[0][0]));
  return [start, ...line.map(([x, z]) => [x, z + side * WIDER])];
};
const inRiver = (x, side) => [x, riverZ(x) + side * (riverHalfWidth(x) - 0.2)];

// The arms run between the cities, towns and farms that were already there. Each has its points and half its width.
export const ARMS = [
  // West: past Sais, and then one mouth by Buto and one by Canopus.
  {
    half: 0.42,
    line: [
      inRiver(-12.7, -1),
      [-13.6, -4.6],
      [-13.6, -8],
      [-13.4, -10.4],
      [-13.55, -12.4],
      [-14.8, -13.9],
      [-17.4, -15.4],
      [-21, -16.7],
      [-25, -18.4],
      [-30, -20],
    ],
  },
  {
    half: 0.42,
    line: [
      [-14.6, -13.7 - WIDER], // out of the first one
      [-15.5, -16.6],
      [-18.4, -20],
      [-23, -23.2],
      [-30, -26],
    ],
  },
  // East: past Mendes, and the long arm around Bubastis and Heliopolis.
  {
    half: 0.42,
    line: [
      inRiver(-12.15, 1),
      [-12.15, 4.5],
      [-12.15, 7.9],
      [-11.6, 9.9],
      [-10.8, 11.6],
      [-11.7, 13.6],
      [-15, 15.5],
      [-20.5, 17.4],
      [-30, 19.6],
    ],
  },
  {
    half: 0.46,
    line: [
      inRiver(-2.4, 1),
      [-2.45, 6],
      [-1.75, 11],
      [-2.1, 16],
      [-5, 20.2],
      [-11, 22.8],
      [-19, 24.6],
      [-30, 26.6],
    ],
  },
].map(({ half, line }) => ({ half, line: curve(movedOut(line)) }));

// The Fayum lies by itself behind a band of desert. One channel crosses the sand from the river and fills its lake.
export const FAYUM = { x: 26.8, z: -17.2 - WIDER, wide: 9.2, deep: 7.3 };
export const FAYUM_LAKE = { x: 22.8, z: -21.4 - WIDER, wide: 4.2, deep: 2.5 };
export const FAYUM_CHANNEL = {
  half: 0.42,
  line: curve(
    movedOut([
      inRiver(33.6, -1),
      [32.7, -4.5],
      [32.6, -8.6],
      [31.2, -12.2],
      [28.4, -15.4],
      [26.6, -18.2],
      [25, -19.8],
    ]),
  ),
};
export const STREAMS = [...ARMS, FAYUM_CHANNEL];

// How far a place is from the middle of a stream, and where the nearest point of it is.
function nearestOn({ line }, x, z) {
  let best = { far: Infinity };
  for (let i = 1; i < line.length; i++) {
    const [fromX, fromZ] = line[i - 1];
    const dx = line[i][0] - fromX;
    const dz = line[i][1] - fromZ;
    const share = clamp(((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz), 0, 1);
    const nearX = fromX + dx * share;
    const nearZ = fromZ + dz * share;
    const far = Math.hypot(x - nearX, z - nearZ);
    if (far < best.far) {
      best = { far, nearX, nearZ, dx, dz };
    }
  }
  return best;
}

// Asked thousands of times in every frame, for the ground under everybody's feet. So a stream is passed over when even the
// box around it is further away than the nearest one so far. Whoever only asks whether it is further than something says how
// far is `enough`, and gets that back for everything beyond.
const boxes = new Map(
  STREAMS.map(({ line }) => {
    const [across, down] = [0, 1].map((axis) => line.map((point) => point[axis]));
    return [
      line,
      {
        fromX: Math.min(...across),
        toX: Math.max(...across),
        fromZ: Math.min(...down),
        toZ: Math.max(...down),
      },
    ];
  }),
);
export function farFromStreams(x, z, streams = STREAMS, enough = Infinity) {
  let nearest = enough;
  for (const { line, half } of streams) {
    const box = boxes.get(line);
    const boxX = Math.max(box.fromX - x, 0, x - box.toX);
    const boxZ = Math.max(box.fromZ - z, 0, z - box.toZ);
    if (Math.hypot(boxX, boxZ) - half >= nearest) {
      continue;
    }
    for (let i = 1; i < line.length; i++) {
      const [fromX, fromZ] = line[i - 1];
      const dx = line[i][0] - fromX;
      const dz = line[i][1] - fromZ;
      const share = clamp(((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz), 0, 1);
      nearest = Math.min(nearest, Math.hypot(x - (fromX + dx * share), z - (fromZ + dz * share)) - half);
    }
  }
  return nearest;
}

// Less than 1 inside the lake, and 1 on its shore, which isn't quite round.
export function inFayumLake(x, z) {
  const dx = (x - FAYUM_LAKE.x) / FAYUM_LAKE.wide;
  const dz = (z - FAYUM_LAKE.z) / FAYUM_LAKE.deep;
  return Math.hypot(dx, dz) / (1 + 0.1 * Math.sin(Math.atan2(dz, dx) * 3 + 1));
}

/** Whether it is less than `limit` there. Quick for the rest of the country. */
export const byFayumLake = (x, z, limit) =>
  Math.abs(x - FAYUM_LAKE.x) < limit * 1.1 * FAYUM_LAKE.wide &&
  Math.abs(z - FAYUM_LAKE.z) < limit * 1.1 * FAYUM_LAKE.deep &&
  inFayumLake(x, z) < limit;

const lakeRoom = (room) => 1 + room / FAYUM_LAKE.deep;

// The pool north of Thebes where hippos live, between the river and the road. A short channel joins it to the river.
const poolX = 40.1;
export const HIPPO_POOL = {
  x: poolX,
  z: riverZ(poolX) + riverHalfWidth(poolX) + 1.4,
  side: 1,
  wide: 1.5,
  deep: 0.82,
};
// Its shore is uneven.
export const poolShape = (turn) =>
  1 + 0.07 * Math.sin(turn * 3 + 2) + 0.045 * Math.sin(turn * 5) + 0.02 * Math.sin(turn * 9 + 1);
// Less than 1 in the pool, and 1 on its shore. It bends with the river.
export function inHippoPool(x, z) {
  const dx = (x - HIPPO_POOL.x) / HIPPO_POOL.wide;
  const dz = (z - HIPPO_POOL.z - (riverZ(x) - riverZ(HIPPO_POOL.x))) / HIPPO_POOL.deep;
  return Math.hypot(dx, dz) / poolShape(Math.atan2(dz, dx));
}
const poolRoom = (room) => 1 + room / HIPPO_POOL.deep;

export const isDry = (x, z, room = 0.3) =>
  farFromStreams(x, z, STREAMS, room + 1) > room &&
  !byFayumLake(x, z, lakeRoom(room)) &&
  inHippoPool(x, z) > poolRoom(room);

// Whatever would stand in one of these waters stands on its bank instead. Everything keeps its place in its list.
export function toDryLand(spot, room = 0.35) {
  let { x, z } = spot;
  for (let tries = 0; tries < 6 && !isDry(x, z, room); tries++) {
    for (const stream of STREAMS) {
      const { far, nearX, nearZ, dx, dz } = nearestOn(stream, x, z);
      const wanted = stream.half + room + 0.02;
      if (far < wanted) {
        const length = Math.hypot(dx, dz);
        const side = Math.sign((x - nearX) * dz - (z - nearZ) * dx) || 1;
        x = nearX + (side * dz * wanted) / length;
        z = nearZ - (side * dx * wanted) / length;
      }
    }
    const inside = inFayumLake(x, z);
    if (inside < lakeRoom(room)) {
      const out = (lakeRoom(room) + 0.02) / Math.max(inside, 0.05);
      x = FAYUM_LAKE.x + (x - FAYUM_LAKE.x) * out;
      z = FAYUM_LAKE.z + (z - FAYUM_LAKE.z) * out;
    }
    if (inHippoPool(x, z) < poolRoom(room)) {
      // Across the road, because there's hardly any ground on the side of the river.
      const back = riverZ(x) - riverZ(HIPPO_POOL.x);
      z = HIPPO_POOL.z + back + HIPPO_POOL.side * (HIPPO_POOL.deep * poolRoom(room) * 1.07 + 0.5);
    }
  }
  return x === spot.x && z === spot.z ? spot : { ...spot, x, z };
}

/** The nearest place along the river where a straight piece of road stays clear of the water, or null. */
export function dryStretch(x, zAt, half, isClear = isDry) {
  for (let out = 0; out <= 2.4; out += 0.2) {
    for (const at of out ? [x + out, x - out] : [x]) {
      if ([-1, -0.5, 0, 0.5, 1].every((end) => isClear(at + end * half, zAt(at + end * half)))) {
        return at;
      }
    }
  }
  return null;
}

// Green land outside the valley, from 0 to 1. The Delta opens like a fan just north of Memphis.
export function deltaGreen(x, z) {
  if (x > 3) {
    return 0;
  }
  const open = clamp((2.5 - x) / 30, 0, 1);
  // On the east it is wider, as far as the long arm of the river.
  const [widest, bend] = z > 0 ? [30.5 + WIDER, 0.25] : [27 + WIDER, 0.5];
  const edge = fieldEdge(x) + (widest - fieldEdge(x)) * open ** bend * smooth(open * 5);
  const pyramids = smooth((x + 3) / 2) * smooth((-7 - WIDER - z) / 2);
  return smooth((edge - Math.abs(z - riverZ(x))) / 1.6) * (1 - pyramids);
}

export function fayumGreen(x, z) {
  const dx = (x - FAYUM.x) / FAYUM.wide;
  const dz = (z - FAYUM.z) / FAYUM.deep;
  const angle = Math.atan2(dz, dx);
  const basin = Math.hypot(dx, dz) / (0.96 + 0.04 * Math.sin(angle * 5 + 2));
  // The green banks of the channel, which bends where it comes out of the sand.
  const channel = 32.6 + Math.min(0, z + WIDER + 9.2) * 0.45;
  const gap = z < 0 && z > -13 - WIDER ? smooth((1.25 - Math.abs(x - channel)) / 0.6) : 0;
  return Math.max(smooth((1 - basin) * 5), gap);
}

// The Red Sea: the gulf that ends near Suez, Sinai, the narrow gulf behind it, and the open sea to the south.
const EGYPT_SHORE = [
  [-2, 29],
  [8, 30.5],
  [20, 32.5],
  [34, 35.5],
  [47, 36.5],
  [60, 35],
  [74, 37],
  [86, 40.5],
  [100, 46],
  [200, 88],
];
const SINAI_SHORE = [
  [-2, 29.4],
  [2, 32.5],
  [12, 37],
  [26, 42.5],
  [40, 47],
  [47, 49.5],
];
const SINAI_FAR_SHORE = [
  [8, 58],
  [24, 54.5],
  [40, 51],
  [47, 49.5],
];
export const ARABIA_SHORE = [
  [8, 58.6],
  [24, 58.6],
  [40, 57],
  [50, 58],
  [66, 66],
  [100, 84],
  [200, 142],
];
const wavy = (x) => Math.sin(x * 0.7) * 0.5 + Math.sin(x * 0.31 + 2) * 0.7;
export const redSeaShore = (x) => along(EGYPT_SHORE, x) + wavy(x) * clamp((x + 2) / 8, 0, 1);

// How far out in the Red Sea a place is. Below 0 it is on land, that far from the shore.
export function outInRedSea(x, z) {
  if (z < 20 || x < -8) {
    return -20;
  }
  const before = x - 0.4;
  const shore = z - redSeaShore(x);
  if (x >= 47) {
    return Math.min(shore, along(ARABIA_SHORE, x) + wavy(x + 9) - z);
  }
  const gulf = Math.min(shore, along(SINAI_SHORE, x) - z, before);
  const farGulf = Math.min(z - along(SINAI_FAR_SHORE, x), along(ARABIA_SHORE, x) - z, x - 8);
  return Math.max(gulf, farGulf);
}

// The great low basin in the north of the western desert, below the level of the sea. 1 in its middle and 0 outside.
export const QATTARA = { x: 6, z: -40 - WIDER, wide: 12, deep: 10 };
export function inQattara(x, z) {
  const dx = (x - QATTARA.x) / QATTARA.wide;
  const dz = (z - QATTARA.z) / QATTARA.deep;
  const angle = Math.atan2(dz, dx);
  const far = Math.hypot(dx, dz) / (1 + 0.09 * Math.sin(angle * 3 + 1));
  // The cliff is on the north and west. To the south the ground comes up slowly.
  return smooth((1 - far) / (dx < 0 || dz < -0.4 ? 0.3 : 0.45));
}

// The oases, which have always been there. Kharga has no village at the start, because it is one of the places where
// people settle while Egypt does well (desert-spots.js).
export const OASES = [
  { id: "siwa", x: 17, z: -56, wide: 3.6, deep: 1.9, pool: 1.2 },
  { id: "bahariya", x: 46.4, z: -33.5, wide: 3.1, deep: 1.8, pool: 0.6 },
  { id: "farafra", x: 51.5, z: -45, wide: 2.3, deep: 1.6, pool: 0 },
  { id: "dakhla", x: 60.5, z: -40.5, wide: 3.8, deep: 1.7, pool: 0.7 },
  { id: "kharga", x: 64, z: -28.6, wide: 4.2, deep: 1.9, pool: 0, small: true },
].map((oasis) => ({ ...oasis, z: oasis.z - WIDER }));
export function oasisGreen(x, z) {
  let most = 0;
  for (const oasis of OASES) {
    const far = Math.hypot((x - oasis.x) / oasis.wide, (z - oasis.z) / oasis.deep);
    most = Math.max(most, smooth((1.12 - far) * 3));
  }
  return most;
}
