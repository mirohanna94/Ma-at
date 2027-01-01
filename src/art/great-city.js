// Draws the cities at the size they have grown to (their plans are src/map/growing-cities.js).
// Far away its houses are a few plain shapes. The ones near the middle of the view get their doors, windows and jars, so that
// a phone never has to draw all of that at once, and nothing changes its outline when you come closer.
import { GONE } from "../map/city-ways.js";
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Object3D,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { jar, LIMEWASH, townHouse } from "./city-parts.js";
import { buildCopiesInRows, buildInRows } from "./being-built.js";
import { growCity, newGoal, openCity } from "./city-pace.js";
import { animateFires, followHarm, harmOfPlot, wallBroken } from "./city-harm.js";
import { buildRuins, KINDS_OF_RUIN, ruins } from "./city-ruins.js";
import {
  copiesOfFall,
  drawDust,
  FALLS_FOR,
  finishDust,
  recordFall,
  startDust,
  WAYS,
} from "./fallen-houses.js";
import { buildCityWall, buildTemple, buildTempleGods } from "./great-temple.js";
import { showCarvings } from "./temple-carvings.js";
import { wearDown, WEARS_DOWN } from "./worn.js";
import {
  addMesh,
  box,
  builtMaterial,
  copiesMade,
  material,
  models,
  paintedMaterial,
  stoneMaterial,
} from "./shapes.js";
import { world } from "./stage.js";
import { wallSoFar } from "./wall-rows.js";
import { GROUND_NAMES, GROUND_WORK, groundPicture } from "./city-ground.js";
import { buildQuay } from "./stone-quay.js";
import { buildGardens, showGardens } from "./town-gardens.js";
import { aged } from "./worn.js";
import { chance, noise } from "../lib/chance.js";
import { godsToCome } from "../center-stage/on-the-way.js";
import { clamp, lerp } from "../lib/maths.js";
import {
  CITIZEN_SIZE,
  FLOOR_HEIGHT,
  HOUSE_SIZE,
  KINDS_OF_HOUSE,
  LARGEST,
  TEMPLE_SIZE,
} from "../map/city-plan.js";
import { BARE_KINDS } from "../map/district-ground.js";
import { cityPlans, coveredBy } from "../map/growing-cities.js";
import { putInPlace } from "../map/moved-gardens.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { homeOfGod } from "../gods/faith.js";
import { view } from "../movement/camera.js";
import { greatCityGoal } from "../rules/great-cities.js";
import { movedIn } from "../rules/moved-gardens.js";
import { state } from "../rules/state.js";

const FLOOR = FLOOR_HEIGHT + 0.03;
export const STREET_LEVEL = FLOOR;
const WALL_FROM = 0.5;
const RISES = 0.012; // how much more it grows while one house comes up
const REDRAW = RISES / 16; // how much a city grows before all its houses are drawn afresh
const MOST_GOING_UP = 90; // of one kind of house
const MOST_NEAR = 420; // houses in full, over all kinds
const SEE_DOORS = 26; // from closer than this

// How big each city is, and how big it is becoming. `temple`, `gods`, `sights` and `floor` are what is drawn of it.
export const grownCities = cityPlans.map((plan) => ({ plan, size: 0, goal: 0 }));
export const cityCovers = (x, z, margin = 0) =>
  grownCities.some(({ plan, goal }) => goal && plan.coveredFrom(x, z) < goal + margin);

// Whether somebody at this place would be inside a house or a wall. Those who live in the cities never are: they have ways
// of their own (src/map/city-ways.js). Everybody else who passes through goes behind the houses.
export const insideAHouse = (x, z) =>
  grownCities.some(
    ({ plan, goal, isFree }) => goal && isFree && plan.coveredFrom(x, z) < goal && !isFree(x, z, GONE),
  );

export const coveredByCity = (index, x, z) =>
  grownCities[index].goal > 0 && cityPlans[index].coveredFrom(x, z) < grownCities[index].goal;

/** Something in the plan of this city has changed, so all of it has to be drawn once more. */
export const drawAgain = (index) => {
  grownCities[index].shown = -1;
};

