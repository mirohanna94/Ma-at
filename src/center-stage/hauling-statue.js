// A statue on its way to the place that the pharaoh chose for it: hauled there on a sledge, pulled upright on to its plinth and
// turned to where it should look, while somebody pours water in front of the runners and another beats time. For a statue that
// stands there already and only gets turned round, four people do that with levers. How this was done is in the tomb of
// Djehutihotep. When each thing happens is in way-of-a-statue.js.
//
// `age` is in seconds. Everything follows from it, and nothing on the land is remembered.
import { Mesh } from "three";
import { floorUnder } from "../art/city-floor.js";
import { clearAway, standAlready } from "../art/living-land.js";
import { lookOfPlaced, standingMarks } from "../art/land-marks.js";
import { landKinds } from "../art/land-models.js";
import { putInPlace } from "../art/river-life-models.js";
import { stamp } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { lerp, TAU } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { cityPlans } from "../map/growing-cities.js";
import { clearRubble, layRubble, withinRubble } from "../map/rubble.js";
import { inTheWay, roomOf } from "../map/statue-ground.js";
import { drawDust } from "../movement/city-raid.js";
import { shakeView } from "../movement/camera.js";
import { childLook, townLook, workerLook } from "../movement/looks.js";
import { jobPose, walkPose } from "../movement/poses.js";
import { drawTownsperson } from "../movement/skeleton.js";
import { cityForStatues } from "../rules/city-growth.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { sky, thingsToCome, unseenThings } from "./on-the-way.js";
import { BEAT, part, timesOf, whereStatueIs } from "./way-of-a-statue.js";

const NUMBERS = 39000;
const STEP = 0.093; // of somebody who is as big as 1
const PERSON = CITIZEN_SIZE;
// How many pull on each side, in how many ropes at most, how far they haul it, and how many come to look.
const SMALL = { pulling: 3, ropes: 1, way: 1.5, crowd: 11 };
const GIANT = { pulling: 14, ropes: 3, way: 4.2, crowd: 34 };
const ABREAST = 0.55 * PERSON; // from one rope to the next
const THIN = 0.02; // `much` of somebody who only wants to get past

let scene = null; // { index, work, names, waits, age, ... }

/** The names that the land knows it by. */
export function namesOnTheLand(index, { list, place }) {
  const name = "city" + index + (state.cities[index].at ?? "") + ".";
  return [name + list + place, name + "plinth" + place];
}

/** The pharaoh has chosen. Nobody sees it on its plinth before it has come there. `from` is how it was turned before, if it only
 * gets turned. */
export function expectStatue(index, work, from) {
  const names = new Set(namesOnTheLand(index, work));
  names.forEach((name) => {
    thingsToCome.add(name);
    unseenThings.add(name);
  });
  return { index, work, names, from, age: 0 };
}
const comes = (names) =>
  names.forEach((name) => {
    thingsToCome.delete(name);
    unseenThings.delete(name);
  });

// ---- Which way they come ----

// How far it is clear in this direction from the plinth, at each of these distances to the side.
function clearRun(city, [x, z], angle, asides, far, except, from, trees = []) {
  const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
  for (let gone = from; gone <= far; gone += 0.06) {
    for (const aside of asides) {
      const spot = [x + dx * gone + dz * aside, z + dz * gone - dx * aside];
      const blocked = inTheWay(city, ...spot, THIN, except);
      const isTree = trees.some((tree) => Math.hypot(tree.x - spot[0], tree.z - spot[1]) < tree.wide);
      if (isTree || (blocked && blocked !== "far")) {
        return Math.max(from, gone - 0.06);
      }
    }
  }
  return far;
}

