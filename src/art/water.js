// The Nile, the flood water and the sea.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { waterMaterial } from "./water-look.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { EAST_EDGE, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { BANK_FOOT, coastAt, outAtSea } from "../map/shoreline.js";

export { waterClock, waterMaterial } from "./water-look.js";

const RIVER_HEIGHT = -0.12;
const FLOOD_HEIGHT = 0.1;
const SEA_HEIGHT = -0.1;
// How far the flood hides the river below it, from 0 to 1. The river's own foam goes with it.
const drowned = { value: 0 };

export let floodWater;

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

// The bank itself: a slope of wet mud between the fields and the river, so that the water has a clean edge to run up to.
const BANK_TOP = 0.083;
function buildBanks() {
  const dry = new Color("#a5835a");
  const wet = new Color("#5f4a30");
  // How far beyond riverHalfWidth, how high, and how wet.
  const rows = [
    [0.33, BANK_TOP, 0],
    [0.2, 0.02, 0.35],
    [BANK_FOOT, RIVER_HEIGHT, 0.9],
    [-0.06, -0.27, 1],
  ];
  for (const side of [-1, 1]) {
    const places = [];
    const colours = [];
    const order = [];
    const steps = 480;
    for (let i = 0; i <= steps; i++) {
      const x = lerp(-25.4, EAST_EDGE + 0.4, i / steps);
      rows.forEach(([away, height, wetness], row) => {
        // The upper part is uneven, and the edge of the water is not, because the foam follows it.
        const uneven = row === 1 ? Math.sin(x * 5.3 + side) * 0.02 + Math.sin(x * 2.1) * 0.02 : 0;
        places.push(x, height, riverZ(x) + side * (riverHalfWidth(x) + away + uneven));
        const { r, g, b } = dry.clone().lerp(wet, wetness);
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
}

// The sea, in rows that follow the coast, so that every corner knows how far out it is.
function buildSea() {
  const outward = [1.2, 0, -0.6, -1.5, -3, -5, -8, -14, -30, -1400];
  const places = [];
  const shores = [];
  const order = [];
  // It fades in over the end of the river, so that there is no line between the two.
  const fades = [];
  const lines = [];
  for (let z = -1300; z < -60; z += 40) {
    lines.push(z);
  }
  for (let z = -60; z < 60; z += 0.4) {
    lines.push(z);
  }
  for (let z = 60; z <= 1300; z += 40) {
    lines.push(z);
  }
  lines.forEach((z, line) => {
    outward.forEach((out, column) => {
      const x = coastAt(z) + out;
      places.push(x, SEA_HEIGHT, z);
      shores.push(0, outAtSea(x, z), 0.2);
      fades.push(1, 1, 1, clamp((1.2 - out) / 1.8, 0, 1));
      if (line && column) {
        const at = line * outward.length + column;
        const before = at - outward.length;
        order.push(before - 1, before, at - 1, at - 1, before, at);
      }
    });
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute("color", new Float32BufferAttribute(fades, 4));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setIndex(order);
  const look = waterMaterial({ shores: true, shallows: 5, foam: 0.2, flow: 0.03 });
  look.opacity = 1;
  look.vertexColors = true;
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
}

// Tells a strip of water where its two shores are, and how wide the flat shallows are, for each place along it.
function giveShores(mesh, shoreAt, shelfAt) {
  const { position } = mesh.geometry.attributes;
  const shores = [];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    shores.push(position.getZ(i) - riverZ(x), shoreAt(x), shelfAt(x));
  }
  mesh.geometry.setAttribute("shore", new Float32BufferAttribute(shores, 3));
}

export function buildWater() {
  const river = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.35,
    (x) => riverHalfWidth(x) + 0.35,
    RIVER_HEIGHT,
    waterMaterial({ shores: true, drowned }),
    -30,
    EAST_EDGE + 0.5,
    270,
  );
  giveShores(
    river,
    (x) => riverHalfWidth(x) + BANK_FOOT,
    () => 0.1,
  );
  river.material.opacity = 1;
  river.onBeforeRender = () => {
    drowned.value = floodWater.visible ? Math.min(1, floodWater.material.opacity / 0.8) : 0;
  };
  const farRiver = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.1,
    (x) => riverHalfWidth(x) + 0.1,
    -0.02,
    waterMaterial({ shores: true }),
    EAST_EDGE - 0.4,
    700,
    330,
  );
  giveShores(
    farRiver,
    (x) => riverHalfWidth(x) + 0.1,
    () => 0.1,
  );
  floodWater = addRiverStrip(
    (x) => -fieldEdge(x) - 0.5,
    (x) => fieldEdge(x) + 0.5,
    FLOOD_HEIGHT,
    // Shallow over the fields, which show through, and brown with the mud that it brings.
    waterMaterial({
      shores: true,
      shallow: "#3f8f86",
      sand: "#7fa58d",
      weed: "#4f7f68",
      clear: 0.96,
      light: 0.15,
    }),
  );
  giveShores(
    floodWater,
    (x) => fieldEdge(x) + 0.5,
    (x) => fieldEdge(x) + 0.5 - riverHalfWidth(x) - 0.3,
  );
  floodWater.material.opacity = 0;
  // Drawn over the river, and never hiding it, so the river stays blue while the flood drains away.
  floodWater.material.depthWrite = false;
  floodWater.renderOrder = 1;
  buildBanks();
  buildSea();
}

// How high the top of the water is where boats and fish are.
export const waterSurface = () =>
  floodWater.visible ? Math.max(RIVER_HEIGHT, floodWater.position.y + FLOOD_HEIGHT) : RIVER_HEIGHT;
