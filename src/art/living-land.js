// Keeps the farms, houses, stores and ruins on the map in step with what the land remembers.
// Whatever is new is built, carried in or planted, and what goes is taken away again (arrivals.js). Stores fill and empty while
// you watch.
import { sailsOn } from "../movement/sail-stops.js";
import { headingOf, hullSize } from "../movement/river-traffic.js";
import { Color, InstancedMesh, Mesh, Object3D, Sphere, Vector3 } from "three";
import { arrivalOf, inRows, lookWhen, rowsOf, secondsToCome, secondsToGo } from "./arrivals.js";
import { buildCopiesInRows } from "./being-built.js";
import { canalRuns } from "./canals.js";
import { fadeInto } from "./fading.js";
import { cropSpots, crops } from "./fields.js";
import { cityCovers, grownCities, showGrowingCities } from "./great-city.js";
import { groundHeight } from "./ground.js";
import { isOfRoad, isOfWood, landMarks, roadMarks, woodMarks } from "./land-marks.js";
import { buildLandModels, landKinds, watered } from "./land-models.js";
import { cropsBuiltOver } from "./seasons.js";
import { roadLooks } from "./road-marks.js";
import { isRoad, layOnGround, putRoad, takeRoad } from "./road-tops.js";
import { townStandsOn } from "./settlement-marks.js";
import { world } from "./stage.js";
import { boatHeight, waterClock } from "./water.js";
import { thingsToCome, unseenThings } from "../center-stage/on-the-way.js";
import { clamp, lerp } from "../lib/maths.js";
import { FARM_SPOTS, unevenness } from "../map/land-spots.js";
import { barge } from "../movement/boats.js";
import { beforeFire, beforeGodFalls, isFallingNow } from "../movement/raid-clock.js";
import { brokenStatues } from "../map/rubble.js";
import { manBoat, noteBoat } from "../movement/boats-afloat.js";
import { landHasTurned, seasonPace } from "../movement/season-turn.js";
import { RIVER_END, riverZ } from "../map/geography.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { growingTown, growingTowns, livingGrowingTowns } from "../growing-towns/store.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { isDry as isLand } from "../map/waters.js";
import { crewsOf } from "../rules/city-crews.js";
import { farmDecay, farmSize, landMemory } from "../rules/land.js";
import { measureRoads, passRoadTime, wayCutSoFar } from "../roads/road-progress.js";
import { allRoads } from "../roads/roads.js";
import { isCheering, livingSettlements, settlements } from "../rules/settlements.js";
import { stonesOnTheMap } from "../rules/enemy-stones.js";
import { isDry, minesNow } from "../mines/mines.js";
import { signsOnTheMap } from "../mines/shut-mines.js";
import { memorials } from "../rules/memorials.js";
import { state } from "../rules/state.js";
import { howWorn } from "../rules/upkeep.js";
import { underSail } from "./sails.js";
import { monthNow } from "../rules/time.js";

const pools = {};
const things = new Map();
const moving = new Set();
const place = new Object3D();
let shownLand = null;
let shownKey = "";

// Every kind of thing is drawn in stretches of the river, so that stretches out of sight cost nothing.
const STRETCH = 18;

// Beyond this the desert and the countries around Egypt are drawn separately, in strips on each side.
const FAR_FROM_RIVER = 18;
const STRIP = 25;

function poolFor(kind, x, z) {
  const stretch = Math.floor(x / STRETCH);
  const beyond = Math.abs(z) - FAR_FROM_RIVER;
  const strip = beyond > 0 ? Math.floor(beyond / STRIP) : -1;
  const name = kind + stretch + (strip < 0 ? "" : (z > 0 ? "east" : "west") + strip);
  if (!pools[name]) {
    const middle = (stretch + 0.5) * STRETCH;
    const away = strip < 0 ? riverZ(middle) : Math.sign(z) * (FAR_FROM_RIVER + (strip + 0.5) * STRIP);
    const around = new Sphere(new Vector3(middle, 0, away), 21);
    pools[name] = { mesh: null, members: [], room: 0, kind, around };
    makeRoom(pools[name], 16);
  }
  return pools[name];
}

// Those that are being built or taken down have a mesh of their own, for each kind.
const heightOf = (kind) => {
  const { shape } = landKinds[kind];
  shape.boundingBox ?? shape.computeBoundingBox();
  return shape.boundingBox.max.y;
};
function siteFor(kind) {
  const name = "site " + kind;
  if (!pools[name]) {
    pools[name] = { mesh: null, members: [], room: 0, kind, site: true };
    makeRoom(pools[name], 8);
  }
  return pools[name];
}

