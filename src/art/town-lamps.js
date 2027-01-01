// Lamps in the doorways after dark. Each house lights its own when it gets dark enough for the people in it, and some go to bed
// before others. All of them together are one shape and one draw, so a whole city of lights costs next to nothing.
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  Vector2,
} from "three";
import { groundHeight } from "./ground.js";
import { grownCities, STREET_LEVEL } from "./great-city.js";
import { MOST_MOVING, movingLights } from "./moving-lights.js";
import { renderer, stage, world } from "./stage.js";
import { waterClock } from "./water-look.js";
import { chance } from "../lib/chance.js";
import { cityPlans } from "../map/growing-cities.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { COURT, FLOOR, GATE, PALACE_SPOT } from "../map/palace-spot.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { growingTowns } from "../growing-towns/store.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { settlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { barge } from "../movement/boats.js";

const LIT = 0.38; // of the houses in a city
const IN_FRONT = 0.24 * HOUSE_SIZE; // of the middle of a house, which is just outside its door
const DOOR = 0.17 * HOUSE_SIZE;

const TOWN_SPOTS = { ...SETTLEMENT_SPOTS, ...GROWING_SPOTS };
const TOWNS = Object.keys(TOWN_SPOTS);
const PALACE = cityPlans.length + TOWNS.length;
const PLACES = PALACE + 1;

/** Every lamp there may ever be: { x, y, z, place, from, until, luck, size }. It's there once its place is as big as `from`. */
export function lampSpots(heightAt) {
  const lamps = [];
  const dice = chance(77);
  for (const { plots, index } of cityPlans) {
    for (const { x, z, turn, from, until } of plots) {
      const [isLit, luck, size] = [dice() < LIT, dice(), 0.8 + dice() * 0.5];
      if (isLit) {
        const y = STREET_LEVEL + DOOR;
        const at = { x: x + Math.sin(turn) * IN_FRONT, y, z: z + Math.cos(turn) * IN_FRONT };
        lamps.push({ ...at, place: index, from: from + 0.012, until, luck, size });
      }
    }
  }
  TOWNS.forEach((id, i) =>
    TOWN_SPOTS[id].houses.forEach(({ x, z }, from) => {
      const at = { x: x + (dice() - 0.5) * 0.3, z: z + 0.3 };
      const y = heightAt(at.x, at.z) + 0.12;
      const place = cityPlans.length + i;
      lamps.push({ ...at, y, place, from: from + 0.5, until: Infinity, luck: dice(), size: 1 });
    }),
  );
  // The palace never sleeps: two beside the gate, and one in each corner of the court.
  for (const side of [-1, 1]) {
    for (const [away, z] of [
      [GATE.halfWidth + 0.22, GATE.depth / 2 + 0.12],
      [COURT.halfWidth - 0.3, COURT.back + 0.4],
      [COURT.halfWidth - 0.3, -0.5],
    ]) {
      const at = { x: PALACE_SPOT.x + side * away, y: FLOOR + 0.42, z: PALACE_SPOT.z + z };
      lamps.push({ ...at, place: PALACE, from: 0, until: Infinity, luck: 0.1, size: 2.1 });
    }
  }
  return lamps;
}

const VERTEX = `
attribute vec4 when; // its place, from which size on, until which size, and its luck
attribute float bulk;
uniform float sizes[PLACES];
uniform float ruined[PLACES];
uniform float dark, time, tall;
uniform vec2 haze;
varying float shine;
void main() {
  int place = int(when.x + 0.5);
  float size = sizes[place];
  float luck = when.w;
  float isThere = step(when.y, size) * step(size, when.z) * step(ruined[place], fract(luck * 7.31) + 0.001);
  // Some light theirs at the first dusk, and others only in the dark.
  float lit = smoothstep(0.12 + luck * 0.6, 0.24 + luck * 0.6, dark);
  float flicker = 0.88 + 0.08 * sin(time * (5.0 + luck * 4.0) + luck * 60.0) + 0.04 * sin(time * 13.0 + luck * 90.0);
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  shine = isThere * lit * flicker * (1.0 - smoothstep(haze.x, haze.y, -seen.z));
  gl_Position = projectionMatrix * seen;
  // A little closer than it is, so that its own wall doesn't cut it in half.
  gl_Position.z -= 0.0006 * gl_Position.w;
  float pixels = 0.36 * bulk * tall * projectionMatrix[1][1] * 0.5 / -seen.z;
  // From far away it stays as large as a pixel or two, and gets fainter instead.
  shine *= min(1.0, 0.35 + pixels / 9.0);
  gl_PointSize = shine > 0.004 ? clamp(pixels, 3.0, 160.0) : 0.0;
  if (shine <= 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FRAGMENT = `
