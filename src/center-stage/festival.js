// Draws the festival of drunkenness in front of the temple of a city: the night by lamplight, and the morning when the goddess is
// carried out. What everybody does is in festival-script.js. `age` is in seconds and everything follows from it, so nothing is
// remembered from one picture to the next.
import { grownCities, STREET_LEVEL } from "../art/great-city.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { celebrating } from "./on-the-way.js";
import { day } from "../art/daylight.js";
import { putInPlace } from "../art/river-life-models.js";
import { stamp } from "../art/shapes.js";
import { putOnTheLand } from "../art/wild-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { clearRubble, layRubble, withinRubble } from "../map/rubble.js";
import { childLook, LOOKS, manLook, womanLook } from "../movement/looks.js";
import { blendPose, jobPose } from "../movement/poses.js";
import { drawTownsperson } from "../movement/skeleton.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { finishLights, putLight, putOutLights, startLights } from "./festival-lights.js";
import { dancesRound, DOWN_TO_THE_LAMP, LAMP_HELD, POSES, underThePole, walks } from "./festival-poses.js";
import { BEAT, COVERED, DROPPED, GODDESS, INCENSE, LAMPS, SCENES } from "./festival-script.js";
import { templeFrontOf } from "./raising-gods.js";
import { smooth, whereAt } from "./way-of-a-guest.js";

// The quay of a great temple, in the measurements of src/art/great-temple.js: its middle, how high and how wide.
const QUAY = { z: 4.25, high: 0.11, halfWide: 0.85, halfDeep: 0.5 };
const FROM_THE_WATER = 1.75; // where they dance, if there is no quay
const STEP_UP = 0.3; // how far from the edge of the quay somebody begins to step up
const WAY = "festival";

let festival = null; // { city, part, age }

/** `part` is "night" or "dawn". Nobody is there before the first picture, so it has to begin behind the curtain. */
export function beginFestival(city, part) {
  endFestival();
  festival = { city, part, age: 0 };
  celebrating.add(city);
}
export function endFestival() {
  clearRubble(WAY);
  putOutLights();
  celebrating.clear();
  festival = null;
}
export const ageOfFestival = () => festival?.age ?? Infinity;

/**
 * The middle of the festival on the map: { x, z, turn, floor, unit }. `unit` is the size of one person, and in that size, `edge` is
 * how far the water is, `gate` how far back the temple, and `quay` what they stand on, or null.
 */
export function squareOf(city) {
  const front = templeFrontOf(city);
  const { plan, temple } = grownCities[city];
  const unit = front.person;
  const floor = Math.max(front.floor, STREET_LEVEL);
  const isGrown = front.start === 0 && temple;
  const isGreat = isGrown && !plan.temples[temple.stage].small;
  const edge = isGrown
    ? plan.templeFront * HOUSE_SIZE
    : (front.front + 1.5) * front.scale + FROM_THE_WATER * unit;
  const far = isGreat ? QUAY.z * front.scale : edge - FROM_THE_WATER * unit;
  const side = front.start * front.scale;
  return {
    x: front.x + side * Math.cos(front.turn) + far * Math.sin(front.turn),
    z: front.z + far * Math.cos(front.turn) - side * Math.sin(front.turn),
    turn: front.turn,
    floor,
    unit,
    edge: (edge - far) / unit,
    gate: -(far - front.front * front.scale) / unit,
    quay: isGreat && {
      high: (QUAY.high * front.scale) / unit,
      halfWide: (QUAY.halfWide * front.scale) / unit,
      halfDeep: (QUAY.halfDeep * front.scale) / unit,
    },
  };
}
// How high the ground is under a place: on the quay, on the step in front of it, or beside it.
function groundAt({ quay }, x, z) {
  if (!quay) {
    return 0;
  }
  const outside = Math.max(Math.abs(x) - quay.halfWide, Math.abs(z) - quay.halfDeep);
  return quay.high * (1 - smooth(outside / STEP_UP));
}
// The quay of a younger temple isn't as deep, so those in front of the dancers sit closer together there.
const FRONT = 2.05;
const fit = ({ quay }, z) => (quay && z > 0 ? z * Math.min(1, (quay.halfDeep - 0.08) / FRONT) : z);
const placed = (at, { onBank }, spot) =>
  Object.assign(spot, { z: onBank ? at.edge - spot.z : fit(at, spot.z) });
