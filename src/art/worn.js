// Makes models look built by hand and stood in the sun for years, and not like new toys: mottled plaster, runs down the
// walls, rows of brick, paint that has flaked, corners in shadow, and walls that aren't quite straight.
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
} from "three";
import { SAIL_IN_VERTEX, SAIL_NAMES, SAIL_WORK } from "./sail-cloth.js";

const GRAIN_SIZE = 128;
let grain;

// The same number from 0 to 1 every time for the same place, so that every game looks the same.
function fixedChance(x, y, z = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

const smooth = (value) => value * value * (3 - 2 * value);

function between(cellX, cellY, partX, partY, chanceAt) {
  const near = chanceAt(cellX, cellY) * (1 - partX) + chanceAt(cellX + 1, cellY) * partX;
  const far = chanceAt(cellX, cellY + 1) * (1 - partX) + chanceAt(cellX + 1, cellY + 1) * partX;
  return near * (1 - partY) + far * partY;
}

// Cloudy patches in red, finer mottling in green and single grains in blue. It repeats without a seam.
export function grainPicture() {
  if (grain) {
    return grain;
  }
  const numbers = new Uint8Array(GRAIN_SIZE * GRAIN_SIZE * 4);
  const clouds = (x, y, cells, kind) => {
    let total = 0;
    let weight = 0;
    for (let i = 0, size = cells, much = 1; i < 3; i++, size *= 2, much /= 2) {
      const atX = (x / GRAIN_SIZE) * size;
      const atY = (y / GRAIN_SIZE) * size;
      const chanceAt = (cellX, cellY) => fixedChance(cellX % size, cellY % size, kind + i);
      total += between(Math.floor(atX), Math.floor(atY), smooth(atX % 1), smooth(atY % 1), chanceAt) * much;
      weight += much;
    }
    return total / weight;
  };
  for (let y = 0; y < GRAIN_SIZE; y++) {
    for (let x = 0; x < GRAIN_SIZE; x++) {
      const at = (y * GRAIN_SIZE + x) * 4;
      numbers[at] = clouds(x, y, 4, 1) * 255;
      numbers[at + 1] = clouds(x, y, 16, 7) * 255;
      numbers[at + 2] = fixedChance(x, y, 3) * 255;
      numbers[at + 3] = 255;
    }
  }
  grain = new DataTexture(numbers, GRAIN_SIZE, GRAIN_SIZE, RGBAFormat);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.magFilter = LinearFilter;
  grain.minFilter = LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  return grain;
}

const VERTEX_NAMES = "varying vec3 wornPlace;\nvarying vec3 wornFacing;\n";
const VERTEX_WORK = `#include <begin_vertex>
wornPlace = position;
wornFacing = normal;
#ifdef USE_INSTANCING
wornPlace.xz += instanceMatrix[3].xz * 0.37;
#endif`;

const MOTTLED = `#include <color_fragment>
{
  vec3 facing = abs(wornFacing);
  bool level = facing.y > max(facing.x, facing.z);
  vec2 at = level ? wornPlace.xz : facing.x > facing.z ? wornPlace.zy : wornPlace.xy;
  SAIL_PLACE
  float cloud = texture2D(grainPicture, at * 0.33).r - 0.5;
  float mottle = texture2D(grainPicture, at * 0.9 + 0.31).g - 0.5;
  float speck = texture2D(grainPicture, at * 2.3).b - 0.5;
  WALLS
  float worn = 1.0 + (cloud * 0.5 + mottle * 0.42 + speck * 0.1) * STRENGTH;
  WEARS
}`;
// A sail has its own spots, so that nothing on it starts and stops where the way it faces changes.
const ON_SAILS = {
  SAIL_PLACE: `bool isSail = sailSpot.z > 0.5;
  vec2 blurs = fwidth(sailSpot.xy);
  at = isSail ? sailSpot.xy * vec2(2.6, 1.7) : at;`,
  WEARS: "diffuseColor.rgb = isSail ? sailColour(sailSpot, blurs, cloud, mottle) : diffuseColor.rgb * worn;",
};
/** The line that wears a colour down. Other materials put their own work in front of it. */
export const WEARS_DOWN = "diffuseColor.rgb *= worn;";
const ELSEWHERE = { SAIL_PLACE: "", WEARS: WEARS_DOWN };
const SMOOTH_SAILS = `#include <normal_fragment_begin>
if (sailSpot.z > 0.5) {
  normal = normalize(sailFacing);
}`;

// Paint flakes off in patches down to the plaster, rain and dirt run down, and the rows of brick show through.
const WALLS = `
  float fleck = texture2D(grainPicture, at * 2.1 + 0.7).g - 0.5;
  float strongest = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
  float weakest = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
  float cool = smoothstep(-0.02, 0.06, diffuseColor.b - diffuseColor.r * 0.8);
  float flaked = smoothstep(0.05, 0.14, fleck + cloud * 0.35) * cool * step(0.03, strongest - weakest);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.45, 0.27), flaked * 0.55);
  if (!level) {
    float run = texture2D(grainPicture, vec2(at.x * 1.7, at.y * 0.16)).g;
    diffuseColor.rgb *= 1.0 - smoothstep(0.5, 0.75, run) * 0.2;
    float row = at.y / 0.042;
    float clear = 1.0 - smoothstep(0.25, 0.7, fwidth(row));
    float brick = at.x / 0.1 + 0.5 * mod(floor(row), 2.0);
    float joint = max(smoothstep(0.80, 0.95, fract(row)), smoothstep(0.90, 0.97, fract(brick)));
    diffuseColor.rgb *= 1.0 - joint * clear * 0.13 * smoothstep(-0.2, 0.15, cloud + 0.05);
  }`;

// Down in a town that you walk into, walls show how they were made. A house has plaster smoothed by hand, which has come off in a
// few places with the mud brick under it, and a temple has blocks of cut stone. Dust has blown against the foot of both.
// `wallHeight` is how far the surface stands out, which UNEVEN turns into light and shade.
export const wallsUpClose = { value: 0 };
const closeWalls = (madeOf) => `
  if (wallsUpClose > 0.01) {
    float dots = max(fwidth(at.x), fwidth(at.y));
    float seen = wallsUpClose * (1.0 - smoothstep(0.008, 0.03, dots));
    float lump = texture2D(grainPicture, at * 0.3 + 0.13).r;
    float hand = texture2D(grainPicture, at * 0.34 + 0.57).g;
    wallHeight = hand * 0.01 * seen;
    if (!level) {
      ${madeOf}
      float dust = smoothstep(0.13, 0.0, wornPlace.y + (hand - 0.5) * 0.14) * step(0.0, wornPlace.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.44, 0.26), dust * wallsUpClose * 0.4);
    }
  }`;
const PLASTER = `
      // It comes off near the foot first, where the ground is damp.
      float whole = lump * 0.55 + hand * 0.45 - smoothstep(0.5, 0.0, wornPlace.y) * 0.07;
      float pale = smoothstep(0.3, 0.42, weakest);
      float soft = max(0.005, fwidth(whole) * 0.7);
      float bare = smoothstep(0.368 + soft, 0.368 - soft, whole) * pale;
      float rim = smoothstep(0.41, 0.368, whole) * (1.0 - bare) * pale;
      vec2 brickAt = vec2(at.x / 0.1, at.y / 0.042);
      brickAt.x += 0.5 * mod(floor(brickAt.y), 2.0);
      float mortar = max(smoothstep(0.76, 0.9, fract(brickAt.y)), smoothstep(0.86, 0.95, fract(brickAt.x)));
      float each = fract(sin(dot(floor(brickAt), vec2(12.99, 78.23))) * 43758.5);
      vec3 mud = vec3(0.5, 0.32, 0.18) * (0.84 + each * 0.28) * (1.0 - mortar * 0.32 * seen);
      diffuseColor.rgb = mix(diffuseColor.rgb, mud, bare * wallsUpClose * 0.8);
      diffuseColor.rgb *= 1.0 + rim * seen * 0.07;
      wallHeight += (1.0 - bare) * 0.004 * seen;`;
const CUT_STONE = `
      vec2 blockAt = vec2(at.x / 0.46, at.y / 0.17);
      blockAt.x += 0.5 * mod(floor(blockAt.y), 2.0) + 0.13 * mod(floor(blockAt.y), 3.0);
      vec2 edge = min(fract(blockAt), 1.0 - fract(blockAt)) * vec2(0.46, 0.17);
      float joint = 1.0 - smoothstep(0.002, 0.006 + dots, min(edge.x, edge.y));
      float each = fract(sin(dot(floor(blockAt), vec2(12.99, 78.23))) * 43758.5);
      float bareStone = smoothstep(0.35, 0.5, diffuseColor.g / max(diffuseColor.r, 0.01)) * (1.0 - cool);
      diffuseColor.rgb *= 1.0 + (each - 0.5) * 0.13 * wallsUpClose * bareStone;
      diffuseColor.rgb *= 1.0 - joint * seen * 0.32 * bareStone;`;
/** Turns how far a surface stands out, a number called `high` in the shader, into light and shade. */
export const unevenBy = (high) => `#include <normal_fragment_begin>
{
  vec3 alongX = dFdx(vViewPosition);
  vec3 alongY = dFdy(vViewPosition);
  vec3 ownX = cross(alongY, normal);
  vec3 ownY = cross(normal, alongX);
  float size = dot(alongX, ownX);
  vec3 slope = sign(size) * (dFdx(${high}) * ownX + dFdy(${high}) * ownY);
  normal = normalize(abs(size) * normal + clamp(slope, -abs(size), abs(size)));
}`;
const UNEVEN = `#include <normal_fragment_begin>
if (wallsUpClose > 0.01) {
  vec3 alongX = dFdx(vViewPosition);
  vec3 alongY = dFdy(vViewPosition);
  vec3 ownX = cross(alongY, normal);
  vec3 ownY = cross(normal, alongX);
  float size = dot(alongX, ownX);
  vec3 slope = sign(size) * (dFdx(wallHeight) * ownX + dFdy(wallHeight) * ownY);
  normal = normalize(abs(size) * normal + clamp(slope, -abs(size), abs(size)));
}`;

// Puts the wear into a material. `walls` is for buildings, and leaves out nothing. `stone` is for those of cut stone. `sails` is for whatever has linen that
// bends (sail-cloth.js).
export function wearDown(look, { strength = 1, walls = false, stone = false, sails = false } = {}) {
  const more = sails ? ON_SAILS : ELSEWHERE;
  const mottled = MOTTLED.replace("WALLS", () =>
    walls ? WALLS + closeWalls(stone ? CUT_STONE : PLASTER) : "",
  )
    .replace("STRENGTH", strength.toFixed(2))
    .replace("SAIL_PLACE", () => more.SAIL_PLACE)
    .replace("WEARS", () => more.WEARS);
  look.onBeforeCompile = (shader) => {
    shader.uniforms.grainPicture = { value: grainPicture() };
    if (walls) {
      shader.uniforms.wallsUpClose = wallsUpClose;
    }
    shader.vertexShader =
      VERTEX_NAMES +
      (sails ? "attribute vec3 sail;\n" + SAIL_NAMES : "") +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        () => VERTEX_WORK + (sails ? SAIL_IN_VERTEX : ""),
      );
    shader.fragmentShader =
      VERTEX_NAMES +
      "uniform sampler2D grainPicture;\n" +
      (walls ? "uniform float wallsUpClose;\nfloat wallHeight = 0.0;\n" : "") +
      (sails ? SAIL_NAMES + SAIL_WORK : "") +
      shader.fragmentShader
        .replace("#include <color_fragment>", () => mottled)
        .replace("#include <normal_fragment_begin>", (usual) =>
          sails ? SMOOTH_SAILS : walls ? UNEVEN : usual,
        );
  };
  look.customProgramCacheKey = () => "worn" + strength + walls + stone + sails;
  return look;
}

