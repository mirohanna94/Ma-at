// Burned houses that fall in. Each kind of house is broken for real a few times (break-once.js), before anybody needs it. Only
// where its pieces were while they fell is kept, as numbers in a picture, so that a whole quarter can fall in at once and its
// heaps cost no more to draw than its houses did.
import {
  BufferAttribute,
  Color,
  DataTexture,
  FloatType,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  NearestFilter,
  Object3D,
  RGBADepthPacking,
  RGBAFormat,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakOnce } from "./break-once.js";
import { smokePuff } from "./round-shapes.js";
import { box, builtMaterial } from "./shapes.js";
import { dimAtNight } from "./daylight.js";
import { world } from "./stage.js";
import { clamp, lerp } from "../lib/maths.js";

export const WAYS = 2; // in which each kind of house falls in
const PIECES = 14;
const WALL = 0.05; // how thick the walls are
const RAW_BRICK = "#a98256";
const MOMENTS = 50; // that are kept of each fall
const A_SECOND = 20; // moments
/** Seconds until every piece lies still. */
export const FALLS_FOR = (MOMENTS - 1) / A_SECOND;
const SETTLES = 8; // moments in which the slowest pieces come to rest
const WIDTH = 2048; // two numbers for each piece: where it is, and how it is turned
const MOST_DUST = 270;
const CLOUDS = 3; // for each house

const places = new Float32Array(WIDTH * MOMENTS * 4);
const picture = new DataTexture(places, WIDTH, MOMENTS, RGBAFormat, FloatType);
picture.minFilter = picture.magFilter = NearestFilter;
picture.needsUpdate = true;
let used = 0; // pieces so far

// `falling` is how many seconds ago the house fell in, and how much of its heap has been cleared away since.
const HELPERS = `
uniform sampler2D fallPlaces;
attribute vec2 falling; attribute vec2 piece;
vec3 fallen(vec3 at) {
  if (piece.y < falling.y) return vec3(0.0, -0.05, 0.0);
  float moment = clamp(falling.x * ${A_SECOND.toFixed(1)}, 0.0, ${(MOMENTS - 1).toFixed(1)});
  int before = int(moment); int after = min(before + 1, ${MOMENTS - 1}); int own = int(piece.x + 0.5) * 2;
  vec3 place = mix(texelFetch(fallPlaces, ivec2(own, before), 0).xyz, texelFetch(fallPlaces, ivec2(own, after), 0).xyz, fract(moment));
  vec4 one = texelFetch(fallPlaces, ivec2(own + 1, before), 0);
  vec4 other = texelFetch(fallPlaces, ivec2(own + 1, after), 0);
  vec4 turn = normalize(mix(one, dot(one, other) < 0.0 ? -other : other, fract(moment)));
  return place + at + 2.0 * cross(turn.xyz, cross(turn.xyz, at) + turn.w * at);
}
`;

function fallingLook(look) {
  const falls = look ? look.clone() : new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  falls.onBeforeCompile = (shader, renderer) => {
    look?.onBeforeCompile.call(look, shader, renderer);
    shader.uniforms.fallPlaces = { value: picture };
    shader.vertexShader =
      HELPERS +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        () => "transformed = fallen(transformed);\n#include <project_vertex>",
      );
  };
  const name = look?.customProgramCacheKey() ?? "shadow";
  falls.customProgramCacheKey = () => "falling " + name;
  return falls;
}
let looks;

// A house is walls and a roof, and not a block of clay. From outside it looks the same.
export function hollow(part) {
  part.computeBoundingBox();
  const { min, max } = part.boundingBox;
  const size = max.clone().sub(min);
  if (size.x < 0.12 || size.z < 0.12 || size.y < 0.12) {
    return [part.index ? part.toNonIndexed() : part];
  }
  const middle = min.clone().add(max).multiplyScalar(0.5);
  const walls = [
    box(size.x, size.y, WALL, "#fff", middle.x, min.y, min.z + WALL / 2),
    box(size.x, size.y, WALL, "#fff", middle.x, min.y, max.z - WALL / 2),
    box(WALL, size.y, size.z - WALL * 2, "#fff", min.x + WALL / 2, min.y, middle.z),
    box(WALL, size.y, size.z - WALL * 2, "#fff", max.x - WALL / 2, min.y, middle.z),
    box(size.x - WALL * 2, 0.03, size.z - WALL * 2, "#fff", middle.x, max.y - 0.03, middle.z),
  ].map((wall) => wall.toNonIndexed());
  const { color } = part.attributes;
  for (const wall of walls) {
    for (let i = 0; i < wall.attributes.color.count; i++) {
      wall.attributes.color.setXYZ(i, color.getX(0), color.getY(0), color.getZ(0));
    }
  }
  return walls;
}

