// The golden god that the pharaoh gives to a city, from the river to its plinth. It comes ashore lying on a sledge. A team pulls
// it upright, hauls it up the way to the temple while somebody pours water in front of the runners and another beats time, and
// then they get behind it and push it up a ramp of sand. The sledge, the water and the man who beats time are in the tomb of
// Djehutihotep, where a team brings his statue. In a city that has grown there are two gods, one on each side of the gate. Then
// the first stands already, and this is the second.
//
// `age` is in seconds. Everything follows from it, so it can be seen again from any moment, and nothing is remembered.
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH } from "../art/city-buildings.js";
import { godShapes } from "../art/gods.js";
import { grownCities } from "../art/great-city.js";
import { groundHeight } from "../art/ground.js";
import { putInPlace } from "../art/river-life-models.js";
import { addMesh, builtMaterial, paint, stamp } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { aged } from "../art/worn.js";
import { homeOfGod } from "../gods/faith.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITIZEN_SIZE, FLOOR_HEIGHT } from "../map/city-plan.js";
import { CITY_SPOTS } from "../map/geography.js";
import { drawDust } from "../movement/city-raid.js";
import { shakeView } from "../movement/camera.js";
import { childLook, LOOKS, townLook, workerLook } from "../movement/looks.js";
import { jobPose, walkPose } from "../movement/poses.js";
import { drawTownsperson } from "../movement/skeleton.js";
import { state } from "../rules/state.js";
import {
  BEAT,
  FEET,
  GODS_TAKE,
  HALTS,
  HALFWAY,
  HAULED,
  ON_SLEDGE,
  part,
  PUSHED,
  RAMP,
  RISES,
  STANDS,
  UPRIGHT,
  whereGodIs,
} from "./way-of-a-god.js";
import { godsToCome } from "./on-the-way.js";
import { sound } from "../sound/music.js";
import { GOD_STANDS } from "../art/great-temple.js";
import { clearRubble, layRubble, withinRubble } from "../map/rubble.js";
import { BufferGeometry, Float32BufferAttribute } from "three";

const smooth = (share) => share * share * (3 - 2 * share);

const coming = new Map(); // by city: { age, watched, ramps }

/** The pharaoh has given a god. Nobody sees it before `beginGod`. */
export function expectGod(index) {
  forgetGod(index);
  coming.set(index, { age: 0, waits: true, ramps: [] });
  godsToCome.add(index);
}
export function beginGod(index) {
  godsToCome.delete(index);
  if (coming.has(index)) {
    coming.get(index).waits = false;
  }
}
export const ageOfGod = (index) => coming.get(index)?.age ?? GODS_TAKE;
const wayOf = (index) => `god${index}`;
/** It stands where it belongs, and everybody has gone home. */
export function forgetGod(index) {
  clearRubble(wayOf(index));
  coming.get(index)?.ramps.forEach((ramp) => world.remove(ramp));
  coming.delete(index);
  godsToCome.delete(index);
  figuresOf(index).forEach((figure) => pose(figure, { high: FEET, upright: 1, sway: 0 }));
}

/** Where the temple of a city is, and what stands in front of it: { x, z, turn, scale, lane, start, front, size, person, floor }. */
export function templeFrontOf(index) {
  const city = grownCities[index];
  const temple = city.gods?.parent;
  if (temple && !state.cities[index].at) {
    const { x, z } = temple.position;
    const scale = temple.scale.x;
    return {
      ...{
        x,
        z,
        turn: temple.rotation.y,
        scale,
        lane: GOD_STANDS.x,
        start: 0,
        front: GOD_STANDS.z,
        size: 1.15,
      },
      ...{ person: CITIZEN_SIZE, floor: FLOOR_HEIGHT + 0.02 },
    };
  }
  const { x, z, st0 } = cityModels[index];
  return {
    ...{ x, z, turn: 0, scale: 1, lane: 1.25, start: 1.25, front: HALF_DEPTH + 0.55, size: st0.scale.x },
    ...{ person: 0.24, floor: groundHeight(x, z) + 0.04 },
  };
}

