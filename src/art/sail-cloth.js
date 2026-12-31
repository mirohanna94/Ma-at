// Linen for sails: a sheet that bends smoothly, and how it looks from close by. Everything else on the map is made of flat
// pieces, each with one shade, but a sail made that way looks like a wall of tiles. So a sail says, with a fourth attribute,
// which spot of the cloth each corner is, and the shader sews the cloth together from that.
import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const KINDS = { poor: 1, fine: 2 };
const FAR = 1e-3;

// `at` gives the place for `across` and `up`, both from 0 to 1. Seen from both sides. `patternAt` says which spot of a whole
// sail shows there, and `gone` which pieces are missing.
export function sailCloth(
  at,
  acrossSteps,
  upSteps,
  kind = "fine",
  { patternAt = (across, up) => [across, up], gone = () => false } = {},
) {
  const corners = [];
  const [here, right, left, above, below] = Array.from({ length: 5 }, () => new Vector3());
  for (let i = 0; i <= acrossSteps; i++) {
    for (let j = 0; j <= upSteps; j++) {
      const [across, up] = [i / acrossSteps, j / upSteps];
      // At a point where the whole edge comes together, a little way in still has a direction.
      const [a, u] = [Math.min(1 - FAR, Math.max(FAR, across)), Math.min(1 - FAR, Math.max(FAR, up))];
      right.set(...at(a + FAR, u)).sub(left.set(...at(a - FAR, u)));
      above.set(...at(a, u + FAR)).sub(below.set(...at(a, u - FAR)));
      const facing = new Vector3().crossVectors(right, above).normalize();
      corners.push({ place: here.set(...at(across, up)).toArray(), facing, spot: patternAt(across, up) });
    }
  }
  const [places, facings, spots] = [[], [], []];
  const number = KINDS[kind];
  const add = ({ place, facing, spot }, way) => {
    places.push(...place);
    facings.push(facing.x * way, facing.y * way, facing.z * way);
    spots.push(spot[0], spot[1], number);
  };
  for (let i = 0; i < acrossSteps; i++) {
    for (let j = 0; j < upSteps; j++) {
      if (gone(i, j)) {
        continue;
      }
      const first = i * (upSteps + 1) + j;
      const [a, b, c, d] = [first, first + upSteps + 1, first + upSteps + 2, first + 1].map(
        (n) => corners[n],
      );
      [a, b, c, a, c, d].forEach((corner) => add(corner, 1));
      [d, c, a, c, b, a].forEach((corner) => add(corner, -1));
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("normal", new BufferAttribute(new Float32Array(facings), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(places.length).fill(1), 3));
  shape.setAttribute("sail", new BufferAttribute(new Float32Array(spots), 3));
  return shape;
}

/** Joins sails to the wood and ropes that go with them. */
export const mergeWithSails = (parts) =>
  mergeGeometries(
    parts.map((part) => {
      if (!part.getAttribute("sail")) {
        const { count } = part.getAttribute("position");
        part.setAttribute("sail", new BufferAttribute(new Float32Array(count * 3), 3));
      }
      return part;
    }),
  );

// ---- How it looks ----

const colour = (name) => {
  const { r, g, b } = new Color(name);
  return `vec3(${[r, g, b].map((part) => part.toFixed(4)).join(", ")})`;
};

// A guild's sail is seven whole lengths of white linen with a blue head and a red foot.
const FINE = { light: "#fffaf0", dark: "#f3e9d3", seam: "#c9b88f", head: "#2f6f9e", foot: "#b23a2a" };
// Without a guild it's brown, stained, and sewn up with whatever there was: [across, up, wide, high, turned, colour].
const POOR = { light: "#dccba3", dark: "#cbb688", seam: "#94794c", thread: "#54401f" };
const PATCHES = [
  [0.2, 0.72, 0.085, 0.1, 0.12, "#8a6a3f"],
  [0.46, 0.4, 0.1, 0.085, -0.2, "#efe5ca"],
  [0.72, 0.66, 0.07, 0.12, 0.25, "#a5763f"],
  [0.83, 0.3, 0.085, 0.09, -0.1, "#75603f"],
  [0.27, 0.2, 0.09, 0.075, 0.3, "#b08a55"],
  [0.57, 0.84, 0.075, 0.07, -0.3, "#e6dcc0"],
  [0.6, 0.13, 0.06, 0.07, 0.15, "#8a6a3f"],
];

export const SAIL_IN_VERTEX = `
#ifdef FLAT_SHADED
sailFacing = transformedNormal;
#endif
sailSpot = sail;`;

export const SAIL_NAMES = "varying vec3 sailFacing;\nvarying vec3 sailSpot;\n";

export const SAIL_WORK = `
// How much of this dot is between two edges, without steps.
float sailWithin(float value, float from, float to, float blur) {
  return smoothstep(from - blur, from + blur, value) * (1.0 - smoothstep(to - blur, to + blur, value));
}
// A patch with a darker hem, and stitches around it.
vec3 sewOn(vec3 cloth, vec2 spot, float blur, vec2 middle, vec2 size, float turned, vec3 colour) {
  vec2 from = (spot - middle) * vec2(1.0, 0.75);
  from = vec2(from.x * cos(turned) + from.y * sin(turned), from.y * cos(turned) - from.x * sin(turned));
  size *= vec2(1.0, 0.75);
  vec2 away = abs(from) - size;
  float edge = max(away.x, away.y);
  float inside = 1.0 - smoothstep(-blur, blur, edge);
  float along = away.x > away.y ? from.y : from.x;
  float hem = sailWithin(edge, -0.02, -0.004, blur);
  float stitch = sailWithin(edge, -0.004, 0.012, blur) * smoothstep(-0.2, 0.2, sin(along * 170.0));
  cloth = mix(cloth, colour * (1.0 - hem * 0.25), inside);
  return mix(cloth, ${colour(POOR.thread)}, stitch * 0.7 * (1.0 - smoothstep(0.004, 0.02, blur)));
}
vec3 sailColour(vec3 spot, vec2 blurs, float cloud, float mottle) {
  float blur = max(blurs.x, blurs.y) * 0.75 + 0.0005;
  float strip = spot.x * 7.0;
  float next = 0.5 + 0.5 * sin(strip * 3.14159) / (abs(sin(strip * 3.14159)) + blurs.x * 7.0 + 0.001);
  float seam = 1.0 - smoothstep(0.02, 0.05 + blurs.x * 7.0, abs(fract(strip + 0.5) - 0.5));
  seam *= 0.05 / (0.05 + blurs.x * 3.5);
  if (spot.z > 1.5) {
    vec3 cloth = mix(${colour(FINE.dark)}, ${colour(FINE.light)}, next);
    cloth = mix(cloth, ${colour(FINE.seam)}, seam * 0.5);
    float high = blurs.y * 0.75 + 0.0005;
    cloth = mix(cloth, ${colour(FINE.head)}, smoothstep(0.86 - high, 0.86 + high, spot.y));
    cloth = mix(cloth, ${colour(FINE.foot)}, 1.0 - smoothstep(0.14 - high, 0.14 + high, spot.y));
    return cloth * (1.0 + mottle * 0.07);
  }
  vec3 cloth = mix(${colour(POOR.dark)}, ${colour(POOR.light)}, next);
  cloth = mix(cloth, ${colour(POOR.seam)}, seam * 0.7);
  cloth *= 1.0 + cloud * 0.55 + mottle * 0.2;
${PATCHES.map(
  ([across, up, wide, high, turned, name]) =>
    `  cloth = sewOn(cloth, spot.xy, blur, vec2(${across}, ${up}), vec2(${wide}, ${high}), ${turned.toFixed(2)}, ${colour(name)});`,
).join("\n")}
  return cloth;
}
`;