const WALLS = [LIMEWASH, LIMEWASH, "#f0dfb8", "#f0dfb8", "#e8bd77", "#dcb57f", "#e6c48d", "#d98f74"];
const tints = cityPlans.map(({ tint = "#ffffff" }) => new Color(tint));
let kinds; // { full, plain, wide } for each kind of house
let palms;
let hidden; // plants and rocks that make way
const place = new Object3D();
const NOWHERE = new Matrix4().makeScale(0, 0, 0);

function copiesOf(shape, look, most) {
  const copies = new InstancedMesh(shape, look, most);
  copies.count = 0;
  copies.castShadow = copies.receiveShadow = true;
  copies.frustumCulled = false; // only the cities in sight are put in them
  world.add(copies);
  return copies;
}

// From far away only what makes up the outline of a house is drawn.
function isOutline(part) {
  part.computeBoundingBox();
  const size = part.boundingBox.getSize(new Vector3());
  return size.x > 0.12 && size.z > 0.12;
}

// Looking down into a house without a roof you would see the undersides of what is laid last. Only the floor is needed.
function withoutUndersides(merged) {
  const shape = merged.index ? merged.toNonIndexed() : merged;
  const { position } = shape.attributes;
  const [a, b, c] = [0, 1, 2].map(() => new Vector3());
  const kept = [];
  for (let i = 0; i < position.count; i += 3) {
    [a, b, c].forEach((corner, n) => corner.fromBufferAttribute(position, i + n));
    const isLow = Math.max(a.y, b.y, c.y) < 0.02;
    const down = b.sub(a).cross(c.sub(a)).normalize().y < -0.9;
    if (isLow || !down) {
      kept.push(i, i + 1, i + 2);
    }
  }
  shape.setIndex(kept);
  return shape.toNonIndexed();
}

function highest(shape) {
  if (!shape.boundingBox) {
    shape.computeBoundingBox();
  }
  return shape.boundingBox.max.y;
}

function buildHouses() {
  kinds = Array.from({ length: KINDS_OF_HOUSE + BARE_KINDS }, (_, kind) => {
    const isBare = kind >= KINDS_OF_HOUSE; // for the streets of a guild, which puts its own things on the roofs
    const dice = chance(kind * 31 + 5);
    const luck = Array.from({ length: 30 }, dice);
    const rich = kind % 3 === 0;
    const wide = 0.36 + dice() * 0.16;
    const parts = townHouse({
      x: 0,
      z: 0,
      width: wide,
      depth: 0.42,
      storeys: 1 + Math.floor(dice() * (isBare ? 2 : rich ? 3 : 2.5)),
      wall: WALLS[Math.floor(dice() * WALLS.length)],
      fine: rich ? 0.7 + dice() * 0.3 : dice() * 0.55,
      luck: (number) => (isBare && number === 2 ? 0 : (luck[number] ?? 0.5)),
      trade: isBare && (() => []),
    });
    const plain = mergeGeometries(parts.filter(isOutline));
    const count = cityPlans.reduce(
      (sum, { plots }) => sum + plots.filter((plot) => plot.kind === kind).length,
      0,
    );
    const high = highest(plain);
    const { rows } = wallSoFar({ wide, deep: 0.42, high: high * HOUSE_SIZE, size: CITIZEN_SIZE }, 0);
    // A shape of its own, because each copy knows how far it is.
    const goingUp = copiesOf(
      aged(withoutUndersides(mergeGeometries(parts))),
      builtMaterial,
      Math.min(count, MOST_GOING_UP),
    );
    return {
      parts,
      most: count,
      wide,
      high,
      rows,
      goingUp,
      laid: buildCopiesInRows(goingUp, { rows, wall: 0.06, brick: 0.09 }),
      full: copiesOf(aged(mergeGeometries(parts)), builtMaterial, Math.min(count, 60)),
      plain: copiesOf(aged(plain), builtMaterial, count),
    };
  });
  falls = kinds.map(() => []);
  buildRuins(cityPlans.reduce((sum, { plots }) => sum + plots.length, 0));
  const most = cityPlans.reduce((sum, { trees }) => sum + trees.length, 0);
  palms = ["palmA", "palmB", "palmC"].map((name) => copiesOf(models[name], paintedMaterial, most));
}

