// The head of the great Sphinx, after a real one: the granite sphinx of Hatshepsut in the Metropolitan Museum, 31.3.166, measured
// from its photographs from the front and from the side. The heights, widths and depths in the tables below are that head's.
// It is carved stone first, with thin old paint on it, as the great one had. Both are drawn in the material, so the grain
// and the cuts stay sharp however near you come.
import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  MeshStandardMaterial,
  SphereGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, lerp } from "../lib/maths.js";
import { STONE_NOISE } from "./stone-noise.js";
import { unevenBy } from "./worn.js";

const SKIN = 0;
const CLOTH = 1;
const GOLD = 2;
const BEARD = 3;
const CLOTH_FRONT = 1.12; // how far forward the wings of the headcloth stand

const QUARTER = Math.PI / 2;
const hill = (x, y, midX, midY, wide, high) =>
  Math.exp(-(((x - midX) / wide) ** 2) - ((y - midY) / high) ** 2);
const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

/** A smooth line through a table of [height, value], which goes up. */
function through(table) {
  const slopes = table.map((_, i) => {
    const [before, after] = [table[Math.max(0, i - 1)], table[Math.min(table.length - 1, i + 1)]];
    return (after[1] - before[1]) / (after[0] - before[0]);
  });
  return (at) => {
    const next = clamp(
      table.findIndex(([height]) => height >= at),
      1,
      table.length - 1,
    );
    const i = at >= table.at(-1)[0] ? table.length - 1 : next;
    const [[low, from], [high, to]] = [table[i - 1], table[i]];
    const long = high - low;
    const t = clamp((at - low) / long, 0, 1);
    return (
      from * (1 + 2 * t) * (1 - t) ** 2 +
      to * t * t * (3 - 2 * t) +
      long * (slopes[i - 1] * t * (1 - t) ** 2 + slopes[i] * t * t * (t - 1))
    );
  };
}

