// What water does when something lands in it: rings that spread and fade, a wall that stands up all round, foam, and drops.
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
} from "three";
import { TAU } from "../lib/maths.js";
import { fitScene } from "./small-scenes.js";
import { dimAtNight } from "./daylight.js";
import { world } from "./stage.js";

const WHITE = [0.95, 0.98, 0.95];

// Bands round a middle. Each edge says how far out it is, how high, and how much of it is seen.
function bands(edges, steps, uneven = () => 1) {
  const places = [];
  const colours = [];
  const corner = (step, [out, up, seen]) => {
    const angle = (step / steps) * TAU;
    const [far, high] = [out * uneven(step % steps, 0), up * uneven(step % steps, 1)];
    places.push(Math.cos(angle) * far, high, Math.sin(angle) * far);
    colours.push(...WHITE, seen);
  };
  for (let step = 0; step < steps; step++) {
    for (let band = 0; band < edges.length - 1; band++) {
      const [inner, outer] = [edges[band], edges[band + 1]];
      corner(step, inner);
      corner(step + 1, outer);
      corner(step, outer);
      corner(step, inner);
      corner(step + 1, inner);
      corner(step + 1, outer);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 4));
  return shape;
}

const ragged = (step, seed) => (Math.abs(Math.sin(step * 12.9 + seed * 78.2)) * 437.5) % 1;

function dropShape() {
  const shape = new IcosahedronGeometry(1, 1).toNonIndexed();
  const places = shape.getAttribute("position");
  const colours = [];
  for (let i = 0; i < places.count; i++) {
    // Lit from above, and as dark as the river below.
    const light = 0.5 + 0.5 * places.getY(i);
    colours.push(0.62 + 0.38 * light, 0.8 + 0.2 * light, 0.78 + 0.2 * light, 0.92);
  }
  shape.setAttribute("color", new Float32BufferAttribute(colours, 4));
  return shape;
}

const SHAPES = {
  ripple: () =>
    bands(
      [
        [0.8, 0, 0],
        [0.93, 0, 0.55],
        [0.97, 0, 0.6],
        [1, 0, 0],
      ],
      44,
    ),
  foam: () =>
    bands(
      [
        [0, 0, 0.75],
        [0.55, 0, 0.65],
        [1, 0, 0],
      ],
      26,
      (step, up) => (up ? 1 : 0.72 + 0.28 * ragged(step, 3)),
    ),
  // A wall of water, thin at the top, with points where the drops come off.
  wall: () =>
    bands(
      [
        [0.72, 0, 0.75],
        [0.86, 0.45, 0.6],
        [1.05, 0.85, 0.75],
        [1.16, 1, 0.1],
      ],
      34,
      (step, up) => (up ? 0.55 + 0.45 * ragged(step, 1) : 0.94 + 0.06 * ragged(step, 2)),
    ),
  drop: dropShape,
};
const ROOM = { ripple: 200, foam: 70, wall: 8, drop: 700 };
const pools = {};
const place = new Object3D();

// Every one of them can be seen more or less.
function look() {
  const fades = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  dimAtNight(fades.color);
  fades.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "attribute float seen;\nvarying float howMuch;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nhowMuch = seen;");
    shader.fragmentShader =
      "varying float howMuch;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a *= howMuch;\n#include <opaque_fragment>",
      );
  };
  fades.customProgramCacheKey = () => "splash";
  return fades;
}

function poolOf(kind) {
  if (!pools[kind]) {
    const shape = SHAPES[kind]();
    const seen = new InstancedBufferAttribute(new Float32Array(ROOM[kind]), 1);
    shape.setAttribute("seen", seen);
    const mesh = new InstancedMesh(shape, look(), ROOM[kind]);
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.renderOrder = kind === "drop" || kind === "wall" ? 4 : 3;
    world.add(mesh);
    pools[kind] = { mesh, seen };
  }
  return pools[kind];
}

export function startSplashes() {
  for (const { mesh } of Object.values(pools)) {
    mesh.count = 0;
  }
}

export function putSplash(kind, x, y, z, [wide, high, deep], seen) {
  const { mesh, seen: strengths } = poolOf(kind);
  if (mesh.count === ROOM[kind] || seen <= 0.004) {
    return;
  }
  const spot = fitScene({ x, y, z, size: 1 });
  place.position.set(spot.x, spot.y, spot.z);
  place.scale.set(wide * spot.size, high * spot.size, deep * spot.size);
  place.updateMatrix();
  strengths.array[mesh.count] = seen;
  mesh.setMatrixAt(mesh.count++, place.matrix);
}

export function finishSplashes() {
  for (const { mesh, seen } of Object.values(pools)) {
    mesh.visible = mesh.count > 0;
    if (mesh.visible) {
      mesh.instanceMatrix.needsUpdate = true;
      seen.needsUpdate = true;
    }
  }
}