/** Breaks a house that is made of `parts` and keeps how it fell. */
export function recordFall(parts, seed) {
  const bare = parts.flatMap(hollow).map((part) => {
    const same = part.clone();
    Object.keys(same.attributes)
      .filter((name) => !["position", "normal", "color"].includes(name))
      .forEach((name) => same.deleteAttribute(name));
    return same;
  });
  const fall = breakOnce(mergeGeometries(bare), {
    seed,
    pieces: PIECES,
    collapses: true,
    raw: new Color(RAW_BRICK),
  });
  const { children } = fall.group(builtMaterial);
  const first = used;
  used += children.length;
  const keep = (moment) =>
    children.forEach(({ position, quaternion }, i) => {
      const at = (moment * WIDTH + (first + i) * 2) * 4;
      places.set([...position.toArray(), 0, ...quaternion.toArray()], at);
    });
  for (let moment = 0; moment < MOMENTS; moment++) {
    keep(moment);
    fall.step(1 / A_SECOND);
  }
  while (!fall.done) {
    fall.step(0.1);
  }
  settle(children, first);
  picture.needsUpdate = true;
  // What lies on top is carried off first.
  const height = children.map(({ geometry, position, quaternion }) => {
    geometry.computeBoundingSphere();
    return geometry.boundingSphere.center.clone().applyQuaternion(quaternion).add(position).y;
  });
  const order = height.map((own) => height.filter((other) => other > own).length);
  const shape = mergeGeometries(
    children.map(({ geometry }, i) => {
      const { count } = geometry.attributes.position;
      const piece = new Float32Array(count * 2);
      for (let k = 0; k < count; k++) {
        piece.set([first + i, (order[i] + 0.5) / children.length], k * 2);
      }
      return geometry.setAttribute("piece", new BufferAttribute(piece, 2));
    }),
  );
  return shape;
}

// The last moment is where everything lies in the end, also what took longer than that.
function settle(children, first) {
  children.forEach(({ position, quaternion }, i) => {
    const end = [...position.toArray(), 0, ...quaternion.toArray()];
    for (let moment = MOMENTS - SETTLES; moment < MOMENTS; moment++) {
      const at = (moment * WIDTH + (first + i) * 2) * 4;
      const share = (moment - (MOMENTS - SETTLES) + 1) / SETTLES;
      const same = end.slice(4).reduce((sum, value, n) => sum + value * places[at + 4 + n], 0) < 0 ? -1 : 1;
      end.forEach((value, n) => {
        places[at + n] = lerp(places[at + n], n < 4 ? value : value * same, share);
      });
    }
  });
}

/** Copies of one fall, each at its own moment. */
export function copiesOfFall(shape, most) {
  looks ??= { seen: fallingLook(builtMaterial), shadow: fallingLook(null) };
  const copies = new InstancedMesh(shape, looks.seen, most);
  copies.customDepthMaterial = looks.shadow;
  copies.falling = new InstancedBufferAttribute(new Float32Array(most * 2), 2);
  shape.setAttribute("falling", copies.falling);
  copies.count = 0;
  copies.castShadow = copies.receiveShadow = true;
  copies.frustumCulled = false;
  copies.visible = false;
  world.add(copies);
  return copies;
}

// ---- The dust that a falling house throws up ----

let dust;
const cloud = new Object3D();
const spot = new Vector3();

export function startDust() {
  if (!dust) {
    dust = new InstancedMesh(
      smokePuff(),
      new MeshBasicMaterial({ color: "#c9ae86", transparent: true, opacity: 0.2, depthWrite: false }),
      MOST_DUST,
    );
    dimAtNight(dust.material.color);
    dust.frustumCulled = false;
    world.add(dust);
  }
  dust.count = 0;
}

/** `since` is how many seconds ago the house began to fall. */
export function drawDust({ x, z }, y, size, since, number) {
  const age = (since - 0.25) / (FALLS_FOR + 0.8);
  if (age <= 0 || age >= 1 || dust.count + CLOUDS > MOST_DUST) {
    return;
  }
  for (let i = 0; i < CLOUDS; i++) {
    const way = number * 2.4 + (i * 6.283) / CLOUDS;
    const out = size * (0.25 + 0.55 * Math.sqrt(age));
    spot.set(x + Math.sin(way) * out + age * 0.12, y + size * (0.1 + age * 0.55), z + Math.cos(way) * out);
    cloud.position.copy(spot);
    cloud.rotation.set(0, way, 0);
    cloud.scale.setScalar(size * 5 * clamp(age * 6, 0, 1) * (1 - age) ** 0.7 + 0.001);
    cloud.updateMatrix();
    dust.setMatrixAt(dust.count++, cloud.matrix);
  }
}

export function finishDust() {
  dust.visible = dust.count > 0;
  dust.instanceMatrix.needsUpdate = true;
}