const sideLength = (at, from, to) => {
  const x = at[from] - at[to];
  const y = at[from + 1] - at[to + 1];
  const z = at[from + 2] - at[to + 2];
  return x * x + y * y + z * z;
};

// Cuts big triangles into smaller ones, so that shadow can gather in part of a wall.
export function cutUp(shape, longest) {
  const place = shape.attributes.position.array;
  const colour = shape.attributes.color.array;
  const places = [];
  const colours = [];
  const most = longest * longest;
  const triangle = (at, start, paint) => {
    const sides = [
      sideLength(at, start, start + 3),
      sideLength(at, start + 3, start + 6),
      sideLength(at, start + 6, start),
    ];
    const far = Math.max(sides[0], sides[1], sides[2]);
    // Thin strips, such as poles and edges, gain nothing from being cut.
    if (far <= most || Math.min(sides[0], sides[1], sides[2]) < 0.005) {
      for (let k = 0; k < 9; k++) {
        places.push(at[start + k]);
        colours.push(colour[paint + (k % 3)]);
      }
      return;
    }
    const side = sides.indexOf(far);
    const from = start + side * 3;
    const to = start + ((side + 1) % 3) * 3;
    const other = start + ((side + 2) % 3) * 3;
    const halves = new Float32Array(18);
    for (let k = 0; k < 3; k++) {
      const middle = (at[from + k] + at[to + k]) / 2;
      halves[k] = at[from + k];
      halves[3 + k] = halves[9 + k] = middle;
      halves[6 + k] = halves[15 + k] = at[other + k];
      halves[12 + k] = at[to + k];
    }
    triangle(halves, 0, paint);
    triangle(halves, 9, paint);
  };
  for (let i = 0; i < place.length; i += 9) {
    triangle(place, i, i);
  }
  return [new Float32Array(places), new Float32Array(colours)];
}

