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
import { dimAtNight } from "./daylight.js";
import { world } from "./stage.js";
import { calm } from "../movement/calm.js";
import { waterClock } from "./water-look.js";
import { fitScene } from "./small-scenes.js";

// Half as wide as the fish is at each place from its nose at 0.5 to the root of its tail, for a fish that is 1 long.
const PALE = {
  // Mullet, slim and pale, in bigger shoals.
  mullet: {
    outline: [0, 0.055, 0.08, 0.09, 0.085, 0.07, 0.05, 0.028],
    tail: 0.11,
    fin: 0.07,
    back: "#8fa9a8",
    side: "#e3ece4",
  },
};
// The bigger fish are dark shapes without an outline that fade into the water. From above, a tail is only a thin line.
const DARK = {
  // Tilapia, broad, in shoals.
  tilapia: { wide: 0.2, fin: 0.12, back: "#143f45", side: "#3f7169" },
  // Nile perch, long and heavy, and alone.
  perch: { wide: 0.2, fin: 0.11, back: "#103843", side: "#356a6b" },
};
const NOSE = 0.5;
const TAIL_ROOT = -0.28;
const TAIL_END = -0.5;

const EDGE = 0.028; // a dark line all the way round, so that it stands out on pale water and on dark

function paleFish({ outline, tail, fin, back, side }) {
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

// From the middle of the back outwards: how far out, which colour, and how much of it is seen.
const ACROSS = [
  [0, "back", 1],
  [0.45, "back", 0.95],
  [0.8, "side", 0.7],
  [1.25, "side", 0],
];
const STEPS = 12;

function darkFish({ wide, fin, back, side }) {
  const places = [];
  const colours = [];
  const paint = { back: new Color(back), side: new Color(side) };
  const corner = (x, y, z, colour, seen) => {
    places.push(x, y, z);
    colours.push(paint[colour].r, paint[colour].g, paint[colour].b, seen);
  };
  // Blunt at the head, widest a third of the way back, and narrow for the last quarter.
  const widthAt = (along) =>
    wide * 1.89 * along ** 0.55 * (1 - along) ** 1.1 + 0.014 * Math.min(1, along * 3);
  for (const hand of [-1, 1]) {
    for (let step = 0; step < STEPS; step++) {
      for (let band = 0; band < ACROSS.length - 1; band++) {
        const at = (further, outer) => {
          const along = (step + further) / STEPS;
          const [out, colour, seen] = ACROSS[band + outer];
          const fades = along > 0.8 ? 1 - (along - 0.8) * 3 : 1;
          corner(hand * out * widthAt(along), 0.004, NOSE - along, colour, seen * fades);
        };
        (at(0, 0), at(0, 1), at(1, 1));
        (at(0, 0), at(1, 1), at(1, 0));
      }
    }
    const root = hand * widthAt(0.3) * 0.7;
    corner(root, 0, 0.24, "side", 0.6);
    corner(root, 0, 0.13, "side", 0.6);
    corner(root + hand * fin, 0, 0.06, "side", 0.1);
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 4));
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

// A cloud of red that is thin at its edge.
function bloodShape() {
  const [places, colours] = [[], []];
  const steps = 18;
  const { r, g, b } = new Color("#6d1a14");
  const corner = (step, out, thick) => {
    const angle = (step / steps) * Math.PI * 2;
    const uneven = out * (1 + 0.16 * Math.sin(angle * 3 + 1) + 0.1 * Math.sin(angle * 5));
    places.push(Math.cos(angle) * uneven, 0, Math.sin(angle) * uneven);
    colours.push(r, g, b, thick);
  };
  for (let i = 0; i < steps; i++) {
    for (const [near, far, thick, thin] of [
      [0, 0.45, 0.72, 0.6],
      [0.45, 1, 0.6, 0],
    ]) {
      corner(i, near, thick);
      corner(i + 1, far, thin);
      corner(i, far, thin);
      corner(i, near, thick);
      corner(i + 1, near, thick);
      corner(i + 1, far, thin);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 4));
  return shape;
}

const ROOM = { tilapia: 420, mullet: 420, perch: 60, ring: 320, blood: 40 };
const pools = {};
const place = new Object3D();

export function buildFish() {
  const under = { transparent: true, depthWrite: false, side: DoubleSide };
  // Seen through the water, so the colour of the water comes through them.
  const fishLook = swims(new MeshBasicMaterial({ ...under, vertexColors: true, opacity: 0.6 }));
  const darkLook = swims(new MeshBasicMaterial({ ...under, vertexColors: true, opacity: 0.85 }));
  const ringLook = new MeshBasicMaterial({ ...under, color: "#f4f6ea", opacity: 0.45 });
  const bloodLook = new MeshBasicMaterial({ ...under, vertexColors: true });
  dimAtNight(fishLook.color, darkLook.color, ringLook.color, bloodLook.color);
  looks.push(...[fishLook, darkLook, ringLook].map((look) => ({ look, opacity: look.opacity })));
  for (const kind in ROOM) {
    const [shape, look] = DARK[kind]
      ? [darkFish(DARK[kind]), darkLook]
      : PALE[kind]
        ? [paleFish(PALE[kind]), fishLook]
        : kind === "blood"
          ? [bloodShape(), bloodLook]
          : [ringShape(), ringLook];
    const mesh = new InstancedMesh(shape, look, ROOM[kind]);
    mesh.frustumCulled = false;
    mesh.count = 0;
    // After the river and the flood.
    mesh.renderOrder = PALE[kind] || DARK[kind] ? 2 : 3;
    world.add(mesh);
    pools[kind] = mesh;
  }
}

// They go down out of sight while the camera flies over them.
const looks = [];
export function startSwimming() {
  for (const { look, opacity } of looks) {
    look.opacity = opacity * (1 - calm.value);
  }
  for (const kind in pools) {
    pools[kind].count = 0;
  }
}

export function putFish(kind, x, y, z, turn, size) {
  const pool = pools[kind];
  if (pool.count < ROOM[kind] && size > 0.01) {
    const spot = fitScene({ x, y, z, size });
    place.position.set(spot.x, spot.y, spot.z);
    place.rotation.set(0, turn, 0);
    place.scale.setScalar(spot.size);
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
