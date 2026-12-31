// The Nile, the flood water and the sea.
import { BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { addMesh, material } from "./shapes.js";
import { world } from "./stage.js";
import { makeMouth } from "./river-mouths.js";
import { waterMaterial } from "./water-look.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fromBoulders, fromIslandShore, ISLAND, CATARACT_FROM } from "../map/island.js";
import {
  alongFrom,
  AT_RIVER,
  atArm,
  currentAt,
  fadesFrom,
  joinsArms,
  leavesRiver,
  lengthsOf,
  withoutMouth,
} from "../map/mouth-lines.js";
import { floodEdge, riverHalfWidth } from "../map/river-shape.js";
import { BANK_FOOT, outAtSea } from "../map/shoreline.js";
import { coastAt, farFromStreams, FAYUM_LAKE, outInRedSea, STREAMS } from "../map/waters.js";

export { waterClock, waterMaterial } from "./water-look.js";

export const RIVER_HEIGHT = -0.12;
export const FLOOD_HEIGHT = 0.1;
const FLOOD_END = -26.2;
const SEA_HEIGHT = -0.1;
// How far the flood hides the river below it, from 0 to 1. The river's own foam goes with it.
const drowned = { value: 0 };

export let floodWater;

// What the flood looks like, so that a good one and a dangerous one can be told apart from far away. A fair one is clear
// and shallow. The great one is dark with the black mud that feeds the fields. One that is too high is thick and brown.
const FLOOD_LOOKS = {
  low: { shallow: "#5f9a8a", deep: "#3f7f78", sand: "#a3a583", weed: "#75875f" },
  fair: { shallow: "#3f8f86", deep: "#0e3a4c", sand: "#7fa58d", weed: "#4f7f68" },
  good: { shallow: "#2f6a55", deep: "#16382f", sand: "#4a6a4c", weed: "#2c4a35" },
  over: { shallow: "#8a5a35", deep: "#6d4327", sand: "#94643c", weed: "#7d5230" },
};
const floodColours = Object.fromEntries(
  Object.entries(FLOOD_LOOKS.fair).map(([part, colour]) => [part, new Color(colour)]),
);
let floodShown = "fair";
let floodByIsland;
// How much further up the edge of the island the water comes.
const ISLAND_UNDER_WATER = { low: 0.2, fair: 0.24, good: 0.26, over: 0.32 };

// Makes the flood water reach as far as this year's flood does.
export function shapeFlood(flood) {
  if (flood === floodShown) {
    return;
  }
  floodShown = flood;
  for (const part in floodColours) {
    floodColours[part].set(FLOOD_LOOKS[flood][part]);
  }
  const { position } = floodWater.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    position.setZ(i, riverZ(x) + (i % 2 ? 1 : -1) * floodEdge(x, flood));
  }
  position.needsUpdate = true;
  floodWater.geometry.computeBoundingSphere();
  giveFloodShores();
  floodByIsland.lay();
}