function makeRoom(pool, room) {
  const { shape, look, castShadow } = landKinds[pool.kind];
  const mesh = new InstancedMesh(pool.site ? shape.clone() : shape, look, room);
  if (pool.site) {
    pool.work = buildCopiesInRows(mesh, rowsOf(pool.kind, heightOf(pool.kind)));
    pool.members.forEach(({ index, grown }) => pool.work.set(index, grown));
  }
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  mesh.frustumCulled = Boolean(pool.around);
  mesh.boundingSphere = pool.around ?? null;
  if (pool.mesh) {
    mesh.scale.copy(pool.mesh.scale);
    mesh.visible = pool.mesh.visible;
    mesh.instanceMatrix.array.set(pool.mesh.instanceMatrix.array);
    world.remove(pool.mesh);
    pool.mesh.dispose();
  }
  mesh.count = pool.members.length;
  pool.mesh = mesh;
  pool.room = room;
  world.add(mesh);
}

function draw(thing) {
  const { way, grown, wanted, pool } = thing;
  const now = grown < 1 && !pool.site ? lookWhen(way, grown, { ...thing, goes: !wanted }) : { size: 1 };
  const { size, high = 1, dx = 0, dz = 0, lift = 0 } = now;
  const much =
    thing.fading || (wanted && unseenThings.has(thing.name)) ? 0.001 : Math.max(0.001, thing.size * size);
  const y = dx || dz ? restingHeight({ ...thing, x: thing.x + dx, z: thing.z + dz }) : thing.y;
  thing.now = now;
  place.position.set(thing.x + dx, y + thing.lift + lift, thing.z + dz);
  place.rotation.set(0, now.turn ?? thing.turn, (thing.tilt ?? 0) + (now.tilt ?? 0));
  place.scale.set(much, much * high, much);
  place.updateMatrix();
  pool.mesh.setMatrixAt(thing.index, place.matrix);
  pool.mesh.instanceMatrix.needsUpdate = true;
  pool.work?.set(thing.index, grown);
}

function enter(thing, pool) {
  if (pool.members.length === pool.room) {
    makeRoom(pool, pool.room * 2);
  }
  thing.pool = pool;
  thing.index = pool.members.length;
  pool.members.push(thing);
  pool.mesh.count = pool.members.length;
  pool.mesh.visible = true;
}
function leave({ pool, index }) {
  const last = pool.members.pop();
  if (last.index !== index) {
    pool.members[index] = last;
    last.index = index;
    draw(last);
  }
  pool.mesh.count = pool.members.length;
}
// Between the mesh of those that are being built and the one where they stay.
function change(thing, pool) {
  if (thing.pool !== pool) {
    leave(thing);
    enter(thing, pool);
  }
}

// Whatever comes from somewhere else comes out of the nearest house, or from a little way off.
const FAR_OFF = 2.6;
const HOUSES = /^(house|hut|longHouse|stoneHut|tent|stores)/;
function comesFrom({ x, z, kind }, way) {
  if (way === "floats") {
    const from = x + (unevenness(x, z) > 0.5 ? 5 : -5);
    return { x: from, z: z + (riverZ(from) - riverZ(x)) + Math.sign(riverZ(x) - z) * 0.8 };
  }
  let nearest = FAR_OFF + 1.4;
  let from = null;
  if (way === "carried") {
    for (const other of things.values()) {
      const far = Math.hypot(other.x - x, other.z - z);
      if (HOUSES.test(other.kind) && other.grown === 1 && far < nearest && far > 0.6) {
        nearest = far;
        from = { x: other.x, z: other.z + 0.3 };
      }
    }
  }
  const angle = unevenness(x + kind.length, z) * Math.PI * 2;
  return from ?? { x: x + Math.sin(angle) * FAR_OFF, z: z + Math.cos(angle) * FAR_OFF };
}

// Watered land is flat, so it lies on the highest ground beneath it.
function restingHeight({ kind, x, z, size }) {
  const middle = groundHeight(x, z);
  if (kind !== "green") {
    return middle;
  }
  const corners = [-0.7, 0.7].flatMap((dx) =>
    [-0.7, 0.7].map((dz) => groundHeight(x + dx * size, z + dz * size)),
  );
  return Math.max(middle, ...corners);
}