const CELL = 0.04;
const AROUND = Array.from({ length: 8 }, (_, i) => [
  Math.cos((i * Math.PI) / 4 + 0.2),
  Math.sin((i * Math.PI) / 4 + 0.2),
]);
const REACH = [0.05, 0.1, 0.18, 0.3, 0.48];

// How high the model stands over each small square of ground, seen from above.
export function heights(places) {
  let left = Infinity;
  let back = Infinity;
  let right = -Infinity;
  let front = -Infinity;
  for (let i = 0; i < places.length; i += 3) {
    left = Math.min(left, places[i]);
    right = Math.max(right, places[i]);
    back = Math.min(back, places[i + 2]);
    front = Math.max(front, places[i + 2]);
  }
  const wide = Math.ceil((right - left) / CELL) + 1;
  const deep = Math.ceil((front - back) / CELL) + 1;
  const tall = new Float32Array(wide * deep);
  for (let i = 0; i < places.length; i += 9) {
    const ax = places[i];
    const ay = places[i + 1];
    const az = places[i + 2];
    const bx = places[i + 3];
    const by = places[i + 4];
    const bz = places[i + 5];
    const cx = places[i + 6];
    const cy = places[i + 7];
    const cz = places[i + 8];
    const size = Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - ax, cz - az));
    const steps = Math.max(1, Math.ceil(size / (CELL * 0.8)));
    for (let u = 0; u <= steps; u++) {
      for (let v = 0; v <= steps - u; v++) {
        const b = u / steps;
        const c = v / steps;
        const x = Math.floor((ax + (bx - ax) * b + (cx - ax) * c - left) / CELL);
        const z = Math.floor((az + (bz - az) * b + (cz - az) * c - back) / CELL);
        const y = ay + (by - ay) * b + (cy - ay) * c;
        const at = z * wide + x;
        tall[at] = Math.max(tall[at], y);
      }
    }
  }
  return (x, z) => {
    const column = Math.floor((x - left) / CELL);
    const row = Math.floor((z - back) / CELL);
    return column < 0 || row < 0 || column >= wide || row >= deep ? 0 : tall[row * wide + column];
  };
}

