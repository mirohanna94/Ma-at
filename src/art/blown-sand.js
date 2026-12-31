// Sand that the wind carries low over dry ground, seen only when the view is close. It is a few thin sheets that follow
// the ground round the middle of the view, painted with streaks that run with the gusts of wind.js. No sheet lies over
// water, fields or grass, and it thins out to nothing before its edge.
import {
  Color,
  DataTexture,
  DoubleSide,
  DynamicDrawUsage,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  BufferAttribute,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  Vector2,
} from "three";
import { dimAtNight } from "./daylight.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge } from "../map/river-shape.js";
import { groundHeight, lushness } from "./ground.js";
import { stage, world } from "./stage.js";
import { squallNear, WIND, wind } from "./wind.js";

const STEP = 0.5; // how far apart the corners of a sheet are
const CORNERS = 49;
const REACH = ((CORNERS - 1) * STEP) / 2;
const HEIGHTS = [0.035, 0.1, 0.19]; // of each sheet over the ground
const MOVE_AFTER = 2; // the sheets stay where they are until the view has gone this far
const GRAINS = 128; // the size of the picture that the streaks are read from

let sheet;
let laidX = Infinity;
let laidZ = Infinity;
const middle = { value: new Vector2() };

const chance = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

// Soft clouds that meet themselves at every edge.
function cloudPicture() {
  const dots = new Uint8Array(GRAINS * GRAINS);
  const eased = (value) => value * value * (3 - 2 * value);
  for (let y = 0; y < GRAINS; y++) {
    for (let x = 0; x < GRAINS; x++) {
      let total = 0;
      for (const [cells, share] of [
        [16, 0.55],
        [32, 0.3],
        [64, 0.15],
      ]) {
        const [atX, atY] = [(x / GRAINS) * cells, (y / GRAINS) * cells];
        const [left, top] = [Math.floor(atX), Math.floor(atY)];
        const corner = (right, down) =>
          chance(((left + right) % cells) + cells * 3, ((top + down) % cells) + cells * 7);
        const [partX, partY] = [eased(atX - left), eased(atY - top)];
        const upper = corner(0, 0) * (1 - partX) + corner(1, 0) * partX;
        const lower = corner(0, 1) * (1 - partX) + corner(1, 1) * partX;
        total += (upper * (1 - partY) + lower * partY) * share;
      }
      dots[y * GRAINS + x] = total * 255;
    }
  }
  const picture = new DataTexture(dots, GRAINS, GRAINS, RedFormat);
  picture.wrapS = picture.wrapT = RepeatWrapping;
  picture.magFilter = LinearFilter;
  picture.minFilter = LinearMipmapLinearFilter;
  picture.generateMipmaps = true;
  picture.needsUpdate = true;
  return picture;
}

const PLACE = `
  attribute float dry, level;
  varying vec2 vAt;
  varying float vDry, vLevel, vFar;
  void main() {
    vAt = position.xz;
    vDry = dry;
    vLevel = level;
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    vFar = -seen.z;
    gl_Position = projectionMatrix * seen;
  }`;

const PAINT = `
  ${WIND}
  uniform sampler2D clouds;
  uniform vec2 middle, haze;
  uniform vec3 sunlit, shaded;
  varying vec2 vAt;
  varying float vDry, vLevel, vFar;
  void main() {
    float edge = 1.0 - smoothstep(${(REACH * 0.55).toFixed(1)}, ${(REACH - MOVE_AFTER - STEP).toFixed(1)}, distance(vAt, middle));
    float there = vDry * edge * windShows;
    if (there < 0.004) discard;
    float along = dot(vAt, downwind.xz), across = dot(vAt, vec2(-downwind.z, downwind.x));
    float gust = squallAt(vAt);
    if (gust < 0.01) discard;
    // The sand snakes from side to side as it goes, and what is higher up goes faster.
    across += 0.16 * sin(along * 1.1 - windTime * 1.7 + vLevel * 2.0) + 0.07 * sin(along * 2.9 - windTime * 3.1);
    float run = windTime * (2.3 + vLevel * 0.5);
    vec2 own = vec2(vLevel * 0.37, vLevel * 0.61);
    float ropes = texture2D(clouds, vec2((along - run) * 0.035, across * 0.21) + own).r;
    float threads = texture2D(clouds, vec2((along - run * 1.15) * 0.12, across * 0.95) + own.yx).r;
    float grains = texture2D(clouds, vec2((along - run * 1.3) * 0.75, across * 3.1) + own).r;
    float thick = smoothstep(0.48, 0.72, ropes * 0.5 + threads * 0.5 + gust * 0.1);
    thick *= 0.45 + 0.9 * smoothstep(0.42, 0.72, grains);
    thick *= smoothstep(0.0, 0.8, gust) * (1.0 - 0.28 * vLevel);
    float clear = 1.0 - smoothstep(haze.x, haze.y, vFar);
    // The lowest sheet is the shade under the streaks, which shows them on sand of their own colour.
    vec3 colour = vLevel < 0.5 ? shaded : sunlit;
    gl_FragColor = vec4(colour, min(0.7, thick * (vLevel < 0.5 ? 0.42 : 0.62)) * there * clear);
    #include <colorspace_fragment>
  }`;

