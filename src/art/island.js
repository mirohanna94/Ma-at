// The island at Elephantine: its muddy edge, the granite around it, palms and reeds, the stair where the river is measured, and
// the white water where the First Cataract begins.
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { groundHeight } from "./ground.js";
import { paint } from "./paint.js";
import { addCopies, addMesh, box, material, models, paintedMaterial, placeShape } from "./shapes.js";
import { dimAtNight } from "./daylight.js";
import { world } from "./stage.js";
import { waterClock, waterSurface } from "./water.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import {
  BOULDERS,
  CATARACT_FROM,
  fromIslandShore,
  ISLAND,
  ISLAND_LINE,
  ISLAND_PALMS,
  sure,
} from "../map/island.js";
import { mayBeCity } from "../map/growing-cities.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { BANK_FOOT } from "../map/shoreline.js";

const WATER = -0.12; // how high the river is outside the flood

// The same slope of wet mud as along the river's own banks (water.js), all the way round.
function buildEdge() {
  const dry = new Color("#a5835a");
  const wet = new Color("#5f4a30");
  const granite = new Color("#a37b69");
  const rows = [
    [-0.42, 0.13, 0],
    [-0.2, 0.05, 0.3],
    [-BANK_FOOT, WATER, 0.9],
    [0.1, -0.3, 1],
  ];
  const places = [];
  const colours = [];
  const order = [];
  const count = ISLAND_LINE.length;
  for (let i = 0; i <= count; i++) {
    const [x, d] = ISLAND_LINE[i % count];
    const [beforeX, beforeD] = ISLAND_LINE[(i + count - 1) % count];
    const [afterX, afterD] = ISLAND_LINE[(i + 1) % count];
    const length = Math.hypot(afterX - beforeX, afterD - beforeD);
    let out = [(afterD - beforeD) / length, -(afterX - beforeX) / length];
    if (out[0] * (x - ISLAND.x) + out[1] * d < 0) {
      out = [-out[0], -out[1]];
    }
    rows.forEach(([away, height, wetness], row) => {
      const atX = x + out[0] * away;
      places.push(atX, height, riverZ(atX) + d + out[1] * away);
      const { r, g, b } = dry
        .clone()
        .lerp(granite, clamp((x - ISLAND.x - 1.5) / 3, 0, 1))
        .lerp(wet, wetness * 0.9);
      colours.push(r, g, b);
      if (i && row) {
        const at = i * rows.length + row;
        const before = at - rows.length;
        order.push(before - 1, before, at - 1, at - 1, before, at);
      }
    });
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
  shape.setIndex(order);
  shape.computeVertexNormals();
  const look = material("#ffffff", { vertexColors: true, side: DoubleSide, flatShading: false });
  const mesh = new Mesh(shape, wearDown(look, { strength: 0.8 }));
  mesh.receiveShadow = true;
  world.add(mesh);
}

// Granite that the river has rounded, cracked into a few great lumps. It is black where the water has polished it.
const PINK = new Color("#bd8f7c");
const GREY = new Color("#94807a");
const BLACK = new Color("#41352f");
function boulder(seed) {
  const shape = paint(new IcosahedronGeometry(1, 3), "#ffffff");
  const { position, color } = shape.attributes;
  const cracks = [0, 1].map((i) => seed * 1.9 + i * 1.7);
  const mix = new Color();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const lumps =
      Math.sin(x * 2.1 + seed * 3) * 0.1 +
      Math.sin(z * 2.6 + seed * 5) * 0.09 +
      Math.sin(y * 3 + seed) * 0.05;
    const crack = Math.min(
      ...cracks.map((angle, one) =>
        Math.abs(x * Math.cos(angle) + z * Math.sin(angle) + y * 0.25 - (one - 0.4) * 0.5),
      ),
    );
    const cut = clamp(1 - crack / 0.12, 0, 1) * clamp(y + 0.6, 0, 1);
    const out = 1 + lumps - cut * 0.17;
    position.setXYZ(i, x * out, y * out * 0.86, z * out);
    mix
      .copy(PINK)
      .lerp(GREY, 0.5 + 0.5 * Math.sin(seed * 7))
      .multiplyScalar(0.92 + lumps * 0.8 - cut * 0.35)
      .lerp(BLACK, clamp((0.02 - y) * 2.6, 0, 0.8));
    color.setXYZ(i, mix.r, mix.g, mix.b);
  }
  shape.computeVertexNormals();
  return shape;
}
function buildBoulders() {
  const shapes = [1, 2, 3, 4].map(boulder);
  const look = material("#ffffff", { vertexColors: true, flatShading: false });
  shapes.forEach((shape, kind) =>
    addCopies(
      shape,
      look,
      BOULDERS.filter((_, i) => i % 4 === kind).map(({ x, d, size }) => [
        x,
        WATER + size * 0.12,
        riverZ(x) + d,
        size,
        x * 7,
      ]),
    ),
  );
}

