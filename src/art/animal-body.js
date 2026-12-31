// What every animal is made of: rounded bodies with a soft coat, legs in two pieces, eyes, and the joints that bend them.
// Everything is made three times: finely for close by, with fewer pieces for further off, and with very few for high up.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { clamp, lerp } from "../lib/maths.js";

const CLOSE = { sides: 1.5, between: 3, cap: [0.92, 0.72, 0.4] };
const FAR = { sides: 0.8, between: 1, cap: [0.6] };
// From high up nobody sees an eye or a claw.
const HIGH_UP = { sides: 0.6, between: 1, cap: [], least: 0.0062 };
let detail = CLOSE;
export function asSeenFrom(from, make) {
  detail = { "": CLOSE, far: FAR, high: HIGH_UP }[from];
  const made = make();
  detail = CLOSE;
  return made;
}

const chanceAt = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
function patches(x, y) {
  const [left, low] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - left, y - low].map((share) => share * share * (3 - 2 * share));
  return lerp(
    lerp(chanceAt(left, low), chanceAt(left + 1, low), a),
    lerp(chanceAt(left, low + 1), chanceAt(left + 1, low + 1), a),
    b,
  );
}
const slide = (from, to, value) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};

// A smooth line through all the rings.
function through(rings, at) {
  const i = Math.min(rings.length - 2, Math.floor(at));
  const share = at - i;
  const ring = (k) => rings[clamp(k, 0, rings.length - 1)];
  const [a, b, c, d] = [ring(i - 1), ring(i), ring(i + 1), ring(i + 2)];
  return b.map((value, k) => {
    const smooth =
      value +
      0.5 *
        share *
        (c[k] -
          a[k] +
          share * (2 * a[k] - 5 * value + 4 * c[k] - d[k] + share * (3 * (value - c[k]) + d[k] - a[k])));
    return k > 2 ? Math.max(0.0004, smooth) : smooth;
  });
}

// A rounded shape through a row of rings. Each ring is [x, y, z, half its height, half its width]. `below` is the colour of the
// belly and `above` that of the back, `spots` lies over the coat in patches, and `bands` gives each piece between two rings a
// colour of its own.
export function body(rings, colour, options = {}) {
  if (detail.least && Math.max(...rings.map((ring) => Math.max(ring[3], ring[4]))) < detail.least) {
    return shapeOf([], [], []);
  }
  const { below = null, above = null, spots = null, bands = null, patch = 16 } = options;
  const sides = Math.max(4, Math.round((options.sides ?? 8) * detail.sides));
  const [base, under, over, spot] = [colour, below, above, spots].map((tint) => tint && new Color(tint));
  const striped = bands?.map((band) => new Color(band));
  const rows = [];
  const last = rings.length - 1;
  for (let i = 0; i <= last * detail.between; i++) {
    rows.push({ ring: through(rings, i / detail.between), at: i / detail.between });
  }
  const slopes = rows.map((_, i) => {
    const before = rows[Math.max(0, i - 1)].ring;
    const after = rows[Math.min(rows.length - 1, i + 1)].ring;
    return Math.atan2(after[1] - before[1], after[0] - before[0]);
  });
  rows.forEach((row, i) => (row.slope = slopes[i]));
  // Round off both ends.
  const cap = (row, way) => {
    const [x, y, z, tall, wide] = row.ring;
    const out = Math.min(tall, wide) * 0.75;
    return [...detail.cap, 0.02].map((size) => {
      const ahead = way * out * Math.sqrt(1 - size * size);
      return {
        ...row,
        ring: [x + Math.cos(row.slope) * ahead, y + Math.sin(row.slope) * ahead, z, tall * size, wide * size],
      };
    });
  };
  const all = [...cap(rows[0], -1).reverse(), ...rows, ...cap(rows.at(-1), 1)];

  const places = [];
  const colours = [];
  const tint = new Color();
  for (const {
    ring: [x, y, z, tall, wide],
    slope,
    at,
  } of all) {
    for (let k = 0; k < sides; k++) {
      const angle = (k / sides) * Math.PI * 2;
      const up = Math.cos(angle);
      places.push(
        x - Math.sin(slope) * up * tall,
        y + Math.cos(slope) * up * tall,
        z + Math.sin(angle) * wide,
      );
      tint.copy(striped ? striped[Math.min(striped.length - 1, Math.floor(at + 0.001))] : base);
      const cloud = patches(x * patch + 9, up * 1.6 + Math.sin(angle) * 1.3 + 7);
      // The way up, also where the rings run from front to back.
      const top = Math.cos(slope) < 0 ? -up : up;
      if (spot) {
        tint.lerp(spot, slide(0.46, 0.54, cloud));
      }
      if (over) {
        tint.lerp(over, slide(0.45, 0.95, top));
      }
      if (under) {
        tint.lerp(under, slide(-0.2, -0.75, top));
      }
      tint.multiplyScalar(0.95 + cloud * 0.1);
      colours.push(tint.r, tint.g, tint.b);
    }
  }
  const order = [];
  for (let i = 0; i < all.length - 1; i++) {
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides;
      const [a, b] = [i * sides, (i + 1) * sides];
      order.push(a + k, a + next, b + next, a + k, b + next, b + k);
    }
  }
  return shapeOf(places, colours, order);
}

