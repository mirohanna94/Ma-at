// The Nile, the flood water and the sea.
import {
  BufferGeometry,
  CircleGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
} from "three";
import { addMesh, material } from "./shapes.js";
import { world } from "./stage.js";
import { lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { coastAt, FAYUM_LAKE, STREAMS } from "../map/waters.js";

export const waterClock = {
  value: 0,
};

let river;
let farRiver;
const LAND_END = 200; // LAND.toX in ground.js. Beyond it the land is flat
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
    LAND_END,
    450,
  );
  farRiver = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.1,
    (x) => riverHalfWidth(x) + 0.1,
    -0.02,
    waterMaterial(),
    LAND_END - 0.8,
    700,
    330,
  );
  floodWater = addRiverStrip(
    (x) => -fieldEdge(x) - 0.5,
    (x) => fieldEdge(x) + 0.5,
    0.1,
    waterMaterial(),
    -26.2,
  );
  floodWater.material.opacity = 0;
  // Drawn over the river, and never hiding it, so the river stays blue while the flood drains away.
  floodWater.material.depthWrite = false;
  floodWater.renderOrder = 1;
  sea = addMesh(new PlaneGeometry(1400, 2600).rotateX(-Math.PI / 2), waterMaterial(), -722, -0.1, 0);
  sea.castShadow = false;
  // The Red Sea, seen wherever the land beside it goes under.
  const redSea = addMesh(
    new PlaneGeometry(1306, 1230).rotateX(-Math.PI / 2),
    waterMaterial(),
    647,
    -0.1,
    641,
  );
  redSea.castShadow = false;
  const lake = addMesh(
    new CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(FAYUM_LAKE.wide * 1.2, 1, FAYUM_LAKE.deep * 1.2),
    waterMaterial(),
    FAYUM_LAKE.x,
    -0.015,
    FAYUM_LAKE.z,
  );
  lake.castShadow = false;
}

// The arms of the river in the Delta, and the channel to the Fayum: water on a bed of mud, laid on the flat green land.
export function buildStreams() {
  const mud = material("#8f7546", { side: DoubleSide, flatShading: false });
  const water = waterMaterial();
  for (const { line, half } of STREAMS) {
    addRibbon(line, half + 0.13, 0.094, mud);
    addRibbon(line, half, 0.106, water).renderOrder = 1;
  }
}

export function addRibbon(line, half, height, look) {
  const parts = [];
  const order = [];
  line.forEach(([x, z], i) => {
    const [fromX, fromZ] = line[Math.max(0, i - 1)];
    const [toX, toZ] = line[Math.min(line.length - 1, i + 1)];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    // A little wider here and narrower there, like any river.
    const wide = (half * (1 + 0.12 * Math.sin(i * 0.9))) / length;
    const acrossX = -(toZ - fromZ) * wide;
    const acrossZ = (toX - fromX) * wide;
    // It dips under the river where it begins, and under the sea where it ends.
    const y = i === 0 || x < coastAt(z) - 0.3 ? -0.13 : height;
    parts.push(x + acrossX, y, z + acrossZ, x - acrossX, y, z - acrossZ);
    if (i) {
      const at = i * 2;
      order.push(at - 2, at, at - 1, at - 1, at, at + 1);
    }
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      parts.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setIndex(order);
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
  return mesh;
}
