// Draws the city that has its true size on the map (its plan is src/map/great-city.js), at the size it has grown to.
// Far away its houses are a few plain shapes. The ones near the middle of the view get their doors, windows and jars, so that
// a phone never has to draw all of that at once, and nothing changes its outline when you come closer.
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Object3D,
  Sphere,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { jar, LIMEWASH, townHouse } from "./city-parts.js";
import { buildTemple, buildTempleGods } from "./great-temple.js";
import { addMesh, box, builtMaterial, copiesMade, material, models, paintedMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { aged } from "./worn.js";
import { chance, noise } from "../lib/chance.js";
import { clamp } from "../lib/maths.js";
import {
  coveredFrom,
  FACING_RIVER,
  FLOOR_HEIGHT,
  floorSquares,
  GREAT_CITY,
  HOUSE_SIZE,
  KINDS_OF_HOUSE,
  LARGEST,
  plots,
  SMALL_TEMPLES,
  SQUARES,
  templeAt,
  TEMPLES,
  TEMPLE_FRONT,
  TEMPLE_SIZE,
  toMap,
  trees,
} from "../map/great-city.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { view } from "../movement/camera.js";
import { greatCityGoal } from "../rules/great-cities.js";
import { state } from "../rules/state.js";

const FLOOR = FLOOR_HEIGHT + 0.03;
export const STREET_LEVEL = FLOOR;
const GROWS = 0.05; // how much the city grows in a second, while you watch
const RISES = 0.012; // how much more it grows while one house comes up
const MOST_NEAR = 420; // houses in full, over all kinds
const SEE_DOORS = 26; // from closer than this
const middle = toMap(0, 16);
const around = new Sphere(new Vector3(middle.x, 0, middle.z), 19);

export const greatCity = { size: 0, goal: 0 };
export const cityCovers = (x, z, margin = 0) => coveredFrom(x, z) < greatCity.goal + margin;

const WALLS = [LIMEWASH, LIMEWASH, "#f0dfb8", "#f0dfb8", "#e8bd77", "#dcb57f", "#e6c48d", "#d98f74"];
let kinds; // { full, plain, wide } for each kind of house
let palms;
let floor;
let temple; // { group, stage }
let gods;
let shrines;
let markets;
let hidden; // plants and rocks that make way
const place = new Object3D();
const NOWHERE = new Matrix4().makeScale(0, 0, 0);

function copiesOf(shape, look, most) {
  const copies = new InstancedMesh(shape, look, most);
  copies.count = 0;
  copies.castShadow = copies.receiveShadow = true;
  copies.boundingSphere = around;
  world.add(copies);
  return copies;
}

// From far away only what makes up the outline of a house is drawn.
function isOutline(part) {
  part.computeBoundingBox();
  const size = part.boundingBox.getSize(new Vector3());
  return size.x > 0.12 && size.z > 0.12;
}

function buildHouses() {
  kinds = Array.from({ length: KINDS_OF_HOUSE }, (_, kind) => {
    const dice = chance(kind * 31 + 5);
    const luck = Array.from({ length: 30 }, dice);
    const rich = kind % 3 === 0;
    const wide = 0.36 + dice() * 0.16;
    const parts = townHouse({
      x: 0,
      z: 0,
      width: wide,
      depth: 0.42,
      storeys: 1 + Math.floor(dice() * (rich ? 3 : 2.5)),
      wall: WALLS[Math.floor(dice() * WALLS.length)],
      fine: rich ? 0.7 + dice() * 0.3 : dice() * 0.55,
      luck: (number) => luck[number] ?? 0.5,
    });
    const plain = mergeGeometries(parts.filter(isOutline));
    const count = plots.filter((plot) => plot.kind === kind).length;
    return {
      wide,
      full: copiesOf(aged(mergeGeometries(parts)), builtMaterial, Math.min(count, 60)),
      plain: copiesOf(aged(plain), builtMaterial, count),
    };
  });
  palms = ["palmA", "palmB", "palmC"].map((name) => copiesOf(models[name], paintedMaterial, trees.length));
}

const STEP = 0.4;
// The wall along the river.
const RIVER_WALL = new Color("#c9a26c");
const DEEP = -0.35;
function addEdge(places, colours, u, v) {
  const [one, other] = [toMap(u, v), toMap(u + STEP, v)];
  const down = [
    [one, FLOOR],
    [other, FLOOR],
    [other, DEEP],
    [one, FLOOR],
    [other, DEEP],
    [one, DEEP],
  ];
  for (const [spot, height] of down) {
    places.push(spot.x, height, spot.z);
    colours.push(RIVER_WALL.r, RIVER_WALL.g, RIVER_WALL.b);
  }
}
function buildFloor() {
  const squares = floorSquares(STEP);
  const places = [];
  const colours = [];
  const colour = new Color();
  const corners = [
    [0, 0],
    [0, 1],
    [1, 1],
    [0, 0],
    [1, 1],
    [1, 0],
  ];
  for (const { u, v, atRiver } of squares) {
    if (atRiver) {
      addEdge(places, colours, u, v);
      continue;
    }
    colour.set("#dcb57c").offsetHSL(0, 0, (noise(u * 2, v * 2) - 0.5) * 0.02);
    for (const [a, b] of FACING_RIVER ? corners : corners.toReversed()) {
      const spot = toMap(u + a * STEP, v + b * STEP);
      places.push(spot.x, FLOOR, spot.z);
      colours.push(colour.r, colour.g, colour.b);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  floor = new Mesh(shape, material("#ffffff", { vertexColors: true, side: DoubleSide }));
  floor.receiveShadow = true;
  floor.squares = squares;
  world.add(floor);
}

const CLOTHS = ["#b5482f", "#f3ead6", "#2f5da0", "#d9a441", "#f3ead6"];
function buildMarkets() {
  const dice = chance(21);
  markets = SQUARES.map(({ u, v, wide, deep, stalls, from }) => {
    const parts = [];
    const at = toMap(u, v);
    for (let i = 0; i < stalls; i++) {
      const angle = dice() * Math.PI * 2;
      const far = Math.sqrt(dice()) * 0.85;
      const x = Math.cos(angle) * wide * far;
      const z = Math.sin(angle) * deep * far;
      parts.push(box(0.36, 0.015, 0.28, CLOTHS[Math.floor(dice() * CLOTHS.length)], x, 0.23, z));
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          parts.push(box(0.014, 0.23, 0.014, "#6d4629", x + side * 0.16, 0, z + end * 0.12));
        }
      }
      parts.push(box(0.3, 0.07, 0.12, "#a87b48", x, 0, z));
      for (let jars = 0; jars < 3; jars++) {
        parts.push(jar(x + (dice() - 0.5) * 0.4, 0, z + 0.2 + dice() * 0.05, 0.8));
      }
    }
    const mesh = addMesh(aged(mergeGeometries(parts)), builtMaterial, at.x, FLOOR, at.z);
    mesh.scale.setScalar(HOUSE_SIZE);
    return { mesh, from };
  });
}

// What grows or lies where the city will be goes as soon as the city gets there.
function rememberWhatMakesWay() {
  hidden = [];
  const matrix = new Matrix4();
  for (const mesh of copiesMade) {
    for (let index = 0; index < mesh.count; index++) {
      mesh.getMatrixAt(index, matrix);
      const from = coveredFrom(matrix.elements[12], matrix.elements[14]);
      if (from < LARGEST + 0.03) {
        hidden.push({ mesh, index, from: from - 0.03, matrix: matrix.clone() });
      }
    }
  }
}

export function buildGreatCity() {
  buildHouses();
  buildFloor();
  buildMarkets();
  shrines = SMALL_TEMPLES.map(({ u, v, from }, index) => {
    const group = buildTemple(true, index + 1);
    const { x, z } = toMap(u, v);
    group.position.set(x, FLOOR, z);
    group.rotation.y = FACING_RIVER;
    group.scale.setScalar(TEMPLE_SIZE * 0.52);
    world.add(group);
    return { mesh: group, from };
  });
  gods = buildTempleGods();
  rememberWhatMakesWay();
}

function showTemple(stage) {
  const old = temple;
  const { small, size } = TEMPLES[stage];
  const group = buildTemple(small);
  const { x, z } = toMap(0, TEMPLE_FRONT);
  group.position.set(x, FLOOR, z);
  group.rotation.y = FACING_RIVER;
  group.scale.setScalar(TEMPLE_SIZE * size);
  group.add(gods);
  world.add(group);
  temple = { group, stage, risen: old ? 0 : 1, old: old?.group };
}

function raiseTemple(seconds) {
  if (temple.risen >= 1) {
    return;
  }
  temple.risen = Math.min(1, temple.risen + seconds * 0.5);
  const height = 3 * TEMPLE_SIZE;
  temple.group.position.y = FLOOR - height * (1 - temple.risen) ** 2;
  if (temple.old) {
    temple.old.position.y = FLOOR - height * temple.risen ** 2;
    if (temple.risen === 1) {
      world.remove(temple.old);
      temple.old = null;
    }
  }
}

// How far something has come up, from 0 to 1.
const risen = ({ from, until = Infinity }) => {
  const { size } = greatCity;
  return Math.min(clamp((size - from) / RISES, 0, 1), clamp((until - size) / RISES, 0, 1));
};

const seen = { x: 0, z: 0, d: 0 };
let shownSize = -1;

function drawHouses() {
  const reach = clamp(view.d * 0.55, 3.5, 11);
  const near = view.d < SEE_DOORS ? reach : 0;
  let left = MOST_NEAR;
  for (const kind of kinds) {
    kind.plain.count = kind.full.count = 0;
  }
  for (const plot of plots) {
    const up = risen(plot);
    if (!up) {
      continue;
    }
    const { full, plain, wide } = kinds[plot.kind];
    const close = near && Math.hypot(plot.x - seen.x, plot.z - seen.z) < near;
    const copies = close && left > 0 && full.count < full.instanceMatrix.count ? full : plain;
    left -= copies === full;
    place.position.set(plot.x, FLOOR - 0.01, plot.z);
    place.rotation.set(0, plot.turn, 0);
    place.scale.set((plot.wide / wide) * HOUSE_SIZE, plot.tall * HOUSE_SIZE * up, HOUSE_SIZE);
    place.updateMatrix();
    copies.setMatrixAt(copies.count++, place.matrix);
  }
  for (const { full, plain } of kinds) {
    full.instanceMatrix.needsUpdate = plain.instanceMatrix.needsUpdate = true;
    full.visible = full.count > 0;
  }
}

function drawTheRest() {
  const { size } = greatCity;
  palms.forEach((copies) => (copies.count = 0));
  for (const tree of trees) {
    const up = risen(tree);
    if (up) {
      const copies = palms[tree.kind];
      place.position.set(tree.x, FLOOR - 0.01, tree.z);
      place.rotation.set(0, tree.turn, 0);
      place.scale.setScalar(tree.size * HOUSE_SIZE * 1.15 * up);
      place.updateMatrix();
      copies.setMatrixAt(copies.count++, place.matrix);
    }
  }
  palms.forEach((copies) => (copies.instanceMatrix.needsUpdate = true));
  const last = floor.squares.findLastIndex(({ from }) => from < size);
  floor.geometry.setDrawRange(0, size ? (last + 1) * 6 : 0);
  for (const { mesh, from } of [...markets, ...shrines]) {
    mesh.visible = size > from;
  }
  const changed = new Set();
  for (const plant of hidden) {
    const away = size > plant.from;
    if (away !== plant.away) {
      plant.away = away;
      plant.mesh.setMatrixAt(plant.index, away ? NOWHERE : plant.matrix);
      changed.add(plant.mesh);
    }
  }
  changed.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
}

// `atOnce` is for a game that has just been opened.
export function showGreatCity(atOnce) {
  greatCity.goal = greatCityGoal(CITY_SPOTS[GREAT_CITY].id);
  if (atOnce) {
    greatCity.size = greatCity.goal;
    if (temple) {
      world.remove(temple.group);
      temple = undefined;
    }
  }
}

export function animateGreatCity(seconds) {
  if (!state.cities) {
    return;
  }
  const step = (globalThis.maatTrying?.citySize ? GROWS * 4 : GROWS) * seconds;
  greatCity.size += clamp(greatCity.goal - greatCity.size, -step, step);
  const { size } = greatCity;
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const moved =
    Math.hypot(view.x - seen.x, lookZ - seen.z) > 0.5 || Math.abs(view.d - seen.d) > seen.d * 0.06;
  if (size !== shownSize || (moved && Math.min(view.d, seen.d) < SEE_DOORS)) {
    Object.assign(seen, { x: view.x, z: lookZ, d: view.d });
    drawHouses();
  }
  if (size !== shownSize) {
    shownSize = size;
    drawTheRest();
  }
  const stage = templeAt(size);
  if (size && temple?.stage !== stage && !temple?.old) {
    showTemple(stage);
  }
  if (temple) {
    temple.group.visible = size > 0;
    raiseTemple(seconds);
    const { statue } = state.cities[GREAT_CITY];
    gods.visible = !!statue;
    gods.heads.forEach((head) => (head.visible = !statue?.cut));
  }
}