const STEP = 0.4;
// The wall along the river.
const RIVER_WALL = new Color("#c9a26c");
const DEEP = -0.35;
function addEdge(places, colours, u, v, toMap) {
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

// The ground of a city is the same sand as around it, only trodden down. It has no edge: it thins out where the city ends, in
// patches, and goes along as the city grows. `reached` is how big the city is once it gets to each corner.
const THINS_OUT = 0.1;
function floorMaterial(ground) {
  const look = wearDown(material("#ffffff", { vertexColors: true, side: DoubleSide, transparent: true }), {
    strength: 0.6,
  });
  const wear = look.onBeforeCompile;
  const size = { value: 0 };
  look.onBeforeCompile = (shader) => {
    wear(shader);
    shader.uniforms.citySize = size;
    if (ground) {
      Object.assign(shader.uniforms, { groundPicture: { value: ground.picture }, groundPlace: ground.place });
    }
    shader.vertexShader =
      (ground ? "attribute vec2 inPlan;\nvarying vec2 planPlace;\n" : "") +
      "attribute float reached;\nvarying float reachedHere;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nreachedHere = reached;" + (ground ? "\nplanPlace = inPlan;" : ""),
      );
    shader.fragmentShader =
      "varying float reachedHere;\nuniform float citySize;\n" +
      (ground ? GROUND_NAMES : "") +
      shader.fragmentShader.replace(
        WEARS_DOWN,
        `float inTheCity = citySize - reachedHere - 0.015;
  diffuseColor.a *= smoothstep(0.0, ${THINS_OUT}, inTheCity + (cloud + mottle * 0.5) * min(0.08, max(0.0, inTheCity)));
  if (diffuseColor.a < 0.02) discard;
  ${WEARS_DOWN}
  ${ground ? GROUND_WORK : ""}`,
      );
  };
  look.customProgramCacheKey = () => "city floor" + (ground ? " with paving" : "");
  look.size = size;
  return look;
}

function buildFloor(plan) {
  const { floorSquares, toMap, side } = plan;
  const reachedAt = plan.groundReached ?? plan.reachedAt;
  const squares = floorSquares(STEP, reachedAt);
  const inPlan = [];
  const places = [];
  const colours = [];
  const reached = [];
  const reachedBy = (u, v) => reached.push(Math.min(9, reachedAt(u, Math.max(v, 0.4))));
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
      addEdge(places, colours, u, v, toMap);
      [0, 1, 1, 0, 1, 0].forEach((a) => reachedBy(u + a * STEP, v));
      [0, 1, 1, 0, 1, 0].forEach((a) => inPlan.push(u + a * STEP, v));
      continue;
    }
    colour.set("#e6c08a").offsetHSL(0, 0, (noise(u * 2, v * 2) - 0.5) * 0.02);
    for (const [a, b] of side > 0 ? corners : corners.toReversed()) {
      const spot = toMap(u + a * STEP, v + b * STEP);
      places.push(spot.x, FLOOR, spot.z);
      reachedBy(u + a * STEP, v + b * STEP);
      inPlan.push(u + a * STEP, v + b * STEP);
      colours.push(colour.r, colour.g, colour.b);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
  shape.setAttribute("reached", new Float32BufferAttribute(reached, 1));
  shape.computeVertexNormals();
  const withPaving = plan.yards.length > 0;
  if (withPaving) {
    shape.setAttribute("inPlan", new Float32BufferAttribute(inPlan, 2));
  }
  const floor = new Mesh(shape, floorMaterial(withPaving && groundPicture(plan, squares)));
  floor.renderOrder = -1; // before the water and everything else that lets something show through
  floor.receiveShadow = true;
  floor.squares = squares;
  world.add(floor);
  return floor;
}

const CLOTHS = ["#b5482f", "#f3ead6", "#2f5da0", "#d9a441", "#f3ead6"];
function buildMarkets({ squares, stalls, toMap }) {
  return squares.map(({ u, v, from }, number) => {
    const parts = [];
    const at = toMap(u, v);
    for (const { x, z, cloth, jars } of stalls[number]) {
      parts.push(box(0.36, 0.015, 0.28, CLOTHS[Math.floor(cloth * CLOTHS.length)], x, 0.23, z));
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          parts.push(box(0.014, 0.23, 0.014, "#6d4629", x + side * 0.16, 0, z + end * 0.12));
        }
      }
      parts.push(box(0.3, 0.07, 0.12, "#a87b48", x, 0, z));
      jars.forEach(([dx, dz]) => parts.push(jar(x + dx, 0, z + dz, 0.8)));
    }
    const mesh = addMesh(aged(mergeGeometries(parts)), builtMaterial, at.x, FLOOR, at.z);
    mesh.scale.setScalar(HOUSE_SIZE);
    return { mesh, from, market: true, laid: allInRows(mesh) };
  });
}