// The meshes of each god: its body and its head move together.
function figuresOf(index) {
  const city = grownCities[index];
  if (!state.cities[index]?.at && city?.gods?.parent) {
    return city.figures ?? [];
  }
  const model = cityModels[index];
  return model ? [[model.body, model.head]] : [];
}

function pose(figure, { high, upright, sway }, aside = 0, out = 0) {
  const tilt = (upright - 1) * (Math.PI / 2) + sway;
  for (const mesh of figure) {
    mesh.rotation.x = tilt;
    mesh.position.set(aside, high - FEET * Math.cos(tilt), out - FEET * Math.sin(tilt));
  }
}

const heights = {};
function heightOf(index) {
  const { id } = CITY_SPOTS[homeOfGod(index)];
  if (!heights[id]) {
    const { head } = godShapes(id);
    head.computeBoundingBox();
    heights[id] = head.boundingBox.max.y - FEET;
  }
  return heights[id];
}

// ---- The ramp ----

const SAND = "#d9b784";
function rampShape(wide, high, long) {
  const [w, side] = [wide / 2, wide / 2 + high * 0.8];
  const corners = {
    a: [-w, high, 0],
    b: [w, high, 0],
    c: [-w, 0.004, long],
    d: [w, 0.004, long],
    e: [-side, 0, 0],
    f: [side, 0, 0],
  };
  const faces = ["cba", "cdb", "aec", "dfb"].flatMap((face) => [...face].map((name) => corners[name]));
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(faces.flat(), 3));
  shape.computeVertexNormals();
  return aged(paint(shape, SAND));
}

function putRamp(scene, at) {
  const { last } = whereGodIs(at, 0);
  const edge = 0.24 * at.size;
  const { x, z } = place(at, at.lane - last.x * edge, at.front - last.z * edge);
  const shape = rampShape(0.5 * at.size * at.scale, FEET * at.size * at.scale, (RAMP - 0.1) * at.scale);
  scene.ramps = [addMesh(shape, builtMaterial, x, at.floor, z, at.turn + Math.atan2(-last.x, -last.z))];
}

// ---- The people ----

const place = ({ x, z, turn, scale }, atX, atZ) => ({
  x: x + (atX * Math.cos(turn) + atZ * Math.sin(turn)) * scale,
  z: z + (atZ * Math.cos(turn) - atX * Math.sin(turn)) * scale,
});

const TOWARDS_TEMPLE = Math.PI;
const TOWARDS_RIVER = 0;

function draw(at, { x, z, turn, high = 0 }, posed, look, size = 1) {
  const spot = place(at, x, z);
  stamp.position.set(spot.x, at.floor + high, spot.z);
  stamp.rotation.set(0, at.turn + turn, 0);
  stamp.scale.setScalar(at.person * look.size * size);
  stamp.updateMatrix();
  drawTownsperson(stamp.matrix, posed, look);
}

const STEP = 0.093;
const stepsOf = (at, far) => (far * at.scale) / (STEP * at.person);

// Somebody goes from one place to another between two moments, round whatever is between them.
function between(age, from, to, one, other, [asideX, asideZ] = [0, 0]) {
  const at = (moment) => {
    const share = smooth(part(moment, from, to));
    const curve = Math.sin(share * Math.PI);
    return [lerp(one[0], other[0], share) + asideX * curve, lerp(one[1], other[1], share) + asideZ * curve];
  };
  const now = at(age);
  const next = at(Math.min(to, age + 0.05));
  const before = at(age - 0.05);
  const far = Math.hypot(other[0] - one[0], other[1] - one[1]) + Math.hypot(asideX, asideZ);
  return {
    x: now[0],
    z: now[1],
    turn: Math.atan2(next[0] - before[0], next[1] - before[1]),
    walked: far * smooth(part(age, from, to)),
  };
}

