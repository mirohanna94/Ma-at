// The desert, the hills and the edge of the map.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { grassLooks } from "./fields.js";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { EAST_EDGE, fromRiver, GIZA_SHIFT, riverZ, WIDER } from "../map/geography.js";
import { FLOOR_HEIGHT } from "../map/city-plan.js";
import { ISLAND, islandShore, onIsland } from "../map/island.js";
import { besideCanal, canalBed } from "../map/canal-lines.js";
import { levelGround } from "../map/growing-cities.js";
import { easternHills, qattaraDrop, thebanHill, westernSand } from "../map/heights.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { COURT, FLOOR, ORCHARD, PALACE_SPOT, ROOMS_SIDE } from "../map/palace-spot.js";
import {
  CANAAN_LAND,
  canaanGreen,
  canaanHills,
  canaanLakes,
  LIBYA_HILLS,
  libyaGreen,
  nubiaGreen,
} from "../map/foreign-lands.js";
import {
  ARABIA_SHORE,
  ARMS,
  byFayumLake,
  coastAt,
  deltaGreen,
  farFromStreams,
  fayumGreen,
  inFayumLake,
  inQattara,
  oasisGreen,
  outInRedSea,
  redSeaShore,
  STREAMS,
} from "../map/waters.js";

// The map is finely made around the river, and in bigger pieces further out.
export const LAND = { fromX: -46, toX: 200, fromZ: -92, toZ: 96, fineZ: 24 };
const FINE = 0.525;

// The island at Elephantine: level where the city stands, with humps of granite at its southern end.
function islandHeight(x, d) {
  const inside = onIsland(x, d);
  if (inside < 0.2) {
    return null;
  }
  const rocky = clamp((x - ISLAND.x - 4.4) / 1.2, 0, 1);
  const humps = Math.max(0, Math.sin(x * 2.9 + d) * Math.sin(d * 2.3 + 1.4 + x * 0.6));
  return (
    lerp(0.03, FLOOR_HEIGHT, clamp((inside - 0.2) / 0.5, 0, 1)) +
    rocky * humps * 0.5 * clamp(inside - 0.3, 0, 1)
  );
}

// How high the land is at a point, river bed, hills and dunes included.
export function groundHeight(x, z) {
  const river = riverZ(x);
  const gap = Math.abs(z - river);
  const bank = riverHalfWidth(x) + 0.25;
  if (gap < bank) {
    return islandHeight(x, z - river) ?? -0.5;
  }
  const coast = coastAt(z);
  const green = Math.max(
    deltaGreen(x, z),
    nubiaGreen(x, z),
    z < 0 && x > 16 && x < 38 ? fayumGreen(x, z) : 0,
  );
  const ripple = Math.sin(x * 1.3 + z * 0.7) * 0.12 + Math.sin(x * 0.45 - z * 0.9) * 0.22;
  let y = clamp((gap - bank) * 0.5, 0, 1) * 0.06;
  if (gap > fieldEdge(x) + 1) {
    y += (ripple * 0.35 + 0.05) * (1 - green);
    const inland = clamp((x - coast - 2) / 6, 0, 1);
    const wild = z > river ? easternHills(x, z) : westernSand(x, z) + thebanHill(x, z);
    y += wild * inland * (1 - green) * (z < river && besideGiza(x, z) ? 0 : 1);
    y -= z < river ? qattaraDrop(x, z) : 0;
    y += canaanHills(x, z) + LIBYA_HILLS(x, z);
  }
  if (byFayumLake(x, z, 1.3)) {
    y = Math.min(y, (inFayumLake(x, z) - 1) * 0.9);
  }
  y = Math.min(y, canaanLakes(x, z));
  y = lerp(y, 0.06, besideCanal(x, z)); // so that water could run there one day
  const level = levelGround(x, z);
  if (level) {
    // No city raises the banks of a channel.
    const fromWater = clamp((farFromStreams(x, z, STREAMS, 1) - 0.2) / 0.7, 0, 1);
    y = lerp(y, FLOOR_HEIGHT, level * fromWater * (1 - canalBed(x, z)));
  }
  if (x < coast) {
    y = Math.min(y, -0.02 - (coast - x) * 0.14);
  }
  const out = outInRedSea(x, z);
  if (out > -2.5) {
    y = out > 0 ? -0.02 - out * 0.16 : y * clamp(-out / 2.5, 0, 1);
  }
  const toEdge = Math.min(LAND.toX - x, z - LAND.fromZ, LAND.toZ - z);
  y = toEdge < 9 && y > 0 ? y * clamp(toEdge / 9, 0, 1) : y;
  return Math.min(y, highestInPalace(x, z));
}

