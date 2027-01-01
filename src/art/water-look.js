// How water is painted: pale at the edge and dark in the middle, with white foam along the shore, a second thin line
// further out, a net of light in the shallows and a few long white lines where it is deep.
//
// A shape that has shores carries the attribute `shore`: how far each corner is from the water's edge, times two because
// the edge can be on either side (see shoreOf), and how wide the flat shallows are. Water without it, as in the side
// channels, only gets the ripples.
import { calm } from "../movement/calm.js";
import {
  Color,
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
} from "three";

export const waterClock = { value: 0 };

const SHALLOW = "#4f9a92";
const DEEP = "#0e3a4c";
const SAND = "#c9b083";
const WEED = "#5f7048";
export const FOAM = "#eef0e2";

const SIZE = 256;
let ripples;

const chance = (x, y, kind) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + kind * 74.7) * 43758.5453;
  return value - Math.floor(value);
};
const eased = (value) => value * value * (3 - 2 * value);

function clouds(x, y, cells, kind) {
  let total = 0;
  let weight = 0;
  for (let round = 0, size = cells, much = 1; round < 3; round++, size *= 2, much /= 2) {
    const atX = (x / SIZE) * size;
    const atY = (y / SIZE) * size;
    const left = Math.floor(atX);
    const top = Math.floor(atY);
    const partX = eased(atX - left);
    const partY = eased(atY - top);
    const corner = (right, down) => chance((left + right) % size, (top + down) % size, kind + round);
    const upper = corner(0, 0) * (1 - partX) + corner(1, 0) * partX;
    const lower = corner(0, 1) * (1 - partX) + corner(1, 1) * partX;
    total += (upper * (1 - partY) + lower * partY) * much;
    weight += much;
  }
  return total / weight;
}

// How far a place is from the line between the two nearest of a few scattered points: 0 on the lines of a net.
function netAt(x, y, cells) {
  const atX = (x / SIZE) * cells;
  const atY = (y / SIZE) * cells;
  const column = Math.floor(atX);
  const row = Math.floor(atY);
  let nearest = 9;
  let second = 9;
  for (let down = -1; down <= 1; down++) {
    for (let right = -1; right <= 1; right++) {
      const cellX = (column + right + cells) % cells;
      const cellY = (row + down + cells) % cells;
      const far = Math.hypot(
        column + right + chance(cellX, cellY, 21) - atX,
        row + down + chance(cellX, cellY, 22) - atY,
      );
      if (far < nearest) {
        second = nearest;
        nearest = far;
      } else if (far < second) {
        second = far;
      }
    }
  }
  return Math.min(1, second - nearest);
}

// A net in red, and two kinds of clouds in green and blue. It repeats without a seam.
export function ripplesPicture() {
  if (!ripples) {
    const numbers = new Uint8Array(SIZE * SIZE * 4);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const at = (y * SIZE + x) * 4;
        numbers[at] = netAt(x, y, 8) * 255;
        numbers[at + 1] = clouds(x, y, 5, 3) * 255;
        numbers[at + 2] = clouds(x, y, 11, 9) * 255;
        numbers[at + 3] = 255;
      }
    }
    ripples = new DataTexture(numbers, SIZE, SIZE, RGBAFormat);
    ripples.wrapS = ripples.wrapT = RepeatWrapping;
    ripples.magFilter = LinearFilter;
    ripples.minFilter = LinearMipmapLinearFilter;
    ripples.generateMipmaps = true;
    ripples.needsUpdate = true;
  }
  return ripples;
}

const PLAIN = `#include <color_fragment>
{
  float a = sin(waterPlace.x * 1.3 + waterPlace.z * 11.0 + time * 1.1 + sin(waterPlace.x * 2.1) * 0.8)
    * sin(waterPlace.x * 1.9 - waterPlace.z * 7.3 + time * 0.7);
  diffuseColor.rgb += smoothstep(0.72, 1.0, a) * vec3(0.07, 0.085, 0.08) + a * 0.012;
}`;

