// How water is painted: pale at the edge and dark in the middle, with white foam along the shore, a second thin line
// further out, a net of light in the shallows and a few long white lines where it is deep.
//
// A shape that has shores carries the attribute `shore`: how far each corner is from the water's edge, times two because
// the edge can be on either side (see shoreOf), and how wide the flat shallows are. Water without it, as in the side
// channels, only gets the ripples.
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

const SHALLOW = "#76bcae";
const DEEP = "#1f6a86";
const FOAM = "#f4f6ea";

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
function ripplesPicture() {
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

const WITH_SHORES = `#include <color_fragment>
{
  vec2 at = waterPlace.xz;
  // The river runs north, towards smaller x, and carries the patterns with it.
  vec2 flow = vec2(time * FLOW, 0.0);
  float grain = fwidth(at.x) + fwidth(at.y);
  float cloud = texture2D(ripples, at * 0.045 + flow * 0.02).g - 0.5;
  float small = texture2D(ripples, (at + flow) * 0.17 + vec2(0.3, time * 0.004)).b - 0.5;
  float fromShore = shoreLine.y - abs(shoreLine.x);

  // Three tones, with an uneven edge between them.
  float depth = clamp((fromShore - shoreLine.z + (cloud * 1.1 + small * 0.7) * WIDTH * 0.45) / WIDTH, 0.0, 1.0);
  float tones = depth * 2.6;
  float stepped = (floor(tones) + smoothstep(0.3, 0.7, fract(tones))) / 2.6;
  depth = mix(depth, min(stepped, 1.0), 0.7);
  vec3 painted = mix(shallow, deep, depth);
  painted *= 1.0 + cloud * 0.16;

  // Light on the bottom, where it is shallow enough to see it.
  vec2 bent = at + small * 0.22 + vec2(sin(time * 0.35 + at.y * 2.0), cos(time * 0.3 + at.x * 2.0)) * 0.035;
  float net = texture2D(ripples, bent * vec2(0.25, 0.33)).r;
  float close = 1.0 - smoothstep(0.03, 0.11, grain);
  float light = (1.0 - smoothstep(0.02, 0.15, net)) * close * (0.55 + cloud * 1.6);
  painted = mix(painted, foamColour, clamp(light, 0.0, 1.0) * mix(LIGHT, LIGHT * 0.15, smoothstep(0.1, 0.8, depth)) * smoothstep(0.1, 0.3, fromShore));

  // Long lines on the deep water, thick in the middle and thin at the ends.
  float level = texture2D(ripples, (at + flow) * vec2(0.022, 0.13) + 0.37).g;
  float off = abs(level - 0.5) / max(fwidth(level), 0.0006) * grain;
  float some = smoothstep(0.02, 0.14, texture2D(ripples, (at + flow * 0.7) * 0.075 + 0.6).b - 0.5);
  float glint = (1.0 - smoothstep(0.0, 0.012 + 0.05 * some, off)) * some * smoothstep(0.35, 0.7, depth);
  painted = mix(painted, foamColour, glint * 0.42 * (1.0 - smoothstep(0.08, 0.25, grain)));

  // Foam at the edge comes and goes with small waves, and has holes in it.
  float wave = sin(time * 0.9 + at.x * 1.1 + cloud * 9.0) * 0.5 + 0.5;
  float wide = max(FOAM_WIDTH * (0.65 + small * 1.7 + wave * 0.4), grain * 0.55);
  float edge = 1.0 - smoothstep(wide - grain * 0.6 - 0.008, wide + grain * 0.6 + 0.008, fromShore);
  float hole = texture2D(ripples, at * 0.55 + vec2(time * 0.012, 0.0)).r;
  edge *= mix(1.0, 1.0 - smoothstep(0.34, 0.44, hole) * smoothstep(wide * 0.25, wide * 0.6, fromShore), close);
  // A thinner line further out, broken in places, that keeps running in to the bank.
  float run = fract(time * 0.055 + cloud * 0.8);
  float place = FOAM_WIDTH * mix(4.2, 1.5, run) + small * FOAM_WIDTH * 1.6;
  float thin = max(FOAM_WIDTH * 0.13, grain * 0.35);
  float second = 1.0 - smoothstep(thin, thin + grain * 0.7 + 0.006, abs(fromShore - place));
  second *= smoothstep(-0.05, 0.03, small + cloud * 0.4) * smoothstep(0.0, 0.2, run) * smoothstep(1.0, 0.75, run);
  float foam = max(edge * 0.92, second * 0.62) * (1.0 - drowned);
  diffuseColor.rgb = mix(painted, foamColour, foam);
  diffuseColor.a = mix(diffuseColor.a * mix(CLEAR, 1.0, depth), diffuseColor.a, foam);
}`;

const decimal = (number) => number.toFixed(3);

// `shallows` is how far it takes from the edge to the deep water, `foam` how wide the foam is, `flow` how fast the
// patterns drift, and `clear` how much of the water's colour is left at the edge. `light` is how bright the net of light is.
export function waterMaterial({
  shores = false,
  shallows = 0.8,
  foam = 0.13,
  flow = 0.12,
  clear = 1,
  light = 0.34,
  shallow = SHALLOW,
  deep = DEEP,
  drowned = { value: 0 },
} = {}) {
  const look = new MeshStandardMaterial({
    color: "#46909a",
    roughness: shores ? 0.62 : 0.45,
    metalness: shores ? 0 : 0.1,
    transparent: true,
    opacity: 0.94,
    side: DoubleSide,
  });
  look.onBeforeCompile = (shader) => {
    shader.uniforms.time = waterClock;
    shader.vertexShader =
      (shores ? "attribute vec3 shore;\nvarying vec3 shoreLine;\n" : "") +
      "varying vec3 waterPlace;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nwaterPlace = position;${shores ? "\nshoreLine = shore;" : ""}`,
      );
    let work = PLAIN;
    if (shores) {
      Object.assign(shader.uniforms, {
        ripples: { value: ripplesPicture() },
        shallow: { value: new Color(shallow) },
        deep: { value: new Color(deep) },
        foamColour: { value: new Color(FOAM) },
        drowned,
      });
      work = WITH_SHORES.replaceAll("FOAM_WIDTH", decimal(foam))
        .replaceAll("WIDTH", decimal(shallows))
        .replaceAll("FLOW", decimal(flow))
        .replaceAll("CLEAR", decimal(clear))
        .replaceAll("LIGHT", decimal(light));
    }
    shader.fragmentShader =
      "uniform float time;\nvarying vec3 waterPlace;\n" +
      (shores
        ? "uniform sampler2D ripples;\nuniform vec3 shallow;\nuniform vec3 deep;\nuniform vec3 foamColour;\n" +
          "uniform float drowned;\nvarying vec3 shoreLine;\n"
        : "") +
      shader.fragmentShader.replace("#include <color_fragment>", () => work);
  };
  look.customProgramCacheKey = () => ["water", shores, shallows, foam, flow, clear, light].join();
  return look;
}
