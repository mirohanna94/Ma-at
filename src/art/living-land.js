// Keeps the farms, houses, stores and ruins on the map in step with what the land remembers.
// New things rise out of the ground, old ones sink back, and stores fill and empty while you watch.
import { Color, InstancedMesh, Object3D, Sphere, Vector3 } from "three";
import { dockHeight } from "./city-models.js";
import { cropSpots, crops } from "./fields.js";
import { groundHeight } from "./ground.js";
import { landMarks } from "./land-marks.js";
import { buildLandModels, landKinds, watered } from "./land-models.js";
import { cropsBuiltOver } from "./seasons.js";
import { townStandsOn } from "./settlement-marks.js";
import { world } from "./stage.js";
import { waterClock } from "./water.js";
import { clamp, lerp } from "../lib/maths.js";
import { FARM_SPOTS, unevenness } from "../map/land-spots.js";
import { barge } from "../movement/boats.js";
import { landHasTurned, seasonPace } from "../movement/season-turn.js";
import { RIVER_END, riverZ, workSpot } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { farmDecay, farmSize, landMemory } from "../rules/land.js";
import { isCheering, livingSettlements, settlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";

const pools = {};
const things = new Map();
const moving = new Set();
const place = new Object3D();
let shownLand = null;
let shownKey = "";

// Every kind of thing is drawn in stretches of the river, so that stretches out of sight cost nothing.
const STRETCH = 18;

function poolFor(kind, x) {
  const stretch = Math.floor(x / STRETCH);
  const name = kind + stretch;
  if (!pools[name]) {
    const middle = (stretch + 0.5) * STRETCH;
    const around = new Sphere(new Vector3(middle, 0, riverZ(middle)), 21);
    pools[name] = { mesh: null, members: [], room: 0, kind, around };
    makeRoom(pools[name], 16);
  }
  return pools[name];
}

function makeRoom(pool, room) {
  const { shape, look, castShadow } = landKinds[pool.kind];
  const mesh = new InstancedMesh(shape, look, room);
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
  const size = Math.max(0.001, thing.size * thing.grown);
  place.position.set(thing.x, thing.y + thing.lift, thing.z);
  place.rotation.set(0, thing.turn, 0);
  place.scale.setScalar(size);
  place.updateMatrix();
  thing.pool.mesh.setMatrixAt(thing.index, place.matrix);
  thing.pool.mesh.instanceMatrix.needsUpdate = true;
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
  const pool = poolFor(mark.kind, mark.x);
  if (pool.members.length === pool.room) {
    makeRoom(pool, pool.room * 2);
  }
  const thing = {
    ...mark,
    pool,
    index: pool.members.length,
    y: restingHeight(mark),
    grown: wait < 0 ? 1 : 0,
    wanted: 1,
    risen: wait < 0,
    age: 0,
    wait: Math.max(0, wait),
    liftGoal: mark.lift,
    sizeGoal: mark.size,
  };
  pool.members.push(thing);
  pool.mesh.count = pool.members.length;
  draw(thing);
  return thing;
}

function remove(thing) {
  const { pool, index } = thing;
  const last = pool.members.pop();
  if (last !== thing) {
    pool.members[index] = last;
    last.index = index;
    draw(last);
  }
  pool.mesh.count = pool.members.length;
}

// Crops make way for the farmhouses that stand among them in the Delta.
function clearCrops() {
  cropsBuiltOver.clear();
  const { age } = landMemory().farms.delta;
  const farms = FARM_SPOTS.delta.slice(0, age.length).filter((spot) => spot.row < 0);
  cropSpots.forEach(([x, , z], index) => {
    if (farms.some((spot) => Math.abs(spot.x - x) < 0.95 && Math.abs(spot.z - z - 0.1) < 0.85)) {
      cropsBuiltOver.add(index);
    }
  });
}

export function showLand() {
  if (!state.cities || !state.king) {
    return;
  }
  const land = landMemory();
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
    livingSettlements()
      .map((id) => settlements()[id].built + (isCheering(settlements()[id]) ? "!" : ""))
      .join(),
    state.cities.map((city) => (city.at ?? "") + (city.dead ? "x" : "")).join(),
  ].join();
  if (land === shownLand && key === shownKey) {
    return;
  }
  // A game that has just been opened shows its land as it is, without building it in front of you.
  const atOnce = land !== shownLand;
  shownLand = land;
  shownKey = key;
  const wanted = new Set();
  for (const mark of landMarks()) {
    wanted.add(mark.name);
    const old = things.get(mark.name);
    const wait = atOnce ? -1 : 0.5 + unevenness(mark.x, mark.z) * 1.1;
    if (old && old.kind === mark.kind && old.x === mark.x && old.z === mark.z) {
      old.liftGoal = mark.lift;
      old.sizeGoal = mark.size;
      old.turn = mark.turn;
      if (atOnce) {
        old.lift = mark.lift;
        old.size = mark.size;
        draw(old);
      } else if (old.lift !== mark.lift || old.size !== mark.size) {
        moving.add(old);
      }
      continue;
    }
    if (old) {
      retire(old, atOnce, wait);
    }
    const thing = add(mark, wait);
    things.set(mark.name, thing);
    if (!atOnce) {
      moving.add(thing);
    }
  }
  for (const [name, thing] of things) {
    if (!wanted.has(name)) {
      things.delete(name);
      retire(thing, atOnce, 0.3);
    }
  }
  clearCrops();
  countLife(land);
}

