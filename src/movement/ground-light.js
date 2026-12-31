// A warm light on the ground around a place that you point at, and around the palace while somebody is waiting for you there.
// It comes and goes slowly, and it lies over whatever stands in it.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial } from "three";
import { addMesh } from "../art/shapes.js";
import { lerp } from "../lib/maths.js";
import { fromRiver, riverZ } from "../map/geography.js";

const COMES = 7; // how quickly
const BRIGHT = 0.38;
const COLOUR = [1, 0.62, 0.2];
const lights = {};

const smooth = (t) => t * t * (3 - 2 * t);

// A sheet of so many squares. `at(u, v)` says where a corner lies, with u and v from 0 to 1, and how bright it is there.
function sheetsOf(patches, across, along) {
  const [places, colours, corners] = [[], [], []];
  for (const at of patches) {
    const first = places.length / 3;
    for (let row = 0; row <= along; row++) {
      for (let column = 0; column <= across; column++) {
        const { x, z, bright } = at(column / across, row / along);
        places.push(x, 0.2, z);
        colours.push(...COLOUR.map((part) => part * bright));
        if (row < along && column < across) {
          const corner = first + row * (across + 1) + column;
          const below = corner + across + 1;
          corners.push(corner, below, corner + 1, corner + 1, below, below + 1);
        }
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
  shape.setIndex(corners);
  return shape;
}

// Brightest in the middle, and nothing at all at the edge.
const roundLight = ({ x, z, wide, deep }) =>
  sheetsOf(
    [
      (u, v) => {
        const angle = u * Math.PI * 2;
        return {
          x: x + Math.cos(angle) * wide * v,
          z: z + Math.sin(angle) * deep * v,
          bright: smooth(1 - v),
        };
      },
    ],
    40,
    10,
  );

// Fields lie along both banks, so the light follows the river and leaves the water dark.
const fieldLight = ({ x, wide }) => {
  const [near, far] = [fromRiver(1.5), fromRiver(6.4)];
  return sheetsOf(
    [-1, 1].map((side) => (u, v) => {
      const along = x - wide + 2 * wide * u;
      const ends = smooth(Math.min(1, Math.min(u, 1 - u) * 4));
      return {
        x: along,
        z: riverZ(along) + side * lerp(near, far, v),
        bright: 0.8 * ends * smooth(Math.min(1, Math.min(v, 1 - v) * 3.2)),
      };
    }),
    44,
    12,
  );
};

export function buildGroundLights() {
  for (const name of ["pointed", "palace"]) {
    const mesh = addMesh(
      new BufferGeometry(),
      new MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        fog: false,
        side: 2,
      }),
    );
    mesh.castShadow = mesh.receiveShadow = mesh.visible = mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    lights[name] = { mesh, spot: null, lies: "" };
  }
}

// `spot` is { x, z, wide, deep }, half as wide and as deep as the light, or with `field` for a stretch of both banks. Null lets it
// go out. `pulse` makes it breathe.
export function shineOn(name, spot, pulse = false) {
  if (lights[name]) {
    Object.assign(lights[name], { spot, pulse });
  }
}

export function animateGroundLights(seconds, time) {
  for (const light of Object.values(lights)) {
    const { mesh, spot, pulse } = light;
    const { material } = mesh;
    const lies = spot && Object.values(spot).join();
    // It goes out where it was before it comes up somewhere else.
    if (spot && light.lies !== lies && material.opacity < 0.02) {
      mesh.geometry.dispose();
      mesh.geometry = spot.field ? fieldLight(spot) : roundLight(spot);
      light.lies = lies;
    }
    const stays = spot && light.lies === lies;
    const goal = stays ? BRIGHT * (pulse ? 0.7 + 0.5 * Math.sin(time * 2.4) : 1) : 0;
    material.opacity = lerp(material.opacity, goal, Math.min(1, seconds * COMES * (stays ? 1 : 2)));
    mesh.visible = material.opacity > 0.01;
  }
}