const onMap = (at, x, z) => ({
  x: at.x + (x * Math.cos(at.turn) + z * Math.sin(at.turn)) * at.unit,
  z: at.z + (z * Math.cos(at.turn) - x * Math.sin(at.turn)) * at.unit,
});
const put = (at, name, x, high, z, turn = 0, size = 1, tilt = 0, lean = 0) => {
  const spot = onMap(at, x, z);
  const big = typeof size === "number" ? size * at.unit : size.map((one) => one * at.unit);
  putInPlace(
    name,
    spot.x,
    at.floor + (groundAt(at, x, z) + high) * at.unit,
    spot.z,
    at.turn + turn,
    big,
    tilt,
    lean,
  );
};

const lookOf = ({ look: [kind, number], cloak }) =>
  cloak
    ? LOOKS.borrowedCloak
    : kind === "priest"
      ? LOOKS.priest
      : { woman: womanLook, man: manLook, child: childLook }[kind](number);

// ---- One person ----

const LYING = { liesBack: [1, 0], liesSide: [1, 1.25] };
const lies = (part) => LYING[part.job] ?? [0, 0];
const now = {};

function poseFor(part, person, age, clock, seed) {
  if (part.kind === "goes") {
    return walks(part.holds, person.walked, person.going, clock);
  }
  if (part.kind === "rounds") {
    return dancesRound(person.walked, person.going, clock);
  }
  const { job } = part;
  if (POSES[job]) {
    const began = part.began ?? part.from;
    return POSES[job](began === -Infinity ? age : age - began, clock, seed);
  }
  // Whoever claps or dances does it to the drum, and nobody else keeps time with anybody.
  const beats = { clap: Math.PI / 1.5 / 2, dance: Math.PI / 1.5 / 2 }[job];
  return jobPose(job, beats ? (clock / BEAT) * beats : clock * 1.9 + seed * 2.3);
}

/** Puts somebody where they are, and gives back where that is. */
function drawGuest(at, guest, age, clock, seed) {
  const person = placed(at, guest, whereAt(guest.way, age, now));
  const { part, before, share } = person;
  const own = clock + seed * 0.37;
  const keepsTime = /^(drum|flute|singer|dancer)/.test(guest.name) ? clock : own;
  let pose = poseFor(
    share < 1 ? before : part,
    share < 1 ? stopped(person, before) : person,
    age,
    keepsTime,
    seed,
  );
  if (share < 1) {
    pose = blendPose(pose, () => poseFor(part, person, age, keepsTime, seed), share);
  }
  const [wasDown, wasTurned] = lies(before);
  const [isDown, isTurned] = lies(part);
  const down = lerp(wasDown, isDown, share);
  const rolled = lerp(wasTurned, isTurned, share);
  const size = (guest.size ?? 1) * lookOf(guest).size;
  // Lying down, the back goes behind them and the feet stay about where they were.
  const shift = down * 0.3 * size;
  const spot = onMap(at, person.x + Math.sin(person.turn) * shift, person.z + Math.cos(person.turn) * shift);
  const high =
    groundAt(at, person.x, person.z) +
    (down * lerp(0.075, 0.1, clamp(rolled, 0, 1)) + Math.sin(down * Math.PI) * 0.03) * size;
  stamp.position.set(spot.x, at.floor + high * at.unit, spot.z);
  stamp.rotation.set((-Math.PI / 2) * down, at.turn + person.turn, 0, "YXZ");
  stamp.scale.setScalar(at.unit * size);
  if (rolled) {
    stamp.rotateY(rolled);
  }
  stamp.updateMatrix();
  stamp.rotation.order = "XYZ";
  drawTownsperson(stamp.matrix, pose, lookOf(guest));
  return { x: person.x, z: person.z, turn: person.turn, part, age: age - part.from, size };
}
// While they change to something else, what they did before is at its end.
const was = {};
const stopped = (person, before) =>
  Object.assign(was, person, { going: 0, walked: person.walked, part: before });

const inHand = ({ x, z, turn, size }, [side, high, ahead]) => ({
  x: x + (Math.cos(turn) * side + Math.sin(turn) * ahead) * size,
  z: z + (Math.cos(turn) * ahead - Math.sin(turn) * side) * size,
  high: high * size,
});

// ---- The lamps ----

const FLICKERS = (clock, i) =>
  0.88 + 0.08 * Math.sin(clock * (5.3 + (i % 5) * 0.8) + i * 9) + 0.05 * Math.sin(clock * 13 + i);
const GLOWS = 1.9;
const HAND_GLOWS = 1.25;