const DIRECTIONS = 32;
const TRUNK = 0.07;
const ROOFS = 0.45; // as high as the houses
const NECK = 0.76; // of the height of a statue
const LANES = 6; // so many places for a rope are tried on each side
const SEEN_OVER = 0.8; // further away the houses are too low to hide it
// Palms in the city, and whatever stands outside it: acacias, other buildings and yards.
const TREE = 0.6;
function treesNear({ index, at, size }, x, z, far) {
  const isNear = (one) => Math.hypot(one.x - x, one.z - z) < far;
  const palms = at ? [] : cityPlans[index].trees.filter((tree) => tree.from < size && tree.until > size);
  const others = standingMarks().filter(({ name, kind }) => !name.startsWith("city") && kind !== "stump");
  return [
    ...palms.filter(isNear).map((palm) => ({ x: palm.x, z: palm.z, wide: TRUNK })),
    ...others.filter(isNear).map((mark) => ({ x: mark.x, z: mark.z, wide: TREE })),
  ];
}

// The best direction, how far they come, and where the ropes go: `lanes` has how far each is to the side, and how many pull on it.
// Nobody is sent where a house or a stall stands, so in a narrow place fewer of them pull.
function wayIn({ index, work }, { room, half, line, lead, gap, crew, high }) {
  const [x, z, turn] = work.spot;
  const city = cityForStatues(index);
  const trees = treesNear(city, x, z, crew.way + high + 1);
  const run = (angle, asides, far) => clearRun(city, [x, z], angle, asides, far, work, room, trees);
  const ropeIsFree = (angle, aside, far) => {
    const long = Math.hypot(aside, far);
    // Near a giant it's higher than any house.
    const low = long * Math.max(0, 1 - ROOFS / (high * NECK));
    const way = angle + Math.atan2(aside, far);
    return clearRun(city, [x, z], way, [0], long, work, Math.max(room, low), trees) >= long - 0.06;
  };
  let best = null;
  for (let i = 0; i < DIRECTIONS; i++) {
    const angle = turn + (i / DIRECTIONS) * TAU;
    const back = angle + Math.PI;
    const wide = [-1.2, 0, 1.2].map((share) => share * half);
    const body = run(back, wide, crew.way + high);
    const way = Math.max(room + 0.12, body - high);
    const lanes = [-1, 1].flatMap((side) => {
      const found = [];
      let left = crew.pulling;
      for (let lane = 0; lane < LANES && left > 0 && found.length < crew.ropes; lane++) {
        const aside = side * (line + lane * ABREAST);
        const sets = way - lead; // how far behind the plinth the last of them begins
        const longest = lead - room + (crew.pulling - 1) * gap + PERSON;
        const free = sets <= room || run(back, [-aside], sets) >= sets - 0.06;
        const ahead = free ? run(angle, [aside], longest) : 0;
        const each = Math.ceil(crew.pulling / crew.ropes);
        let rows = Math.min(left, each, Math.floor((ahead + room - lead - PERSON) / gap) + 1);
        // The rope from its neck to the last of them can't go through a house either.
        while (rows > 0 && !ropeIsFree(angle, aside, lead - room + PERSON + rows * gap)) {
          rows--;
        }
        if (rows > 0) {
          found.push({ aside, rows, later: found.length % 2 });
          left -= rows;
        }
      }
      return found;
    });
    const pull = (side) =>
      lanes.reduce((sum, { aside, rows }) => sum + (aside * side > 0 ? rows : 0), 0) / crew.pulling;
    // It has to lie down on that side, and the team has to stand on the other. The rest is only nicer to look at.
    const lies = Math.min(1, body / (room + high + 0.2));
    const turns = (1 - Math.cos(angle - turn)) / 2;
    const outermost = lanes.reduce((most, { aside }) => Math.max(most, Math.abs(aside)), 0);
    const aslant = Math.max(0, outermost - line - (crew.ropes - 1) * ABREAST) * 2;
    const score =
      lies ** 3 * 9 +
      Math.min(1, (pull(-1) + pull(1)) * 2) * (high > 1 ? 9 : 4) +
      Math.min(pull(-1), pull(1)) * 2 +
      way / crew.way -
      turns * 0.5 -
      aslant;
    if (!best || score > best.score) {
      best = { angle, lanes, way, score };
    }
  }
  return best;
}