function retire(thing, atOnce, wait) {
  if (atOnce) {
    moving.delete(thing);
    remove(thing);
  } else {
    thing.wanted = 0;
    thing.wait = wait;
    thing.age = 0;
    moving.add(thing);
  }
}

const GROW_SECONDS = 0.6;
const SEEN_FROM_BARGE = 7;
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
    thing.passed = waitingForBarge;
    thing.wait -= seconds;
    if (thing.wait > 0) {
      continue;
    }
    thing.age += seconds;
    const share = Math.min(1, thing.age / GROW_SECONDS);
    if (thing.wanted) {
      // Comes up a little too big and settles.
      const left = share - 1;
      thing.grown = thing.risen ? 1 : 1 + 2.2 * left ** 3 + 1.2 * left ** 2;
    } else {
      thing.grown = 1 - share;
    }
    const ease = 1 - Math.exp(-seconds * 3);
    thing.lift = lerp(thing.lift, thing.liftGoal, ease);
    thing.size = lerp(thing.size, thing.sizeGoal, ease);
    const settled =
      share >= 1 &&
      Math.abs(thing.lift - thing.liftGoal) < 0.003 &&
      Math.abs(thing.size - thing.sizeGoal) < 0.003;
    if (settled) {
      thing.risen = true;
      moving.delete(thing);
      thing.lift = thing.liftGoal;
      thing.size = thing.sizeGoal;
      thing.grown = thing.wanted;
      if (!thing.wanted) {
        remove(thing);
        continue;
      }
    }
    draw(thing);
  }
}

// What moves: boats, donkeys on the road and smoke from the villages. There is more of it the more you have built.
let boats = [];
let donkeys = [];
let fires = [];
export let farmsLived = [];