export function buildBlownSand() {
  const flat = new PlaneGeometry(1, 1, CORNERS - 1, CORNERS - 1);
  const each = CORNERS * CORNERS;
  const places = new BufferAttribute(new Float32Array(each * HEIGHTS.length * 3), 3);
  const dry = new BufferAttribute(new Float32Array(each * HEIGHTS.length), 1);
  const levels = new Float32Array(each * HEIGHTS.length);
  places.setUsage(DynamicDrawUsage);
  dry.setUsage(DynamicDrawUsage);
  const order = [];
  HEIGHTS.forEach((_, level) => {
    levels.fill(level, level * each, (level + 1) * each);
    order.push(...Array.from(flat.index.array, (corner) => corner + level * each));
  });
  flat.setAttribute("position", places);
  flat.setAttribute("dry", dry);
  flat.setAttribute("level", new BufferAttribute(levels, 1));
  flat.deleteAttribute("normal");
  flat.deleteAttribute("uv");
  flat.setIndex(order);
  sheet = new Mesh(
    flat,
    new ShaderMaterial({
      uniforms: {
        ...wind,
        middle,
        clouds: { value: cloudPicture() },
        haze: { value: new Vector2(30, 60) },
        sunlit: { value: new Color().setRGB(0.95, 0.68, 0.38) },
        shaded: { value: new Color().setRGB(0.42, 0.24, 0.1) },
      },
      vertexShader: PLACE,
      fragmentShader: PAINT,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  dimAtNight(sheet.material.uniforms.sunlit.value, sheet.material.uniforms.shaded.value);
  sheet.frustumCulled = false;
  sheet.visible = false;
  sheet.renderOrder = 2;
  world.add(sheet);
}

// How much loose sand there is: none on the banks and in the fields, and none where grass grows.
function drynessAt(x, z, height) {
  const beyondFields = clamp((Math.abs(z - riverZ(x)) - fieldEdge(x) - 0.25) / 0.9, 0, 1);
  const grass = clamp(1 - Math.abs(lushness(x, z)) * 3, 0, 1);
  const land = clamp((height + 0.01) * 40, 0, 1);
  return beyondFields * grass * land;
}

function layOver(x, z) {
  laidX = Math.round(x / STEP) * STEP;
  laidZ = Math.round(z / STEP) * STEP;
  const { position, dry } = sheet.geometry.attributes;
  const each = CORNERS * CORNERS;
  for (let corner = 0; corner < each; corner++) {
    const atX = laidX - REACH + (corner % CORNERS) * STEP;
    const atZ = laidZ - REACH + Math.floor(corner / CORNERS) * STEP;
    const height = groundHeight(atX, atZ);
    const much = drynessAt(atX, atZ, height);
    HEIGHTS.forEach((above, level) => {
      position.setXYZ(corner + level * each, atX, height + above, atZ);
      dry.setX(corner + level * each, much);
    });
  }
  position.needsUpdate = dry.needsUpdate = true;
}

// `x` and `z` are the middle of the view on the map.
export function blowSand(x, z) {
  sheet.visible = wind.windShows.value > 0 && squallNear(x, z, REACH);
  if (!sheet.visible) {
    return;
  }
  if (Math.max(Math.abs(x - laidX), Math.abs(z - laidZ)) > MOVE_AFTER) {
    layOver(x, z);
  }
  middle.value.set(x, z);
  sheet.material.uniforms.haze.value.set(stage.fog.near, stage.fog.far);
}