function light(at, x, high, z, size, bright) {
  const spot = onMap(at, x, z);
  const floor = at.floor + groundAt(at, x, z) * at.unit;
  const shines = bright * (0.3 + 0.7 * day.dark);
  putLight(spot.x, floor + high * at.unit, spot.z, floor + 0.004, size * at.unit, shines);
}

function drawLamps(at, part, age, clock) {
  LAMPS.forEach(({ x, z: far, lit, out }, i) => {
    const z = fit(at, far);
    put(at, "clayLamp", x, 0, z, i * 1.9, 1.25);
    const burns = part === "night" ? smooth((age - lit) / 0.9) : 0.75 * (1 - smooth((age - out) / 2.5));
    light(at, x, 0.085, z, far > 1.8 ? GLOWS * 0.7 : GLOWS, burns * FLICKERS(clock, i));
  });
}

function drawHandLamp(at, name, guest, clock) {
  const { part, age } = guest;
  const holds = part.holds === "lamp" || ["holdsLamp", "lights", "sitsWithLamp"].includes(part.job);
  if (!holds) {
    return;
  }
  const low =
    part.job === "lights"
      ? smooth((age - DOWN_TO_THE_LAMP[0]) / 0.45) * (1 - smooth((age - DOWN_TO_THE_LAMP[2]) / 0.4))
      : part.job === "sitsWithLamp"
        ? smooth(age / 0.9)
        : 0;
  const goal = part.job === "lights" ? [0.05, 0.16, 0.36] : [0.1, 0.05, 0.27];
  const hand = inHand(
    guest,
    LAMP_HELD.map((one, i) => lerp(one, goal[i], low)),
  );
  light(at, hand.x, hand.high + 0.03, hand.z, HAND_GLOWS, 0.75 * FLICKERS(clock, name.length * 3));
}

// ---- Things ----

// It falls out of the hand, rolls a little way and lies there.
function drawDropped(at, { who, at: moment }, age, spots) {
  const since = age - moment;
  if (since < 0) {
    return;
  }
  const from = inHand(spots[who], [0.09, 0.2, 0.14]);
  const { turn } = spots[who];
  const fall = Math.min(1, since / 0.28);
  const roll = smooth((since - 0.2) / 1.1) * 0.13;
  const [x, z] = [from.x + Math.sin(turn + 0.5) * roll, from.z + Math.cos(turn + 0.5) * roll];
  put(at, "droppedCup", x, from.high * (1 - fall * fall), z, turn + 2.1 + roll * 4, 1.15);
}

function drawShawl(at, sleeper, spread) {
  // From his feet up to his shoulders.
  const back = -0.18;
  const [x, z] = [sleeper.x + Math.sin(sleeper.turn) * back, sleeper.z + Math.cos(sleeper.turn) * back];
  put(at, "shawl", x, lerp(0.16, 0.05, spread), z, sleeper.turn, [
    lerp(0.35, 1, spread),
    lerp(0.3, 1, spread),
    lerp(0.2, 1, spread),
  ]);
}

const POURING = [1.1, 3.2]; // seconds after the jar has been tipped
function drawWine(at, guest) {
  const { part, age } = guest;
  if (part.job !== "pours") {
    return;
  }
  const runs = smooth((age - POURING[0]) / 0.15) * (1 - smooth((age - POURING[1]) / 0.2));
  if (runs > 0.02) {
    const mouth = inHand(guest, [0.012, 0.415, 0.33]);
    put(at, "wineThread", mouth.x, mouth.high, mouth.z, 0, [runs, 0.135, runs]);
  }
}

function drawGoose(at, way, age, clock) {
  const goose = placed(at, {}, whereAt(way, age, now));
  const { part, before, share } = goose;
  const sits = lerp(before.job === "sits" ? 1 : 0, part.job === "sits" ? 1 : 0, share);
  const drinks = part.job === "drinks" ? share : before.job === "drinks" ? 1 - share : 0;
  const up = part.job === "looksUp" ? 0.25 : 0;
  // Down for a mouthful, and the head up to swallow it.
  const dips = drinks * smooth(Math.sin(clock * 2.6) * 2 + 0.6);
  // From the first mouthful on, it doesn't walk quite straight.
  const drunk = smooth((age - 17) / 3) * goose.going;
  const spot = onMap(at, goose.x, goose.z);
  const beat = goose.walked * 24;
  putOnTheLand(
    "goose",
    spot.x,
    at.floor + groundAt(at, goose.x, goose.z) * at.unit,
    spot.z,
    at.turn + goose.turn + Math.sin(clock * 2.3) * 0.5 * drunk,
    at.unit * 1.25,
    {
      legs: Math.sin(beat) * 0.5 * goose.going,
      lift: Math.cos(beat) * 0.8 * goose.going,
      neck: -dips * 1.9 + up * share + Math.sin(clock * 1.1) * 0.08,
      tilt: -dips * 0.12,
      lean: Math.sin(clock * 3.1) * 0.2 * drunk,
      lie: sits,
    },
  );
}