function rope(at, from, to) {
  const [one, other] = [place(at, from.x, from.z), place(at, to.x, to.z)];
  const [dx, dz] = [other.x - one.x, other.z - one.z];
  const flat = Math.hypot(dx, dz);
  const drop = from.high - to.high;
  putInPlace(
    "towRope",
    one.x,
    at.floor + from.high,
    one.z,
    Math.atan2(dx, dz),
    [0.8, 0.8, Math.hypot(flat, drop)],
    Math.atan2(drop, flat),
  );
}

const ROWS = 4;
const CHEERS = ["waveBoth", "dance", "clap", "waveBoth"];
const NUMBERS = 36000;

function drawTeam(index, at, age, clock) {
  const number = NUMBERS + index * 100;
  const now = whereGodIs(at, age);
  const { size } = at;
  const side = Math.sign(at.lane);
  const tall = heightOf(index) * size; // in the measurements of the temple
  const hands = 0.42 * at.person;
  const gap = (0.52 * at.person) / at.scale; // from one row to the next
  const across = (0.3 * at.person) / at.scale;
  const wide = 0.3 * size + across; // beside the sledge
  const tilt = (now.upright - 1) * (Math.PI / 2) + now.sway;
  const top = {
    x: now.x,
    z: now.z + Math.sin(tilt) * tall * 0.82,
    high: (now.high * size + Math.cos(tilt) * tall * 0.82) * at.scale,
  };
  const beat = (age / BEAT) * Math.PI * 2;
  const ashore = whereGodIs(at, 0);
  const halted = whereGodIs(at, HALTS);

  // The two lines pull side by side, and go apart when they come to the gate.
  const spread = (god) =>
    now.straight ? 0.12 : lerp(0.1, 1.28, smooth(clamp(god.hauled * 1.5 - 0.5, 0, 1)));
  const ahead = (god, line, far) => {
    const angle = spread(god);
    return [
      god.x + line * (across * 0.8 + Math.sin(angle) * far),
      god.z - 0.26 * size - Math.cos(angle) * far * (now.straight ? 1 : 0.94),
    ];
  };
  const facing = Math.atan2(now.last.x, now.last.z);
  const behind = (god, line, row) => {
    const far = 0.34 * size + Math.floor(row / 2) * gap * 0.9;
    const beside = (row % 2 ? 1.9 : 0.62) * line * across;
    return [god.x - now.last.x * far + now.last.z * beside, god.z - now.last.z * far - now.last.x * beside];
  };
  const onRamp = (x, z) => {
    const far = (at.lane - x) * now.last.x + (z - at.front) * -now.last.z;
    const beside = Math.abs(now.last.x ? z - at.front : x - at.lane);
    const top = FEET * size * at.scale;
    return beside < 0.28 * size ? top * clamp(1 - (far - 0.24 * size) / (RAMP - 0.1), 0, 1) : 0;
  };

  for (let i = 0; i < ROWS * 2; i++) {
    const line = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    const look = workerLook(number + i, "quarry");
    // On the river side of it, to pull it upright.
    const pulling = [ashore.x + line * across, ashore.z + 0.42 * size + row * gap];
    const inLine = (row + 0.6) * gap;
    const late = row * 0.16;
    let person;
    let posed;
    if (age < UPRIGHT + late) {
      const back = now.upright * 0.28; // they walk backwards as it comes up
      person = { x: pulling[0], z: pulling[1] + back, turn: TOWARDS_TEMPLE };
      posed = jobPose(age < RISES * 0.6 ? "watch" : "holdRope", beat + row * 0.2);
    } else if (age < HAULED) {
      const from = [pulling[0], pulling[1] + 0.28];
      person = between(age, UPRIGHT + late, HAULED - 0.1, from, ahead(ashore, line, inLine), [
        line * (wide + 0.05),
        0,
      ]);
      posed = walkPose(stepsOf(at, person.walked), 1, undefined, clock);
    } else if (age < HALTS) {
      const [x, z] = ahead(now, line, inLine);
      person = { x, z, turn: TOWARDS_TEMPLE - line * spread(now) };
      posed = walkPose(stepsOf(at, ashore.z - now.z) * 1.2 + line, 1, "haul", beat);
    } else if (age < PUSHED) {
      // Whoever pulled on the far side has to go round it.
      const round = now.straight ? [line * (wide + 0.05), 0] : [0, line === side ? 0.5 : 0.12];
      const from = ahead(halted, line, inLine);
      person = between(age, HALTS + late * 0.5, PUSHED - 0.1, from, behind(halted, line, row), round);
      posed = walkPose(stepsOf(at, person.walked), 1, undefined, clock);
    } else if (age < STANDS + 0.35) {
      const [x, z] = behind(now, line, row);
      person = { x, z, turn: facing, high: onRamp(x, z) };
      posed = walkPose(stepsOf(at, halted.left - now.left) * 1.2 + line, 1, "push", beat);
    } else {
      // They step back to look at it, and then nobody can stand still.
      const goal = now.straight
        ? [at.lane + line * (0.32 + 0.2 * (row % 2)), at.front + 1.35 + Math.floor(row / 2) * 0.3]
        : [side * (0.05 + (i % 4) * 0.17 - 0.2), at.front + 0.55 + Math.floor(i / 4) * 0.24];
      const started = STANDS + 0.35 + late;
      person = between(age, started, started + 1.7, behind(now, line, row), goal);
      person.high = onRamp(person.x, person.z);
      posed = walkPose(stepsOf(at, person.walked), 1, undefined, clock);
      if (age > started + 1.7) {
        posed = jobPose(CHEERS[i % CHEERS.length], clock * 3 + i);
        const looks = Math.atan2(at.lane - person.x, at.front - person.z);
        person.turn = i % 3 ? looks : TOWARDS_RIVER + line * 0.5;
      }
    }
    draw(at, person, posed, look);
  }

  // One rope for each line of the team, tied high up on the god and later to the front of the sledge.
  for (const line of [-1, 1]) {
    if (age > RISES * 0.6 && age < UPRIGHT) {
      const end = ashore.z + 0.42 * size + (ROWS - 1) * gap + now.upright * 0.28;
      rope(at, top, { x: now.x + line * across, z: end, high: hands });
    } else if (age >= HAULED && age < HALTS) {
      const [x, z] = ahead(now, line, (ROWS - 0.4) * gap);
      const [tiedX, tiedZ] = ahead(now, line, 0);
      rope(at, { x: tiedX, z: tiedZ, high: hands * 0.6 }, { x, z, high: hands });
    }
  }
  // While it is hauled it's tied down, so that it can't tip over: from its shoulders to the four corners of the sledge.
  if (age >= UPRIGHT - 0.4 && age < STANDS + 1.2) {
    for (const line of [-1, 1]) {
      for (const end of [-1, 1]) {
        const corner = { x: now.x + line * 0.24 * size, z: now.z + end * 0.24 * size };
        rope(at, { ...top, high: top.high * 0.92 }, { ...corner, high: now.high * size * at.scale });
      }
    }
  }

  // The sledge lies under it all the way. They turn it before they push.
  const big = size * at.scale;
  const lies = (1 - now.upright) * tall * 0.4;
  const { x: sledgeX, z: sledgeZ } = place(at, now.x, now.z - lies);
  const turned = now.straight ? 0 : smooth(part(age, HALTS + 0.4, PUSHED - 0.4)) * (Math.PI / 2);
  const long = lerp(1.35, 0.66, now.upright);
  putInPlace("stoneSledge", sledgeX, at.floor + (now.high - ON_SLEDGE) * big, sledgeZ, at.turn + turned, [
    0.8 * big,
    0.9 * big,
    long * big,
  ]);

  // Water in front of the runners, so that they slide.
  const pours = age >= HAULED && age < HALTS;
  const aside = now.x - side * (wide + 0.1);
  const pourer = {
    x: aside,
    z: (age < HALTS ? now : halted).z - 0.3 * size,
    turn: TOWARDS_TEMPLE + side * (pours ? 0.6 : 1.2),
  };
  let posed = jobPose("pourBeer", pours ? 4.6 + Math.sin(beat) * 0.3 : 0);
  if (age > HALTS) {
    const aways = [halted.x - side * (wide + 0.12), halted.z + (now.straight ? 0.5 : 0.62)];
    const start = [halted.x - side * (wide + 0.1), pourer.z];
    Object.assign(pourer, between(age, HALTS, HALTS + 1.6, start, aways));
    posed = walkPose(stepsOf(at, pourer.walked), 1, undefined, clock);
    if (age > HALTS + 1.6) {
      pourer.turn = Math.atan2(now.x - pourer.x, now.z - pourer.z);
      posed = jobPose(age > STANDS ? "waveBoth" : "watch", clock * 3);
    }
  }
  draw(at, pourer, posed, workerLook(number + 20));
  if (pours) {
    for (let i = 0; i < 5; i++) {
      const fall = (clock * 1.7 + i / 5) % 1;
      const drop = place(at, aside + side * (0.09 + fall * 0.1), pourer.z - 0.05 - (i % 2) * 0.03);
      putInPlace("waterDrop", drop.x, at.floor + hands * (1 - fall * fall), drop.z, i, at.person * 0.9);
    }
  }

  // Dust from under the runners, and a lot of it when it comes down on its plinth.
  if (pours || (age > PUSHED && age < STANDS)) {
    const since = (age % BEAT) + 0.02;
    const spot = place(at, now.x, now.z + 0.3 * size);
    drawDust(spot.x, spot.z, since * 0.8, 0.28 * at.scale, number + Math.floor(age / BEAT), putInPlace);
  }
  for (const [moment, much] of [
    [UPRIGHT, 0.5],
    [STANDS, 0.8],
  ]) {
    for (const line of [-1, 1]) {
      const spot = place(at, now.x + line * 0.25, now.z + 0.1);
      drawDust(spot.x, spot.z, age - moment, much * at.scale, number + line, putInPlace);
    }
  }
}