// The palace stands on level ground, so that no sand lies in its court.
function highestInPalace(x, z) {
  const middle = PALACE_SPOT.z + COURT.back / 2;
  const outsideCourt = Math.max(
    Math.abs(x - PALACE_SPOT.x) - COURT.halfWidth - 0.6,
    Math.abs(z - middle) + COURT.back / 2 - 0.6,
  );
  const { near } = ORCHARD;
  const { far, from, to } = ROOMS_SIDE;
  const outsideRooms = Math.max(
    Math.abs(PALACE_SPOT.x - x - (near + far) / 2) - (far - near) / 2 - 0.4,
    Math.abs(z - PALACE_SPOT.z - (from + to) / 2) - (to - from) / 2 - 0.4,
  );
  return FLOOR - 0.05 + Math.max(0, Math.min(outsideCourt, outsideRooms)) * 1.5;
}

const besideGiza = (x, z) => Math.abs(x + 7 - GIZA_SHIFT) < 11 && z > -26 - WIDER;

// Places along a line: evenly spaced between two of them, and further and further apart outside.
function steps(from, fineFrom, fineTo, to, apart, most) {
  const outwards = (start, end, way) => {
    const found = [];
    let step = apart;
    for (let at = start + way * step; way * (end - at) > step * 0.6; at += way * step) {
      found.push(at);
      step = Math.min(most, step * 1.09);
    }
    return start === end ? [] : [...found, end];
  };
  const count = Math.max(1, Math.round((fineTo - fineFrom) / apart));
  const fine = Array.from({ length: count }, (_, i) => fineFrom + ((fineTo - fineFrom) * i) / count);
  return [
    ...outwards(fineFrom, from, -1).reverse(),
    ...fine,
    ...(fineTo > fineFrom ? [fineTo] : []),
    ...outwards(fineTo, to, 1),
  ];
}

const SAND = {
  west: new Color("#f0cd92"),
  westShade: new Color("#e6ba78"),
  east: new Color("#e3bd88"),
  eastShade: new Color("#d2a472"),
  slope: new Color("#bd7f58"),
  peak: new Color("#8f5a44"),
  bed: new Color("#a98a5c"),
  salt: new Color("#e6dcc4"),
  cliff: new Color("#c08a5c"),
  oasis: new Color("#6d8238"),
  olive: new Color("#8a9350"),
  steppe: new Color("#a9a257"),
  granite: new Color("#b88a74"),
  snow: new Color("#efe9dc"),
};

function landColour(colour, x, y, z) {
  const river = riverZ(x);
  const out = outInRedSea(x, z);
  const uneven = clamp(Math.sin(x * 2.1 + z * 3.7) * 0.2 + 0.15, 0, 0.3);
  if (z > river) {
    const stony = clamp((z - river - fromRiver(6)) / 8, 0, 1);
    colour
      .copy(SAND.west)
      .lerp(SAND.east, stony)
      .lerp(SAND.eastShade, uneven * (1 + stony));
    colour.lerp(SAND.slope, clamp((y - 0.4) * 0.75, 0, 1)).lerp(SAND.peak, clamp((y - 1.9) * 0.4, 0, 0.9));
  } else {
    colour.copy(SAND.west).lerp(SAND.westShade, uneven);
    colour.lerp(SAND.cliff, clamp((thebanHill(x, z) - 0.5) * 0.7, 0, 0.8));
  }
  const inside = onIsland(x, z - river);
  if (inside > 0.1) {
    const green = clamp((ISLAND.x - x - 3) / 2.5, 0, 1) * (0.55 + uneven);
    const rock = clamp((x - ISLAND.x - 3.4) / 1.6, 0, 1);
    colour.lerp(SAND.oasis, green).lerp(SAND.granite, rock * 0.75);
  } else if (Math.abs(z - river) < riverHalfWidth(x) + 0.25 || x < coastAt(z) - 1 || out > 0.6) {
    colour.lerp(SAND.bed, 0.7);
  }
}

// How green the ground is, from the river's water. These parts change colour through the year with the fields.
export function lushness(x, z) {
  const green = Math.max(deltaGreen(x, z), fayumGreen(x, z), nubiaGreen(x, z));
  const nearStream = x < 1 ? 1 - (farFromStreams(x, z, ARMS) - 0.7) / 1.1 : 0;
  const shore = clamp((x - coastAt(z)) * 0.9, 0, 1);
  const inside = inFayumLake(x, z);
  return (
    Math.max(green, clamp(nearStream, 0, 1)) * shore * (inside < 1.04 ? 0 : 1) * (z > riverZ(x) ? 1 : -1)
  );
}