function add(mark, wait) {
  const way = arrivalOf(mark.kind);
  const thing = {
    ...mark,
    way,
    from: null,
    y: restingHeight(mark),
    grown: wait < 0 ? 1 : 0,
    wanted: 1,
    age: 0,
    lasts: 0,
    wait: Math.max(0, wait),
    liftGoal: mark.lift,
    sizeGoal: mark.size,
  };
  if (isRoad(mark.kind)) {
    Object.assign(thing, layOnGround(mark, groundHeight));
    putRoad(thing);
  }
  if (wait >= 0) {
    thing.lasts = secondsToCome(mark.kind, heightOf(mark.kind) * mark.size);
    thing.from = comesFrom(thing, way);
  }
  enter(thing, wait >= 0 && inRows(way) ? siteFor(mark.kind) : poolFor(mark.kind, mark.x, mark.z));
  draw(thing);
  return thing;
}

function remove(thing) {
  if (isRoad(thing.kind)) {
    takeRoad(thing);
  }
  leave(thing);
}

// Crops make way for the farmhouses that stand among them in the Delta, and none grow in an arm of the river or a canal.
function clearCrops() {
  cropsBuiltOver.clear();
  const { age } = landMemory().farms.delta;
  const farms = FARM_SPOTS.delta.slice(0, age.length).filter((spot) => spot.row < 0);
  cropSpots.forEach(([x, , z], index) => {
    if (
      !isLand(x, z, 0.45) ||
      canalRuns(x, z, 1.05) || // whoever works on them needs a dry place to stand
      cityCovers(x, z, 0.02) ||
      farms.some((spot) => Math.abs(spot.x - x) < 0.95 && Math.abs(spot.z - z - 0.1) < 0.85)
    ) {
      cropsBuiltOver.add(index);
    }
  });
}

export function showLand() {
  if (!state.cities || !state.king) {
    return;
  }
  const land = landMemory();
  measureRoads();
  showGrowingCities(land !== shownLand);
  const key = [
    state.turn,
    state.season,
    state.grain,
    Math.floor(state.stone),
    state.gold,
    state.wine,
    state.at.barracks,
    state.at.quarry,
    state.built.length,
    Object.values(minesNow().at).join("+") + isDry("gold") + isDry("copper"),
    signsOnTheMap()
      .map(({ id, seasons }) => id + seasons)
      .join(),
    allRoads()
      .map(({ id, done, sand, face }) => [id, done, sand, face].join())
      .join("+"),
    grownCities.map(({ goal }) => goal).join(),
    land.cities
      .map((city) =>
        (city?.works ?? []).map(
          ({ spot = "", ...work }) => work.kind + (work.fallen ?? 0) + howWorn(work) + spot,
        ),
      )
      .join(),
    state.cities
      .map((city, index) =>
        [beforeFire, beforeGodFalls, isFallingNow].map((check) => Number(check(index))).join(""),
      )
      .join(""),
    stonesOnTheMap()
      .map(({ id }) => id)
      .join("+"),
    memorials()
      .map(({ city, men }) => city + "." + men)
      .join("+"),
    state.woods && Object.values(state.woods.trees).join(),
    crewsOf("wood").length && monthNow(),
    Object.entries(growingTowns())
      .map(([id, { size, governor }]) => id + Math.round(size) + (governor ? "g" : ""))
      .join(),
    livingSettlements()
      .map((id) => settlements()[id].built + (isCheering(settlements()[id]) ? "!" : ""))
      .join(),
    state.cities
      .map(
        (city) =>
          (city.at ?? "") +
          (city.dead ? "x" : "") +
          (city.held ? "h" : "") +
          (city.settlers ? "s" : "") +
          (city.wrecked > 0.3 ? "w" : ""),
      )
      .join(),
    state.invasion &&
      [
        state.invasion.id,
        state.invasion.over,
        state.invasion.quiet,
        state.invasion.here,
        state.invasion.siege,
      ].join("."),
  ].join();
  if (land === shownLand && key === shownKey) {
    return;
  }
  // A game that has just been opened shows its land as it is, without building it in front of you.
  const atOnce = land !== shownLand;
  shownLand = land;
  shownKey = key;
  shownRoads = roadLooks();
  const marks = landMarks();
  // A statue that has been pulled down is drawn by itself, because no two of them break alike.
  const isBroken = ({ seed }) => seed !== undefined;
  const broken = marks.filter(isBroken);
  brokenStatues.show(broken, atOnce);
  for (const { name } of broken) {
    if (things.has(name)) {
      retire(things.get(name), true);
      things.delete(name);
    }
  }
  putUp(
    marks.filter((mark) => !isBroken(mark)),
    { atOnce },
  );
  clearCrops();
  countLife(land);
}