// How much open sky a spot sees, from 0 to 1.
function openSky(heightAt, x, y, z, facingX, facingY, facingZ) {
  if (facingY < -0.5) {
    return 0.35;
  }
  const fromX = x + facingX * 0.05;
  const fromZ = z + facingZ * 0.05;
  const fromY = y + 0.012;
  let open = 0;
  let looks = 0;
  for (let i = 0; i < AROUND.length; i++) {
    const towardsX = AROUND[i][0];
    const towardsZ = AROUND[i][1];
    if (facingY < 0.5 && towardsX * facingX + towardsZ * facingZ < -0.15) {
      continue;
    }
    let steepest = 0;
    for (let k = 0; k < REACH.length; k++) {
      const far = REACH[k];
      const rise = heightAt(fromX + towardsX * far, fromZ + towardsZ * far) - fromY;
      steepest = Math.max(steepest, rise / Math.hypot(rise, far));
    }
    open += 1 - steepest;
    looks++;
  }
  const covered = heightAt(fromX, fromZ) > fromY + 0.05 ? 0.72 : 1;
  // The foot of a wall sees the ground, which gives back less light than the sky.
  const foot = facingY < 0.5 ? 0.72 + 0.28 * Math.min(1, Math.max(0, y) / 0.22) : 1;
  return (open / Math.max(1, looks)) * covered * foot;
}