// Each bank has its own green, like the strips beside the river (fields.js). On the west bank the share is below 0.
const LUSH = `
  float lushHere = smoothstep(0.3, 0.62, abs(lushShare) + mottle * 0.5 + cloud * 0.3);
  vec3 lushColour = lushShare > 0.0 ? lushEast : lushWest;
  lushColour *= 1.0 + (cloud * 0.5 + mottle * 0.42 + speck * 0.1) * 0.7;
  diffuseColor.rgb = mix(diffuseColor.rgb, lushColour, lushHere);
  float pools = smoothstep(0.02, 0.2, cloud + mottle * 0.3) * lushHere * flooded;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.28, 0.32), pools * 0.75);
  diffuseColor.rgb *= 1.0 + (cloud`;
export const flooded = { value: 0 };

// The painted material, with grass over it where the land is watered.
function landMaterial() {
  const look = wearDown(material("#ffffff", { vertexColors: true }), { strength: 0.6 });
  const wear = look.onBeforeCompile;
  look.onBeforeCompile = (shader) => {
    wear(shader);
    shader.uniforms.lushWest = { value: grassLooks[0].color };
    shader.uniforms.lushEast = { value: grassLooks[1].color };
    shader.uniforms.flooded = flooded;
    shader.vertexShader =
      "attribute float lush;\nvarying float lushShare;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlushShare = lush;");
    shader.fragmentShader =
      "varying float lushShare;\nuniform vec3 lushWest;\nuniform vec3 lushEast;\nuniform float flooded;\n" +
      shader.fragmentShader.replace("diffuseColor.rgb *= 1.0 + (cloud", () => LUSH);
  };
  look.customProgramCacheKey = () => "land";
  return look;
}

// The first corner of the land that falls in the river moves back to its bank, and the second to its foot. Or else the bank would
// have teeth where the river runs at a slant.
const STEEP = 0.25;
const IN_THE_RIVER = -0.4;
const ROW = FINE * 1.01; // a little more than between two rows
function toTheBank(x, z) {
  const river = riverZ(x);
  const d = z - river;
  const bank = riverHalfWidth(x) + 0.25;
  const side = Math.sign(d) || 1;
  if (Math.abs(d) >= bank) {
    return z;
  }
  if (Math.abs(d) > bank - ROW) {
    return river + side * (bank + 0.001);
  }
  if (Math.abs(d) > bank - ROW * 2) {
    return river + side * (bank - STEEP);
  }
  const shore = islandShore(x, side) - 0.28;
  const out = Math.abs(d) - shore;
  if (shore < 0.3 || out < 0 || out > ROW * 2) {
    return z;
  }
  return river + side * (out < ROW ? shore : shore + STEEP);
}

const cornersOf = (columns, rows) =>
  rows.map((row) =>
    columns.map((x) => {
      const z = toTheBank(x, row);
      return [x, groundHeight(x, z), z, lushness(x, z)];
    }),
  );

function addLand(columns, rows, look) {
  const corners = cornersOf(columns, rows);
  return addPieces(corners, look);
}