// The city has come to look. They stand along both sides of the way, the children in front.
const CROWD = 17;
function drawCrowd(index, at, age, clock) {
  const number = NUMBERS + 2000 + index * 100;
  const now = whereGodIs(at, age);
  const { straight } = now;
  const apart = (0.5 * at.person) / at.scale;
  const lifted = age > UPRIGHT && age < UPRIGHT + 2.2;
  const cheers = age > STANDS;
  for (const side of straight ? [1] : [-1, 1]) {
    for (let i = 0; i < CROWD; i++) {
      const uneven = ((i * 37 + (side > 0 ? 11 : 0)) % 17) / 17;
      const child = i % 5 === 2;
      const row = child ? 0 : 1 + (i % 2);
      const x = at.start + side * (0.55 + row * apart * 1.15 + uneven * apart * 0.5);
      const z = at.front + (straight ? 0.75 : 0.85) + (i / CROWD) * 2.1 + uneven * 0.08;
      const own = clock * (2.6 + uneven) + i * 1.7;
      const turn = Math.atan2(now.x - x, now.z - z);
      const excited = (cheers && age > STANDS + uneven * 0.7) || (lifted && uneven > 0.35);
      const job = excited
        ? child
          ? "waveBoth"
          : ["waveBoth", "clap", "wave", "clap", "adore", "waveBoth"][i % 6]
        : i % 6 === 4
          ? "talk"
          : i % 7 === 3
            ? "peer"
            : "watch";
      // The children can't keep their feet on the ground.
      const hop = child && excited ? Math.abs(Math.sin(own * 1.3)) * 0.12 * at.person : 0;
      const look = child ? childLook(number + i) : townLook(number + i + (side > 0 ? 50 : 0));
      draw(at, { x, z, turn, high: hop }, jobPose(job, own), look, child ? 0.68 : 1);
    }
  }
  // The one who beats time walks beside it, and the priests stand at the gate with their incense.
  const works =
    (age > RISES && age < UPRIGHT) || (age > HAULED && age < HALTS) || (age > PUSHED && age < STANDS);
  const beats = {
    x: at.start + Math.sign(at.lane) * 0.42,
    z: Math.max(now.z, at.front + 0.42) + 0.06,
  };
  draw(
    at,
    { ...beats, turn: Math.atan2(now.x - beats.x, now.z - beats.z) },
    works
      ? jobPose("clappers", (age / BEAT) * Math.PI * 0.5)
      : jobPose(cheers ? "waveBoth" : "watch", clock * 3),
    workerLook(number + 60),
  );
  for (const side of [-1, 1]) {
    const x = (straight ? 0.1 : 0) + side * (straight ? 0.24 : 0.16);
    const z = straight ? at.front - 0.05 : at.front - 0.24;
    draw(
      at,
      { x, z, turn: TOWARDS_RIVER },
      jobPose(cheers ? "adore" : "bless", clock * 1.5 + side),
      LOOKS.priest,
    );
    const stand = place(at, x + side * 0.1, z + 0.02);
    putInPlace("incenseStand", stand.x, at.floor, stand.z, 0, at.person);
    for (let i = 0; i < 4; i++) {
      const rise = (clock * 0.22 + i / 4 + side * 0.1) % 1;
      const swell = (0.12 + rise * 0.3) * at.scale * (rise > 0.7 ? (1 - rise) / 0.3 : 1);
      putInPlace("smoke", stand.x + rise * 0.08, at.floor + at.person * 0.6 + rise * 0.5, stand.z, i, swell);
    }
  }
}

