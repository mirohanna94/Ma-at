// What stands in the lands around Egypt: the holy mountain and the old forts of Nubia, the camps of Libya, and the towns
// and cedars of Canaan.
import { CircleGeometry, CylinderGeometry, DoubleSide } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fromRiver, riverZ } from "../map/geography.js";
import {
  CANAAN_TOWNS,
  canaanGreen,
  DEAD_SEA,
  GAZA_GATE,
  HOLY_MOUNTAIN,
  JORDAN,
  KUSH_LANDING,
  LIBYAN_CAMPS,
  libyaGreen,
  NUBIAN_PLACES,
  nubiaGreen,
  RAPIDS,
  SEA_OF_GALILEE,
  STONES_OF_ASH,
} from "../map/foreign-lands.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { roadMayPass, roadPieces } from "../map/road-lines.js";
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

// Homes and people are the size of those in the grown cities of Egypt (src/map/city-plan.js), so a town is many small
// houses close together, and not a handful of big ones.
const HOME = HOUSE_SIZE;
const FOLK = HOME * 0.8;

// Homes packed about a middle, in rows that don't quite line up, with lanes between them. `lift` raises them onto a mound.
function putTown(middle, kinds, count, reach, keepOff = () => false, lift = 0) {
  const taken = [];
  for (let i = 0, tries = 0; i < count && tries < count * 30; tries++) {
    const far = Math.sqrt(chance()) * reach;
    const angle = chance() * Math.PI * 2;
    const x = middle.x + Math.cos(angle) * far;
    const z = middle.z + Math.sin(angle) * far;
    if (taken.some(([otherX, otherZ]) => Math.hypot(otherX - x, otherZ - z) < HOME * 0.78) || keepOff(x, z)) {
      continue;
    }
    taken.push([x, z]);
    put(
      kinds[Math.floor(chance() * kinds.length)],
      x,
      z,
      Math.round(chance() * 4) * 1.57 + between(-0.1, 0.1),
      HOME * between(0.92, 1.12),
      0.02 - lift,
    );
    i++;
  }
  return taken;
}