// From which side it can be seen best: over open ground, and not from behind a house.
function sideToSee({ index, work }, wanted) {
  const [x, z] = work.spot;
  const city = cityForStatues(index);
  const far = SEEN_OVER + work.much;
  const trees = treesNear(city, x, z, far + 1);
  const sides = Array.from({ length: DIRECTIONS }, (_, i) => {
    const angle = wanted + (i / DIRECTIONS) * TAU;
    const open = clearRun(city, [x, z], angle, [-0.05, 0, 0.05], far, work, roomOf(work.much), trees);
    return { angle, score: open / far + Math.cos(angle - wanted) * 0.45 };
  });
  return sides.reduce((one, other) => (other.score > one.score ? other : one)).angle;
}

// ---- Setting it up ----

const smallestTurn = (angle) => ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

function modelOf(kind, size) {
  const { shape, look } = landKinds[kind];
  const model = new Mesh(shape, look);
  model.scale.setScalar(size);
  model.rotation.order = "YXZ";
  model.castShadow = model.receiveShadow = true;
  world.add(model);
  return model;
}

/** Behind the curtain. */
export function beginStatue(wanted) {
  forgetStatue();
  sky.clear = true;
  scene = wanted;
  const { work, names, from, index } = scene;
  clearAway(names);
  const look = lookOfPlaced(work);
  const { shape } = landKinds[look.model];
  shape.boundingBox ?? shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  const [x, z, turn] = work.spot;
  const giant = work.much > 0.8;
  const crew = giant ? GIANT : SMALL;
  const room = roomOf(work.much);
  const half = Math.max(-min.x, max.x) * look.size;
  const line = Math.max(room, half) + 0.45 * PERSON; // how far from the middle each line walks
  const gap = 0.5 * PERSON;
  const lead = 2 * room + 0.6 * PERSON;
  const size = {
    ...{ room, back: -min.z * look.size, front: max.z * look.size, high: max.y * look.size, half },
    ...{ plinth: look.lift, sledge: giant ? 0.09 : 0.03 },
  };
  Object.assign(scene, { x, z, turn, look, giant, crew, size, line, gap, lead, age: 0, lanes: [] });
  if (from === undefined) {
    const { angle, way, lanes } = wayIn(scene, { room, half, line, lead, gap, crew, high: size.high });
    size.way = way;
    scene.lanes = lanes;
    scene.comes = angle;
    scene.turns = smallestTurn(turn - angle);
  } else {
    scene.comes = from;
    scene.turns = smallestTurn(turn - from);
  }
  scene.widest = scene.lanes.reduce((most, { aside }) => Math.max(most, Math.abs(aside)), line);
  scene.longest = scene.lanes.reduce((most, { rows }) => Math.max(most, rows), 0);
  scene.times =
    from === undefined
      ? timesOf({ giant, turns: Math.abs(scene.turns) > 0.05, behind: !scene.lanes.length })
      : { lifts: -1, there: -1, setsOut: -2, upright: 0.6, turned: giant ? 7 : 4.6, takes: giant ? 11 : 8 };
  scene.models = [modelOf(look.model, look.size), modelOf("statuePlinth", look.plinth)];
  const [, plinth] = scene.models;
  plinth.position.set(x, look.floor, z);
  plinth.rotation.y = turn;
  scene.crowd = lookersOn(index);
  scene.holds = whereTheyHold(index);
  scene.sees = sideToSee(scene, turn + 0.35);
  scene.follows = scene.sees;
  const angle = scene.comes;
  const middle = from === undefined ? -size.way * 0.35 : 0;
  layRubble("hauling", {
    x: x + Math.sin(angle) * middle,
    z: z + Math.cos(angle) * middle,
    side: { x: Math.sin(angle), z: Math.cos(angle) },
    out: { x: Math.cos(angle), z: -Math.sin(angle) },
    long: from === undefined ? size.way * 0.7 + lead + scene.longest * gap * 0.5 : room + 0.3,
    wide: scene.widest + 0.12,
    share: 1,
  });
}

export const ageOfStatue = (wanted) => (scene === wanted ? scene.age : 0);
export const statueTakes = (wanted) => (scene === wanted ? scene.times.takes : Infinity);