// Long streaks of foam that run off every rock and down the river, thickest in the cataract.
const FROM = ISLAND.x + ISLAND.long - 1.5;
const TO = CATARACT_FROM + 8.5;
function buildWhiteWater() {
  const ALONG = 120;
  const ACROSS = 60;
  const places = [];
  const strength = [];
  const order = [];
  for (let i = 0; i <= ALONG; i++) {
    const x = lerp(FROM, TO, i / ALONG);
    for (let j = 0; j <= ACROSS; j++) {
      const half = riverHalfWidth(x);
      const d = lerp(-half, half, j / ACROSS);
      places.push(x, 0, riverZ(x) + d);
      let most = 0;
      for (const rock of BOULDERS) {
        // The river runs towards smaller x, so the foam lies on that side.
        const below = rock.x - x;
        const beside = Math.abs(rock.d - d) / (rock.size * 1.15);
        const reach = rock.size * 5 + 0.5;
        if (below > -rock.size * 1.5 && below < reach && beside < 1) {
          const fades = below < 0 ? 1 + below / (rock.size * 1.5) : 1 - below / reach;
          most = Math.max(most, fades * (1 - beside ** 2));
        }
      }
      const wild = clamp((x - CATARACT_FROM + 0.8) / 1.5, 0, 1) * clamp((TO - x) / 1.5, 0, 1) * 0.42;
      const open = clamp(-fromIslandShore(x, d) / 0.1, 0, 1) * clamp((half - Math.abs(d)) / 0.3, 0, 1);
      strength.push(Math.min(1, most * 0.95 + wild) * open);
      if (i && j) {
        const at = i * (ACROSS + 1) + j;
        const before = at - ACROSS - 1;
        order.push(before - 1, before, at - 1, at - 1, before, at);
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("strength", new Float32BufferAttribute(strength, 1));
  shape.setIndex(order);
  const look = new MeshBasicMaterial({
    color: "#eef0e2",
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  dimAtNight(look.color);
  look.onBeforeCompile = (shader) => {
    shader.uniforms.time = waterClock;
    shader.vertexShader =
      "attribute float strength;\nvarying float much;\nvarying vec2 at;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nmuch = strength;\nat = position.xz;",
      );
    shader.fragmentShader =
      `uniform float time;
varying float much;
varying vec2 at;
float grains(vec2 p) {
  vec2 whole = floor(p);
  vec2 part = fract(p);
  part = part * part * (3.0 - 2.0 * part);
  vec4 corner = fract(sin(vec4(0.0, 1.0, 57.0, 58.0) + dot(whole, vec2(1.0, 57.0))) * 43758.5453);
  return mix(mix(corner.x, corner.y, part.x), mix(corner.z, corner.w, part.x), part.y);
}
` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
  vec2 runs = vec2(at.x * 1.5 + time * 1.5, at.y * 7.0 + sin(at.x * 1.7 + time * 0.6) * 0.5);
  float foam = grains(runs) * 0.6 + grains(runs * vec2(2.7, 2.1) + vec2(time * 1.3, 3.0)) * 0.4;
  diffuseColor.a = smoothstep(1.0 - much * 0.95, 1.18 - much * 0.6, foam) * 0.9;`,
      );
  };
  const mesh = new Mesh(shape, look);
  mesh.position.y = WATER + 0.012;
  mesh.renderOrder = 2;
  mesh.onBeforeRender = () => {
    mesh.position.y = waterSurface() + 0.012; // it comes up with the flood
  };
  world.add(mesh);
}

// Where they measure how high the river has come: steps going down into it, between two walls with marks on them.
function buildMeasuringStair() {
  const parts = [];
  const STEPS = 7;
  for (let i = 0; i < STEPS; i++) {
    parts.push(box(0.34, 0.42, 0.11, i % 2 ? "#d3b083" : "#dcbc8f", 0, -0.22 - i * 0.055, 0.1 * i));
  }
  for (const side of [-1, 1]) {
    parts.push(box(0.09, 0.62, 0.86, "#c9a273", side * 0.215, -0.36, 0.31));
    for (let i = 0; i < 6; i++) {
      parts.push(box(0.094, 0.012, 0.05, "#7c3b26", side * 0.215, -0.08 + i * 0.05, 0.31 + (i % 2) * 0.05));
    }
  }
  const x = ISLAND.x - 4.1;
  const d = ISLAND_LINE.filter(([, away]) => away > 0).reduce(
    (best, [atX, away]) => (Math.abs(atX - x) < Math.abs(best[0] - x) ? [atX, away] : best),
    [Infinity, 0],
  )[1];
  addMesh(mergeGeometries(parts), paintedMaterial, x, 0.14, riverZ(x) + d - 0.42);
}

function plant() {
  const palms = [[], []];
  const reeds = [];
  ISLAND_PALMS.forEach(({ x, d, size }, i) => {
    const z = riverZ(x) + d;
    // The others belong to the town, which has to cut them down when it grows (growing-cities.js).
    if (!mayBeCity(x, z)) {
      palms[i % 2].push([x, groundHeight(x, z) - 0.02, z, size, i]);
    }
  });
  ISLAND_LINE.forEach(([x, d], i) => {
    const south = x > ISLAND.x + 3;
    const quay = d > 0 && Math.abs(x - ISLAND.x) < 3.8;
    if (!south && !quay && sure(i + 50) < 0.55) {
      reeds.push([x, -0.02, riverZ(x) + d * 0.97, 0.26 + sure(i) * 0.2, i]);
    }
  });
  addCopies(models.palmA, paintedMaterial, palms[0]);
  addCopies(models.palmB, paintedMaterial, palms[1]);
  addCopies(models.grass, material("#d9b96a", { vertexColors: true }), reeds, false);
}

export function buildIsland() {
  buildEdge();
  buildBoulders();
  buildMeasuringStair();
  buildWhiteWater();
  plant();
}
