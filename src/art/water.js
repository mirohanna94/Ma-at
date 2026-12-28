// The Nile, the flood water and the sea.
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
} from "three";
import { addMesh } from "./shapes.js";
import { world } from "./stage.js";
import { lerp } from "../lib/maths.js";
import { EAST_EDGE, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";

export const waterClock = {
  value: 0,
};

let river;
let farRiver;
export let floodWater;
let sea;

export function addRiverStrip(near, far, height, look, fromX = -30, toX = 97, steps = 250) {
  const parts = [];
  const parts2 = [];
  const parts3 = [];
  for (let i = 0; i <= steps; i++) {
    const x = lerp(fromX, toX, i / steps);
    parts.push(x, height, riverZ(x) + near(x), x, height, riverZ(x) + far(x));
    parts3.push(x * 0.2, 0, x * 0.2, 1);
    if (i < steps) {
      const corner = i * 2;
      parts2.push(corner, corner + 1, corner + 2, corner + 1, corner + 3, corner + 2);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
  shape.setAttribute("uv", new Float32BufferAttribute(parts3, 2));
  shape.setIndex(parts2);
  shape.computeVertexNormals();
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
  return mesh;
}

export function waterMaterial() {
  const look = new MeshStandardMaterial({
    color: "#46909a",
    roughness: 0.45,
    metalness: 0.1,
    transparent: true,
    opacity: 0.94,
    side: DoubleSide,
  });
  look.onBeforeCompile = (shader) => {
    shader.uniforms.t = waterClock;
    shader.vertexShader =
      `varying vec3 vW;
` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vW=position;`,
      );
    shader.fragmentShader =
      `uniform float t;varying vec3 vW;
` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float a=sin(vW.x*1.3+vW.z*11.+t*1.1+sin(vW.x*2.1)*.8)*sin(vW.x*1.9-vW.z*7.3+t*.7);
float b=sin(vW.x*.42+vW.z*1.3+t*.12)*sin(vW.x*.23-vW.z*.9);
diffuseColor.rgb*=1.+b*.09;diffuseColor.rgb+=smoothstep(.72,1.,a)*vec3(.07,.085,.08)+a*.012;`,
      );
  };
  return look;
}

export function buildWater() {
  river = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.35,
    (x) => riverHalfWidth(x) + 0.35,
    -0.12,
    waterMaterial(),
    -30,
    EAST_EDGE + 0.5,
    270,
  );
  farRiver = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.1,
    (x) => riverHalfWidth(x) + 0.1,
    -0.02,
    waterMaterial(),
    EAST_EDGE - 0.4,
    700,
    330,
  );
  floodWater = addRiverStrip(
    (x) => -fieldEdge(x) - 0.5,
    (x) => fieldEdge(x) + 0.5,
    0.1,
    waterMaterial(),
  );
  floodWater.material.opacity = 0;
  // Drawn over the river, and never hiding it, so the river stays blue while the flood drains away.
  floodWater.material.depthWrite = false;
  floodWater.renderOrder = 1;
  sea = addMesh(new PlaneGeometry(1400, 2600).rotateX(-Math.PI / 2), waterMaterial(), -725, -0.1, 0);
  sea.castShadow = false;
}
