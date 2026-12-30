// Draws the animals, wild and tame: birds (bird-models.js) and those that walk (beast-models.js). Their necks, legs, wings, jaws
// and tails move, and they can lie down.
import {
  InstancedBufferAttribute,
  InstancedMesh,
  MeshDepthMaterial,
  Object3D,
  RGBADepthPacking,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { asSeenFrom, JOINT_LIGHT, JOINT_NAMES, JOINT_WORK } from "./animal-body.js";
import { BEASTS } from "./beast-models.js";
import { BIRDS } from "./bird-models.js";
import { cityCovers } from "./great-city.js";
import { material } from "./shapes.js";
import { fitScene } from "./small-scenes.js";
import { camera, world } from "./stage.js";
import { wearDown } from "./worn.js";

const BUILDERS = { ...BIRDS, ...BEASTS };
export const WILD_NAMES = Object.keys(BUILDERS);
const build = (name, from) => asSeenFrom(from, () => mergeGeometries(BUILDERS[name]()));

function moves(look, name) {
  const before = look.onBeforeCompile;
  look.onBeforeCompile = (shader) => {
    before?.(shader);
    shader.vertexShader =
      JOINT_NAMES +
      shader.vertexShader
        .replace("#include <beginnormal_vertex>", () => JOINT_LIGHT)
        .replace("#include <begin_vertex>", (found) => found)
        .replace("#include <begin_vertex>", () => JOINT_WORK);
  };
  look.customProgramCacheKey = () => name;
  return look;
}

// The animal without anything that moves, for a carved or tame one that keeps still.
export const wildShape = (name) => {
  const shape = build(name, "far").toNonIndexed();
  shape.deleteAttribute("joint");
  return shape;
};

// ---- Drawing them ----

const pools = {};
const bellies = {}; // how far each kind sinks when it lies down
const place = new Object3D();
const CLOSE_BY = 15;
const HIGH_UP = 42;
let look;
let shadowLook;

function makePool(key, room) {
  const [name, from = ""] = key.split("/");
  const shape = pools[key]?.shape ?? build(name, from);
  const own = shape.clone();
  const poses = new InstancedBufferAttribute(new Float32Array(room * 4), 4);
  const bends = new InstancedBufferAttribute(new Float32Array(room * 4), 4);
  own.setAttribute("pose", poses);
  own.setAttribute("bend", bends);
  const mesh = new InstancedMesh(own, look, room);
  mesh.customDepthMaterial = shadowLook;
  mesh.castShadow = true;
  mesh.receiveShadow = !name.endsWith("Flying");
  mesh.frustumCulled = false;
  mesh.count = 0;
  const old = pools[key];
  if (old) {
    mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array);
    poses.array.set(old.poses.array);
    bends.array.set(old.bends.array);
    world.remove(old.mesh);
    old.mesh.geometry.dispose();
    old.mesh.dispose();
  }
  pools[key] = { mesh, shape, poses, bends, room, count: old?.count ?? 0 };
  world.add(mesh);
}

function bellyOf(shape) {
  const { position, joint } = shape.attributes;
  let lowest = Infinity;
  for (let i = 0; i < position.count; i++) {
    if (!joint.getW(i)) {
      lowest = Math.min(lowest, position.getY(i));
    }
  }
  return lowest * 0.93;
}

export function buildWildAnimals() {
  look = moves(
    wearDown(material("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.82 }), {
      strength: 0.7,
    }),
    "wild",
  );
  shadowLook = moves(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), "wildShadow");
  for (const name of WILD_NAMES) {
    makePool(name, 16);
    makePool(name + "/far", 16);
    makePool(name + "/high", 16);
    bellies[name] = bellyOf(pools[name + "/far"].shape);
  }
}

export function startWild() {
  for (const name in pools) {
    pools[name].count = 0;
  }
}

export function finishWild() {
  for (const name in pools) {
    const { mesh, poses, bends, count } = pools[name];
    if (count || mesh.count) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      poses.needsUpdate = true;
      bends.needsUpdate = true;
    }
    mesh.visible = count > 0;
  }
}

// `turn` is the way it looks, `size` a number, `tilt` nose up or down and `lean` over to a side, as a bird does in a bend.
// legs, neck, jaw and tail are how far each of those is turned, `lift` how far the legs come off the ground as it walks, `lie` how
// far it has lain down, from 0 to 1, `rear` how far it is up on its back legs, and `swish` how far the tail goes to the side. For a flying bird `legs` are the wings and
// `jaw` their tips.
const OVER_THE_ROOFS = 1.3;
export function putWild(name, x, y, z, turn = 0, size = 1, pose = {}) {
  if (size < 0.02) {
    return;
  }
  const spot = fitScene({ x, y, z, size: 1 });
  // A city has grown over the place where it lived.
  if (spot.y < OVER_THE_ROOFS && cityCovers(spot.x, spot.z)) {
    return;
  }
  putOnTheLand(name, spot.x, spot.y, spot.z, turn, size * spot.size, pose);
}

/** The same, for a place and a size that have been fitted to the land already. */
export function putOnTheLand(
  name,
  x,
  y,
  z,
  turn,
  size,
  { legs = 0, neck = 0, jaw = 0, tail = 0, tilt = 0, lean = 0, lift = 0, lie = 0, swish = 0, rear = 0 },
) {
  // The world is mirrored, and the camera isn't.
  const away = Math.hypot(-x - camera.position.x, y - camera.position.y, z - camera.position.z) / size;
  const key = away > HIGH_UP ? name + "/high" : away > CLOSE_BY ? name + "/far" : name;
  if (pools[key].count === pools[key].room) {
    makePool(key, pools[key].room * 2);
  }
  const pool = pools[key];
  place.position.set(x, y - bellies[name] * lie * size, z);
  place.rotation.set(lean, turn, tilt, "YZX");
  place.scale.setScalar(size);
  place.updateMatrix();
  pool.poses.setXYZW(pool.count, legs, neck, jaw, tail);
  pool.bends.setXYZW(pool.count, lift, lie, swish, rear);
  pool.mesh.setMatrixAt(pool.count++, place.matrix);
}

// Wings that beat: the tips come after the rest of the wing. `strength` from 0, when it glides, to 1.
export const beating = (beat, strength = 1) => ({
  legs: 0.12 + Math.sin(beat) * 0.62 * strength,
  jaw: -0.08 + Math.sin(beat - 1.1) * 0.55 * strength,
});