/** It stands where it belongs, and everybody has gone home. */
export function forgetStatue(wanted = scene) {
  if (wanted) {
    comes(wanted.names);
    clearAway(wanted.names);
    standAlready(wanted.names);
  }
  if (scene && scene === wanted) {
    scene.models?.forEach((model) => world.remove(model));
    clearRubble("hauling");
    sky.clear = false;
    scene = null;
  }
}

/** Where to look, and how much of it there is to see: { x, z, turn, high }. */
export function lookAtStatue(wanted, age) {
  const { x, z, size, times, comes: angle, from, look } = wanted;
  const { far } = from === undefined ? whereStatueIs(size, times, age) : { far: 0 };
  const along = (far - size.high * 0.3) * 0.7 * (1 - part(age, times.there, times.upright));
  return {
    ...{ x: x + Math.sin(angle) * along, z: z + Math.cos(angle) * along },
    ...{ sees: wanted.sees, follows: wanted.follows, high: size.high, floor: look.floor },
  };
}

// ---- The people ----

// From the way that they haul it to the map.
const place = ({ x, z, comes: angle }, aside, far) => ({
  x: x + far * Math.sin(angle) + aside * Math.cos(angle),
  z: z + far * Math.cos(angle) - aside * Math.sin(angle),
});

function draw(aside, far, turn, posed, look, high = 0, much = 1) {
  const spot = place(scene, aside, far);
  stamp.position.set(spot.x, floorUnder(spot.x, spot.z) + high, spot.z);
  stamp.rotation.set(0, scene.comes + turn, 0);
  stamp.scale.setScalar(PERSON * look.size * much);
  stamp.updateMatrix();
  drawTownsperson(stamp.matrix, posed, look);
}
const steps = (far) => far / (STEP * PERSON);

function rope(from, to) {
  const [one, other] = [place(scene, from.aside, from.far), place(scene, to.aside, to.far)];
  const [dx, dz] = [other.x - one.x, other.z - one.z];
  const flat = Math.hypot(dx, dz);
  const drop = scene.look.floor + from.high - floorUnder(other.x, other.z) - to.high;
  putInPlace(
    "towRope",
    one.x,
    scene.look.floor + from.high,
    one.z,
    Math.atan2(dx, dz),
    [0.6, 0.6, Math.hypot(flat, drop)],
    Math.atan2(drop, flat),
  );
}

// People from the city who have come to look. They stand where nobody is in their way, and in nobody's.
function lookersOn(index) {
  const { x, z, comes: angle, crew, longest, widest, line, lead, gap, size, work, from } = scene;
  const city = cityForStatues(index);
  const found = [];
  const ahead = from === undefined ? lead + longest * gap + 0.25 : size.room + 0.5;
  for (let ring = 0; ring < 4 && found.length < crew.crowd; ring++) {
    for (let i = 0; i < 26 && found.length < crew.crowd; i++) {
      const uneven = ((i * 37 + ring * 11) % 17) / 17;
      const way = (i / 26 + uneven * 0.02) * TAU;
      const far = line + 0.3 + size.high * 0.35 + ring * 0.13 + uneven * 0.06;
      const [aside, along] = [Math.sin(way) * far, Math.cos(way) * far];
      const inTheLane = Math.abs(aside) < widest + 0.2 && along < ahead;
      const spot = place({ x, z, comes: angle }, aside, along);
      const stands = inTheWay(city, spot.x, spot.z, THIN, work);
      if (!inTheLane && (!stands || stands === "far")) {
        found.push({ aside, along, uneven, child: found.length % 4 === 2 });
      }
    }
  }
  return found;
}

function drawCrowd(clock) {
  const { age, times, crowd } = scene;
  const cheers = age > times.turned;
  const lifted = scene.from === undefined && age > times.upright && age < times.upright + 1.6;
  crowd.forEach(({ aside, along, uneven, child }, i) => {
    const excited = (cheers && age > times.turned + uneven * 0.8) || (lifted && uneven > 0.4);
    const own = clock * (2.6 + uneven) + i * 1.7;
    const job = excited
      ? child
        ? "waveBoth"
        : ["waveBoth", "clap", "wave", "adore"][i % 4]
      : i % 6 === 4
        ? "talk"
        : i % 5 === 3
          ? "peer"
          : "watch";
    const hop = child && excited ? Math.abs(Math.sin(own * 1.3)) * 0.12 * PERSON : 0;
    const look = child ? childLook(NUMBERS + 200 + i) : townLook(NUMBERS + 200 + i);
    const watched = Math.max(-0.6, Math.min(0, scene.now.far));
    draw(aside, along, Math.atan2(-aside, watched - along), jobPose(job, own), look, hop, child ? 0.68 : 1);
  });
}

