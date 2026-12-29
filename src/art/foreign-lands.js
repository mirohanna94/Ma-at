// What stands in the lands around Egypt: the holy mountain and the old forts of Nubia, the camps of Libya, and the towns
// and cedars of Canaan.
import { CircleGeometry, CylinderGeometry, DoubleSide } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fromRiver, riverZ } from "../map/geography.js";
import {
  CANAAN_TOWNS,
  canaanGreen,
  DEAD_SEA,
  HOLY_MOUNTAIN,
  JORDAN,
  LIBYAN_CAMPS,
  libyaGreen,
  NUBIAN_PLACES,
  nubiaGreen,
  RAPIDS,
  SEA_OF_GALILEE,
} from "../map/foreign-lands.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { canaanCoastZ, coastAt } from "../map/waters.js";
import { groundHeight } from "./ground.js";
import { landKinds } from "./land-models.js";
import { rock } from "./rock-model.js";
import { cone } from "./round-shapes.js";
import {
  addCopies,
  addMesh,
  box,
  builtMaterial,
  cylinder,
  material,
  paint,
  paintedMaterial,
} from "./shapes.js";
import { columnHall, pylon } from "./temple-parts.js";
import { addRibbon, waterMaterial } from "./water.js";
import { aged } from "./worn.js";

const MUD = "#b88a5a";
const PALE_STONE = "#d9c6a0";
const CLIFF = "#c08457";

// The same scatter every time. It has its own numbers, so that nothing in Egypt moves because of it.
let seed = 7;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (from, to) => from + (to - from) * chance();

const waiting = {}; // everything to be put down, by kind
function put(kind, x, z, turn = 0, size = 1, sink = 0.02) {
  (waiting[kind] ??= []).push([x, groundHeight(x, z) - sink, z, size, turn]);
}

// Homes in rings about a middle, with lanes between them.
function putTown(middle, kinds, count, reach, keepOff = () => false) {
  for (let i = 0, tries = 0; i < count && tries < 400; tries++) {
    const far = Math.sqrt(chance()) * reach;
    const angle = chance() * Math.PI * 2;
    const x = middle.x + Math.cos(angle) * far * 1.3;
    const z = middle.z + Math.sin(angle) * far;
    const near = kinds.some((kind) =>
      (waiting[kind] ?? []).some(([otherX, , otherZ]) => Math.hypot(otherX - x, otherZ - z) < 0.72),
    );
    if (near || keepOff(x, z)) {
      continue;
    }
    put(
      kinds[Math.floor(chance() * kinds.length)],
      x,
      z,
      Math.round(chance() * 4) * 1.57 + between(-0.12, 0.12),
    );
    i++;
  }
}

// ---- Nubia

// A great flat-topped block of sandstone standing alone in the desert, with a finger of rock at one end.
function holyMountain() {
  const cliff = new CylinderGeometry(2.55, 3.05, 2.7, 26, 6);
  const at = cliff.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const angle = Math.atan2(at.getZ(i), at.getX(i));
    const crag =
      1 + 0.1 * Math.sin(angle * 3 + 1) + 0.06 * Math.sin(angle * 7) + 0.03 * Math.sin(at.getY(i) * 9);
    at.setXYZ(i, at.getX(i) * crag * 1.25, at.getY(i), at.getZ(i) * crag * 0.72);
  }
  cliff.computeVertexNormals();
  const finger = rock(0.42, CLIFF, 5, 3.6);
  finger.translate(3.35, 0.9, 1.35);
  const scree = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const piece = rock(0.62, "#c9955f", i, 0.6);
    piece.translate(Math.cos(i * 0.72) * 3.5, 0, Math.sin(i * 0.72) * 2.05);
    return piece;
  });
  const parts = [paint(cliff, CLIFF).translate(0, 1.3, 0), finger, ...scree].map((shape) =>
    shape.index ? shape.toNonIndexed() : shape,
  );
  const shape = mergeGeometries(parts);
  shape.computeVertexNormals();
  return shape;
}
// The great brick tower of old Kerma, worn by a thousand years of wind.
const oldTower = () => [
  box(2.4, 0.7, 1.5, MUD),
  box(2.1, 0.55, 1.25, "#c49763", -0.05, 0.7, 0),
  box(1.6, 0.35, 1.0, MUD, -0.2, 1.25, 0),
  box(0.7, 0.35, 0.8, "#c49763", 1.5, 0, 0.2),
];