const POLES = 0.57;
const BEARERS = [
  [-0.27, 0.56, 1],
  [0.27, 0.56, -1],
  [-0.27, -0.56, 1],
  [0.27, -0.56, -1],
];
const PRIESTS_START = 0.6;
function drawGoddess(at, age, clock) {
  const { sets, stands, stops } = GODDESS;
  // A long way from a great temple, and a short one in a small city.
  const starts = Math.max(at.gate - 0.9, -15.5);
  const share = clamp((age - sets) / (stands - sets), 0, 1);
  const eased = share - Math.sin(share * Math.PI * 2) / (Math.PI * 2) / 3;
  const z = lerp(starts, stops, eased);
  const walked = eased * (stops - starts);
  const going = smooth((age - sets) / PRIESTS_START) * smooth((stands - age) / PRIESTS_START);
  const priest = (x, theirZ, posed) => {
    const spot = onMap(at, x, theirZ);
    stamp.position.set(spot.x, at.floor + groundAt(at, x, theirZ) * at.unit, spot.z);
    stamp.rotation.set(0, at.turn, 0);
    stamp.scale.setScalar(at.unit);
    stamp.updateMatrix();
    drawTownsperson(stamp.matrix, posed, LOOKS.priest);
  };
  const step = Math.sin((walked / 0.093) * 2) * 0.006 * going;
  const spot = onMap(at, 0, z);
  putInPlace(
    "goddessInShrine",
    spot.x,
    at.floor + (POLES + step) * at.unit,
    spot.z,
    at.turn,
    [1.5, 1.15, 1.05].map((one) => one * at.unit),
    0,
    Math.sin(walked / 0.093) * 0.012 * going,
  );
  BEARERS.forEach(([aside, ahead, side], i) =>
    priest(aside, z + ahead, underThePole(side, walked, going, clock + i)),
  );
  // Two go before her with incense, and its smoke blows back over her.
  for (const side of [-1, 1]) {
    const theirs = { x: side * INCENSE.aside, z: z + INCENSE.ahead, turn: 0, size: 1 };
    priest(theirs.x, theirs.z, walks("incense", walked, going, clock + side));
    const hand = inHand(theirs, [0.07, 0.42, 0.24]);
    for (let i = 0; i < 5; i++) {
      const rise = (clock * 0.3 + i / 5 + side * 0.1 + 1) % 1;
      const swell = (0.1 + rise * 0.3) * (rise > 0.7 ? (1 - rise) / 0.3 : 1);
      put(at, "smoke", hand.x - rise * 0.1, hand.high + 0.04 + rise * 0.7, hand.z - rise * 0.25, i, swell);
    }
  }
}

// The friend on the door. He explains everything, and stops only when he sees her.
function drawCarried(at, front, rear, age, clock) {
  const [x, z] = [(front.x + rear.x) / 2, (front.z + rear.z) / 2];
  const along = Math.atan2(front.x - rear.x, front.z - rear.z);
  put(at, "houseDoor", x, 0.29, z, along, [1, 1, 1.12]);
  const sees = smooth((age - 17.6) / 0.8) * (1 - smooth((age - 20.6) / 0.8));
  const spot = onMap(at, x + Math.sin(along) * 0.36, z + Math.cos(along) * 0.36);
  stamp.position.set(spot.x, at.floor + 0.385 * at.unit, spot.z);
  stamp.rotation.set(-Math.PI / 2, at.turn + along, 0, "YXZ");
  stamp.scale.setScalar(at.unit);
  stamp.updateMatrix();
  stamp.rotation.order = "XYZ";
  const pose = jobPose("lying", clock);
  const waves = [0.13 + Math.sin(clock * 2.3) * 0.09, 0.6 + Math.sin(clock * 1.7) * 0.05, 0.2];
  pose.hands[1].set(...waves.map((one, i) => lerp(one, [0.1, 0.72, 0.16][i], sees)));
  pose.hands[0].set(lerp(-0.12, -0.1, sees), lerp(0.42, 0.72, sees), lerp(0.07, 0.16, sees));
  pose.feet[0].set(-0.05, 0.03, 0.03);
  pose.knees[0].set(-0.1, 0, 1);
  pose.fromRecording.arms[0] = pose.fromRecording.arms[1] = pose.fromRecording.legs = 0;
  drawTownsperson(stamp.matrix, pose, manLook(44));
}

