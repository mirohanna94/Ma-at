// The head of the great Sphinx: a broad, calm face like those of the carved pharaohs, with painted eyes, a braided
// beard and a striped royal headcloth.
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
const BEARD = 3;
const FACE = { y: 2.1, z: 1.2, wide: 0.4, high: 0.48, deep: 0.45 };

const hill = (x, y, midX, midY, wide, high) =>
  Math.exp(-(((x - midX) / wide) ** 2) - ((y - midY) / high) ** 2);

// How far the features stand out from the round of the face, for a place on one half of it.
const features = (x, y) =>
  0.085 * hill(x, y, 0, 1.965, 0.05, 0.05) + // the tip of the nose, its wings and its bridge
  0.075 * hill(x, y, 0, 2.06, 0.034, 0.085) +
  0.034 * hill(x, y, 0.058, 1.945, 0.026, 0.024) +
  0.02 * hill(x, y, 0.23, 1.99, 0.08, 0.06) + // cheekbones
  0.038 * hill(x, y, 0, 1.848, 0.095, 0.019) + // the upper lip and the lower
  0.036 * hill(x, y, 0, 1.806, 0.075, 0.019) +
  0.034 * hill(x, y, 0, 1.7, 0.1, 0.055) + // chin
  0.034 * hill(x, y, 0.15, 2.208, 0.12, 0.028) + // the brow, over deep eyes
  0.014 * hill(x, y, 0.15, 2.1, 0.06, 0.03) -
  0.036 * hill(x, y, 0.155, 2.105, 0.12, 0.05) -
  0.02 * hill(x, y, 0.13, 1.83, 0.022, 0.03) -
  0.016 * hill(x, y, 0, 1.762, 0.07, 0.016);

function face() {
  const shape = new SphereGeometry(1, 128, 110);
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    // Fuller than a ball at the temples and along the jaw.
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)].map(
      (value) => Math.sign(value) * Math.abs(value) ** 0.88,
    );
    const jaw = 1 + 0.07 * hill(0, y, 0, -0.55, 1, 0.35); // broad, with a square jaw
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
  [1.6, 0.77, 1.24, 0.74],
  [1.63, 0.79, 1.25, 0.7],
  [1.8, 0.735, 1.26, 0.62],
  [2.0, 0.645, 1.28, 0.6],
  [2.18, 0.55, 1.34, 0.6],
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
    ball(0, 2.39, 1.615, 0.052, 0.075, 0.026),
    ball(0, 2.465, 1.64, 0.027, 0.027, 0.042),
    new TorusGeometry(0.055, 0.017, 8, 20, Math.PI).rotateX(-1.1).translate(0, 2.45, 1.545),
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

// The braided beard that pharaohs wore, tied on under the chin. Pieces of the real one are in London and Cairo.
function beard() {
  const shape = new CylinderGeometry(1, 1, 1, 28, 60);
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const down = 0.5 - position.getY(i); // from 0 under the chin to 1 at its tip
    const size = (0.068 + 0.028 * down) * (1 + 0.05 * Math.cos(down * Math.PI * 18));
    position.setXYZ(
      i,
      position.getX(i) * size,
      1.75 - down * 0.45,
      1.5 + 0.07 * down * down + position.getZ(i) * size * 0.8,
    );
  }
  shape.computeVertexNormals();
  return shape;
}

export const sphinxHead = () =>
  mergeGeometries([
    parted(face(), SKIN),
    parted(ear(-1), SKIN),
    parted(ear(1), SKIN),
    parted(new CylinderGeometry(0.25, 0.25, 0.5, 32, 1, true).translate(0, 1.66, 1.1), SKIN),
    parted(headcloth(), CLOTH),
    parted(beard(), BEARD),
    ...cobra().map((shape) => parted(shape, GOLD)),
  ]);

const PAINT = `#include <color_fragment>
{
  float X = abs(headAt.x), y = headAt.y, z = headAt.z;
  float dots = max(length(dFdx(headAt)), length(dFdy(headAt)));
  float cloud = texture2D(grainPicture, headAt.xy * 0.4 + headAt.z * 0.3).r - 0.5;
  float mottle = texture2D(grainPicture, headAt.xy * 1.1 + headAt.z * 0.5).g - 0.5;
  vec3 paint = vec3(0.76, 0.44, 0.29);
  if (headPart < 0.5) {
    if (z > 1.25 && y > 1.62) {
      // Full lips, closed, with hardly a smile.
      float meet = 1.827 + 0.45 * X * X;
      float round = max(0.0, 1.0 - pow(X / 0.112, 2.0));
      float lips = y > meet ? y - meet - 0.030 * round * (1.0 - 0.22 * exp(-X * X * 1500.0)) : meet - y - 0.036 * round;
      layOn(paint, max(X - 0.112, lips), vec3(0.60, 0.27, 0.19), dots);
      layOn(paint, max(X - 0.118, abs(y - meet) - 0.0032), vec3(0.33, 0.14, 0.11), dots);
      // Long eyes under heavy lids, looking far away, drawn round with black as people did.
      vec2 eye = vec2(X - 0.158, y - 2.098 - 0.10 * (X - 0.158));
      float open = max(0.0, 1.0 - pow(abs(eye.x) / 0.088, 2.0));
      float lid = eye.y > 0.0 ? eye.y - 0.036 * sqrt(open) : -eye.y - 0.025 * open;
      vec3 black = vec3(0.10, 0.09, 0.13);
      layOn(paint, max(abs(eye.y + 0.10 * eye.x - 0.004) - 0.0095, max(0.075 - eye.x, eye.x - 0.19)), black, dots);
      layOn(paint, max(lid - 0.0095, max(-eye.x - 0.094, eye.x - 0.098)), black, dots);
      float almond = max(lid, abs(eye.x) - 0.088);
      layOn(paint, almond, vec3(0.93, 0.89, 0.79), dots);
      layOn(paint, max(length(eye - vec2(0.0, 0.008)) - 0.031, almond), vec3(0.12, 0.08, 0.07), dots);
      // The brow runs along above the eye, as straight as the line beside it.
      float brow = 2.204 - 1.3 * pow(max(X - 0.13, 0.0), 2.0) - 1.2 * pow(max(0.13 - X, 0.0), 2.0);
      layOn(paint, max(abs(y - brow) - 0.0115, max(0.05 - X, X - 0.325)), vec3(0.12, 0.15, 0.27), dots);
    }
    paint *= 1.0 + mottle * 0.13 + cloud * 0.12;
  } else if (headPart < 1.5) {
    // The stripes dip towards the front, and a gold band goes round the forehead.
    float stripe = abs(fract((y - 0.03 * X) / ${STRIPE.toFixed(3)}) - 0.5) * ${STRIPE.toFixed(3)};
    paint = vec3(0.96, 0.75, 0.30);
    layOn(paint, stripe - 0.031, vec3(0.16, 0.38, 0.69), dots);
    layOn(paint, max(abs(y - 2.335 + 0.10 * X * X) - 0.032, 0.0 - z), vec3(0.97, 0.76, 0.28), dots);
    layOn(paint, max(abs(abs(y - 2.335 + 0.10 * X * X) - 0.030) - 0.004, 0.0 - z), vec3(0.62, 0.40, 0.12), dots);
    paint *= 1.0 + mottle * 0.14 + cloud * 0.12;
  } else if (headPart > 2.5) {
    paint = vec3(0.15, 0.27, 0.47) * (1.0 + mottle * 0.2);
  } else {
    paint = vec3(0.97, 0.76, 0.28);
    if (z > 1.625 && y < 2.43) {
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