function buildNubia() {
  const { buhen, kerma, napata } = NUBIAN_PLACES;
  for (const at of RAPIDS) {
    for (let i = 0; i < 26; i++) {
      const x = at + between(-2.4, 2.4);
      const wide = riverHalfWidth(x) * 1.25;
      put(
        i % 3 ? "rapid" : "darkRapid",
        x,
        riverZ(x) + between(-wide, wide),
        between(0, 6),
        between(0.35, 1.05),
      );
      waiting[i % 3 ? "rapid" : "darkRapid"].at(-1)[1] = between(-0.22, -0.08);
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = between(90, 172);
    const side = chance() < 0.5 ? -1 : 1;
    const z = riverZ(x) + side * between(riverHalfWidth(x) + 0.45, fromRiver(3.4));
    if (
      nubiaGreen(x, z) > 0.35 &&
      Object.values(NUBIAN_PLACES).every((place) => Math.hypot(place.x - x, place.z - z) > 2.2)
    ) {
      put(chance() < 0.7 ? "palmA" : "palmB", x, z, between(0, 6), between(0.7, 1.05));
    }
  }
  // Buhen: a fort the pharaohs built, long empty.
  for (const [x, z, turn] of [
    [-1.5, 0, 1.57],
    [1.5, 0, 1.57],
    [0, -1.1, 0],
    [-0.75, 1.1, 0],
  ]) {
    put("campWall", buhen.x + x, buhen.z + z, turn, 1.5);
  }
  for (const [x, z] of [
    [-1.5, -1.1],
    [1.5, -1.1],
    [-1.5, 1.1],
    [1.5, 1.1],
  ]) {
    put("fortCorner", buhen.x + x, buhen.z + z);
  }
  put("ruin", buhen.x - 0.5, buhen.z);
  put("ruin", buhen.x + 0.6, buhen.z - 0.4, 0.7);
  put("hut", buhen.x + 3, buhen.z + 0.4);
  put("hut", buhen.x + 3.8, buhen.z - 0.5, 2);
  // Kerma
  put("oldTower", kerma.x, kerma.z + 0.6, 0.1);
  putTown(
    { x: kerma.x, z: kerma.z },
    ["roundHut", "roundHut", "hut", "houseLow"],
    15,
    3.2,
    (x, z) => Math.abs(x - kerma.x) < 1.9 && Math.abs(z - kerma.z - 0.6) < 1.5,
  );
  // The herds of Kush graze where the fields end.
  for (const town of [kerma, napata]) {
    for (let i = 0; i < 14; i++) {
      put("cow", town.x + between(-6, 6), town.z + town.side * between(2.6, 4.2), between(0, 6));
    }
  }
  // Napata, below the mountain
  put("holyMountain", HOLY_MOUNTAIN.x, HOLY_MOUNTAIN.z, 0, 1, 0.25);
  put("pylon", napata.x + 0.4, napata.z - 0.9, 0, 0.8);
  put("columnHall", napata.x + 0.4, napata.z - 2.2);
  putTown({ x: napata.x - 3.6, z: napata.z - 0.7 }, ["roundHut", "houseLow", "houseTall", "hut"], 13, 2.1);
  putTown({ x: napata.x + 4.4, z: napata.z - 0.6 }, ["roundHut", "roundHut", "houseLow", "hut"], 11, 1.9);
  put("feluccaTiedUp", napata.x - 1.2, riverZ(napata.x - 1.2) - riverHalfWidth(napata.x) + 0.1, 1.57, 0.9);
  waiting.feluccaTiedUp.at(-1)[1] = -0.06;
  for (let x = 92; x < 170; x += 5.5) {
    const side = Math.sin(x * 7) > 0 ? 1 : -1;
    const spot = { x, z: riverZ(x) + side * fromRiver(4.2) };
    if (
      nubiaGreen(x, spot.z - side * 1.8) > 0.4 &&
      Object.values(NUBIAN_PLACES).every((place) => Math.abs(place.x - x) > 6)
    ) {
      putTown(spot, ["roundHut", "hut"], 3, 1.1);
    }
  }
}

// ---- Libya

function buildLibya() {
  for (const camp of LIBYAN_CAMPS) {
    if (camp.chief) {
      put("woolTent", camp.x, camp.z, 0.2, 1.7);
      put("spears", camp.x + 1, camp.z + 0.7);
      put("spears", camp.x - 1, camp.z + 0.7);
    }
    for (let i = 0; i < camp.tents; i++) {
      const angle = (i / camp.tents) * Math.PI * 2 + between(-0.2, 0.2);
      const far = camp.tents * 0.24 + between(0.5, 1);
      put(
        "woolTent",
        camp.x + Math.cos(angle) * far * 1.25,
        camp.z + Math.sin(angle) * far,
        -angle,
        between(0.9, 1.15),
      );
    }
  }
  // Their wealth walks about on four legs.
  for (const camp of LIBYAN_CAMPS) {
    for (let i = 0; i < camp.tents * 2; i++) {
      const angle = between(0, 6.28);
      const far = between(3.4, 6.5);
      put(
        i % 3 ? "goat" : "cow",
        camp.x + Math.cos(angle) * far,
        camp.z + Math.sin(angle) * far,
        between(0, 6),
      );
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = between(-22, 14);
    const z = between(-88, -50);
    const clear = LIBYAN_CAMPS.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 4.6);
    if (x > coastAt(z) + 1.5 && clear && chance() < libyaGreen(x, z) + 0.1) {
      put(i % 4 ? "bush" : "acacia", x, z, between(0, 6), between(0.5, 0.95));
    }
  }
}

// ---- Canaan

const cedarTree = () => [
  cylinder(0.06, 0.03, 0.9, "#6b4a30", 0, 0, 0, 6),
  ...[0.3, 0.52, 0.72, 0.9].map((y, i) =>
    cone(0.42 - i * 0.085, 0.16, i % 2 ? "#3f5a37" : "#4a6640", 0.02 * i, y, 0, 8),
  ),
];
const oliveTree = () => [
  cylinder(0.05, 0.035, 0.22, "#7b6148", 0, 0, 0, 5),
  cone(0.24, 0.2, "#7f8d5a", 0, 0.18, 0, 7),
  cone(0.2, 0.16, "#8b9866", 0.05, 0.28, 0.03, 7),
];
const flatHouse = (width, height, depth, colour) => [
  box(width, height, depth, colour),
  box(width + 0.05, 0.05, depth + 0.05, "#c4ac80", 0, height, 0),
  box(0.12, 0.2, 0.02, "#5a3a22", width * 0.2, 0, depth / 2 + 0.005),
];
const cedarLogs = () =>
  [0, 1, 2, 3, 4, 5].map((i) =>
    box(
      1.3,
      0.1,
      0.1,
      i % 2 ? "#8b5a36" : "#9a6740",
      (i % 2) * 0.05,
      i < 3 ? 0 : i < 5 ? 0.1 : 0.2,
      [0, 0.12, 0.24, 0.06, 0.18, 0.12][i],
    ),
  );
// The temples of the coast were tall and thick-walled, like a tower.
const towerTemple = () => [
  box(1.3, 1.5, 1.6, PALE_STONE),
  box(1.42, 0.1, 1.72, "#c9b184", 0, 1.5, 0),
  box(0.4, 0.75, 0.05, "#5a3a22", 0, 0, 0.81),
  cylinder(0.08, 0.07, 1, "#a8553a", -0.42, 0, 1.05, 8),
  cylinder(0.08, 0.07, 1, "#a8553a", 0.42, 0, 1.05, 8),
];

function wallAround(middle, reachX, reachZ) {
  const count = 18;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = middle.x + Math.cos(angle) * reachX;
    const z = middle.z + Math.sin(angle) * reachZ;
    put(
      i % 3 ? "townWall" : "townTower",
      x,
      z,
      -Math.atan2(Math.cos(angle) * reachZ, -Math.sin(angle) * reachX),
    );
  }
}