// What grows or lies where the city will be goes as soon as the city gets there.
function rememberWhatMakesWay() {
  hidden = [];
  const matrix = new Matrix4();
  for (const mesh of copiesMade) {
    for (let index = 0; index < mesh.count; index++) {
      mesh.getMatrixAt(index, matrix);
      const { index: city, from } = coveredBy(matrix.elements[12], matrix.elements[14]);
      if (from < LARGEST + 0.03) {
        hidden.push({ mesh, index, city: grownCities[city], from: from - 0.03, matrix: matrix.clone() });
      }
    }
  }
}

export function buildGrowingCities() {
  buildHouses();
  for (const city of grownCities) {
    const { plan } = city;
    const { smallTemples, facing, toMap, wall, templeSize } = plan;
    city.floor = buildFloor(plan);
    const shrines = smallTemples.map(({ u, v, from }, index) => {
      const group = buildTemple("small", index + 1);
      const { x, z } = toMap(u, v);
      group.position.set(x, FLOOR, z);
      group.rotation.y = facing;
      group.scale.setScalar(TEMPLE_SIZE * 0.52);
      world.add(group);
      return { mesh: group, from, laid: allInRows(group) };
    });
    const quay = plan.yards.length ? buildQuay(plan, FLOOR) : [];
    city.sights = [
      ...buildMarkets(plan),
      ...shrines,
      ...quay.map(({ mesh, from }) => ({ mesh, from, laid: allInRows(mesh) })),
    ];
    city.wall = wall && buildCityWall(plan, FLOOR);
    city.gods = new Group();
    city.templeSize = templeSize;
  }
  buildGardens(grownCities, FLOOR);
  rememberWhatMakesWay();
}

// A city can turn to another god, and then its golden statues are of that one.
function standGods(city) {
  const home = homeOfGod(city.plan.index);
  if (city.home !== home) {
    city.home = home;
    city.gods.clear();
    const { heads, figures, group } = buildTempleGods(CITY_SPOTS[home].id);
    city.gods.add(group);
    Object.assign(city, { heads, figures });
  }
}

// Everything that a building is made of goes up together. Nothing is changed until something is missing.
function allInRows(group) {
  let works;
  let before = 1;
  return (share) => {
    if (share === before) {
      return;
    }
    before = share;
    works ??= meshesIn(group).map((mesh) =>
      (mesh.material === builtMaterial || mesh.material === stoneMaterial) && !mesh.userData.isTree
        ? buildInRows(mesh, { rows: TEMPLE_ROWS, colour: "#d8bd8c" })
        : mesh.userData.isCarving
          ? { set: (built) => showCarvings(mesh, clamp((built - 0.9) / 0.1, 0, 1)) }
          : { set: (built) => comesLast(mesh, built) },
    );
    works.forEach((work) => work.set(share));
  };
}
// Trees and gold come when the walls are nearly done, and the trees grow.
function comesLast(mesh, share) {
  const up = clamp((share - 0.8) / 0.2, 0, 1);
  mesh.visible = up > 0;
  mesh.scale.y = Math.max(0.01, up);
}
function meshesIn(group) {
  return group.isMesh ? [group] : group.children.filter((one) => one.isMesh);
}

function buildTempleOf(plan, stage) {
  const { small, size } = plan.temples[stage];
  const { id } = CITY_SPOTS[plan.index];
  const god = CITY_SPOTS[homeOfGod(plan.index)].id;
  const group = buildTemple(small ? "small" : "great", id === "wst" ? 0 : plan.index, id, god);
  const { x, z } = plan.toMap(0, plan.templeFront);
  group.position.set(x, FLOOR, z);
  group.rotation.y = plan.facing;
  group.scale.setScalar(plan.templeSize * size);
  world.add(group);
  return group;
}