const BACK = Math.PI;
function drawTeam(clock) {
  const { age, times, lanes, now, size, gap, lead } = scene;
  const beat = (age / BEAT) * TAU;
  const hands = 0.42 * PERSON;
  const pulling = age < times.there;
  const lifting = age >= times.lifts && age < times.upright;
  const walkedBack = now.upright * 0.8 * PERSON;
  const front = now.feet + 0.02;
  const head = {
    // Round its neck.
    far: now.far + Math.sin(now.tilt) * size.high * NECK,
    high: now.high + Math.cos(now.tilt) * size.high * NECK,
  };
  let number = NUMBERS;
  for (const { aside, rows, later } of lanes) {
    const side = Math.sign(aside);
    for (let row = 0; row < rows; row++) {
      const look = workerLook(number++, "quarry");
      const far = front + lead + (row + later * 0.5) * gap;
      if (pulling) {
        draw(aside, far, 0, walkPose(steps(now.hauled * size.way) + side + row, 1, "haul", beat), look);
        continue;
      }
      // They turn round, take the ropes that are tied to its head, and walk backwards as it comes up.
      const about = part(age, times.there + 0.1, times.lifts - 0.2);
      if (age < times.upright) {
        const posed = lifting ? jobPose("holdRope", beat + row * 0.2) : jobPose("watch", clock * 3 + row);
        draw(aside, far + walkedBack, -side * about * BACK, posed, look);
        continue;
      }
      const cheers = age > times.turned + ((row * 5) % 7) * 0.08;
      const job = cheers ? ["waveBoth", "clap", "dance", "waveBoth"][(row + (side > 0)) % 4] : "watch";
      draw(aside, far + walkedBack, BACK, jobPose(job, clock * 3 + row * 1.3), look);
    }
    const last = front + lead + (rows - 0.5 + later * 0.5) * gap;
    if (pulling) {
      rope(
        { aside: side * size.half * 0.6, far: front, high: size.sledge },
        { aside, far: last, high: hands },
      );
    } else if (age >= times.lifts - 0.2 && age < times.upright + 0.2) {
      rope({ aside: side * size.half * 0.16, ...head }, { aside, far: last + walkedBack, high: hands });
    }
  }
}

// Whoever pours the water in front of the runners, and whoever beats time.
function drawHelpers(clock) {
  const { age, times, now, size } = scene;
  const pours = age > times.setsOut && age < times.there - 0.5;
  const beside = size.half + 0.6 * PERSON;
  const far = now.feet - 0.02;
  const goes = age > times.setsOut && age < times.there;
  const beat = (age / BEAT) * TAU;
  const cheers = age > times.turned;
  draw(
    -beside,
    far,
    pours ? 1.1 : BACK / 2,
    pours
      ? jobPose("pourBeer", 4.6 + Math.sin(beat) * 0.3)
      : jobPose(cheers ? "waveBoth" : "watch", clock * 3),
    workerLook(NUMBERS + 90),
  );
  const works = goes || (age > times.lifts && age < times.upright);
  draw(
    beside,
    far - 0.05,
    -BACK / 2,
    works ? jobPose("clappers", (age / BEAT) * Math.PI * 0.5) : jobPose(cheers ? "clap" : "watch", clock * 3),
    workerLook(NUMBERS + 91),
  );
  if (pours) {
    for (let i = 0; i < 5; i++) {
      const fall = (clock * 1.7 + i / 5) % 1;
      const drop = place(scene, -beside + (0.35 + fall * 0.6) * PERSON, far + 0.05 + (i % 2) * 0.02);
      const high = 0.42 * PERSON * (1 - fall * fall);
      putInPlace("waterDrop", drop.x, scene.look.floor + high, drop.z, i, PERSON * 0.8);
    }
  }
  if (goes) {
    const since = (age % BEAT) + 0.02;
    const spot = place(scene, 0, now.feet - size.high * 0.5);
    drawDust(
      spot.x,
      spot.z,
      since * 0.8,
      0.5 * size.half + 0.1,
      NUMBERS + Math.floor(age / BEAT),
      putInPlace,
    );
  }
}