function buildCanaan() {
  const { gaza, jerusalem, byblos } = CANAAN_TOWNS;
  const homes = ["canaanHouse", "canaanTall", "canaanLow"];
  putTown(gaza, homes, 13, 1.75);
  wallAround(gaza, 2.9, 2.3);
  putTown(jerusalem, homes, 8, 1.2);
  wallAround(jerusalem, 2, 1.6);
  put("towerTemple", byblos.x + 0.3, byblos.z + 1.3, 0.3);
  putTown(byblos, homes, 13, 2.1, (x, z) => Math.hypot(x - byblos.x - 0.3, z - byblos.z - 1.3) < 1.4);
  const quay = canaanCoastZ(byblos.x);
  put("cedarLogs", byblos.x - 2.6, quay + 1.5, 0.3);
  put("cedarLogs", byblos.x - 3.6, quay + 2.1, 0.4);
  for (const [x, far] of [
    [-1.6, 1.4],
    [0.6, 1.8],
  ]) {
    (waiting.cedarBoatTiedUp ??= []).push([byblos.x + x, -0.06, canaanCoastZ(byblos.x + x) - far, 1, 1.3]);
  }
  for (let i = 0; i < 620; i++) {
    const x = between(-82, -8);
    const z = between(56, 90);
    const inland = z - canaanCoastZ(x);
    const town = Object.values(CANAAN_TOWNS).some((place) => Math.hypot(place.x - x, place.z - z) < 3.3);
    const y = groundHeight(x, z);
    if (inland < 2 || town || y < 0 || y > 4.4 || chance() > canaanGreen(x, z)) {
      continue;
    }
    if (x < -52 && y > 0.8) {
      put("cedarTree", x, z, between(0, 6), between(0.75, 1.35));
    } else if (chance() < 0.55) {
      put("oliveTree", x, z, between(0, 6), between(0.8, 1.2));
    }
  }
  // Small villages in the hills
  for (const [x, z] of [
    [-38, 71],
    [-44, 68.5],
    [-37, 64],
    [-51, 73.4],
    [-24, 71],
  ]) {
    putTown({ x, z }, homes, 4, 1);
  }
  // The Jordan, from the Sea of Galilee down to the Dead Sea
  const mud = material("#8f7546", { side: DoubleSide, flatShading: false });
  addRibbon(JORDAN.line, JORDAN.half + 0.13, 0.1, mud);
  addRibbon(JORDAN.line, JORDAN.half, 0.112, waterMaterial()).renderOrder = 1;
  for (const lake of [DEAD_SEA, SEA_OF_GALILEE]) {
    const shape = new CircleGeometry(1, 36)
      .rotateX(-Math.PI / 2)
      .scale(lake.wide * 1.15, 1, lake.deep * 1.15);
    addMesh(shape, waterMaterial(), lake.x, -0.02, lake.z).castShadow = false;
  }
}