// People standing about: a few together, as people do.
function putFolk(kind, x, z, count, spread = 0.3, lift = 0) {
  for (let i = 0; i < count; i++) {
    put(
      kind,
      x + between(-spread, spread),
      z + between(-spread, spread),
      between(0, 6.28),
      FOLK * between(0.9, 1.1),
      -lift,
    );
  }
}
const clearOfRoad = (x, z) => !roadMayPass(x, z);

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
  // The few who still live under its walls, and the ferry that crosses to the end of the soldiers' road.
  putTown({ x: buhen.x + 2.9, z: buhen.z + 0.2 }, ["roundHut", "roundHut", "hut"], 14, 0.9);
  putFolk("kushFolk", buhen.x + 2.2, buhen.z + 1.2, 4);
  const landing = KUSH_LANDING;
  const bank = riverZ(landing.x) + riverHalfWidth(landing.x);
  put("landingStage", landing.x, bank + 0.25, 1.57, 1, 0.04);
  put("feluccaTiedUp", landing.x - 0.5, bank - 0.1, 0.1, 0.55);
  waiting.feluccaTiedUp.at(-1)[1] = -0.06;
  put("feluccaTiedUp", landing.x + 0.7, bank - 0.12, -0.2, 0.55);
  waiting.feluccaTiedUp.at(-1)[1] = -0.06;
  const landingRoom = (x, z) => !clearOfRoad(x, z) || z < bank + 0.7;
  for (const [x, z, turn] of [
    [-1.3, 0.1, 0],
    [-0.5, 0.2, 0],
    [0.9, 0.05, 0],
    [1.7, 0.2, 1.57],
  ]) {
    put("storehouse", landing.x + x, landing.z + z, turn, HOME * 1.5);
  }
  const kushHomes = ["roundHut", "hut", "houseLow", "roundHut"];
  putTown({ x: landing.x + 0.2, z: landing.z + 1.1 }, kushHomes, 30, 1.2, landingRoom);
  putTown({ x: landing.x - 2.6, z: landing.z + 0.5 }, kushHomes, 34, 1.15, landingRoom);
  putTown({ x: landing.x + 3.1, z: landing.z + 0.4 }, kushHomes, 28, 1.05, landingRoom);
  putFolk("kushFolk", landing.x + 0.2, bank + 0.55, 5, 0.35);
  putFolk("kushFolk", landing.x - 0.9, landing.z + 0.7, 4);
  for (let i = 0; i < 9; i++) {
    put("cow", landing.x + between(4.6, 6.6), landing.z + between(0.2, 1.6), between(0, 6), 0.55);
  }
  // Kerma
  put("oldTower", kerma.x, kerma.z + 0.6, 0.1);
  const offTower = (x, z) => Math.abs(x - kerma.x) < 1.5 && Math.abs(z - kerma.z - 0.6) < 1.05;
  putTown({ x: kerma.x, z: kerma.z + 0.4 }, ["roundHut", "roundHut", "hut", "houseLow"], 85, 2.5, offTower);
  putFolk("kushFolk", kerma.x - 1.9, kerma.z - 0.6, 5);
  putFolk("kushFolk", kerma.x + 1.7, kerma.z + 1.8, 4);
  // The herds of Kush graze where the fields end.
  for (const town of [kerma, napata]) {
    for (let i = 0; i < 46; i++) {
      const x = town.x + between(-7, 7);
      put(
        i % 5 ? "cow" : "goat",
        x,
        town.z + town.side * between(2.7, 4.6),
        between(0, 6),
        between(0.5, 0.6),
      );
    }
  }
  // Napata, below the mountain
  put("holyMountain", HOLY_MOUNTAIN.x, HOLY_MOUNTAIN.z, 0, 1, 0.25);
  put("pylon", napata.x + 0.4, napata.z - 0.9, 0, 0.8);
  put("columnHall", napata.x + 0.4, napata.z - 2.2);
  // The town lies along the river on both sides of the temple road.
  const offTemple = (x, z) => Math.abs(x - napata.x - 0.4) < 1.15 && z < napata.z + 0.4;
  putTown(
    { x: napata.x - 2.9, z: napata.z - 0.5 },
    ["roundHut", "houseLow", "houseTall", "hut", "roundHut"],
    95,
    2.3,
    offTemple,
  );
  putTown(
    { x: napata.x + 3.7, z: napata.z - 0.5 },
    ["roundHut", "roundHut", "houseLow", "hut"],
    80,
    2.1,
    offTemple,
  );
  putFolk("kushFolk", napata.x + 0.4, napata.z + 0.1, 7, 0.5);
  putFolk("kushFolk", napata.x - 1.4, napata.z + 0.9, 5);
  putFolk("kushFolk", napata.x + 2.2, napata.z + 0.8, 4);
  put("feluccaTiedUp", napata.x - 1.2, riverZ(napata.x - 1.2) - riverHalfWidth(napata.x) + 0.1, 1.57, 0.9);
  waiting.feluccaTiedUp.at(-1)[1] = -0.06;
  for (let x = 92; x < 170; x += 5.5) {
    const side = Math.sin(x * 7) > 0 ? 1 : -1;
    const spot = { x, z: riverZ(x) + side * fromRiver(4.2) };
    if (
      nubiaGreen(x, spot.z - side * 1.8) > 0.4 &&
      Object.values(NUBIAN_PLACES).every((place) => Math.abs(place.x - x) > 6)
    ) {
      putTown(spot, ["roundHut", "hut"], 9, 0.7);
    }
  }
}

// ---- Libya

// A family: its tents about a fire, and a pen of thorn for the young animals.
function putFamily(x, z, tents) {
  put("campFire", x, z);
  for (let i = 0; i < tents; i++) {
    const angle = (i / tents) * Math.PI * 2 + between(-0.3, 0.3);
    const far = between(0.36, 0.5);
    put("woolTent", x + Math.cos(angle) * far, z + Math.sin(angle) * far, -angle, HOME * between(0.95, 1.2));
  }
  const side = between(0, 6.28);
  const pen = [x + Math.cos(side) * 1.05, z + Math.sin(side) * 1.05];
  put("thornPen", pen[0], pen[1], between(0, 6));
  for (let i = 0; i < 5; i++) {
    put("goat", pen[0] + between(-0.18, 0.18), pen[1] + between(-0.18, 0.18), between(0, 6), 0.5);
  }
  putFolk("libyaFolk", x + 0.1, z + 0.1, 3, 0.22);
}