// How deep the water is at a place that far from the shore: a shallow shelf, a ledge, and then a long way down.
const BED = `
float bedAt(float fromShore, vec2 at) {
  float rough = texture2D(ripples, at * 0.11).g - 0.5;
  float rocks = texture2D(ripples, at * vec2(0.21, 0.3) + 0.4).b - 0.5;
  float far = (fromShore - shoreLine.z) / WIDTH + rough * 0.5 + rocks * 0.5;
  float under = max(fromShore, 0.0);
  return min(under * 0.9, 0.09) + 0.2 * smoothstep(0.08, 0.3, far) + 0.36 * smoothstep(0.36, 0.56, far)
    + 0.85 * smoothstep(0.66, 1.25, far) - rocks * 0.22 * smoothstep(0.05, 0.3, far);
}
`;

const WITH_SHORES = `#include <color_fragment>
{
  vec2 at = waterPlace.xz;
  // The river runs north, towards smaller x, and carries the patterns with it.
  vec2 flow = vec2(time * FLOW, 0.0);
  // The surface of a canal or an arm runs along with it, and its bed stays where it is.
  vec2 on = ON;
  float grain = fwidth(at.x) + fwidth(at.y);
  float close = 1.0 - smoothstep(0.03, 0.11, grain);
  float cloud = texture2D(ripples, on * 0.045 + flow * 0.02).g - 0.5;
  float small = texture2D(ripples, (on + flow) * 0.17 + vec2(0.3, time * 0.004)).b - 0.5;
  float fromShore = shoreLine.y - abs(shoreLine.x);

  // Small waves bend what is seen through them.
  vec2 wavesAt = (on + flow * 1.5) * vec2(0.42, 1.7) + vec2(cloud * 1.5, small * 0.4);
  float ripple = texture2D(ripples, wavesAt + vec2(0.0, time * 0.012)).b
    + texture2D(ripples, vec2(wavesAt.x * 1.3 + wavesAt.y * 0.37, wavesAt.y * 1.6 - wavesAt.x * 0.53) - vec2(time * 0.015, 0.2)).g - 1.0;

  // How the distance to the shore changes along x and z, to know it at a place next to this one.
  vec2 stepX = dFdx(at);
  vec2 stepY = dFdy(at);
  float turned = stepX.x * stepY.y - stepX.y * stepY.x;
  turned = abs(turned) < 1e-10 ? 1e-10 : turned;
  vec2 alongX = vec2(dFdx(shoreLine.x), dFdy(shoreLine.x));
  vec2 alongY = vec2(dFdx(shoreLine.y), dFdy(shoreLine.y));
  vec2 slopeX = vec2(alongX.x * stepY.y - alongX.y * stepX.y, alongX.y * stepX.x - alongX.x * stepY.x) / turned;
  vec2 slopeY = vec2(alongY.x * stepY.y - alongY.y * stepX.y, alongY.y * stepX.x - alongY.x * stepY.x) / turned;
  slopeX /= max(length(slopeX), 1.0);
  slopeY /= max(length(slopeY), 1.0);

  // Follow the eye down through the water until it meets the bed. This is what makes it look deep: the far side of the
  // bed is seen face on, the near side falls away out of sight, and both move as the view does.
  vec3 eye = normalize(waterRay);
  vec2 lean = (eye.xz / max(-eye.y, 0.35) * 0.85 + ripple * 0.05 * close) * DEEP_ENOUGH;
  float down = 0.0;
  float before = 0.0;
  float gap = 0.0;
  float gapBefore = 0.0;
  for (int i = 1; i <= 9; i++) {
    float share = float(i) / 9.0;
    down = 1.5 * share * share;
    vec2 aside = lean * down;
    float there = shoreLine.y + dot(slopeY, aside) - abs(shoreLine.x + dot(slopeX, aside));
    gap = down - bedAt(there, at + aside);
    if (gap > 0.0) break;
    before = down;
    gapBefore = gap;
  }
  down = mix(before, down, clamp(-gapBefore / max(gap - gapBefore, 1e-4), 0.0, 1.0));
  vec2 bedPlace = at + lean * down;
  float bedShore = shoreLine.y + dot(slopeY, lean * down) - abs(shoreLine.x + dot(slopeX, lean * down));

  // The bed is sand and silt with darker weed, lit from the side that the sun is on, so that ledges stand out.
  float here = bedAt(bedShore, bedPlace);
  vec2 toSun = vec2(0.06, 0.09);
  float sunward = shoreLine.y + dot(slopeY, lean * down + toSun) - abs(shoreLine.x + dot(slopeX, lean * down + toSun));
  float slope = clamp((bedAt(sunward, bedPlace + toSun) - here) * 6.0, -1.0, 1.0) * DEEP_ENOUGH;
  float patches = texture2D(ripples, bedPlace * vec2(0.16, 0.24) + 0.7).g;
  vec3 bed = mix(sand, weed, smoothstep(0.5, 0.64, patches) * 0.75);
  bed *= 1.0 + slope * 0.55 + (texture2D(ripples, bedPlace * 0.6).b - 0.5) * 0.35 * close;

  // Sunlight gathered by the waves into moving lines on the bed.
  vec2 bent = bedPlace + small * 0.25 + vec2(sin(time * 0.35 + at.y * 2.0), cos(time * 0.3 + at.x * 2.0)) * 0.04;
  float net = texture2D(ripples, bent * vec2(0.27, 0.36)).r;
  float light = (1.0 - smoothstep(0.0, 0.2, net)) * close * (0.6 + cloud * 1.6);
  bed *= 1.0 + clamp(light, 0.0, 1.0) * LIGHT * 2.2;

  // Water takes the red out of the light first and then the rest, until only its own dark colour is left.
  float path = here * (1.0 + 0.35 * LEANS);
  vec3 stays = exp(-path * vec3(3.9, 1.9, 1.8));
  float depth = 1.0 - exp(-path * 1.7);
  vec3 painted = mix(mix(shallow, deep, depth), bed, stays);
  painted *= 1.0 + cloud * 0.12;

  // The surface: the sky on the backs of the waves, and a few long lines.
  float sky = smoothstep(0.08, 0.42, ripple + cloud * 0.5) * (1.0 - smoothstep(0.04, 0.12, grain));
  painted = mix(painted, vec3(0.42, 0.62, 0.66), sky * (0.12 - 0.08 * calm));
  painted *= 1.0 - smoothstep(0.02, 0.3, -ripple) * 0.1 * close;
  float level = texture2D(ripples, (on + flow) * vec2(0.022, 0.13) + 0.37).g;
  float off = abs(level - 0.5) / max(fwidth(level), 0.0006) * grain;
  float some = smoothstep(0.02, 0.14, texture2D(ripples, (on + flow * 0.7) * 0.075 + 0.6).b - 0.5);
  float glint = (1.0 - smoothstep(0.0, 0.012 + 0.04 * some, off)) * some * smoothstep(0.35, 0.7, depth);
  glint *= GLINTS;
  painted = mix(painted, foamColour, glint * (1.0 - calm) * 0.26 * (1.0 - smoothstep(0.08, 0.25, grain)));

  // Foam at the edge comes and goes with small waves, and has holes in it.
  float wave = sin(time * 0.9 + on.x * 1.1 + cloud * 9.0) * 0.5 + 0.5;
  float wide = max(FOAM_WIDTH * (0.35 + small * 1.7 + wave * 0.4), grain * 0.45);
  float edge = 1.0 - smoothstep(wide - grain * 0.6 - 0.03, wide + grain * 0.6 + 0.03, fromShore);
  float hole = texture2D(ripples, on * 0.55 + vec2(time * 0.012, 0.0)).r;
  edge *= mix(1.0, 1.0 - smoothstep(0.2, 0.5, hole) * smoothstep(wide * 0.1, wide * 0.6, fromShore) * HOLES, close);
  // A thinner line further out, broken in places, that keeps running in to the bank.
  float run = fract(time * 0.055 + cloud * 0.8);
  float place = FOAM_WIDTH * mix(4.2, 1.5, run) + small * FOAM_WIDTH * 1.6;
  float thin = max(FOAM_WIDTH * 0.1, grain * 0.3);
  float second = 1.0 - smoothstep(thin, thin + grain * 0.7 + 0.012, abs(fromShore - place));
  second *= smoothstep(-0.05, 0.03, small + cloud * 0.4) * smoothstep(0.0, 0.2, run) * smoothstep(1.0, 0.75, run);
  float foam = max(edge * EDGE, second * SECOND) * (1.0 - drowned);
  diffuseColor.rgb = mix(painted, foamColour, foam);
  diffuseColor.a = mix(diffuseColor.a * mix(CLEAR, 1.0, depth), diffuseColor.a, foam);
}`;