// ---- All of it ----

function drawNight(at, spots, age, clock) {
  put(at, "jarsInStand", -0.95, 0, -2.35, 0.1, 1.5);
  put(at, "jarsInStand", 1.25, 0, -2.45, -0.15, 1.5);
  put(at, "mealMat", -2.3, 0, fit(at, 0.12), 0.2, 1.3);
  put(at, "mealMat", 2.35, 0, fit(at, 0.32), -0.15, 1.3);
  DROPPED.forEach((cup) => drawDropped(at, cup, age, spots));
  const spread = smooth((age - COVERED.from) / (COVERED.until - COVERED.from));
  if (spread > 0) {
    drawShawl(at, spots[COVERED.who], spread);
  }
  drawWine(at, spots.pours);
  if (age > 24.68) {
    const jar = inHand({ x: 0.62, z: fit(at, 0.34), turn: -1.9, size: 1 }, [0, 0, 0.27]);
    put(at, "bigJar", jar.x, 0, jar.z, 0, 0.62);
  }
  for (const name of ["lightsLeft", "lightsBack", "boy"]) {
    drawHandLamp(at, name, spots[name], clock);
  }
}

function drawDawn(at, spots, age, clock) {
  put(at, "jarsInStand", -0.95, 0, -2.35, 0.1, 1.5);
  put(at, "jarsInStand", 1.25, 0, -2.45, -0.15, 1.5);
  put(at, "mealMat", -2.3, 0, fit(at, 0.12), 0.2, 1.3);
  put(at, "mealMat", 2.35, 0, fit(at, 0.32), -0.15, 1.3);
  [
    [-2.5, 0.38, 1.2],
    [-1.4, 0.2, 2.9],
    [0.4, 1.1, 0.3],
    [1.9, 0.5, 5],
    [-0.4, 1.25, 4],
    [2.6, -0.2, 2],
  ].forEach(([x, z, turn]) => put(at, "droppedCup", x, 0, fit(at, z), turn, 1.15));
  // The shawl slides off him when he sits up.
  const slides = smooth((age - 9.5) / 1.1);
  const man = { x: -2.85, z: -0.05, turn: Math.PI / 2 };
  put(at, "shawl", man.x + lerp(-0.18, 0.12, slides), lerp(0.05, 0, slides), man.z + slides * 0.1, man.turn, [
    1,
    lerp(1, 0.45, slides),
    lerp(1, 0.75, slides),
  ]);
  drawGoddess(at, age, clock);
  drawCarried(at, spots.carriesFront, spots.carriesRear, age, clock);
}

// The drum is heard as well as seen.
function playDrums(part, age, seconds) {
  const from = part === "night" ? 4.3 : 0.8;
  const step = Math.floor(age / BEAT);
  if (age < from || step === Math.floor((age - seconds) / BEAT)) {
    return;
  }
  sound.sfx([0, 3, 6].includes(step % 8) ? "skinDrum" : step % 2 ? "rattle" : "skinDrumRim");
}

function keepTheSquareOpen(at) {
  const river = { x: Math.sin(at.turn), z: Math.cos(at.turn) };
  const out = { x: Math.cos(at.turn), z: -Math.sin(at.turn) };
  layRubble(WAY, {
    x: at.x,
    z: at.z,
    side: out,
    out: river,
    long: 5 * at.unit,
    wide: 4.2 * at.unit,
    share: 1,
  });
}

export function animateFestival(seconds, clock) {
  if (!festival) {
    return;
  }
  const { city, part } = festival;
  if (!state.cities?.[city] || state.cities[city].dead) {
    endFestival();
    return;
  }
  const scene = SCENES[part];
  const at = squareOf(city);
  festival.age = Math.min(scene.takes, festival.age + seconds);
  const { age } = festival;
  keepTheSquareOpen(at);
  playDrums(part, age, seconds);
  // The drum and the feet go by the seconds of the scene, so that what is seen and heard belongs together.
  withinRubble(() => {
    startLights();
    const spots = {};
    scene.people.forEach((guest, i) => (spots[guest.name] = drawGuest(at, guest, age, age, i)));
    drawLamps(at, part, age, clock);
    drawGoose(at, scene.goose, age, age);
    (part === "night" ? drawNight : drawDawn)(at, spots, age, age);
    finishLights();
  });
}