// A bigger temple goes up around the one that stands there, and takes as long as the city takes to grow this much. The old
// one is only taken down when the walls around it are high, so the gods are never without a house.
const TEMPLE_TAKES = 0.026;
const TEMPLE_ROWS = 24;
// Its gate, in the measurements of src/art/great-temple.js. Some gods have a temple of their own kind, and the
// ids are of the cities that those gods come from. Osiris, from Abydos, has steps.
const GATES = {
  small: { wide: 3.2, deep: 0.5, high: 1.9, z: 0 },
  great: { wide: 4, deep: 0.62, high: 2.5, z: 0 },
  abd: { wide: 3, deep: 1.2, high: 1.4, z: -1.2 },
  hrm: { wide: 4.5, deep: 1.3, high: 1.8, z: -0.5 },
  bub: { wide: 3.1, deep: 1.2, high: 1.9, z: -0.4 },
  edf: { wide: 4.2, deep: 0.7, high: 2.75, z: 0 },
};
const templeBuilt = ({ temples }, stage, size) =>
  stage ? clamp((size - temples[stage].from) / TEMPLE_TAKES, 0, 1) : 1;

function showTemple(city) {
  const { plan, size } = city;
  const stage = plan.templeAt(size);
  // A city that turns to another god gets another temple. Nobody sees it change while they look.
  const god = homeOfGod(plan.index);
  const hasTurned = city.temple && city.temple.god !== god && !inSight(city);
  if (city.temple?.stage !== stage || hasTurned) {
    [city.temple?.group, city.temple?.old].forEach((group) => group && world.remove(group));
    const group = buildTempleOf(plan, stage);
    const old = stage && buildTempleOf(plan, stage - 1);
    city.temple = { stage, god, group, laid: allInRows(group), old, takenDown: old && allInRows(old) };
  }
  const { temple } = city;
  temple.built = templeBuilt(plan, stage, size);
  temple.laid(temple.built);
  temple.group.visible = size > 0;
  if (temple.old) {
    const left = 1 - clamp((temple.built - 0.7) / 0.3, 0, 1);
    temple.takenDown(left);
    temple.old.visible = left > 0;
  }
  const house = temple.built < 0.85 ? temple.old : temple.group;
  if (city.gods.parent !== house) {
    house.add(city.gods);
  }
}

// How far something has come up, from 0 to 1.
const risen = ({ from, until = Infinity }, size) =>
  Math.min(clamp((size - from) / RISES, 0, 1), clamp((until - size) / RISES, 0, 1));

/** The gate of the temple that a city is building now, or null. It's the highest part, so its builders are there longest. */
export function templeBeingBuilt({ plan, temple, size }) {
  if (!size || !temple?.stage || !temple.built || temple.built >= 1) {
    return null;
  }
  const { small, size: scale } = plan.temples[temple.stage];
  const [mesh] = temple.group.children;
  const gate = GATES[CITY_SPOTS[temple.god].id] ?? GATES[small ? "small" : "great"];
  const rows = Math.ceil((TEMPLE_ROWS * gate.high) / highest(mesh.geometry));
  const s = plan.templeSize * scale;
  const { x, z } = plan.toMap(0, plan.templeFront);
  return {
    x: x + Math.sin(plan.facing) * gate.z * s,
    z: z + Math.cos(plan.facing) * gate.z * s,
    turn: plan.facing,
    wide: gate.wide * s,
    deep: gate.deep * s,
    high: (highest(mesh.geometry) * s * rows) / TEMPLE_ROWS,
    rows,
    laid: temple.built * TEMPLE_ROWS,
  };
}

/** The houses of a city that are going up now: { plot, number, built, high }. */
export function housesBeingBuilt(city) {
  const { plan, size, goingUp = [] } = city;
  if (!size) {
    return [];
  }
  return goingUp.flatMap((number) => {
    const plot = plan.plots[number];
    const harm = harmOfPlot(city, number, plot);
    // While it burns nobody builds, and what the fire has taken is built again later.
    const built = (harm.caught && !harm.again) || harm.empty ? 0 : standing(harm, risen(plot, size));
    return built > 0 && built < 1 && plot.until - size > RISES
      ? [
          {
            plot,
            number,
            built,
            high: kinds[plot.kind].high * plot.tall * HOUSE_SIZE,
            rows: kinds[plot.kind].rows,
          },
        ]
      : [];
  });
}

const seen = { x: 0, z: 0, d: 0, cities: "" };
const inSight = ({ plan, size }) =>
  size > 0 && Math.abs(plan.middle.x - view.x) < plan.middle.reach + 8 + view.d * 1.15;

const SOOT = new Color("#40362f");
const CLEAN = new Color("#ffffff");
const tinted = new Color();