export function shapeOf(places, colours, order) {
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.setIndex(order);
  shape.computeVertexNormals();
  return shape;
}

// ---- What can move ----
// Every corner knows the joint it turns with: where that is, and which kind. The third number is how far the bend is spread
// for a neck or a tail, how high the knee is for a leg, and where the outer half begins for a wing.
export const NECK = 1;
export const LEG = 2;
export const OTHER_LEG = 3;
export const WING = 4;
export const WING_TIP = 5;
export const UPPER_JAW = 6;
export const LOWER_JAW = 7;
export const TAIL = 8;
// Added to a leg: below its knee, a hind leg, one with paws, and a bird's.
export const SHIN = 10;
export const BACK = 20;
export const PAW = 40;
export const BIRD = 80;

export function joined(shapes, kind = 0, x = 0, y = 0, z = 0) {
  return [shapes].flat(4).map((shape) => {
    const { count } = shape.attributes.position;
    const joints = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      joints.set([x, y, z, kind], i * 4);
    }
    shape.setAttribute("joint", new BufferAttribute(joints, 4));
    return shape;
  });
}
export const still = (...shapes) => joined(shapes);
export const both = (make) => [-1, 1].flatMap(make);

// A line of places [x, y, thickness, width] in the middle of the animal: a neck, a bill or a tail.
export const along = (points, colour, options = {}) =>
  body(
    points.map(([x, y, thick, wide = thick]) => [x, y, 0, thick, wide]),
    colour,
    { sides: 5, ...options },
  );

export const bump = (x, y, z, size, colour, long = 1) =>
  body(
    [
      [x - size * 0.5 * long, y, z, size * 0.86, size * 0.86],
      [x + size * 0.5 * long, y, z, size * 0.86, size * 0.86],
    ],
    colour,
    { sides: 5 },
  );
// Dark, with a spark of light in it.
export const eyes = (x, y, out, size, colour = "#17110e") =>
  both((side) => [
    bump(x, y, side * out, size, colour),
    detail === CLOSE
      ? bump(x + size * 0.35, y + size * 0.5, side * (out + size * 0.62), size * 0.3, "#fff6e0")
      : [],
  ]);

// One leg in two pieces, that bends at the knee. `foot` is "hoof", "paw" or "pad".
function leg({
  x,
  side,
  spread,
  top,
  thick,
  coat,
  back = false,
  foot = "hoof",
  stocking = coat,
  hock = 1,
  strong = 1,
}) {
  const z = side * spread;
  const knee = top * (back ? 0.47 : 0.44);
  const behind = back ? top * 0.11 * hock : 0;
  const ends = { hoof: "#2f2520", paw: stocking, pad: "#54483f" }[foot];
  const upper = body(
    back
      ? [
          [x + thick * 0.3, top * 1.08, z * 0.72, thick * 3 * strong, thick * 1.7 * strong],
          [x + thick * 0.7, top * 0.84, z * 0.96, thick * 2.5 * strong, thick * 1.6 * strong],
          [x + thick * 0.2, top * 0.64, z, thick * 1.45, thick * 1.1],
          [x - behind, knee, z, thick * 0.98, thick * 0.82],
        ]
      : [
          [x - thick * 0.3, top * 1.04, z * 0.78, thick * 2.3 * strong, thick * 1.5 * strong],
          [x, top * 0.78, z, thick * 1.55 * strong, thick * 1.25],
          [x + thick * 0.1, top * 0.58, z, thick * 1.12, thick * 0.98],
          [x, knee, z, thick * 1.02, thick * 0.9],
        ],
    coat,
    { sides: 6 },
  );
  const foreX = x + (back ? -behind * 0.25 : thick * 0.15);
  const lower = [
    body(
      [
        [x - behind, knee * 1.03, z, thick * 0.96, thick * 0.84],
        [x - behind * 0.8, knee * 0.6, z, thick * 0.68, thick * 0.62],
        [foreX, knee * 0.2 + thick * 0.4, z, thick * 0.74, thick * 0.66],
        [foreX + thick * 0.2, thick * 0.9, z, thick * 0.9, thick * 0.8],
      ],
      stocking,
      { sides: 5 },
    ),
    foot === "hoof"
      ? body(
          [
            [foreX + thick * 0.15, thick * 1.1, z, thick * 0.92, thick * 0.84],
            [foreX + thick * 0.45, thick * 0.2, z, thick * 1.22, thick * 1.02],
          ],
          ends,
          { sides: 5 },
        )
      : body(
          [
            [foreX - thick * 0.5, thick * 0.55, z, thick * 0.55, thick * 0.85],
            [foreX + thick * 0.6, thick * 0.62, z, thick * 0.62, thick * 1.08],
            [foreX + thick * 1.7, thick * 0.42, z, thick * 0.42, thick * 0.9],
          ],
          ends,
          { sides: 6 },
        ),
  ];
  const kind = (side > 0 !== back ? LEG : OTHER_LEG) + (back ? BACK : 0) + (foot === "paw" ? PAW : 0);
  return [...joined(upper, kind, x, top * 0.96, knee), ...joined(lower, kind + SHIN, x, top * 0.96, knee)];
}
// Legs in pairs across from each other, as an animal trots.
export const fourLegs = ({ front, back, spread, top, ...rest }) =>
  both((side) => [
    leg({ ...rest, x: front, side, spread, top }),
    leg({
      ...rest,
      x: back,
      side,
      spread: spread * (rest.wideBehind ?? 1),
      top: top * (rest.behind ?? 1.04),
      back: true,
    }),
  ]).flat();