// Those who push it upright walk in under it, with their hands on its back.
function underIt({ tilt, far }, { high, back }) {
  const reaches = Math.min(high, (0.9 * PERSON) / Math.max(0.01, Math.cos(tilt)));
  return far + Math.sin(tilt) * reaches - Math.cos(tilt) * back - 0.32 * PERSON;
}

// Four push at the back of the sledge, and push the statue upright if nobody has room to pull it. Then they go to the corners with
// their levers, and walk round with it.
const besideIt = ({ size, giant }) => size.room + (giant ? 0.16 : 0.09);
const APART = 0.7;
// Where each of them takes hold of it, so that nobody walks into a house on the way round: at a corner, or as near to it as they
// can get. Null for somebody who has no room, and pushes from behind.
function whereTheyHold(index) {
  const { size, turns, work, lanes, from } = scene;
  const city = cityForStatues(index);
  const far = besideIt(scene);
  const isFree = (aside, along) => {
    const spot = place(scene, aside, along);
    return [null, "far"].includes(inTheWay(city, spot.x, spot.z, THIN, work));
  };
  const behind = lanes.length ? -size.room - size.high - 0.35 * PERSON : -size.back - 0.32 * PERSON;
  const goesRound = (angle) =>
    [0, 0.2, 0.4, 0.6, 0.8, 1].every((share) =>
      isFree(Math.sin(angle + turns * share) * far, Math.cos(angle + turns * share) * far),
    );
  const getsThere = (i, angle) =>
    from !== undefined ||
    [0.2, 0.4, 0.6, 0.8].every((share) => isFree(...wayToCorner(i, share, angle, behind)));
  const taken = [];
  return [0, 1, 2, 3].map((i) => {
    const corner = (i / 4) * TAU + Math.PI / 4;
    for (let step = 0; step < 24; step++) {
      const angle = corner + Math.ceil(step / 2) * (step % 2 ? 1 : -1) * (TAU / 24);
      const isTaken = taken.some((other) => Math.abs(smallestTurn(other - angle)) < APART);
      if (!isTaken && goesRound(angle) && getsThere(i, angle)) {
        taken.push(angle);
        return angle;
      }
    }
    return null;
  });
}
// From behind the sledge round its side to the corner that is theirs.
const sideOf = (i) => (i < 2 ? 1 : -1);
const besideOthers = (i) => sideOf(i) * (i === 0 || i === 3 ? 0.3 : 0.95) * 0.3 * PERSON;
function wayToCorner(i, share, angle, back) {
  const { size } = scene;
  const far = besideIt(scene);
  const wide = Math.sin(Math.min(1, share * 1.15) * Math.PI) * (size.half + 0.5 * PERSON);
  return [
    lerp(besideOthers(i), Math.sin(angle) * far, share) + sideOf(i) * wide,
    lerp(back, Math.cos(angle) * far, share),
  ];
}

