// The fish of the Nile as you see them from above, just under the water, and the rings that they leave on it.
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
} from "three";
import { world } from "./stage.js";
import { waterClock } from "./water-look.js";

// Half as wide as the fish is at each place from its nose at 0.5 to the root of its tail, for a fish that is 1 long.
const KINDS = {
  // Tilapia, broad and silver green, in shoals.
  tilapia: {
    outline: [0, 0.075, 0.125, 0.15, 0.145, 0.115, 0.07, 0.035],
    tail: 0.13,
    fin: 0.11,
    back: "#6f8a5c",
    side: "#cfd8a6",
  },
  // Mullet, slim and pale, in bigger shoals.
  mullet: {
    outline: [0, 0.055, 0.08, 0.09, 0.085, 0.07, 0.05, 0.028],
    tail: 0.11,
    fin: 0.07,
    back: "#8fa9a8",
    side: "#e3ece4",
  },
  // Nile perch, as long as a man, and alone.
  perch: {
    outline: [0, 0.07, 0.105, 0.115, 0.11, 0.09, 0.06, 0.035],
    tail: 0.14,
    fin: 0.12,
    back: "#7d8c74",
    side: "#d8cfa4",
  },
};
const NOSE = 0.5;
const TAIL_ROOT = -0.28;
const TAIL_END = -0.5;

const EDGE = 0.028; // a dark line all the way round, so that it stands out on pale water and on dark

function fishShape({ outline, tail, fin, back, side }) {
  const places = [];
  const colours = [];
  const triangle = (colour, y, ...corners) => {
    for (const [x, z] of corners) {
      places.push(x, y, z);
      colours.push(colour.r, colour.g, colour.b);
    }
  };
  const last = outline.length - 1;
  const zAt = (i) => NOSE + ((TAIL_ROOT - NOSE) * i) / last;
  // The whole fish in one colour, this much bigger all round.
  const layer = (colour, y, bigger, narrow = 1) => {
    for (const hand of [-1, 1]) {
      const wide = (i) => hand * (outline[i] * narrow + bigger);
      for (let i = 0; i < last; i++) {
        const [from, to] = [zAt(i) + (i ? 0 : bigger), zAt(i + 1)];
        triangle(colour, y, [0, from], [wide(i), from], [wide(i + 1), to]);
        triangle(colour, y, [0, from], [wide(i + 1), to], [0, to]);
      }
      if (narrow === 1) {
        const end = TAIL_END - bigger;
        const root = TAIL_ROOT + 0.02;
        triangle(colour, y, [0, root], [wide(last), root], [hand * (tail + bigger), end]);
        triangle(colour, y, [0, root], [hand * (tail + bigger), end], [0, TAIL_END + 0.09 - bigger]);
        const shoulder = outline[2] * hand * 0.8;
        const tip = outline[2] * hand + hand * (fin + bigger);
        triangle(colour, y, [shoulder, 0.26 + bigger], [tip, 0.06 - bigger], [shoulder, 0.1 - bigger]);
      }
    }
  };
  layer(new Color("#174653"), 0, EDGE);
  layer(new Color(side), 0.004, 0);
  layer(new Color(back), 0.008, 0, 0.42);
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
  return shape;
}

// The tail swings from side to side, and each fish keeps its own time.
function swims(look) {
  look.onBeforeCompile = (shader) => {
    shader.uniforms.time = waterClock;
    shader.vertexShader =
      "uniform float time;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
float behind = 0.35 - position.z;
transformed.x += sin(time * 7.0 + instanceMatrix[3].x * 5.0 + instanceMatrix[3].z * 3.0 - behind * 4.0) * behind * behind * 0.17;`,
      );
  };
  look.customProgramCacheKey = () => "fish";
  return look;
}

function ringShape() {
  const places = [];
  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const [from, to] = [i, i + 1].map((at) => (at / steps) * Math.PI * 2);
    const corner = (angle, out) => [Math.cos(angle) * out, 0, Math.sin(angle) * out];
    places.push(...corner(from, 0.9), ...corner(to, 1), ...corner(from, 1));
    places.push(...corner(from, 0.9), ...corner(to, 0.9), ...corner(to, 1));
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  return shape;
}

const ROOM = { tilapia: 420, mullet: 420, perch: 60, ring: 160 };
const pools = {};
const place = new Object3D();

export function buildFish() {
  const under = { transparent: true, depthWrite: false, side: DoubleSide };
  // Seen through the water, so the colour of the water comes through them.
  const fishLook = swims(new MeshBasicMaterial({ ...under, vertexColors: true, opacity: 0.8 }));
  const ringLook = new MeshBasicMaterial({ ...under, color: "#f4f6ea", opacity: 0.45 });
  for (const kind in ROOM) {
    const shape = kind === "ring" ? ringShape() : fishShape(KINDS[kind]);
    const mesh = new InstancedMesh(shape, kind === "ring" ? ringLook : fishLook, ROOM[kind]);
    mesh.frustumCulled = false;
    mesh.count = 0;
    // After the river and the flood.
    mesh.renderOrder = kind === "ring" ? 3 : 2;
    world.add(mesh);
    pools[kind] = mesh;
  }
}

export function startSwimming() {
  for (const kind in pools) {
    pools[kind].count = 0;
  }
}

export function putFish(kind, x, y, z, turn, size) {
  const pool = pools[kind];
  if (pool.count < ROOM[kind] && size > 0.01) {
    place.position.set(x, y, z);
    place.rotation.set(0, turn, 0);
    place.scale.setScalar(size);
    place.updateMatrix();
    pool.setMatrixAt(pool.count++, place.matrix);
  }
}

export function finishSwimming() {
  for (const kind in pools) {
    pools[kind].visible = pools[kind].count > 0;
    pools[kind].instanceMatrix.needsUpdate = true;
  }
}