// The builders have come a little further along their road.
let shownRoads = "";
let shownCut = 0;
function showRoads(seconds) {
  passRoadTime(seconds);
  const looks = roadLooks();
  if (looks !== shownRoads) {
    shownRoads = looks;
    putUp(roadMarks(), { among: isOfRoad, soon: true });
  }
  const { length } = wayCutSoFar().down;
  if (length !== shownCut) {
    shownCut = length;
    putUp(woodMarks(), { among: isOfWood, soon: true });
  }
}

const UNCARVED = ["sphinxRough", "sphinxHalf"];
const CHIPPING = 7; // seconds until the stone around a sphinx has been cut away
const GROWN_ALREADY = 0.45;

// Brings what stands on the land in step with `marks`. What isn't among them goes, if its name is one of `among`.
function putUp(marks, { atOnce = false, among = () => true, soon = false }) {
  const wanted = new Set();
  for (const mark of marks) {
    wanted.add(mark.name);
    const old = things.get(mark.name);
    // A tree that is cut down in the middle of a season is seen falling (src/movement/woodcutters.js).
    const falls = old?.kind === "acacia" && mark.kind === "stump" && (soon || monthNow() > 1);
    // The next shape of a sphinx is already inside the stone, and a block has come on a sledge.
    const carved = UNCARVED.includes(old?.kind);
    const wait =
      atOnce || falls || carved || (soon && mark.kind === "sphinxRough")
        ? -1
        : soon
          ? 0.05
          : 0.5 + unevenness(mark.x, mark.z) * 1.1;
    if (old && old.kind === mark.kind && old.x === mark.x && old.z === mark.z) {
      old.liftGoal = mark.lift;
      old.sizeGoal = mark.size;
      const turned = old.turn !== mark.turn;
      old.turn = mark.turn;
      if (atOnce || turned) {
        old.lift = mark.lift;
        old.size = mark.size;
        draw(old);
      } else if (old.lift !== mark.lift || old.size !== mark.size) {
        moving.add(old);
      }
      continue;
    }
    const wears = old && !atOnce && isTheSameWorn(old, mark);
    const goesOn = !wears && old?.way === "grows" && arrivalOf(mark.kind) === "grows" && !atOnce && wait >= 0;
    if (old && !goesOn) {
      retire(old, atOnce || falls || wears, Math.max(0, wait), carved ? CHIPPING : undefined);
    }
    const thing = add(mark, wears ? -1 : wait);
    if (wears) {
      fadeThing(old, thing);
    }
    // A young tree that has become a big one goes on from there.
    if (goesOn) {
      moving.delete(old);
      remove(old);
      Object.assign(thing, { age: thing.lasts * GROWN_ALREADY, wait: 0, grown: GROWN_ALREADY });
      draw(thing);
    }
    things.set(mark.name, thing);
    if (!atOnce) {
      moving.add(thing);
    }
  }
  for (const [name, thing] of things) {
    if (!wanted.has(name) && among(name)) {
      things.delete(name);
      retire(thing, atOnce, 0.3);
    }
  }
}

// The same statue, only more worn, or mended.
const isTheSameWorn = (old, mark) =>
  old.kind.replace(/[123]$/, "") === mark.kind.replace(/[123]$/, "") && old.x === mark.x && old.z === mark.z;

// Copies of these are drawn together, and those can't be made see-through one at a time. So while it fades, this one is
// drawn by itself.
function fadeThing(old, thing) {
  const [goes, comes] = [old, thing].map(({ kind, x, y, z, lift, turn, size }) => {
    const { shape, look, castShadow } = landKinds[kind];
    const model = new Mesh(shape, look);
    model.position.set(x, y + lift, z);
    model.rotation.y = turn;
    model.scale.setScalar(size);
    model.castShadow = castShadow;
    model.receiveShadow = true;
    world.add(model);
    return model;
  });
  thing.fading = true;
  draw(thing);
  fadeInto(world, goes, comes, thing.x, {
    whenDone() {
      world.remove(comes);
      thing.fading = false;
      if (thing.pool.members[thing.index] === thing) {
        draw(thing);
      }
    },
  });
}