function drawTurners(clock) {
  const { age, times, now, size, turns, lanes, holds } = scene;
  const way = Math.sign(turns);
  const round = turns * now.turned;
  const far = besideIt(scene);
  const works = now.turned > 0 && now.turned < 1 && Math.abs(turns) > 0.05;
  for (let i = 0; i < 4; i++) {
    const holdsIt = holds[i] !== null;
    const angle = holds[i] + round;
    const look = workerLook(NUMBERS + 100 + i, "quarry");
    const push = !lanes.length;
    const [leaves, arrives] = push ? [times.upright, times.turning] : [times.there, times.upright];
    if (scene.from !== undefined && !holdsIt) {
      continue;
    }
    if (scene.from === undefined && (age < arrives || !holdsIt)) {
      const behind = [
        besideOthers(i),
        push && age >= times.there ? underIt(now, size) : now.feet - size.high - 0.32 * PERSON,
      ];
      if (age < times.there) {
        draw(...behind, 0, walkPose(steps(now.hauled * size.way) + i, 1, "push", (age / BEAT) * TAU), look);
        continue;
      }
      if (age < leaves) {
        const gone = steps(behind[1] + size.high);
        draw(...behind, 0, walkPose(gone + i, 1, "push", (age / BEAT) * TAU), look);
        continue;
      }
      if (!holdsIt) {
        const [aside, along] = behind;
        const job = age > times.turned ? (i % 2 ? "clap" : "waveBoth") : "watch";
        const posed =
          works || (push && age < times.turned)
            ? walkPose(Math.floor(age * 3) * 0.5, 0.5, "push", (age / BEAT) * TAU)
            : jobPose(job, clock * 3 + i);
        draw(aside, along, 0, posed, look);
        continue;
      }
      const back = push ? behind[1] : -size.room - size.high - 0.35 * PERSON;
      const spotAt = (share) => wayToCorner(i, share, angle, back);
      const share = part(age, leaves + 0.15 * i, arrives);
      const [here, next] = [spotAt(share), spotAt(Math.min(1, share + 0.02))];
      const walks = share > 0 && share < 1;
      const turn = walks ? Math.atan2(next[0] - here[0], next[1] - here[1]) : share ? angle + Math.PI : 0;
      const gone = steps(share * ((push ? 0 : size.high) + size.room * 2 + size.half * 2));
      draw(
        ...here,
        turn,
        walks ? walkPose(gone, 1, undefined, clock) : jobPose("watch", clock * 3 + i),
        look,
      );
      continue;
    }
    const facing = angle + (way * Math.PI) / 2;
    const posed = works
      ? walkPose(steps(Math.abs(round) * far) + i, 1, "push", clock * 3)
      : jobPose(now.turned < 1 ? "watch" : i % 2 ? "clap" : "waveBoth", clock * 3 + i);
    draw(
      Math.sin(angle) * far,
      Math.cos(angle) * far,
      now.turned < 1 ? facing : angle + (i % 2 ? Math.PI : 0),
      posed,
      look,
    );
  }
}

// ---- One picture ----

function poseStatue() {
  const { models, now, look, comes: angle, turns, size } = scene;
  const [statue] = models;
  const spot = place(scene, 0, now.upright < 1 ? now.far : 0);
  statue.position.set(spot.x, look.floor + now.high, spot.z);
  statue.rotation.set(now.tilt, angle + turns * now.turned, 0);
  // The sledge stays where they tipped it off.
  if (scene.from === undefined) {
    const lies = place(scene, 0, now.feet - size.high / 2);
    const wide = (size.half * 2) / 0.51;
    putInPlace("stoneSledge", lies.x, look.floor, lies.z, angle, [wide, size.sledge / 0.1, size.high / 1.05]);
  }
}

export function animateHaulingStatue(seconds, clock) {
  if (!scene?.models) {
    return;
  }
  const { times, size, giant } = scene;
  const before = scene.age;
  scene.age = Math.min(times.takes, scene.age + seconds);
  const passed = (moment) => scene.age >= moment && before < moment;
  if (scene.from === undefined && passed(times.upright)) {
    sound.sfx("heavy");
    shakeView(giant ? 0.05 : 0.015);
  }
  if (passed(times.turned)) {
    sound.sfx("good");
  }
  scene.now =
    scene.from === undefined
      ? whereStatueIs(size, times, scene.age)
      : {
          ...{ hauled: 1, upright: 1, tilt: 0, feet: 0, far: 0, high: size.plinth },
          turned: lerp(0, 1, part(scene.age, times.upright, times.turned)),
        };
  poseStatue();
  withinRubble(() => {
    if (scene.from === undefined) {
      drawTeam(clock);
      drawHelpers(clock);
      drawTurners(clock);
      const since = scene.age - times.upright;
      drawDust(scene.x, scene.z, since, size.room * 2.2, NUMBERS, putInPlace);
    } else {
      drawTurners(clock);
    }
    drawCrowd(clock);
  });
}
