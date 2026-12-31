// The head of the great Sphinx: a round, calm young face with big painted eyes and a small smile, in a striped royal headcloth.
// The shapes are worked out here and the paint is drawn in the material, so its edges stay sharp however near you come.
import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, lerp } from "../lib/maths.js";
import { grainPicture } from "./worn.js";

const SKIN = 0;
const CLOTH = 1;
const GOLD = 2;
const FACE = { y: 2.1, z: 1.2, wide: 0.41, high: 0.45, deep: 0.47 };

const hill = (x, y, midX, midY, wide, high) =>
  Math.exp(-(((x - midX) / wide) ** 2) - ((y - midY) / high) ** 2);

// How far the features stand out from the round of the face, for a place on one half of it.
const features = (x, y) =>
  0.062 * hill(x, y, 0, 1.985, 0.045, 0.036) + // the tip of the nose, and its bridge
  0.034 * hill(x, y, 0, 2.06, 0.03, 0.07) +
  0.018 * hill(x, y, 0.045, 1.968, 0.024, 0.02) +
  0.026 * hill(x, y, 0.22, 1.93, 0.1, 0.09) + // cheeks
  0.026 * hill(x, y, 0, 1.853, 0.085, 0.03) + // lips
  0.022 * hill(x, y, 0, 1.73, 0.08, 0.05) + // chin
  0.012 * hill(x, y, 0.15, 2.245, 0.1, 0.03) -
  0.02 * hill(x, y, 0.15, 2.115, 0.09, 0.055) -
  0.012 * hill(x, y, 0.125, 1.872, 0.02, 0.02);

function face() {
  const shape = new SphereGeometry(1, 72, 56);
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const jaw = 1 - 0.1 * clamp(-y - 0.25, 0, 1); // a little narrower at the chin
    const atX = x * FACE.wide * jaw;
    const atY = FACE.y + y * FACE.high;
    const out = z > 0 ? features(Math.abs(atX), atY) * Math.min(1, z * 2.5) : 0;
    position.setXYZ(i, atX, atY, FACE.z + z * FACE.deep + out);
  }
  shape.computeVertexNormals();
  return shape;
}

// The headcloth in rings from the shoulders up: [height, half its width, its front, its back].
const RINGS = [
  [1.6, 0.7, 1.26, 0.7],
  [1.66, 0.725, 1.29, 0.66],
  [1.8, 0.69, 1.31, 0.62],
  [2.0, 0.6, 1.32, 0.6],
  [2.18, 0.525, 1.36, 0.6],
  [2.32, 0.48, 1.6, 0.62],
  ...Array.from({ length: 16 }, (_, i) => {
    const up = Math.sin(((i + 1) / 16) * (Math.PI / 2));
    const round = Math.cos(((i + 1) / 16) * (Math.PI / 2));
    return [2.32 + 0.37 * up, 0.48 * round, 1.11 + 0.5 * round, 1.11 - 0.49 * round];
  }),
];
const STEPS = 60;
const ROUND = 72;
function ringAt(y) {
  const next = Math.max(
    1,
    RINGS.findIndex(([height]) => height >= y - 1e-6),
  );
  const [from, to] = [RINGS[next - 1], RINGS[next]];
  const share = clamp((y - from[0]) / (to[0] - from[0]), 0, 1);
  return from.map((value, i) => lerp(value, to[i], share));
}