function drawRuin(plot, { empty }, up) {
  const copies = ruins.empty[plot.kind % KINDS_OF_RUIN];
  place.position.set(plot.x, FLOOR - 0.01, plot.z);
  place.rotation.set(0, plot.turn, 0);
  const high = empty * up;
  place.scale.set((plot.wide / 0.44) * HOUSE_SIZE, high * HOUSE_SIZE, HOUSE_SIZE);
  place.updateMatrix();
  copies.setColorAt(copies.count, CLEAN);
  copies.setMatrixAt(copies.count++, place.matrix);
}

// First it turns black, and then it falls in, all at once. Later people clear the heap away, piece by piece, and build it again.
const FALLS_AT = 0.5;
const CLEARING = 0.25; // of the time that it takes to build it again
const hasFallen = ({ caught, again }) => caught > FALLS_AT && again < 1;
const builtAgain = ({ again }) => clamp((again - CLEARING) / (1 - CLEARING), 0, 1);
const standing = (harm, up) => up * (hasFallen(harm) ? builtAgain(harm) : 1 - harm.empty);
const tintOf = (plan, harm) =>
  // The bricks of a house that was built again are new.
  tinted
    .copy(tints[plan.index])
    .lerp(SOOT, lerp(Math.min(1, harm.burned * 3 + harm.soot), harm.soot * 0.2, clamp(harm.again * 4, 0, 1)));

// ---- Houses that fall in ----

const HEAP = new Color("#8d7a69"); // black from the fire, with the dust of the bricks over it
const LONG_AGO = 99;
let falls; // for each kind of house, the ways it falls in
let fallTime = 0;

// They are broken one at a time while nobody needs them yet, and at once when somebody does.
function fallOf(kind, way) {
  falls[kind][way] ??= copiesOfFall(recordFall(kinds[kind].parts, 1 + kind * WAYS + way), kinds[kind].most);
  return falls[kind][way];
}
let nextBreak = 0;
function breakAhead(time) {
  if (nextBreak < kinds.length * WAYS && time - fallTime > 1.2) {
    fallTime = time;
    fallOf(nextBreak % kinds.length, Math.floor(nextBreak / kinds.length));
    nextBreak++;
  }
}

// Remembers when each house fell. Whoever comes to see a city that burned before finds its heaps lying still.
function followFall(city, number, harm, up) {
  const heaps = (city.heaps ??= new Map());
  if (up < 1 || !hasFallen(harm) || harm.again > CLEARING) {
    heaps.delete(number);
  } else if (!heaps.has(number)) {
    heaps.set(number, city.watched ? 0 : LONG_AGO);
  }
}

function drawHeaps(cities, seconds, afresh) {
  const isFalling = cities.some(
    ({ heaps }) => heaps && [...heaps.values()].some((since) => since < LONG_AGO),
  );
  if (!isFalling && !afresh) {
    return;
  }
  for (const copies of falls.flat()) {
    copies.count = 0;
  }
  startDust();
  for (const { plan, heaps = new Map() } of cities) {
    for (const [number, before] of heaps) {
      const plot = plan.plots[number];
      const since = before + seconds > FALLS_FOR + 1 ? LONG_AGO : before + seconds;
      heaps.set(number, since);
      const copies = fallOf(plot.kind, number % WAYS);
      const harm = harmOfPlot(grownCities[plan.index], number, plot);
      placeHouse(plot, kinds[plot.kind].wide);
      copies.falling.setXY(copies.count, since, harm.again / CLEARING);
      copies.setColorAt(copies.count, tinted.copy(SOOT).lerp(HEAP, clamp(since / FALLS_FOR, 0, 1)));
      copies.setMatrixAt(copies.count++, place.matrix);
      drawDust(plot, FLOOR, HOUSE_SIZE, since, number);
    }
  }
  finishDust();
  for (const copies of falls.flat()) {
    copies.visible = copies.count > 0;
    copies.instanceMatrix.needsUpdate = copies.falling.needsUpdate = true;
    if (copies.instanceColor) {
      copies.instanceColor.needsUpdate = true;
    }
  }
}

function placeHouse(plot, wide) {
  place.position.set(plot.x, FLOOR - 0.01, plot.z);
  place.rotation.set(0, plot.turn, 0);
  place.scale.set((plot.wide / wide) * HOUSE_SIZE, plot.tall * HOUSE_SIZE, HOUSE_SIZE);
  place.updateMatrix();
}