function retire(thing, atOnce, wait, lasts) {
  if (atOnce) {
    moving.delete(thing);
    remove(thing);
    return;
  }
  // What was pulled upright is broken up where it stands.
  thing.way = thing.way === "raised" ? "laid" : thing.way;
  if (inRows(thing.way)) {
    change(thing, siteFor(thing.kind));
  }
  thing.from ??= comesFrom(thing, thing.way);
  thing.lasts = lasts ?? secondsToGo(thing.kind);
  // Something that was only half there goes on from where it was.
  Object.assign(thing, { wanted: 0, wait, age: (1 - thing.grown) * thing.lasts });
  draw(thing);
  moving.add(thing);
}

// Only for a copy of the game that is made for looking at things.
export const putUpForTrying = (marks) =>
  putUp(marks, { among: (name) => name.startsWith("try"), soon: true });

/** What is coming or going now, for the people who do it (src/movement/arrival-people.js). */
export const onTheMove = () => moving;

const SEEN_FROM_BARGE = 9;
const HASTE = 1.8; // while he sails past
let waitingForBarge = false;

// While the pharaoh sails home, each stretch of the land changes as the barge comes past it.
// Turning this off lets everything that is still waiting change at once.
export function growAsBargePasses(on) {
  waitingForBarge = on;
}

function animateGrowth(seconds, bargeX) {
  for (const thing of moving) {
    if (waitingForBarge && !thing.passed && Math.abs(thing.x - bargeX) > SEEN_FROM_BARGE) {
      continue;
    }
    if (thingsToCome.has(thing.name)) {
      draw(thing);
      continue; // until the pharaoh can watch it
    }
    thing.passed = waitingForBarge;
    thing.wait -= seconds;
    if (thing.wait > 0) {
      continue;
    }
    thing.age += seconds * (waitingForBarge ? HASTE : 1);
    const share = thing.lasts ? Math.min(1, thing.age / thing.lasts) : 1;
    thing.grown = thing.wanted ? share : 1 - share;
    const ease = 1 - Math.exp(-seconds * 3);
    thing.lift = lerp(thing.lift, thing.liftGoal, ease);
    thing.size = lerp(thing.size, thing.sizeGoal, ease);
    const settled =
      share >= 1 &&
      Math.abs(thing.lift - thing.liftGoal) < 0.003 &&
      Math.abs(thing.size - thing.sizeGoal) < 0.003;
    if (settled) {
      moving.delete(thing);
      thing.lift = thing.liftGoal;
      thing.size = thing.sizeGoal;
      thing.grown = thing.wanted;
      if (!thing.wanted) {
        remove(thing);
        continue;
      }
      change(thing, poolFor(thing.kind, thing.x, thing.z));
    }
    draw(thing);
  }
}

/** What stood there under these names is gone at once. Only for behind the curtain. */
export function clearAway(names) {
  for (const thing of moving) {
    if (names.has(thing.name) && !thing.wanted) {
      moving.delete(thing);
      remove(thing);
    }
  }
}
/** What was to come under these names stands there now. Only for what has been seen being put up. */
export function standAlready(names) {
  for (const thing of moving) {
    if (names.has(thing.name) && thing.wanted) {
      Object.assign(thing, { wait: 0, age: thing.lasts });
    }
  }
}

// What moves: boats and smoke from the villages. There is more of it the more you have built.
const MOST_BOATS = 26;
let boats = [];
let fires = [];
export let farmsLived = [];

function countLife(land) {
  const lived = [];
  for (const field in land.farms) {
    const { age, idle } = land.farms[field];
    age.forEach((seasons, index) => {
      const spot = FARM_SPOTS[field][index];
      const covered = spot && (townStandsOn(spot.x, spot.z) || cityCovers(spot.x, spot.z, 0.06));
      if (spot && farmDecay(idle[index]) < 2 && !covered) {
        lived.push({ ...spot, size: farmSize(seasons) });
      }
    });
  }
  farmsLived = lived;
  const trade = Math.min(MOST_BOATS, 3 + Math.floor(lived.length / 6) + Math.floor(state.gold / 6));
  while (boats.length < trade) {
    const i = boats.length;
    boats.push({ x: -20 + ((i * 37) % 108), speed: (i % 2 ? 1 : -1) * (0.35 + unevenness(i, 5) * 0.4) });
  }
  boats.length = trade;
  const hearths = livingSettlements().flatMap((id) =>
    SETTLEMENT_SPOTS[id].houses.slice(0, settlements()[id].size).filter((house, index) => index % 6 === 1),
  );
  const newHearths = livingGrowingTowns().flatMap((id) =>
    GROWING_SPOTS[id].houses.slice(0, growingTown(id).size).filter((plot, index) => index % 6 === 1),
  );
  fires = [...hearths, ...newHearths, ...lived.filter((spot) => spot.size >= 3)].slice(0, 40);
}