uniform vec3 glow;
uniform vec3 flame;
varying float shine;
void main() {
  float away = length(gl_PointCoord - 0.5) * 2.0;
  float round = max(0.0, 1.0 - away);
  float core = smoothstep(0.24, 0.0, away);
  gl_FragColor = vec4((glow * round * round * 0.75 + flame * core) * shine, 1.0);
  #include <colorspace_fragment>
}`;

let lamps;
let bargeLamp;
let moving; // moving-lights.js says where they are
const uniforms = {
  sizes: { value: new Float32Array(PLACES) },
  ruined: { value: new Float32Array(PLACES) },
  dark: { value: 0 },
  time: waterClock,
  tall: { value: 1 },
  haze: { value: new Vector2(60, 140) },
  glow: { value: new Color("#ff8a30") },
  flame: { value: new Color("#ffd98a") },
};

function pointsOf(spots, look) {
  const shape = new BufferGeometry();
  const numbers = (read, each) => new Float32BufferAttribute(spots.flatMap(read), each);
  shape.setAttribute(
    "position",
    numbers(({ x, y, z }) => [x, y, z], 3),
  );
  shape.setAttribute(
    "when",
    numbers(({ place, from, until, luck }) => [place, from, Math.min(until, 1e6), luck], 4),
  );
  shape.setAttribute(
    "bulk",
    numbers(({ size }) => [size], 1),
  );
  const points = new Points(shape, look);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 7; // over the water and the smoke
  return points;
}

export function buildTownLamps() {
  const look = new ShaderMaterial({
    defines: { PLACES },
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  lamps = pointsOf(lampSpots(groundHeight), look);
  world.add(lamps);
  const onBoard = { place: PALACE, from: 0, until: Infinity, size: 1.5 };
  bargeLamp = pointsOf(
    [
      // One at the stern and one under the roof. The incense burns at the bow.
      { x: -1.25, y: 0.62, z: 0, luck: 0.05, ...onBoard },
      { x: -0.1, y: 0.3, z: 0.25, luck: 0.15, ...onBoard },
    ],
    look,
  );
  barge.g.add(bargeLamp);
  const spare = { x: 0, y: 0, z: 0, luck: 0, ...onBoard };
  moving = pointsOf(
    Array.from({ length: MOST_MOVING }, (_, i) => ({ ...spare, luck: ((i * 0.37) % 1) * 0.1 })),
    look,
  );
  world.add(moving);
}

function showMoving(isDark) {
  const { position, bulk } = moving.geometry.attributes;
  movingLights.forEach(([x, y, z, size], i) => {
    position.setXYZ(i, x, y, z);
    bulk.setX(i, size);
  });
  position.needsUpdate = bulk.needsUpdate = movingLights.length > 0;
  moving.visible = isDark && movingLights.length > 0;
  moving.geometry.setDrawRange(0, movingLights.length);
  movingLights.length = 0;
}

export function lightLamps(dark) {
  lamps.visible = bargeLamp.visible = dark > 0.1;
  showMoving(lamps.visible);
  if (!lamps.visible) {
    return;
  }
  const { sizes, ruined } = uniforms;
  grownCities.forEach(({ size }, index) => {
    sizes.value[index] = size || -1;
    ruined.value[index] = state.cities?.[index]?.wrecked ? 0.35 + 0.6 * state.cities[index].wrecked : 0;
  });
  const towns = state.cities ? { ...settlements(), ...growingTowns() } : {};
  TOWNS.forEach((id, i) => (sizes.value[cityPlans.length + i] = towns[id]?.size ?? 0));
  sizes.value[PALACE] = 1;
  uniforms.dark.value = dark;
  uniforms.tall.value = renderer.domElement.height;
  uniforms.haze.value.set(stage.fog.near, stage.fog.far);
}