function headcloth() {
  const places = [];
  const index = [];
  const [low, high] = [RINGS[0][0], RINGS.at(-1)[0]];
  for (let step = -1; step <= STEPS; step++) {
    // More rings near the top, where it curves most. The first is only the middle of the underside.
    const share = Math.max(0, step) / STEPS;
    const y = lerp(low, high, 1 - (1 - share) ** 1.5);
    const [, wide, front, back] = ringAt(y);
    const pleat = 1 + 0.008 * Math.cos((y / STRIPE) * Math.PI * 2) * (y < 2.45 ? 1 : 0.4);
    for (let i = 0; i <= ROUND; i++) {
      const angle = (i / ROUND) * Math.PI * 2;
      const squarer = (value) => Math.sign(value) * Math.abs(value) ** 0.8;
      const size = step < 0 ? 0 : pleat;
      const middle = (front + back) / 2;
      places.push(
        squarer(Math.sin(angle)) * wide * size,
        y,
        middle + squarer(Math.cos(angle)) * ((front - back) / 2) * size,
      );
    }
  }
  const across = ROUND + 1;
  for (let step = 0; step <= STEPS; step++) {
    for (let i = 0; i < ROUND; i++) {
      const at = step * across + i;
      index.push(at, at + 1, at + across, at + 1, at + across + 1, at + across);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}
const STRIPE = 0.105;

// The cobra over the forehead, rearing up with its hood spread.
function cobra() {
  const ball = (x, y, z, wide, high, deep) =>
    new SphereGeometry(1, 16, 12).scale(wide, high, deep).translate(x, y, z);
  return [
    ball(0, 2.39, 1.645, 0.052, 0.075, 0.026),
    ball(0, 2.465, 1.67, 0.027, 0.027, 0.042),
    new TorusGeometry(0.055, 0.017, 8, 20, Math.PI).rotateX(-1.1).translate(0, 2.45, 1.565),
  ];
}

const ear = (side) => {
  const shape = new SphereGeometry(1, 20, 16).scale(0.03, 0.085, 0.055);
  return shape.rotateY(side * 0.5).translate(side * 0.415, 2.08, 1.36);
};

function parted(shape, part) {
  const flat = new BufferGeometry();
  const { position, normal } = shape.attributes;
  flat.setAttribute("position", position);
  flat.setAttribute("normal", normal);
  flat.setAttribute("part", new BufferAttribute(new Float32Array(position.count).fill(part), 1));
  flat.setIndex(shape.index);
  return flat;
}

export const sphinxHead = () =>
  mergeGeometries([
    parted(face(), SKIN),
    parted(ear(-1), SKIN),
    parted(ear(1), SKIN),
    parted(new CylinderGeometry(0.25, 0.25, 0.5, 32, 1, true).translate(0, 1.66, 1.1), SKIN),
    parted(headcloth(), CLOTH),
    ...cobra().map((shape) => parted(shape, GOLD)),
  ]);

const PAINT = `#include <color_fragment>
{
  float X = abs(headAt.x), y = headAt.y, z = headAt.z;
  float dots = max(length(dFdx(headAt)), length(dFdy(headAt)));
  float cloud = texture2D(grainPicture, headAt.xy * 0.4 + headAt.z * 0.3).r - 0.5;
  float mottle = texture2D(grainPicture, headAt.xy * 1.1 + headAt.z * 0.5).g - 0.5;
  vec3 paint = vec3(0.82, 0.47, 0.31);
  if (headPart < 0.5) {
    // Rosy cheeks, and a shadow under the chin.
    if (z > 1.3 && y > 1.62) {
      vec2 cheek = vec2(X - 0.235, y - 1.945) / vec2(0.085, 0.065);
      paint = mix(paint, vec3(0.88, 0.43, 0.32), exp(-dot(cheek, cheek)) * 0.6);
      // The mouth turns up at its corners.
      float smile = 1.848 + 1.9 * X * X;
      float lips = max(X - 0.105, abs(y - smile - 0.001) - 0.024 * sqrt(max(0.0, 1.0 - X / 0.105)) - 0.003 * step(X, 0.04));
      layOn(paint, lips, vec3(0.66, 0.25, 0.19), dots);
      layOn(paint, max(X - 0.122, abs(y - smile) - 0.0042), vec3(0.32, 0.11, 0.10), dots);
      // Big eyes, drawn round with black as people did, and a soft high brow.
      vec2 eye = vec2(X - 0.152, y - 2.108);
      float open = max(0.0, 1.0 - pow(abs(eye.x) / 0.094, 2.2));
      float lid = eye.y > 0.0 ? eye.y - 0.060 * sqrt(open) : -eye.y - 0.040 * open;
      float almond = max(lid, abs(eye.x) - 0.094);
      vec3 black = vec3(0.10, 0.09, 0.14);
      float tail = max(abs(eye.y + 0.004 - (eye.x - 0.08) * 0.10) - 0.0085, max(0.07 - eye.x, eye.x - 0.165));
      layOn(paint, tail, black, dots);
      layOn(paint, max(lid - 0.013, max(-eye.x - 0.097, eye.x - 0.106)), black, dots);
      layOn(paint, almond, vec3(0.99, 0.96, 0.88), dots);
      vec2 pupil = eye - vec2(-0.004, 0.006);
      layOn(paint, max(length(pupil) - 0.045, almond), vec3(0.36, 0.19, 0.10), dots);
      layOn(paint, max(length(pupil) - 0.029, almond), black, dots);
      layOn(paint, length(vec2(headAt.x - sign(headAt.x) * 0.148, eye.y) - vec2(-0.016, 0.023)) - 0.0105, vec3(1.0), dots);
      float brow = 2.228 - 2.6 * pow(X - 0.145, 2.0);
      layOn(paint, max(abs(y - brow) - 0.0115 * smoothstep(0.29, 0.2, X), abs(X - 0.16) - 0.115), vec3(0.14, 0.19, 0.36), dots);
    }
    paint *= 1.0 + mottle * 0.07 + cloud * 0.07;
  } else if (headPart < 1.5) {
    // The stripes dip towards the front, and a gold band goes round the forehead.
    float stripe = abs(fract((y - 0.03 * X) / ${STRIPE.toFixed(3)}) - 0.5) * ${STRIPE.toFixed(3)};
    paint = vec3(0.96, 0.75, 0.30);
    layOn(paint, stripe - 0.031, vec3(0.16, 0.38, 0.69), dots);
    float chips = texture2D(grainPicture, vec2(atan(headAt.x, z - 1.1) * 0.55, y * 0.8)).g;
    layOn(paint, (chips - 0.13) * 0.3, vec3(0.90, 0.78, 0.56), max(dots, 0.002));
    layOn(paint, max(abs(y - 2.335 + 0.10 * X * X) - 0.032, 0.0 - z), vec3(0.97, 0.76, 0.28), dots);
    layOn(paint, max(abs(abs(y - 2.335 + 0.10 * X * X) - 0.030) - 0.004, 0.0 - z), vec3(0.62, 0.40, 0.12), dots);
    paint *= 1.0 + mottle * 0.14 + cloud * 0.12;
  } else {
    paint = vec3(0.97, 0.76, 0.28);
    if (z > 1.655 && y < 2.43) {
      layOn(paint, max(X - 0.02, abs(y - 2.385) - 0.035), vec3(0.75, 0.24, 0.15), dots);
    }
  }
  diffuseColor.rgb = paint * paint * (paint * 0.3 + 0.7);
}`;
const NAMES = "varying vec3 headAt;\nvarying float headPart;\n";

export const sphinxHeadLook = new MeshStandardMaterial({ color: "#fff", roughness: 0.95 });
sphinxHeadLook.onBeforeCompile = (shader) => {
  shader.uniforms.grainPicture = { value: grainPicture() };
  shader.vertexShader =
    NAMES +
    "attribute float part;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      () => "#include <begin_vertex>\nheadAt = position;\nheadPart = part;",
    );
  shader.fragmentShader =
    NAMES +
    `uniform sampler2D grainPicture;
void layOn(inout vec3 paint, float away, vec3 colour, float dots) {
  paint = mix(paint, colour, clamp(0.5 - away / max(dots, 1e-5), 0.0, 1.0));
}
` +
    shader.fragmentShader.replace("#include <color_fragment>", () => PAINT);
};
sphinxHeadLook.customProgramCacheKey = () => "sphinx head";