function countLife(land) {
  const lived = [];
  for (const field in land.farms) {
    const { age, idle } = land.farms[field];
    age.forEach((seasons, index) => {
      const spot = FARM_SPOTS[field][index];
      if (spot && farmDecay(idle[index]) < 2 && !townStandsOn(spot.x, spot.z)) {
        lived.push({ ...spot, size: farmSize(seasons) });
      }
    });
  }
  farmsLived = lived;
  const trade = Math.min(26, 3 + Math.floor(lived.length / 6) + Math.floor(state.gold / 6));
  while (boats.length < trade) {
    const i = boats.length;
    boats.push({ x: -20 + ((i * 37) % 108), speed: (i % 2 ? 1 : -1) * (0.35 + unevenness(i, 5) * 0.4) });
  }
  boats.length = trade;
  const walked = lived.filter((spot) => spot.row === 0 && spot.size >= 1);
  donkeys = walked
    .filter((spot, index) => index % 2 === 0)
    .map((spot, index) => ({ ...spot, pace: 0.7 + (index % 5) * 0.1 }));
  const gold = land.crafts.mine;
  if (gold.work && gold.idle < 3) {
    const mine = workSpot("mine");
    for (let i = 0; i < 5; i++) {
      donkeys.push({ x: mine.x - 0.9, road: mine, pace: 1, start: i });
    }
  }
  const hearths = livingSettlements().flatMap((id) =>
    SETTLEMENT_SPOTS[id].houses.slice(0, settlements()[id].size).filter((house, index) => index % 6 === 1),
  );
  fires = [...hearths, ...lived.filter((spot) => spot.size >= 3)].slice(0, 40);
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

function animateBoats(seconds, bargeX) {
  const sails = startMovers("sailing", "boat", 32);
  const water = state.season === 0 ? 0.02 : -0.1;
  boats.forEach((boat, index) => {
    boat.x += boat.speed * seconds;
    if (boat.x > RIVER_END - 1 || boat.x < -24) {
      boat.x = clamp(boat.x, -24, RIVER_END - 1);
      boat.speed = -boat.speed;
    }
    const nearBarge = clamp(1 - Math.abs(boat.x - bargeX) / 3.6, 0, 1);
    // Boats keep to their own side, but go round the barge when it is tied up at that bank.
    const roundBarge = clamp(nearBarge * 3, 0, 1) * clamp(Math.abs(barge.st.d) * 1.6, 0, 1);
    const across = lerp(
      (boat.speed > 0 ? 1 : -1) * (0.66 + nearBarge * 0.3),
      -Math.sign(barge.st.d) * 0.6,
      roundBarge,
    );
    const slope = riverZ(boat.x + 0.1) - riverZ(boat.x);
    placeMover(
      sails,
      boat.x,
      water + Math.sin(waterClock.value * 1.4 + index * 2) * 0.02,
      riverZ(boat.x) + across,
      (0.2 + (index % 3) * 0.04) * (1 - nearBarge * 0.4),
      Math.atan2(boat.speed > 0 ? 1 : -1, (boat.speed > 0 ? 1 : -1) * slope * 10),
    );
  });
  sails.mesh.instanceMatrix.needsUpdate = true;
}

function animateDonkeys(time) {
  const herd = startMovers("walking", "donkey", 72);
  donkeys.slice(0, 72).forEach((donkey, index) => {
    const phase = time * 0.12 * donkey.pace + index * 1.7 + (donkey.start ?? 0) * 1.26;
    const travelled = Math.sin(phase);
    const forward = Math.cos(phase) > 0 ? 1 : -1;
    const hop = Math.abs(Math.sin(time * 5 + index)) * 0.012;
    if (donkey.road) {
      const from = riverZ(donkey.x) + riverHalfWidth(donkey.x) + 0.7;
      const z = lerp(from, donkey.road.z + 0.6, (travelled + 1) / 2);
      placeMover(
        herd,
        donkey.x + forward * 0.1,
        groundHeight(donkey.x, z) + 0.06 + hop,
        z,
        1,
        forward > 0 ? -Math.PI / 2 : Math.PI / 2,
      );
      return;
    }
    const x = donkey.x + travelled * 2.6;
    const z = riverZ(x) + donkey.side * (fieldEdge(x) + 1.02 + forward * 0.07);
    const slope = riverZ(x + 0.5) - riverZ(x - 0.5);
    placeMover(
      herd,
      x,
      Math.max(groundHeight(x, z) + 0.03, dockHeight(x, z)) + hop,
      z,
      1,
      -Math.atan2(slope * forward, forward),
    );
  });
  herd.mesh.instanceMatrix.needsUpdate = true;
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
const WATERED_COLOURS = ["#8f9a52", "#7fa04c", "#d9b75c"];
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
  const time = waterClock.value;
  animateGrowth(seconds, bargeX);
  animateBoats(seconds, bargeX);
  animateDonkeys(time);
  animateSmoke(time);
  growFarmCrops(seconds);
}

export function buildLivingLand() {
  buildLandModels();
}