function addPieces(corners, look) {
  const wide = corners[0].length - 1;
  const triangles = (corners.length - 1) * wide * 2;
  const places = new Float32Array(triangles * 9);
  const colours = new Float32Array(triangles * 9);
  const lush = new Float32Array(triangles * 3);
  const colour = new Color();
  const watered = new Color();
  let at = 0;
  const triangle = (...points) => {
    const [x, y, z] = [0, 1, 2].map((axis) => (points[0][axis] + points[1][axis] + points[2][axis]) / 3);
    landColour(colour, x, y, z);
    for (const point of points) {
      places.set(point.slice(0, 3), at * 3);
      watered.copy(colour);
      if (point[2] < -14) {
        const low = inQattara(point[0], point[2]);
        watered.lerp(SAND.cliff, low * (1 - low) * 2.6).lerp(SAND.salt, clamp((low - 0.75) * 3.4, 0, 0.85));
        watered.lerp(SAND.oasis, oasisGreen(point[0], point[2]));
        watered.lerp(SAND.steppe, libyaGreen(point[0], point[2]));
      } else if (point[2] > 50) {
        const olive = canaanGreen(point[0], point[2]);
        watered.lerp(SAND.olive, olive).lerp(SAND.snow, clamp((point[1] - 3.9) * 0.9, 0, 0.85) * olive);
      }
      colours.set([watered.r, watered.g, watered.b], at * 3);
      lush[at++] = point[3];
    }
  };
  for (let row = 0; row < corners.length - 1; row++) {
    for (let column = 0; column < wide; column++) {
      const [a, b] = [corners[row][column], corners[row][column + 1]];
      const [c, d] = [corners[row + 1][column], corners[row + 1][column + 1]];
      // Along a slanting bank the fold goes with the bank, not across it.
      const [bothDry, bothWet] = [Math.min(a[1], d[1]) > IN_THE_RIVER, Math.max(a[1], d[1]) < IN_THE_RIVER];
      const [oneWet, oneDry] = [Math.min(b[1], c[1]) < IN_THE_RIVER, Math.max(b[1], c[1]) > IN_THE_RIVER];
      if ((bothDry && oneWet) || (bothWet && oneDry)) {
        triangle(a, c, d);
        triangle(a, d, b);
        continue;
      }
      triangle(a, c, b);
      triangle(b, c, d);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(places, 3));
  shape.setAttribute("color", new BufferAttribute(colours, 3));
  shape.setAttribute("lush", new BufferAttribute(lush, 1));
  shape.computeVertexNormals();
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
}

export function buildGround() {
  const look = landMaterial();
  const nubia = EAST_EDGE + FINE * 2;
  const columns = [
    ...steps(LAND.fromX, LAND.fromX, EAST_EDGE, EAST_EDGE, FINE, 2.4),
    ...steps(nubia, nubia, 162, LAND.toX, FINE, 2.4),
  ];
  const near = steps(-LAND.fineZ, -LAND.fineZ, LAND.fineZ, LAND.fineZ, FINE, 1);
  // Further out only every second column is used. The points between them at the seam lie on a straight line.
  const wideColumns = columns.filter((_, i) => i % 2 === 0 || i === columns.length - 1);
  const corners = cornersOf(columns, near);
  for (const seam of [corners[0], corners.at(-1)]) {
    for (let i = 1; i < seam.length - 1; i += 2) {
      const share = (seam[i][0] - seam[i - 1][0]) / (seam[i + 1][0] - seam[i - 1][0]);
      seam[i][1] = lerp(seam[i - 1][1], seam[i + 1][1], share);
    }
  }
  addPieces(corners, look);
  addLand(wideColumns, steps(LAND.fromZ, -LAND.fineZ, -LAND.fineZ, -LAND.fineZ, FINE * 1.6, 1.7), look);
  const eastRows = steps(LAND.fineZ, LAND.fineZ, LAND.fineZ, LAND.toZ, FINE * 1.6, 1.7);
  addLand(wideColumns, eastRows, look);
  // The north of Canaan lies further north than anything in Egypt.
  addLand(
    steps(CANAAN_LAND.fromX, CANAAN_LAND.fromX, LAND.fromX, LAND.fromX, FINE * 2, 2),
    eastRows.filter((z) => z > CANAAN_LAND.fromZ),
    look,
  );
}

// Flat land from the edge of the map to beyond the horizon, on every side that isn't sea.
export function buildDesertEdge() {
  const parts = [];
  const order = [];
  const strip = (fromZ, toZ, count, nearX, farX = () => 1300) => {
    const first = parts.length / 3;
    for (let i = 0; i <= count; i++) {
      const z = lerp(fromZ, toZ, i / count);
      parts.push(nearX(z), -0.05, z, farX(z), -0.05, z);
      if (i < count) {
        const at = first + i * 2;
        order.push(at, at + 2, at + 1, at + 1, at + 2, at + 3);
      }
    }
  };
  // The Red Sea goes on to the south-east at the slant that it has at the edge of the map.
  const westShore = (z) => LAND.toX + Math.max(0, z - redSeaShore(LAND.toX)) / 0.42;
  const { x: cornerX, z: cornerZ } = { x: ARABIA_SHORE.at(-2)[0], z: ARABIA_SHORE.at(-2)[1] };
  const eastShore = (z) => cornerX + (z - cornerZ) / 0.58;
  const edge = LAND.toX - 0.6;
  strip(-1250, LAND.fromZ + 0.2, 380, coastAt);
  // The land goes on to the north of Canaan.
  strip(
    70,
    LAND.toZ,
    30,
    () => CANAAN_LAND.fromX + 0.4,
    (z) => Math.min(CANAAN_LAND.fromX, coastAt(z)),
  );
  strip(LAND.fromZ, redSeaShore(LAND.toX), 2, () => edge);
  strip(redSeaShore(LAND.toX), 550, 2, westShore);
  strip(LAND.toZ - 0.2, 1250, 380, coastAt, eastShore);
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
  shape.setIndex(order);
  shape.computeVertexNormals();
  const mesh = new Mesh(shape, material("#ecc88d", { side: DoubleSide, flatShading: false }));
  mesh.receiveShadow = true;
  world.add(mesh);
}