/** How high the roof of a house is above the street. */
export const houseTop = ({ kind, tall }) => kinds[kind].high * tall * HOUSE_SIZE;

/** The houses that people are building now. They lay the row that isn't finished themselves (city-builders.js). */
export const withBuilders = new Set();

// Those that are going up or falling in, row by row. They are few, so they are drawn afresh in every picture.
function drawGoingUp(cities) {
  kinds.forEach(({ goingUp }) => (goingUp.count = 0));
  for (const city of cities) {
    const { plan, size, goingUp: numbers = [] } = city;
    for (const number of numbers) {
      const plot = plan.plots[number];
      const { goingUp, laid, wide, rows } = kinds[plot.kind];
      const up = risen(plot, size);
      const harm = harmOfPlot(city, number, plot);
      const stands = standing(harm, up);
      if (!stands || goingUp.count === goingUp.instanceMatrix.count) {
        continue;
      }
      const wall = wallSoFar({ rows, high: 1, wide: 1, deep: 1, size: 1 }, stands);
      const inRow = withBuilders.has(plan.index + "." + number) ? 0 : wall.inRow;
      placeHouse(plot, wide);
      laid.set(goingUp.count, stands === 1 ? 1 : Math.min(0.9999, (wall.row + inRow + 0.001) / rows));
      goingUp.setColorAt(goingUp.count, tintOf(plan, harm));
      goingUp.setMatrixAt(goingUp.count++, place.matrix);
    }
  }
  for (const { goingUp } of kinds) {
    goingUp.visible = goingUp.count > 0;
    goingUp.instanceMatrix.needsUpdate = true;
    if (goingUp.instanceColor) {
      goingUp.instanceColor.needsUpdate = true;
    }
  }
}

function drawHouses(cities) {
  const reach = clamp(view.d * 0.55, 3.5, 11);
  const near = view.d < SEE_DOORS ? reach : 0;
  let left = MOST_NEAR;
  seen.drawn = (seen.drawn ?? 0) + 1;
  for (const kind of kinds) {
    kind.plain.count = kind.full.count = 0;
  }
  const allRuins = ruins.empty;
  allRuins.forEach((copies) => (copies.count = 0));
  for (const city of cities) {
    const { plan, size } = city;
    city.goingUp = [];
    // Whether somebody was looking at it just before.
    city.watched = city.drawnIn === seen.drawn - 1;
    city.drawnIn = seen.drawn;
    for (const [number, plot] of plan.plots.entries()) {
      const up = risen(plot, size);
      if (!up) {
        if (Math.abs(plot.from - size) < REDRAW * 2) {
          city.goingUp.push(number); // it may begin before they are all drawn again
        }
        continue;
      }
      const harm = harmOfPlot(city, number, plot);
      if (harm.empty > 0 && !harm.caught) {
        drawRuin(plot, harm, up);
      }
      followFall(city, number, harm, up);
      const stands = standing(harm, up);
      if (stands < 1) {
        city.goingUp.push(number);
        continue;
      }
      const tint = tintOf(plan, harm);
      const { full, plain, wide } = kinds[plot.kind];
      const close = near && Math.hypot(plot.x - seen.x, plot.z - seen.z) < near;
      const copies = close && left > 0 && full.count < full.instanceMatrix.count ? full : plain;
      left -= copies === full;
      placeHouse(plot, wide);
      copies.setColorAt(copies.count, tint);
      copies.setMatrixAt(copies.count++, place.matrix);
    }
  }
  for (const all of [...kinds.map(({ full, plain }) => [full, plain]), allRuins]) {
    for (const copies of all) {
      copies.instanceMatrix.needsUpdate = true;
      if (copies.instanceColor) {
        copies.instanceColor.needsUpdate = true;
      }
      copies.visible = copies.count > 0;
    }
  }
}

function drawPalms(cities) {
  palms.forEach((copies) => (copies.count = 0));
  for (const { plan, size } of cities) {
    for (const tree of plan.trees) {
      const up = risen(tree, size);
      if (up) {
        const copies = palms[tree.kind];
        place.position.set(tree.x, FLOOR - 0.01 + (tree.lift ?? 0), tree.z);
        place.rotation.set(0, tree.turn, 0);
        place.scale.setScalar(tree.size * HOUSE_SIZE * 1.15 * up);
        place.updateMatrix();
        copies.setMatrixAt(copies.count++, place.matrix);
      }
    }
  }
  palms.forEach((copies) => (copies.instanceMatrix.needsUpdate = true));
}