// Moves a point a very little, the same way every time, so that no wall is ruler-straight.
function unsteady(places, much) {
  for (let i = 0; i < places.length; i += 3) {
    const x = places[i];
    const y = places[i + 1];
    const z = places[i + 2];
    if (y < 0.03) {
      continue;
    }
    places[i] += (Math.sin(y * 9 + z * 7.3) + Math.sin(z * 17 + y * 5)) * 0.5 * much;
    places[i + 1] += (Math.sin(x * 8.1 + z * 6.7) + Math.sin(x * 19 - z * 3)) * 0.5 * much;
    places[i + 2] += (Math.sin(x * 7.7 + y * 8.3) + Math.sin(y * 15 + x * 4)) * 0.5 * much;
  }
}

// Ages a finished building. `longest` is the biggest piece of wall with one shade, and `much` how crooked it stands.
export function aged(shape, { longest = 0.24, much = 0.008 } = {}) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  const [places, colours] = cutUp(flat, longest);
  const heightAt = heights(places);
  unsteady(places, much);
  const old = new BufferGeometry();
  old.setAttribute("position", new BufferAttribute(places, 3));
  old.setAttribute("color", new BufferAttribute(colours, 3));
  old.computeVertexNormals();
  const facing = old.attributes.normal.array;
  const known = new Map();
  for (let i = 0; i < places.length; i += 3) {
    // Neighbouring triangles share their corners, so most answers are known already.
    const key =
      Math.round(places[i] * 100) +
      Math.round(places[i + 1] * 100) * 1e3 +
      Math.round(places[i + 2] * 100) * 1e6 +
      (Math.round(facing[i] * 2) + Math.round(facing[i + 1] * 2) * 5 + Math.round(facing[i + 2] * 2) * 25) *
        1e9;
    let open = known.get(key);
    if (open === undefined) {
      open = openSky(
        heightAt,
        places[i],
        places[i + 1],
        places[i + 2],
        facing[i],
        facing[i + 1],
        facing[i + 2],
      );
      known.set(key, open);
    }
    // Light that has bounced off warm walls is redder than light from the sky.
    colours[i] *= 0.46 + 0.56 * open;
    colours[i + 1] *= 0.38 + 0.64 * open;
    colours[i + 2] *= 0.33 + 0.68 * open;
  }
  return old;
}