function placeMover(pool, x, y, z, size, turn) {
  place.position.set(x, y, z);
  place.rotation.set(0, turn, 0);
  place.scale.setScalar(size);
  place.updateMatrix();
  pool.mesh.setMatrixAt(pool.mesh.count++, place.matrix);
}

function startMovers(name, kind, most) {
  if (!pools[name]) {
    pools[name] = { mesh: null, members: [], room: 0, kind };
    makeRoom(pools[name], most);
  }
  pools[name].mesh.count = 0;
  return pools[name];
}

function animateBoats(seconds) {
  const shapes = Object.fromEntries(
    ["felucca", "feluccaFine", "feluccaAtWork"].map((kind) => [
      kind,
      startMovers("sailing " + kind, kind, kind === "feluccaAtWork" ? 1 : MOST_BOATS),
    ]),
  );
  const water = boatHeight();
  boats.forEach((boat, index) => {
    if (boat.x > RIVER_END - 1 || boat.x < -24) {
      boat.x = clamp(boat.x, -24, RIVER_END - 1);
      boat.speed = Math.abs(boat.speed) * (boat.x > 0 ? -1 : 1);
    }
    const size = 0.15 + (index % 3) * 0.03;
    const [long, wide] = hullSize("felucca", size);
    const name = "village" + index;
    const ship = sailsOn(name, { x: boat.x, speed: boat.speed, long, wide, seconds });
    boat.x = ship.x;
    const heading = headingOf(ship, Math.sign(boat.speed));
    noteBoat("felucca", boat.x, riverZ(boat.x) + ship.d, heading, size);
    const y = water + Math.sin(waterClock.value * 1.4 + index * 2) * 0.02;
    placeMover(shapes[underSail("felucca", name)], boat.x, y, riverZ(boat.x) + ship.d, size, heading);
    manBoat("felucca", name, index, boat.x, y, riverZ(boat.x) + ship.d, heading, size);
  });
  Object.values(shapes).forEach(({ mesh }) => (mesh.instanceMatrix.needsUpdate = true));
}

function animateSmoke(time) {
  const smoke = startMovers("village smoke", "smoke", 160);
  fires.forEach((fire, index) => {
    for (let i = 0; i < 4; i++) {
      const age = (time * 0.13 + i / 4 + index * 0.37) % 1;
      const swell = (0.4 + age * 1.5) * (age > 0.7 ? (1 - age) / 0.3 : 1);
      placeMover(
        smoke,
        fire.x + 0.2 + age * 0.5,
        groundHeight(fire.x, fire.z) + 0.45 + age * 1.4,
        fire.z,
        swell,
        index + i,
      );
    }
  });
  smoke.mesh.instanceMatrix.needsUpdate = true;
}

// Farms grow the same crops at the same pace as the fields, one stretch of the river at a time.
const WATERED_COLOURS = ["#8f9a52", "#748a48", "#cfae5e"];
const wateredGoal = new Color();

function growFarmCrops(seconds) {
  watered.color.lerp(
    wateredGoal.set(WATERED_COLOURS[state.season]),
    Math.min(1, seconds * 1.6 * seasonPace()),
  );
  for (const name in pools) {
    if (pools[name].kind.startsWith("wheat")) {
      const { mesh, around } = pools[name];
      if (around && !landHasTurned(around.center.x)) {
        continue;
      }
      const height = Math.max(0.01, crops[1].userData.g || 0);
      mesh.scale.y = height;
      mesh.visible = height > 0.05;
    }
  }
}

export function animateLand(seconds, bargeX) {
  if (!shownLand) {
    return;
  }
  if (globalThis.maatTrying?.changed) {
    globalThis.maatTrying.changed = false; // see src/rules/great-cities.js
    showLand();
  }
  showRoads(seconds);
  const time = waterClock.value;
  animateGrowth(seconds, bargeX);
  animateBoats(seconds);
  animateSmoke(time);
  growFarmCrops(seconds);
}

export function buildLivingLand() {
  buildLandModels();
}