// Whoever has other business in the city goes round it all.
function keepTheWayOpen(index, at) {
  const [river, right] = [
    { x: Math.sin(at.turn), z: Math.cos(at.turn) },
    { x: Math.cos(at.turn), z: -Math.sin(at.turn) },
  ];
  const { x, z } = place(at, at.start, at.front + 1.3);
  const [long, wide] = [1.6 * at.scale, 0.75 * at.scale];
  layRubble(wayOf(index), { x, z, side: river, out: right, long, wide, share: 1 });
}

// ---- One picture ----

const passed = (scene, moment, seconds) => scene.age >= moment && scene.age - seconds < moment;

export function animateRaisingGods(seconds, clock) {
  for (const [index, scene] of coming) {
    const city = state.cities?.[index];
    if (!city?.statue || city.dead) {
      forgetGod(index);
      continue;
    }
    if (scene.waits) {
      continue;
    }
    const at = templeFrontOf(index);
    const figures = figuresOf(index);
    if (!scene.ramps.length) {
      putRamp(scene, at);
      keepTheWayOpen(index, at);
    }
    scene.age = Math.min(GODS_TAKE, scene.age + seconds);
    if (passed(scene, UPRIGHT, seconds) || passed(scene, STANDS, seconds)) {
      sound.sfx("heavy");
      shakeView(0.03);
    }
    if (passed(scene, STANDS + 0.5, seconds)) {
      sound.sfx("good");
    }
    const now = whereGodIs(at, scene.age);
    pose(figures.at(-1) ?? [], now, (now.x - at.lane) / at.size, (now.z - at.front) / at.size);
    withinRubble(() => {
      drawTeam(index, at, scene.age, clock);
      drawCrowd(index, at, scene.age, clock);
    });
  }
}