/** A sheet of `across` by `up` pieces. `placeAt` and `dyeAt` get two numbers from 0 to 1. */
function sheet(across, up, part, placeAt, dyeAt = () => [0, 0]) {
  const places = [];
  const dyes = [];
  const index = [];
  for (let row = 0; row <= up; row++) {
    for (let column = 0; column <= across; column++) {
      places.push(...placeAt(column / across, row / up));
      dyes.push(...dyeAt(column / across, row / up));
      if (row < up && column < across) {
        const at = row * (across + 1) + column;
        const above = at + across + 1;
        index.push(at, at + 1, above, at + 1, above + 1, above);
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return painted(shape, part, dyes);
}

function painted(shape, part, dyes) {
  const flat = new BufferGeometry();
  const { position, normal } = shape.attributes;
  flat.setAttribute("position", position);
  flat.setAttribute("normal", normal);
  flat.setAttribute("part", new BufferAttribute(new Float32Array(position.count).fill(part), 1));
  flat.setAttribute("dye", new BufferAttribute(new Float32Array(dyes ?? position.count * 2), 2));
  flat.setIndex(shape.index);
  return flat;
}

// ---- The face ----

const faceWidth = through([
  [1.655, 0.11],
  [1.69, 0.185],
  [1.73, 0.238],
  [1.825, 0.3],
  [1.947, 0.335],
  [2.135, 0.35],
  [2.25, 0.352],
  [2.31, 0.335],
  [2.42, 0.22],
]);
const faceDepth = through([
  [1.655, 1.42],
  [1.67, 1.56],
  [1.695, 1.635],
  [1.735, 1.655],
  [1.79, 1.635],
  [1.86, 1.635],
  [1.95, 1.62],
  [2.05, 1.6],
  [2.135, 1.59],
  [2.22, 1.612],
  [2.3, 1.606],
  [2.42, 1.55],
]);
const noseRidge = through([
  [1.898, 0],
  [1.91, 0.07],
  [1.928, 0.12],
  [1.95, 0.132],
  [1.975, 0.126],
  [2.04, 0.096],
  [2.1, 0.068],
  [2.15, 0.045],
  [2.2, 0.022],
  [2.25, 0],
]);

// The eye: where its middle is, half its length, and how high its lids stand over the line between its corners.
const EYE = { x: 0.16, y: 2.13, long: 0.098, over: 0.043, under: 0.026 };
/** How far out of the eye a place is: below 0 inside. */
function outOfEye(x, y) {
  const along = (x - EYE.x) / EYE.long;
  const up = y - EYE.y - 0.05 * (x - EYE.x);
  const open = Math.max(0, 1 - along * along);
  const lid = up > 0 ? up - EYE.over * open ** 0.7 : -up - EYE.under * open;
  return Math.max(lid, (Math.abs(along) - 1) * EYE.long);
}

function features(x, y) {
  const ridge = noseRidge(y);
  const thin = lerp(0.046, 0.03, clamp((y - 1.94) / 0.12, 0, 1));
  const eye = outOfEye(x, y);
  const lips = Math.max(0, 1 - (x / 0.108) ** 2);
  const parting = 1.829 + 0.08 * x * x;
  return (
    ridge * Math.exp(-(Math.abs(x / thin) ** 2.1)) +
    0.056 * hill(x, y, 0.054, 1.927, 0.025, 0.022) + // the wings of the nose
    0.014 * hill(x, y, 0.2, 1.98, 0.1, 0.075) + // cheeks
    0.024 * hill(x, y, 0.16, 2.23, 0.13, 0.026) - // the brow
    0.042 * hill(x, y, 0.15, 2.135, 0.115, 0.052) -
    0.02 * hill(x, y, 0.075, 2.12, 0.035, 0.05) +
    0.03 * Math.sqrt(Math.max(0, 1 - ((x - EYE.x) / 0.1) ** 2 - ((y - EYE.y - 0.008) / 0.046) ** 2)) +
    0.013 * Math.exp(-(((eye - 0.008) / 0.0075) ** 2)) + // the rims of the lids
    0.048 * lips ** 0.7 * Math.exp(-(((y - parting - 0.021) / 0.021) ** 2)) +
    0.044 * lips * Math.exp(-(((y - parting + 0.023) / 0.021) ** 2)) -
    0.016 * lips * Math.exp(-(((y - parting) / 0.006) ** 2)) -
    0.012 * hill(x, y, 0.118, 1.826, 0.018, 0.02) -
    0.014 * hill(x, y, 0, 1.765, 0.07, 0.014) -
    0.008 * hill(x, y, 0, 1.878, 0.011, 0.02)
  );
}

const face = () =>
  sheet(150, 190, SKIN, (across, up) => {
    const y = lerp(1.655, 2.42, up);
    const turn = (across * 2 - 1) * QUARTER;
    const x = faceWidth(y) * Math.sin(turn);
    const front = Math.cos(turn) ** 0.72;
    return [x, y, lerp(1.1, faceDepth(y), front) + features(Math.abs(x), y) * smooth(front * 2)];
  });

// An ear: a shell with a rim and a lobe, set flat against the cloth.
const ear = (side) =>
  sheet(28, 40, SKIN, (across, up) => {
    const angle = across * Math.PI * 2;
    const out = up;
    const long = 0.128 - 0.02 * Math.sin(angle);
    const rim = Math.exp(-(((out - 0.74) / 0.16) ** 2)) * 0.05 + (1 - out) * 0.012;
    const lobe = 0.03 * hill(Math.cos(angle) * out, Math.sin(angle) * out, 0.1, -0.72, 0.3, 0.2);
    return [
      side * (0.392 + Math.cos(angle) * out * 0.044 - Math.sin(angle) * out * 0.012),
      2.075 + Math.sin(angle) * out * long,
      1.17 - Math.cos(angle) * out * 0.075 + rim + lobe - 0.06 * smooth((out - 0.9) * 10),
    ];
  });

// ---- The headcloth ----

const CORNER = { x: 0.479, y: 2.553 };
const TIP = { x: 0.873, y: 1.69 };
const TOP = 2.668;
const clothWidth = (y) =>
  y > CORNER.y
    ? CORNER.x * Math.sqrt(Math.max(0, 1 - ((y - CORNER.y) / (TOP - CORNER.y)) ** 2))
    : lerp(TIP.x, CORNER.x, (y - TIP.y) / (CORNER.y - TIP.y));
const clothBack = through([
  [1.55, 0.62],
  [1.69, 0.5],
  [2.0, 0.44],
  [2.3, 0.47],
  [2.5, 0.64],
  [2.6, 0.88],
  [2.668, 1.17],
]);
const STRIPE = 0.088;
const pleat = (stripe) => 0.007 * Math.cos(stripe * Math.PI * 2);

// The two wings, flat and facing forward, from the corners at the top to the points beside the jaw.
const wing = (side) =>
  sheet(
    12,
    120,
    CLOTH,
    (across, up) => {
      const y = lerp(TIP.y - 0.02, CORNER.y, up);
      const x = lerp(0.2, clothWidth(y), across);
      const fold = pleat(y / STRIPE);
      return [side * x * (1 + fold * across), y, CLOTH_FRONT + fold * (1 - across) - 0.03 * across * across];
    },
    (_, up) => [lerp(TIP.y - 0.02, CORNER.y, up) / STRIPE, 0],
  );

// The bag of cloth behind.
const behind = () =>
  sheet(
    56,
    110,
    CLOTH,
    (across, up) => {
      const y = lerp(1.55, TOP, 1 - (1 - up) ** 1.4);
      const turn = across * Math.PI;
      const front = y > CORNER.y ? lerp(CLOTH_FRONT, 1.19, (y - CORNER.y) / (TOP - CORNER.y)) : CLOTH_FRONT;
      const wide = y < TIP.y ? TIP.x * (1 - ((TIP.y - y) / 0.14) ** 2 * 0.25) : clothWidth(y);
      const size = 1 + pleat(y / STRIPE);
      const edge = front - 0.03 * smooth((CORNER.y + 0.02 - y) / 0.06);
      return [
        Math.cos(turn) * wide * size,
        y,
        edge - (edge - Math.min(edge, clothBack(y))) * Math.sin(turn) ** 0.85 * size,
      ];
    },
    (_, up) => [lerp(1.55, TOP, 1 - (1 - up) ** 1.4) / STRIPE, 0],
  );

// Over the forehead: from a band that sits on the brow, up and back to the edge of the bag. Its stripes run backwards.
const RAYS = 15;
const forehead = () =>
  sheet(
    120,
    36,
    CLOTH,
    (across, up) => {
      const turn = (across * 2 - 1) * QUARTER;
      const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
      const start = [0.392 * sin, 2.318 - 0.05 * sin * sin, lerp(1.17, 1.645, cos ** 0.72)];
      const end = [CORNER.x * sin, CORNER.y + (TOP - CORNER.y) * cos, lerp(CLOTH_FRONT - 0.02, 1.2, cos)];
      const over = [
        lerp(start[0], end[0], 0.62),
        lerp(CORNER.y - 0.02, TOP - 0.015, cos),
        lerp(start[2], end[2], 0.14),
      ];
      const t = up;
      const place = start.map(
        (value, i) => value * (1 - t) ** 2 + 2 * over[i] * t * (1 - t) + end[i] * t * t,
      );
      const swell =
        up < 0.12 ? 0.012 * Math.sin((up / 0.12) * Math.PI) : pleat(across * RAYS) * smooth((1 - up) * 6);
      return [place[0] * (1 + swell), place[1] + swell * 0.5, place[2] + swell];
    },
    (across, up) => [across * RAYS, up < 0.115 ? 1 : 0],
  );

// The lappets that hang down on the chest. The table is how far forward the chest is, at four places across.
const lappetEdge = through([
  [1.02, 0.4],
  [1.05, 0.5],
  [1.16, 0.595],
  [1.3, 0.632],
  [1.49, 0.7],
  [1.6, 0.79],
  [1.69, 0.873],
]);
const CHEST = [0.28, 0.45, 0.6, 0.75].map((x, i) => ({
  x,
  far: through(
    [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.69].map((y, row) => [
      y,
      [
        [1.52, 1.5, 1.47, 1.43, 1.39, 1.35, 1.29, 1.25],
        [1.45, 1.43, 1.4, 1.36, 1.3, 1.23, 1.13, 1.05],
        [1.39, 1.37, 1.32, 1.27, 1.17, 1.06, 0.95, 0.9],
        [1.28, 1.23, 1.18, 1.1, 0.97, 0.85, 0.8, 0.8],
      ][i][row],
    ]),
  ),
}));
function chestAt(x, y) {
  const next = clamp(
    CHEST.findIndex((one) => one.x >= x),
    1,
    CHEST.length - 1,
  );
  const [near, far] = x > CHEST.at(-1).x ? CHEST.slice(-2) : [CHEST[next - 1], CHEST[next]];
  return lerp(near.far(y), far.far(y), clamp((x - near.x) / (far.x - near.x), 0, 1));
}
const lappet = (side) =>
  sheet(
    20,
    80,
    CLOTH,
    (across, up) => {
      const y = lerp(1.02, TIP.y, up);
      // The first and the last piece go down into the chest, as its edges.
      const share = clamp((across - 0.05) / 0.9, 0, 1);
      const x = lerp(0.285, lappetEdge(y), share);
      const lies = Math.max(chestAt(x, y) + 0.05, CLOTH_FRONT + (TIP.y - y) * 0.36);
      const down = across < 0.02 || across > 0.98 || up < 0.001 ? 0.3 : 0;
      const joined = Math.max(
        lerp(lies, CLOTH_FRONT, smooth((up - 0.86) * 9) * smooth(share * 3)),
        chestAt(x, y) + 0.045,
      );
      return [side * x, y, joined + pleat(y / 0.05) * 0.6 - down];
    },
    (_, up) => [lerp(1.02, TIP.y, up) / 0.05, 0],
  );

// ---- What belongs to a pharaoh ----

// The braided beard, tied on under the chin. Pieces of the real one are in London and Cairo.
const beard = () =>
  sheet(
    40,
    90,
    BEARD,
    (across, up) => {
      const down = clamp((1 - up) / 0.97, 0, 1);
      const y = 1.725 - down * 0.52;
      const wide = lerp(0.102, 0.136, down);
      const [front, back] = [1.7 + 0.2 * down ** 1.15, 1.25];
      const angle = across * Math.PI * 2;
      const squarer = (value) => Math.sign(value) * Math.abs(value) ** 0.42;
      const size = up < 0.02 ? 0 : 1 + 0.02 * Math.cos(down * 34);
      return [
        squarer(Math.sin(angle)) * wide * size,
        y,
        lerp(back, front, 0.5) +
          squarer(Math.cos(angle)) * ((front - back) / 2) * (size ? 1 + (size - 1) * 0.5 : 0),
      ];
    },
    (_, up) => [(1 - up) * 11, 0],
  );

// The cobra over the forehead, rearing up with its hood spread.
function cobra() {
  const ball = (x, y, z, wide, high, deep) =>
    new SphereGeometry(1, 18, 14).scale(wide, high, deep).translate(x, y, z);
  return [
    ball(0, 2.375, 1.665, 0.047, 0.085, 0.026),
    ball(0, 2.465, 1.685, 0.024, 0.026, 0.042),
    ball(0, 2.5, 1.6, 0.017, 0.03, 0.09),
  ];
}

export const sphinxHead = () =>
  mergeGeometries([
    face(),
    ear(-1),
    ear(1),
    painted(new CylinderGeometry(0.25, 0.27, 0.6, 40, 1, true).translate(0, 1.62, 1.12), SKIN),
    wing(-1),
    wing(1),
    behind(),
    forehead(),
    lappet(-1),
    lappet(1),
    beard(),
    ...cobra().map((shape) => painted(shape, GOLD)),
  ]);

const number = (value) => value.toFixed(4);
const PAINT = `#include <color_fragment>
{
  float X = abs(headAt.x), y = headAt.y, z = headAt.z;
  float dots = max(length(dFdx(headAt)), length(dFdy(headAt)));
  // The stone: the same rock as the body, in flat beds, with grit and small holes in it.
  float big = wear(headAt * 2.1), mid = wear(headAt * 6.0), small = wear(headAt * 19.0), grit = wear(headAt * 52.0);
  float speck = wear(headAt * 120.0) - 0.5;
  // Only small holes, and none to speak of in the face, which its sculptors rubbed smooth.
  float pits = smoothstep(0.72, 0.84, wear(headAt * vec3(61.0, 83.0, 61.0))) * (headPart < 0.5 ? 0.0 : 0.35);
  float bed = y + big * 0.1 + mid * 0.02;
  float soft = smoothstep(0.58, 0.4, wear(vec3(bed * 14.0, 3.7, 1.3)) * 0.65 + wear(vec3(bed * 36.0, 8.1, 5.2)) * 0.35);
  vec3 stone = mix(vec3(0.86, 0.73, 0.53), vec3(0.72, 0.58, 0.40), soft * (headPart < 0.5 ? 0.3 : 0.55) + (mid - 0.5) * 0.3);
  float near = 1.0 - smoothstep(0.01, 0.035, dots);
  float finest = 1.0 - smoothstep(0.003, 0.009, dots);
  float smoothed = headPart < 0.5 ? 0.16 : 0.8;
  stoneHigh = (mid * 0.018 * smoothed + small * (0.003 + 0.004 * smoothed) + grit * 0.0032 - soft * 0.012 * smoothed - pits * 0.004) * near + speck * 0.0016 * finest;
  // The paint is earth and ground glass in thin coats: the stone shows through it, most where it stands out.
  vec3 paint = vec3(0.74, 0.47, 0.34);
  float thick = 0.58;
  float line = 0.0;
  if (headPart < 0.5) {
    if (z > 1.2 && y > 1.66) {
      float along = X / 0.106;
      float round = max(0.0, 1.0 - along * along);
      float meet = 1.829 + 0.08 * X * X;
      float lips = y > meet ? y - meet - 0.036 * pow(round, 0.8) * (1.0 - 0.2 * exp(-X * X * 1800.0)) : meet - y - 0.042 * round;
      layOn(paint, max(X - 0.106, lips), vec3(0.68, 0.39, 0.29), dots);
      line = max(line, 0.7 * within(max(X - 0.104, abs(y - meet) - 0.0035), dots));
      // The eye is cut into the stone, and so are the brow and the line that runs on towards the ear.
      vec2 eye = vec2(X - ${number(EYE.x)}, y - ${number(EYE.y)} - 0.05 * (X - ${number(EYE.x)}));
      float open = max(0.0, 1.0 - pow(eye.x / ${number(EYE.long)}, 2.0));
      float lid = eye.y > 0.0 ? eye.y - ${number(EYE.over)} * pow(open, 0.7) : -eye.y - ${number(EYE.under)} * open;
      float outside = max(lid, abs(eye.x) - ${number(EYE.long)});
      layOn(paint, outside, vec3(0.85, 0.76, 0.61), dots);
      layOn(paint, max(length(eye - vec2(-0.004, 0.012)) - 0.033, outside), vec3(0.50, 0.36, 0.26), dots);
      line = max(line, 0.75 * within(abs(outside - 0.002) - 0.004, dots));
      float tail = max(abs(eye.y - 0.002) - 0.008, max(0.09 - eye.x, eye.x - 0.17));
      float brow = 2.236 - 1.9 * pow(X - 0.15, 2.0);
      float hair = max(abs(y - brow) - 0.011 * smoothstep(0.03, 0.09, X), max(0.05 - X, X - 0.3));
      float raised = max(smoothstep(0.004, -0.004, tail), smoothstep(0.004, -0.004, hair));
      stoneHigh += raised * 0.008;
      paint = mix(paint, vec3(0.33, 0.31, 0.32), raised * 0.72);
    }
  } else if (headPart < 1.5) {
    float wide = max(fwidth(headDye.x), 1e-5);
    float away = abs(fract(headDye.x) - 0.5) - 0.19;
    paint = mix(vec3(0.84, 0.68, 0.41), vec3(0.30, 0.43, 0.56), clamp(0.5 + away / wide, 0.0, 1.0));
    paint = mix(paint, vec3(0.84, 0.67, 0.38), smoothstep(0.45, 0.55, headDye.y));
    line = (1.0 - smoothstep(0.03, 0.03 + wide * 1.5, abs(away))) * (1.0 - smoothstep(0.1, 0.3, wide)) * (1.0 - headDye.y);
  } else if (headPart > 2.5) {
    float wide = max(fwidth(headDye.x), 1e-5);
    float away = abs(fract(headDye.x) - 0.5);
    paint = vec3(0.31, 0.40, 0.49);
    line = (1.0 - smoothstep(0.07, 0.07 + wide * 1.5, away)) * (1.0 - smoothstep(0.1, 0.3, wide));
  } else {
    paint = vec3(0.85, 0.67, 0.36);
    thick = 0.8;
    if (z > 1.675 && y < 2.43) {
      layOn(paint, max(X - 0.018, abs(y - 2.375) - 0.04), vec3(0.64, 0.33, 0.25), dots);
    }
  }
  // Hollows keep the shade, and dust.
  float hollow = 0.0;
  if (headPart < 0.5 && z > 1.2) {
    hollow = 0.34 * exp(-pow((X - 0.13) / 0.11, 2.0) - pow((y - 2.19) / 0.022, 2.0)) +
      0.3 * exp(-pow((X - 0.075) / 0.03, 2.0) - pow((y - 2.12) / 0.06, 2.0)) +
      0.35 * exp(-pow(X / 0.07, 2.0) - pow((y - 1.896) / 0.014, 2.0)) +
      0.3 * exp(-pow(X / 0.08, 2.0) - pow((y - 1.768) / 0.014, 2.0)) +
      0.3 * smoothstep(2.25, 2.3, y);
  }
  stoneHigh -= line * 0.006 * near;
  thick *= 0.72 + 0.56 * smoothstep(0.3, 0.68, big * 0.35 + small * 0.4 + grit * 0.25);
  vec3 seen = mix(stone, paint, clamp(thick, 0.0, 1.0));
  seen *= (0.9 + 0.2 * mid) * (0.9 + 0.2 * mix(0.5, grit, near)) * (1.0 - 0.2 * pits * near) * (1.0 - 0.45 * line) * (1.0 + speck * 0.3 * finest) * (1.0 - hollow * vec3(0.7, 0.85, 1.0));
  diffuseColor.rgb = seen * seen * (seen * 0.3 + 0.7);
}`;
const NAMES = "varying vec3 headAt;\nvarying float headPart;\nvarying vec2 headDye;\n";

export const sphinxHeadLook = new MeshStandardMaterial({ color: "#fff", roughness: 0.95, side: DoubleSide });
sphinxHeadLook.onBeforeCompile = (shader) => {
  shader.vertexShader =
    NAMES +
    "attribute float part;\nattribute vec2 dye;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      () => "#include <begin_vertex>\nheadAt = position;\nheadPart = part;\nheadDye = dye;",
    );
  shader.fragmentShader =
    NAMES +
    `float stoneHigh = 0.0;
${STONE_NOISE}
float within(float away, float dots) { return clamp(0.5 - away / max(dots, 1e-5), 0.0, 1.0); }
void layOn(inout vec3 paint, float away, vec3 colour, float dots) {
  paint = mix(paint, colour, clamp(0.5 - away / max(dots, 1e-5), 0.0, 1.0));
}
` +
    shader.fragmentShader
      .replace("#include <color_fragment>", () => PAINT)
      .replace("#include <normal_fragment_begin>", () => unevenBy("stoneHigh"));
};
sphinxHeadLook.customProgramCacheKey = () => "sphinx head";