function buildLibya() {
  // The camp at the end of the soldiers' road is where Egypt's traders are met: a well, and loads set down beside it.
  // It stands a few steps past the last stone and to one side, so that nobody walks into it.
  const pieces = roadPieces("libya");
  const [last, before] = [pieces.at(-1), pieces.at(-4)];
  const along = Math.hypot(last.x - before.x, last.z - before.z);
  const [stepX, stepZ] = [(last.x - before.x) / along, (last.z - before.z) / along];
  const well = { x: last.x + stepX * 1.5 - stepZ * 0.9, z: last.z + stepZ * 1.5 + stepX * 0.9 };
  for (const camp of LIBYAN_CAMPS) {
    // Families camp apart from each other, each within call of the next.
    const families = [];
    for (let tries = 0; families.length < camp.tents && tries < 300; tries++) {
      const angle = between(0, 6.28);
      const far = (camp.chief ? 1.5 : 0.6) + Math.sqrt(chance()) * (camp.tents * 0.28 + 1);
      const spot = [camp.x + Math.cos(angle) * far * 1.2, camp.z + Math.sin(angle) * far];
      if (
        families.every(([x, z]) => Math.hypot(x - spot[0], z - spot[1]) > 1.75) &&
        clearOfRoad(...spot) &&
        Math.hypot(spot[0] - well.x, spot[1] - well.z) > 1.7
      ) {
        families.push(spot);
        putFamily(...spot, 4 + Math.floor(chance() * 4));
      }
    }
    if (camp.chief) {
      put("woolTent", camp.x, camp.z, 0.2, 1.25);
      put("woolTent", camp.x + 0.95, camp.z - 0.5, 0.9, 0.7);
      put("woolTent", camp.x - 0.9, camp.z - 0.55, -0.7, 0.7);
      put("spears", camp.x + 0.55, camp.z + 0.75, 0, 0.6);
      put("spears", camp.x - 0.55, camp.z + 0.75, 0, 0.6);
      putFolk("libyaFolk", camp.x, camp.z + 1.05, 8, 0.45);
    }
    // Their wealth walks about on four legs: herds out on the grass, each with its herders.
    for (let herd = 0; herd < Math.ceil(camp.tents / 2); herd++) {
      const angle = between(0, 6.28);
      const far = camp.tents * 0.34 + between(3.2, 5.6);
      const [x, z] = [camp.x + Math.cos(angle) * far * 1.2, camp.z + Math.sin(angle) * far];
      if (x < coastAt(z) + 1.2 || !clearOfRoad(x, z)) {
        continue;
      }
      const cattle = herd % 3 === 0;
      for (let i = 0; i < (cattle ? 16 : 30); i++) {
        const out = Math.sqrt(chance()) * (cattle ? 0.95 : 0.8);
        const way = between(0, 6.28);
        put(
          cattle ? "cow" : "goat",
          x + Math.cos(way) * out,
          z + Math.sin(way) * out,
          angle + between(-0.6, 0.6),
          between(0.48, 0.58),
        );
      }
      putFolk("libyaFolk", x + 0.9, z + 0.3, 2, 0.15);
    }
  }
  // The camp at the end of the soldiers' road is where Egypt's traders are met: a well, and loads set down beside it.
  put("campWell", well.x, well.z);
  putFolk("libyaFolk", well.x + stepZ * 0.5, well.z - stepX * 0.5, 6, 0.28);
  put("tradeLoads", well.x - stepZ * 0.55, well.z + stepX * 0.55, 0.6);
  // The standing stones of Ash
  for (let i = 0; i < 11; i++) {
    const angle = (i / 11) * Math.PI * 2;
    put(
      "standingStone",
      STONES_OF_ASH.x + Math.cos(angle) * 0.62,
      STONES_OF_ASH.z + Math.sin(angle) * 0.62,
      -angle,
      between(0.8, 1.25),
    );
  }
  put("standingStone", STONES_OF_ASH.x, STONES_OF_ASH.z, 0.4, 1.7);
  putFolk("libyaFolk", STONES_OF_ASH.x + 0.3, STONES_OF_ASH.z + 0.95, 3, 0.2);
  for (let i = 0; i < 150; i++) {
    const x = between(-22, 14);
    const z = between(-88, -50);
    const clear = LIBYAN_CAMPS.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 2.2) && clearOfRoad(x, z);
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

// A walled town on its own mound, which is what a town there becomes after a thousand years of building on its ruins.
// `gate` is where the road comes in.
const MOUND = 0.2; // how high the mound is, for a town one unit across
function walledTown(middle, reach, homes, count, gate, keepOff = () => false) {
  const lift = MOUND * reach;
  put("mound", middle.x, middle.z, 0, reach, 0.03);
  const gateAngle = gate ? Math.atan2(gate.z - middle.z, gate.x - middle.x) : null;
  const pieces = Math.round((reach * Math.PI * 2) / 0.46);
  for (let i = 0; i < pieces; i++) {
    const angle = (i / pieces) * Math.PI * 2;
    const fromGate = gate
      ? Math.abs(Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle)))
      : 9;
    if (fromGate < 0.5 / pieces) {
      continue;
    }
    const tower = fromGate < (1.6 * Math.PI * 2) / pieces || i % 5 === 0;
    put(
      tower ? "townTower" : "townWall",
      middle.x + Math.cos(angle) * reach,
      middle.z + Math.sin(angle) * reach,
      -angle + Math.PI / 2,
      tower && fromGate < 1 ? 0.62 : 0.5,
      0.02 - lift,
    );
  }
  putTown(middle, homes, count, reach - 0.3, keepOff, lift);
  if (gate) {
    // A ramp up to the gate, and people going in and out.
    put(
      "gateRamp",
      middle.x + Math.cos(gateAngle) * (reach + 0.42),
      middle.z + Math.sin(gateAngle) * (reach + 0.42),
      -gateAngle,
      reach,
    );
    putFolk("canaanFolk", gate.x, gate.z, 6, 0.3);
    putFolk(
      "canaanFolk",
      middle.x + Math.cos(gateAngle) * (reach - 0.35),
      middle.z + Math.sin(gateAngle) * (reach - 0.35),
      4,
      0.16,
      lift,
    );
  }
}