const floodShelf = (x) => floodEdge(x, floodShown) - riverHalfWidth(x) - 0.3;
const giveFloodShores = () => giveShores(floodWater, (x) => floodEdge(x, floodShown), floodShelf);
const LAND_END = 200; // LAND.toX in ground.js. Beyond it the land is flat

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
export const BANK_TOP = 0.083;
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
    const steps = 800;
    for (let i = 0; i <= steps; i++) {
      const x = lerp(-25.4, LAND_END, i / steps);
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

// Beside the island and in the cataract the water has more than two shores, so it's made of small squares there, and each corner knows how far it is
// from the nearest shore. `strip` ends where these begin.
const ISLAND_FROM = ISLAND.x - ISLAND.long - 4;
const ISLAND_TO = CATARACT_FROM + 8;
function addIslandWater(river, { half, height, shoreAt, look }) {
  const ACROSS = 64;
  const ALONG = 150;
  const order = [];
  for (let i = 1; i <= ALONG; i++) {
    for (let j = 1; j <= ACROSS; j++) {
      const at = i * (ACROSS + 1) + j;
      const before = at - ACROSS - 1;
      order.push(before - 1, before, at - 1, at - 1, before, at);
    }
  }
  const shape = new BufferGeometry();
  shape.setIndex(order);
  const lay = () => {
    const places = [];
    const shores = [];
    for (let i = 0; i <= ALONG; i++) {
      const x = lerp(ISLAND_FROM, ISLAND_TO, i / ALONG);
      for (let j = 0; j <= ACROSS; j++) {
        const d = lerp(-half(x), half(x), j / ACROSS);
        places.push(x, height, riverZ(x) + d);
        shores.push(0, ...shoreAt(x, d));
      }
    }
    shape.setAttribute("position", new Float32BufferAttribute(places, 3));
    shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
    shape.computeBoundingSphere();
  };
  lay();
  shape.computeVertexNormals();
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  mesh.renderOrder = river.renderOrder;
  river.add(mesh);
  return { mesh, lay };
}
// `up` is how much further up the island's edge the water comes in the flood.
const nearestShore = (x, d, bank, shelf, up = 0) => {
  const toBank = bank - Math.abs(d);
  const toIsland = BANK_FOOT + up - fromIslandShore(x, d);
  const toRock = 0.04 + fromBoulders(x, d) * 1.6; // the water is deep around them
  const nearest = Math.min(toIsland, toRock);
  return nearest < toBank ? [nearest, 0.1] : [toBank, shelf];
};

export function buildWater() {
  const riverLook = waterMaterial({ shores: true, drowned });
  riverLook.opacity = 1;
  const pieceOfRiver = (from, to, steps) => {
    const piece = addRiverStrip(
      (x) => -riverHalfWidth(x) - 0.35,
      (x) => riverHalfWidth(x) + 0.35,
      RIVER_HEIGHT,
      riverLook,
      from,
      to,
      steps,
    );
    giveShores(
      piece,
      (x) => riverHalfWidth(x) + BANK_FOOT,
      () => 0.1,
    );
    return piece;
  };
  const river = pieceOfRiver(-30, ISLAND_FROM, 190);
  pieceOfRiver(ISLAND_TO, LAND_END, 220);
  addIslandWater(river, {
    half: (x) => riverHalfWidth(x) + 0.35,
    height: RIVER_HEIGHT,
    shoreAt: (x, d) => nearestShore(x, d, riverHalfWidth(x) + BANK_FOOT, 0.1),
    look: riverLook,
  });
  river.onBeforeRender = () => {
    drowned.value = floodWater.visible ? Math.min(1, floodWater.material.opacity / 0.8) : 0;
  };
  const farRiver = addRiverStrip(
    (x) => -riverHalfWidth(x) - 0.1,
    (x) => riverHalfWidth(x) + 0.1,
    -0.02,
    waterMaterial({ shores: true }),
    LAND_END - 0.8,
    700,
    330,
  );
  giveShores(
    farRiver,
    (x) => riverHalfWidth(x) + 0.1,
    () => 0.1,
  );
  // Shallow over the fields, which show through, and brown with the mud that it brings.
  const floodLook = waterMaterial({ shores: true, ...floodColours, clear: 0.96, light: 0.15 });
  floodLook.vertexColors = true;
  floodWater = addRiverStrip(
    (x) => -floodEdge(x, floodShown),
    (x) => floodEdge(x, floodShown),
    FLOOD_HEIGHT,
    floodLook,
    FLOOD_END,
    ISLAND_FROM,
    200,
  );
  floodWater.renderOrder = 1;
  giveFloodShores();
  // It thins out towards the sea, so that it doesn't end in a straight line.
  const thinsOut = (mesh) => {
    const ends = mesh.geometry.attributes.position;
    const fades = Array.from({ length: ends.count }, (_, i) => [
      1,
      1,
      1,
      clamp((ends.getX(i) - FLOOD_END) / 4.5, 0, 1),
    ]).flat();
    mesh.geometry.setAttribute("color", new Float32BufferAttribute(fades, 4));
  };
  floodByIsland = addIslandWater(floodWater, {
    half: (x) => floodEdge(x, floodShown),
    height: FLOOD_HEIGHT,
    shoreAt: (x, d) =>
      nearestShore(x, d, floodEdge(x, floodShown), floodShelf(x), ISLAND_UNDER_WATER[floodShown]),
    look: floodLook,
  });
  thinsOut(floodWater);
  thinsOut(floodByIsland.mesh);
  floodWater.material.opacity = 0;
  // Drawn over the river, and never hiding it, so the river stays blue while the flood drains away.
  floodWater.material.depthWrite = false;
  buildBanks();
  buildSea();
  buildRedSea();
  buildLake();
}

// How high the top of the water is where boats and fish are.
export const waterSurface = () =>
  floodWater.visible ? Math.max(RIVER_HEIGHT, floodWater.position.y + FLOOD_HEIGHT) : RIVER_HEIGHT;
// How high a boat is put, so that the river stays out of it at any height. Every boat goes by this.
export const FLOATS = 0.02;
export const boatHeight = () => waterSurface() + FLOATS;

// The Red Sea, seen wherever the land beside it goes under. Fine near Egypt, and coarse beyond.
function buildRedSea() {
  const across = [];
  for (let z = 26; z < 110; z += 0.7) {
    across.push(z);
  }
  across.push(150, 250, 500, 1256);
  const along = [];
  for (let x = -6; x < 206; x += 0.7) {
    along.push(x);
  }
  along.push(300, 600, 1300);
  const places = [];
  const shores = [];
  const order = [];
  along.forEach((x, column) =>
    across.forEach((z, row) => {
      places.push(x, SEA_HEIGHT, z);
      shores.push(0, outInRedSea(x, z) - 0.3, 0.2);
      if (column && row) {
        const at = column * across.length + row;
        const before = at - across.length;
        order.push(before - 1, before, at - 1, at - 1, before, at);
      }
    }),
  );
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setIndex(order);
  const mesh = new Mesh(shape, waterMaterial({ shores: true, shallows: 4, foam: 0.2, flow: 0.03 }));
  mesh.receiveShadow = true;
  world.add(mesh);
}

function buildLake() {
  const reach = 1.2;
  const shape = new CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  shape.scale(FAYUM_LAKE.wide * reach, 1, FAYUM_LAKE.deep * reach);
  // Its corners lie outside the shore, and only the one in the middle is out on the lake.
  const deep = Math.min(FAYUM_LAKE.wide, FAYUM_LAKE.deep);
  const { count } = shape.attributes.position;
  const shores = Array.from({ length: count }, (_, i) => [0, i ? deep * (1 - reach) : deep, 0.1]).flat();
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  const look = waterMaterial({ shores: true, shallows: 1.1, foam: 0.1, flow: 0.02 });
  addMesh(shape, look, FAYUM_LAKE.x, -0.015, FAYUM_LAKE.z).castShadow = false;
}

// The arms of the river in the Delta, and the channel to the Fayum: water on a bed of mud, laid on the flat green land.
export function buildStreams() {
  const mud = material("#8f7546", { side: DoubleSide, flatShading: false });
  const water = waterMaterial({
    shores: true,
    shallows: 0.3,
    foam: 0.035,
    narrow: true,
    runs: true,
    sand: "#8f7b52",
  });
  water.vertexColors = true; // it fades into the river
  water.depthWrite = false; // what has faded doesn't hide the water below it
  for (const { line, half } of STREAMS) {
    addRibbon(line, half + 0.13, 0.094, mud, { mouth: true });
    addRibbon(line, half, 0.106, water, { mouth: true }).renderOrder = 0.5; // the flood comes over it
    if (leavesRiver(line)) {
      makeMouth(line, { half, look: water });
    }
    joinsArms(line, line).forEach((one, end) => {
      if (one) {
        makeMouth(one, { half, look: water, at: atArm(line), along: alongFrom(line, end) });
      }
    });
  }
}

export function addRibbon(points, half, height, look, { mouth } = {}) {
  const opens = mouth && leavesRiver(points);
  const line = opens ? withoutMouth(points) : points;
  const solid = mouth ? fadesFrom(line, points) : line.map(() => 1);
  const parts = [];
  const shores = [];
  const currents = [];
  const others = STREAMS.filter((stream) => stream.line !== points);
  const along = lengthsOf(line, opens ? AT_RIVER.join : 0);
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
    const y = (i === 0 && !opens) || x < coastAt(z) - 0.3 ? -0.13 : height;
    parts.push(x + acrossX, y, z + acrossZ, x - acrossX, y, z - acrossZ);
    // Where it lies in another arm there is no shore, so that no foam runs across the water where two arms part.
    const inside = [1, -1].map((way) =>
      mouth ? 2 * Math.max(0, -farFromStreams(x + way * acrossX, z + way * acrossZ, others)) : 0,
    );
    shores.push(-half, half + inside[0], 0, half, half + inside[1], 0);
    currents.push(...currentAt(along[i], half, half, opens), ...currentAt(along[i], -half, half, opens));
    if (i) {
      const at = i * 2;
      order.push(at - 2, at, at - 1, at - 1, at, at + 1);
    }
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute("current", new Float32BufferAttribute(currents, 4));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      parts.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setAttribute(
    "color",
    new Float32BufferAttribute(
      line.flatMap((_, i) => [1, 1, 1, solid[i], 1, 1, 1, solid[i]]),
      4,
    ),
  );
  shape.setIndex(order);
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
  return mesh;
}