/** Something in the gardens of a town is being moved. */
export function drawGardens() {
  drawPalms(grownCities.filter(inSight));
  showGardens(() => true);
}

function drawTheRest({ floor, sights, size, lived }) {
  floor.material.size.value = size;
  const last = floor.squares.findLastIndex(({ from }) => from < size);
  floor.geometry.setDrawRange(0, size ? (last + 1) * 6 : 0);
  for (const { mesh, from, market, laid } of sights) {
    const up = clamp(((market ? lived : size) - from) / RISES, 0, 1); // nobody sells anything where nobody lives
    laid(up);
    mesh.visible = up > 0;
  }
}

function makeWay() {
  const changed = new Set();
  for (const plant of hidden) {
    const away = plant.city.size > plant.from;
    if (away !== plant.away) {
      plant.away = away;
      plant.mesh.setMatrixAt(plant.index, away ? NOWHERE : plant.matrix);
      changed.add(plant.mesh);
    }
  }
  changed.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
}

// `atOnce` is for a game that has just been opened.
export function showGrowingCities(atOnce) {
  for (const city of grownCities) {
    const goal = greatCityGoal(city.plan.index);
    newGoal(city, goal);
    if (atOnce) {
      openCity(city, goal);
      city.heaps = city.drawnIn = undefined;
      city.harm = {};
      followHarm(city, 0, true);
      if (city.temple) {
        [city.temple.group, city.temple.old].forEach((group) => group && world.remove(group));
        city.temple = undefined;
      }
    }
  }
}

function animateCity(city) {
  const { plan, size } = city;
  if (size) {
    showTemple(city);
  }
  if (city.temple) {
    city.temple.group.visible = size > 0;
    if (!size && city.temple.old) {
      city.temple.old.visible = false;
    }
    const { statue } = state.cities[plan.index];
    city.gods.visible = !!statue && !godsToCome.has(plan.index);
    if (statue) {
      standGods(city);
      city.heads.forEach((head) => (head.visible = !statue.cut));
    }
  }
  if (city.wall) {
    const up = clamp((size - WALL_FROM) / 0.05, 0, 1);
    city.wall.group.visible = up > 0;
    for (const part of city.wall.parts) {
      const { side, whole, broken } = part;
      const down = wallBroken(city, side);
      part.laid ??= allInRows(whole);
      part.laid(up * (1 - down));
      whole.visible = up > 0 && down < 1;
      broken.visible = down > 0;
    }
  }
}

export function animateGrowingCities(seconds, time) {
  if (!state.cities) {
    return;
  }
  let grew = false;
  for (const city of grownCities) {
    if (putInPlace(city.plan, movedIn(city.plan.index))) {
      city.shown = -1;
    }
    growCity(city, seconds);
    const harmed = followHarm(city, seconds);
    const settled = city.size === city.settledAt;
    city.settledAt = city.size;
    if (
      Math.abs(city.size - (city.shown ?? -1)) > REDRAW ||
      (settled && city.size !== city.shown) ||
      harmed
    ) {
      city.shown = city.size;
      grew = true;
      drawTheRest(city);
    }
    animateCity(city);
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const moved =
    Math.hypot(view.x - seen.x, lookZ - seen.z) > 0.5 || Math.abs(view.d - seen.d) > seen.d * 0.06;
  const near = moved && Math.min(view.d, seen.d) < SEE_DOORS;
  const cities = grownCities.filter(inSight);
  const which = cities.map(({ plan }) => plan.index).join();
  const afresh = which !== seen.cities;
  animateFires(cities, FLOOR, houseTop, time);
  if (grew) {
    makeWay();
  }
  if (grew || near || which !== seen.cities) {
    if (grew || which !== seen.cities) {
      drawPalms(cities);
      showGardens((city) => afresh || !inSight(city));
    }
    Object.assign(seen, { x: view.x, z: lookZ, d: view.d, cities: which });
    drawHouses(cities);
  }
  drawHeaps(cities, seconds, grew || near || afresh);
  breakAhead(time);
  drawGoingUp(cities);
}