function buildCanaan() {
  const { gaza, jerusalem, byblos } = CANAAN_TOWNS;
  const homes = ["canaanHouse", "canaanTall", "canaanLow", "canaanHouse"];
  const gazaReach = Math.hypot(GAZA_GATE.x - gaza.x, GAZA_GATE.z - gaza.z) - 0.42;
  // The governor's house, which Egypt built, still stands in the middle of Gaza.
  const governor = (x, z) => Math.hypot(x - gaza.x, z - gaza.z) < 0.34;
  walledTown(gaza, gazaReach, homes, 190, GAZA_GATE, governor);
  put("governorHouse", gaza.x, gaza.z, 0.3, HOME * 1.5, 0.02 - MOUND * gazaReach);
  // Outside the gate: the market where the caravans from Egypt unload, and the houses that have spilled out of the walls.
  const outside = { x: GAZA_GATE.x + 0.75, z: GAZA_GATE.z - 0.55 };
  putTown(
    outside,
    homes,
    16,
    0.75,
    (x, z) => !clearOfRoad(x, z) || Math.hypot(x - gaza.x, z - gaza.z) < gazaReach + 0.6,
  );
  put("tradeLoads", GAZA_GATE.x - 0.45, GAZA_GATE.z - 0.3, 1.1);
  put("tradeLoads", GAZA_GATE.x - 0.75, GAZA_GATE.z + 0.05, 0.2);
  putFolk("canaanFolk", GAZA_GATE.x - 0.55, GAZA_GATE.z - 0.1, 7, 0.3);
  walledTown(jerusalem, 1.05, homes, 34, { x: jerusalem.x + 1.2, z: jerusalem.z - 0.9 });
  const temple = { x: byblos.x + 0.3, z: byblos.z + 1.0 };
  walledTown(
    byblos,
    1.75,
    homes,
    78,
    { x: byblos.x - 0.4, z: byblos.z - 2.3 },
    (x, z) => Math.hypot(x - temple.x, z - temple.z) < 0.62,
  );
  put("towerTemple", temple.x, temple.z, 0.3, 0.62, 0.02 - MOUND * 1.75);
  // The harbour below the town: sheds, logs and the men who load them.
  for (const [x, far] of [
    [-2.4, 0.5],
    [-1.6, 0.65],
    [1.4, 0.55],
    [2.2, 0.7],
    [3, 0.5],
  ]) {
    put("canaanLow", byblos.x + x, canaanCoastZ(byblos.x + x) + far, between(-0.2, 0.2), HOME * 1.3);
  }
  putFolk("canaanFolk", byblos.x - 0.6, canaanCoastZ(byblos.x - 0.6) + 0.45, 8, 0.6);
  const quay = canaanCoastZ(byblos.x);
  put("cedarLogs", byblos.x - 3.2, quay + 0.7, 0.3, 0.6);
  put("cedarLogs", byblos.x - 3.9, quay + 0.9, 0.4, 0.6);
  put("cedarLogs", byblos.x + 0.4, quay + 0.5, 0.1, 0.6);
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
    const town =
      Object.values(CANAAN_TOWNS).some((place) => Math.hypot(place.x - x, place.z - z) < 3.3) ||
      !clearOfRoad(x, z);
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
    putTown({ x, z }, homes, 12, 0.62);
    putFolk("canaanFolk", x + 0.7, z + 0.3, 3);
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

// Somebody standing: a robe, a head and hair, seen from far off.
const folk = (robe, skin, hair) => () => [
  cylinder(0.05, 0.035, 0.17, robe, 0, 0, 0, 6),
  cylinder(0.028, 0.028, 0.05, skin, 0, 0.17, 0, 6),
  cylinder(0.032, 0.03, 0.02, hair, 0, 0.215, 0, 6),
];

const OWN_KINDS = {
  kushFolk: [folk("#e9dcc0", "#4a2f1f", "#1d1512"), paintedMaterial],
  libyaFolk: [folk("#8a4a32", "#b9805a", "#2a1d15"), paintedMaterial],
  canaanFolk: [folk("#6b7f9c", "#c39a72", "#2c2018"), paintedMaterial],
  landingStage: [
    () => [
      box(1.7, 0.07, 0.5, "#8b6b45"),
      box(0.5, 0.07, 0.9, "#8b6b45", 0, 0, -0.6),
      ...[-0.7, 0, 0.7].map((x) => cylinder(0.04, 0.04, 0.22, "#5f452b", x, -0.1, 0.2, 6)),
    ],
    paintedMaterial,
  ],
  storehouse: [
    () => [
      box(1, 0.36, 0.5, MUD),
      ...[-0.33, 0, 0.33].map((x) => box(0.3, 0.1, 0.46, "#c49763", x, 0.36, 0)),
      ...[-0.33, 0, 0.33].map((x) => box(0.2, 0.06, 0.42, "#cfa572", x, 0.46, 0)),
      box(0.14, 0.22, 0.02, "#5a3a22", 0, 0, 0.255),
    ],
  ],
  campFire: [
    () => [cylinder(0.09, 0.07, 0.02, "#3a2c24", 0, 0, 0, 8), cone(0.035, 0.07, "#e2812f", 0, 0.02, 0, 5)],
    paintedMaterial,
  ],
  thornPen: [
    () =>
      Array.from({ length: 12 }, (_, i) =>
        cone(
          0.07,
          0.09,
          i % 2 ? "#7d7446" : "#8c8250",
          Math.cos(i * 0.5236) * 0.3,
          0,
          Math.sin(i * 0.5236) * 0.3,
          5,
        ),
      ),
    paintedMaterial,
  ],
  campWell: [
    () => [
      cylinder(0.18, 0.16, 0.09, "#b7a07a", 0, 0, 0, 10),
      cylinder(0.11, 0.11, 0.095, "#3f6f7c", 0, 0, 0, 10),
      box(0.03, 0.3, 0.03, "#6d4a2c", 0.17, 0, 0),
      box(0.03, 0.3, 0.03, "#6d4a2c", -0.17, 0, 0),
      box(0.4, 0.03, 0.03, "#6d4a2c", 0, 0.3, 0),
    ],
    paintedMaterial,
  ],
  tradeLoads: [
    () => [
      box(0.16, 0.1, 0.12, "#b48a55"),
      box(0.14, 0.09, 0.12, "#9c7446", 0.18, 0, 0.03),
      box(0.15, 0.09, 0.11, "#c79d67", 0.07, 0.1, 0.01),
      cylinder(0.05, 0.035, 0.13, "#a8553a", -0.16, 0, 0.05, 7),
      cylinder(0.05, 0.035, 0.13, "#a8553a", -0.2, 0, -0.08, 7),
    ],
    paintedMaterial,
  ],
  standingStone: [() => rock(0.16, "#9a8a78", 4, 2.6), paintedMaterial],
  mound: [
    () => paint(new CylinderGeometry(1.04, 1.5, MOUND, 28, 1), "#c7ac78").translate(0, MOUND / 2, 0),
    paintedMaterial,
  ],
  gateRamp: [
    () => [
      box(0.5, MOUND * 0.5, 0.2, "#c7ac78", -0.1, 0, 0),
      box(0.4, MOUND * 0.25, 0.22, "#c7ac78", 0.3, 0, 0),
    ],
    paintedMaterial,
  ],
  governorHouse: [
    () => [
      box(1, 0.5, 0.8, "#e4d2a6"),
      box(1.08, 0.06, 0.88, "#c4ac80", 0, 0.5, 0),
      box(0.5, 0.3, 0.5, "#eadbb4", -0.2, 0.56, 0),
      box(0.18, 0.3, 0.02, "#5a3a22", 0, 0, 0.405),
      cylinder(0.04, 0.04, 0.42, "#a8553a", -0.2, 0, 0.5, 6),
      cylinder(0.04, 0.04, 0.42, "#a8553a", 0.2, 0, 0.5, 6),
    ],
  ],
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