// The shader's side of it: `pose` is legs or wings, neck, jaw or wing tips, and tail. `bend` is how far the legs are lifted, how
// far the animal has lain down, and how far the tail swings to the side.
export const JOINT_NAMES = `
attribute vec4 joint;
attribute vec4 pose;
attribute vec4 bend;
vec3 turnUp(vec3 at, vec2 middle, float angle) {
  vec2 from = at.xy - middle;
  float c = cos(angle);
  float s = sin(angle);
  return vec3(middle + vec2(c * from.x - s * from.y, s * from.x + c * from.y), at.z);
}
vec3 beat(vec3 at, float height, float root, float angle) {
  float hand = sign(at.z);
  vec2 from = vec2(at.z * hand - root, at.y - height);
  float c = cos(angle);
  float s = sin(angle);
  return vec3(at.x, height + s * from.x + c * from.y, hand * (root + c * from.x - s * from.y));
}
vec3 bentAt(vec3 at) {
  float kind = joint.w;
  if (kind < 0.5) return at;
  if (kind < 1.5) return turnUp(at, joint.xy, pose.y * smoothstep(-0.2, 1.0, length(at.xy - joint.xy) / max(joint.z, 0.001)));
  if (kind > 3.5 && kind < 4.5) return beat(at, joint.y, joint.x, pose.x);
  if (kind > 4.5 && kind < 5.5) return beat(beat(at, joint.y, joint.z, pose.z), joint.y, joint.x, pose.x);
  if (kind > 5.5 && kind < 6.5) return turnUp(at, joint.xy, pose.z);
  if (kind > 6.5 && kind < 7.5) return turnUp(at, joint.xy, -pose.z * 0.45);
  if (kind > 7.5 && kind < 8.5) {
    float share = smoothstep(-0.2, 1.0, length(at.xy - joint.xy) / max(joint.z, 0.001));
    vec3 moved = turnUp(at, joint.xy, pose.w * share);
    moved.z += (joint.x - moved.x + joint.y - moved.y) * bend.z * share;
    return moved;
  }
  bool bird = kind > 79.0;
  if (bird) kind -= 80.0;
  bool paw = kind > 39.0;
  if (paw) kind -= 40.0;
  bool back = kind > 19.0;
  if (back) kind -= 20.0;
  bool shin = kind > 9.0;
  if (shin) kind -= 10.0;
  float hand = kind < 2.5 ? 1.0 : -1.0;
  float up = 1.0 - bend.y;
  float lifted = max(0.0, bend.x * hand) * up;
  // On its back legs an animal stands bent under itself, with the front ones drawn up and their knees folded. In a jump all four
  // are drawn up.
  float rear = max(0.0, bend.w);
  float tuck = max(0.0, -bend.w);
  float thigh = pose.x * hand * up;
  float knee;
  if (back) {
    // The heel goes up and back, and the foot comes forward under it.
    thigh += bend.y * (bird ? -0.95 : 1.15) - lifted * (bird ? 0.5 : 0.38) - rear - tuck * 0.75;
    knee = bend.y * (bird ? 2.3 : 0.32) + lifted * (bird ? 1.25 : 0.85) + rear * 0.75 + tuck * 1.15;
  } else {
    float drawn = rear + tuck * 0.65;
    thigh += bend.y * (paw ? -0.5 : 0.55) + drawn * (0.95 - hand * 0.16);
    knee = bend.y * (paw ? 1.95 : -2.35) - lifted * 1.25 - drawn * (1.85 + hand * 0.2);
  }
  if (shin) at = turnUp(at, joint.xz, knee);
  return turnUp(at, joint.xy, thigh);
}
`;
export const JOINT_WORK = `#include <begin_vertex>
transformed = bentAt(transformed);`;
// The light has to follow the limb that turned.
export const JOINT_LIGHT = `#include <beginnormal_vertex>
if (joint.w > 0.5) {
  vec3 here = bentAt(position);
  vec3 aside = normalize(abs(objectNormal.y) < 0.9 ? cross(objectNormal, vec3(0.0, 1.0, 0.0)) : cross(objectNormal, vec3(1.0, 0.0, 0.0)));
  vec3 other = cross(objectNormal, aside);
  vec3 turned = cross(bentAt(position + aside * 0.002) - here, bentAt(position + other * 0.002) - here);
  objectNormal = length(turned) > 0.0 ? normalize(turned) : objectNormal;
}`;