const OWN_KINDS = {
  holyMountain: [holyMountain, paintedMaterial],
  oldTower: [oldTower],
  roundHut: [
    () => [cylinder(0.3, 0.27, 0.26, "#b58656", 0, 0, 0, 10), cone(0.38, 0.3, "#c9a566", 0, 0.25, 0, 10)],
  ],
  rapid: [() => rock(0.34, "#8d6a55", 3), paintedMaterial],
  darkRapid: [() => rock(0.4, "#6d5548", 8), paintedMaterial],
  fortCorner: [() => [box(0.5, 0.75, 0.5, MUD), box(0.36, 0.2, 0.36, "#a87d50", 0.04, 0.75, 0)]],
  pylon: [() => pylon(0.8)],
  columnHall: [() => columnHall(4, 1.5)],
  bush: [() => [cone(0.2, 0.16, "#8f8f55", 0, 0, 0, 6)], paintedMaterial],
  cedarTree: [cedarTree, paintedMaterial],
  oliveTree: [oliveTree, paintedMaterial],
  canaanHouse: [() => flatHouse(0.55, 0.34, 0.5, "#d8c49c")],
  canaanTall: [
    () => [...flatHouse(0.6, 0.36, 0.5, "#cdb68c"), box(0.34, 0.26, 0.4, "#dac8a4", -0.12, 0.4, 0)],
  ],
  canaanLow: [() => flatHouse(0.7, 0.28, 0.42, "#c9ad80")],
  cedarLogs: [cedarLogs, paintedMaterial],
  towerTemple: [towerTemple],
  townWall: [() => [box(0.95, 0.42, 0.22, "#cbb489"), box(0.95, 0.07, 0.26, "#b99f74", 0, 0.42, 0)]],
  townTower: [() => [box(0.44, 0.66, 0.44, "#d3be95"), box(0.5, 0.08, 0.5, "#b99f74", 0, 0.66, 0)]],
};

export function buildForeignLands() {
  buildNubia();
  buildLibya();
  buildCanaan();
  for (const kind in waiting) {
    if (OWN_KINDS[kind]) {
      const [build, look = builtMaterial] = OWN_KINDS[kind];
      const parts = build();
      const shape = Array.isArray(parts) ? mergeGeometries(parts) : parts;
      addCopies(look === builtMaterial && Array.isArray(parts) ? aged(shape) : shape, look, waiting[kind]);
    } else {
      const { shape, look, castShadow } = landKinds[kind];
      addCopies(shape, look, waiting[kind], castShadow);
    }
  }
}