// A Color that is given is used as it is, so that whoever gave it can change it later.
const colourOf = (colour) => (colour.isColor ? colour : new Color(colour));
const decimal = (number) => number.toFixed(3);

// `shallows` is how far it takes from the edge to the deep water, `foam` how wide the foam is, `flow` how fast the
// patterns drift, and `clear` how much of the water's colour is left at the edge. `light` is how bright the net of light is.
export function waterMaterial({
  shores = false,
  shallows = 0.8,
  foam = 0.13,
  flow = 0.12,
  clear = 1,
  light = 0.2,
  runs = false, // has `current`: along it, across it, how much it's still like the river, and its shallows
  narrow = false, // too narrow to look down into, as the side channels are
  shallow = SHALLOW,
  deep = DEEP,
  sand = SAND,
  weed = WEED,
  drowned = { value: 0 },
} = {}) {
  const look = new MeshStandardMaterial({
    color: shores ? "#46909a" : "#2f6f70",
    roughness: shores ? 0.62 : 0.45,
    metalness: shores ? 0 : 0.1,
    transparent: true,
    opacity: 0.94,
    side: DoubleSide,
  });
  look.onBeforeCompile = (shader) => {
    shader.uniforms.time = waterClock;
    shader.vertexShader =
      (runs ? "attribute vec4 current;\nvarying vec4 currentLine;\n" : "") +
      (shores ? "attribute vec3 shore;\nvarying vec3 shoreLine;\n" : "") +
      "varying vec3 waterPlace;\nvarying vec3 waterRay;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nwaterPlace = position;
// The world is mirrored, and this is the line of sight before that.
waterRay = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
waterRay.x *= sign(modelMatrix[0][0]);${shores ? "\nshoreLine = shore;" : ""}${runs ? "\ncurrentLine = current;" : ""}`,
      );
    let work = PLAIN;
    if (shores) {
      Object.assign(shader.uniforms, {
        ripples: { value: ripplesPicture() },
        shallow: { value: colourOf(shallow) },
        deep: { value: colourOf(deep) },
        sand: { value: colourOf(sand) },
        weed: { value: colourOf(weed) },
        foamColour: { value: new Color(FOAM) },
        drowned,
        calm,
      });
      work = WITH_SHORES.replaceAll(
        "FOAM_WIDTH",
        runs ? `mix(${decimal(foam)}, 0.06, currentLine.z)` : decimal(foam),
      )
        .replaceAll(
          "LEANS",
          runs ? "length(eye.xz / max(-eye.y, 0.35) * 0.85) * currentLine.z" : "length(lean)",
        )
        .replaceAll("HOLES", runs ? "currentLine.z" : "1.0")
        .replaceAll("GLINTS", runs ? "(1.0 - smoothstep(0.3, 0.6, abs(currentLine.y)))" : "1.0")
        .replaceAll("EDGE", runs ? "mix(0.16, 0.4, currentLine.z)" : "0.78")
        .replaceAll("SECOND", runs ? "0.12" : "0.4")
        .replaceAll("ON;", runs ? "vec2(-currentLine.x, currentLine.y);" : "at;")
        .replaceAll("WIDTH", runs ? "currentLine.w" : decimal(shallows))
        .replaceAll("FLOW", decimal(flow))
        .replaceAll("CLEAR", decimal(clear))
        .replaceAll("LIGHT", decimal(light))
        .replaceAll("DEEP_ENOUGH", decimal(narrow ? 0 : 1));
    }
    shader.fragmentShader =
      "uniform float time;\nvarying vec3 waterPlace;\nvarying vec3 waterRay;\n" +
      (shores
        ? "uniform sampler2D ripples;\nuniform vec3 shallow;\nuniform vec3 deep;\nuniform vec3 sand;\nuniform vec3 weed;\nuniform vec3 foamColour;\n" +
          "uniform float drowned;\nuniform float calm;\nvarying vec3 shoreLine;\n" +
          (runs ? "varying vec4 currentLine;\n" : "") +
          BED.replace("WIDTH", runs ? "currentLine.w" : decimal(shallows))
        : "") +
      shader.fragmentShader.replace("#include <color_fragment>", () => work);
  };
  look.customProgramCacheKey = () =>
    ["water", shores, shallows, foam, flow, clear, light, narrow, runs].join();
  return look;
}
