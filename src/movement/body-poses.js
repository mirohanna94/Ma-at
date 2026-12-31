// Turns a pose (src/movement/poses.js) into the turn and place of every bone of a body.
// Standing, walking and hanging arms come from recordings of real people. Hands and feet that have something to do
// go where the pose puts them, and the back, shoulders, elbows and knees follow.
import { bodies, BONE_COUNT } from "../art/people-bodies.js";
import { clamp, lerp } from "../lib/maths.js";
import {
  blendTurn,
  dotTurn,
  BONE_ABOVE,
  BONES,
  leanAndTwist,
  multiply,
  restFrame,
  turnBone,
  turnTowards,
  turnVector,
} from "./bones.js";
import { playRecording, recordings } from "./recordings.js";

// A pose is drawn for somebody about 0.75 tall, and the bodies are measured in metres.
export const BODY_SCALE = 0.75 / 1.788;
const METRES = 1 / BODY_SCALE;
const POSE_ANKLE = 0.03;
const POSE_LEG = 0.35;
const STANDING_HIP = 0.38;

export const turns = new Float32Array(BONE_COUNT * 4);
export const places = new Float32Array(BONE_COUNT * 3);
export const open = [0, 0]; // how far the right and left hand are open

const recorded = new Float32Array(BONE_COUNT * 4);
const other = new Float32Array(BONE_COUNT * 4);
const hips = [0, 0, 0];
const otherHips = [0, 0, 0];
const lean = new Float32Array(4);
const small = new Float32Array(4);
const gripped = new Float32Array(4);
const v = [0, 0, 0];

const B = BONES;
const ARMS = [
  [B.rightShoulder, B.rightArm, B.rightForearm, B.rightHand],
  [B.leftShoulder, B.leftArm, B.leftForearm, B.leftHand],
];
const LEGS = [
  [B.rightThigh, B.rightShin, B.rightFoot],
  [B.leftThigh, B.leftShin, B.leftFoot],
];

// How much of a bend and of a turn to the side each part of the back takes.
const LEAN_SHARE = { hips: 0.45, spine: 0.72, chest: 1.08, neck: 1, head: 1 };
const TWIST_SHARE = { hips: 0.25, spine: 0.55, chest: 1.1, neck: 0.9, head: 0.65 };
// The hips can turn by themselves (`hipTurn`), and so can the head (`look`).
const HIP_TURN_SHARE = { hips: 1, spine: 0.7, chest: 0.3, neck: 0.1, head: 0 };
const LOOK_SHARE = { neck: 0.45, head: 1 };
const BACK = ["hips", "spine", "chest", "neck", "head"].map((name) => ({
  bone: B[name],
  hipTurn: HIP_TURN_SHARE[name],
  look: LOOK_SHARE[name] ?? 0,
  lean: LEAN_SHARE[name],
  twist: TWIST_SHARE[name],
  nod: { neck: 0.45, head: 1 }[name] ?? 0,
}));

const away = (a, b) => a.map((number, i) => number - b[i]);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const long = (direction) => Math.hypot(...direction);

const measured = new Map();
function measure(body) {
  if (!measured.has(body)) {
    const { joints, grip } = bodies[body];
    const arms = ARMS.map(([, arm, forearm, hand], side) => {
      const upper = away(joints[forearm], joints[arm]);
      const lower = away(joints[hand], joints[forearm]);
      const bends = cross(upper, lower);
      const letter = side ? "L" : "R";
      const middle = away(grip[`at${letter}`], joints[hand]);
      const out = cross(grip[`axis${letter}`], middle).map((one) => (side ? -one : one));
      return {
        palm: out.map((one) => one / long(out)),
        upper: long(upper),
        lower: long(lower),
        upperRest: restFrame(upper, bends),
        lowerRest: restFrame(lower, bends),
        grip: middle,
        axis: grip[`axis${letter}`],
      };
    });
    const legs = LEGS.map(([thigh, shin, foot]) => {
      const upper = away(joints[shin], joints[thigh]);
      const lower = away(joints[foot], joints[shin]);
      return {
        upper: long(upper),
        lower: long(lower),
        upperRest: restFrame(upper, [1, 0, 0]),
        lowerRest: restFrame(lower, [1, 0, 0]),
      };
    });
    measured.set(body, {
      joints,
      arms,
      legs,
      ankle: joints[B.leftFoot][1],
      leg: legs[0].upper + legs[0].lower,
      hipsHeight: joints[B.hips][1],
    });
  }
  return measured.get(body);
}

function tilt(bone, bend, twist, side = 0) {
  leanAndTwist(lean, bend, twist);
  if (side) {
    leanToSide(small, side);
    multiply(gripped, 0, small, 0, lean, 0);
    lean.set(gripped);
  }
  multiply(turns, bone * 4, lean, 0, recorded, bone * 4);
}

function leanToSide(out, side) {
  out[0] = out[1] = 0;
  out[2] = Math.sin(side / 2);
  out[3] = Math.cos(side / 2);
}

function placeBone(bone, joints) {
  const above = BONE_ABOVE[bone];
  const [x, y, z] = joints[bone];
  const [fromX, fromY, fromZ] = joints[above];
  turnVector(places, bone * 3, turns, above * 4, x - fromX, y - fromY, z - fromZ);
  for (let i = 0; i < 3; i++) {
    places[bone * 3 + i] += places[above * 3 + i];
  }
}

const STEADY = 0.6;
const bent = { x: 0, y: 0, z: 0, endX: 0, endY: 0, endZ: 0 };

// Bends an arm or a leg so that its end gets to a place, with the elbow or knee on the side of the hint.
function bendLimb(first, second, limb, toX, toY, toZ, hintX, hintY, hintZ) {
  const fromX = places[first * 3];
  const fromY = places[first * 3 + 1];
  const fromZ = places[first * 3 + 2];
  let x = toX - fromX;
  let y = toY - fromY;
  let z = toZ - fromZ;
  const whole = Math.hypot(x, y, z) || 1;
  const { upper, lower } = limb;
  const distance = clamp(whole, Math.abs(upper - lower) + 0.04, (upper + lower) * 0.996);
  x /= whole;
  y /= whole;
  z /= whole;
  const shared = hintX * x + hintY * y + hintZ * z;
  let sideX = hintX - shared * x;
  let sideY = hintY - shared * y;
  let sideZ = hintZ - shared * z;
  let wide = Math.hypot(sideX, sideY, sideZ) || 1;
  if (wide < STEADY) {
    // The limb points almost along the hint, where a small move would swing the joint right round. Lean on the
    // side instead.
    const aside = (hintX < 0 ? -1 : 1) * (1 - smooth(wide / STEADY)) * STEADY;
    sideX += aside * (1 - x * x);
    sideY -= aside * x * y;
    sideZ -= aside * x * z;
    wide = Math.hypot(sideX, sideY, sideZ) || 1;
  }
  sideX /= wide;
  sideY /= wide;
  sideZ /= wide;
  const before = (upper * upper - lower * lower + distance * distance) / (2 * distance);
  const out = Math.sqrt(Math.max(0, upper * upper - before * before));
  bent.x = x * before + sideX * out;
  bent.y = y * before + sideY * out;
  bent.z = z * before + sideZ * out;
  const acrossX = z * sideY - y * sideZ;
  const acrossY = x * sideZ - z * sideX;
  const acrossZ = y * sideX - x * sideY;
  turnBone(turns, first * 4, limb.upperRest, bent.x, bent.y, bent.z, acrossX, acrossY, acrossZ);
  turnBone(
    turns,
    second * 4,
    limb.lowerRest,
    x * distance - bent.x,
    y * distance - bent.y,
    z * distance - bent.z,
    acrossX,
    acrossY,
    acrossZ,
  );
  bent.endX = fromX + x * distance;
  bent.endY = fromY + y * distance;
  bent.endZ = fromZ + z * distance;
}

const MOST_FOOT_BEND = 0.55;

function poseLeg(pose, side, body, fromRecording) {
  const [thigh, shin, foot] = LEGS[side];
  if (fromRecording < 1) {
    const to = pose.feet[side];
    const knee = pose.knees[side];
    const footY = body.ankle + (to.y - POSE_ANKLE) * METRES;
    bendLimb(thigh, shin, body.legs[side], to.x * METRES, footY, to.z * METRES, knee.x, knee.y, knee.z);
    // The foot lies flat, until the shin leans so far that the heel has to come up.
    const shinLean = Math.atan2(
      places[thigh * 3 + 2] + bent.z - bent.endZ,
      places[thigh * 3 + 1] + bent.y - bent.endY,
    );
    leanAndTwist(small, clamp(shinLean - MOST_FOOT_BEND, 0, 1.45), clamp(knee.x, -0.3, 0.3));
    turns.set(small, foot * 4);
  }
  for (const bone of LEGS[side]) {
    if (fromRecording === 1) {
      turns.set(recorded.subarray(bone * 4, bone * 4 + 4), bone * 4);
    } else if (fromRecording > 0) {
      blendTurn(turns, bone * 4, recorded, bone * 4, fromRecording);
    }
  }
}

// Things that a hand closes around, and which way they lie if that isn't the way they point.
const NOT_GRIPPED = [
  "basket",
  "grainBasket",
  "fruitBasket",
  "breadBasket",
  "fishBasket",
  "clothBasket",
  "carriedJar",
  "linenBale",
  "papyrusRolls",
  "tiedRoll",
  "bowlStack",
  "goldBag",
  "potBasket",
  "spearBundle",
  "adzeBundle",
  "sheaf",
  "carriedStone",
  "plank",
  "seedBag",
  "thread",
  "cord",
  "threadBall",
  "spindle",
  "goldBead",
  "flaxPulled",
  "rubbingStone",
  "poundingStone",
  "copperPlate",
  "copperPiece",
  "foldedCloth",
  "soldFish",
  "scroll",
  "workedStone",
  "grindstone",
];
// How far the hand stays open around something thicker than a handle. 0 is a closed fist.
const AROUND = { handStone: 0.42, emptyPalm: 0.42 };
// How far from its middle something can be taken hold of, if it is long, or is held at its end.
const GRIP_LONG = { longPole: 0.8, beater: 0.05 };
const ACROSS = { x: 1, y: 0, z: 0 };
const RELAXED = 0.35; // how far a hand that hangs is open
let gripShare = 0; // from 0, too far away to hold on, to 1
let gripOpen = 0;
let gripThumb = 1; // on which side the thumb is, as in poses.js

// The way the thing lies that the hand holds, or null.
function gripOf(pose, hand, side) {
  let nearest = 0.07;
  let found = null;
  for (let i = 0; i < pose.held; i++) {
    const { name, at, direction, thumb } = pose.things[i];
    if (NOT_GRIPPED.includes(name)) {
      continue;
    }
    const way = name === "waterYoke" ? ACROSS : direction;
    const size = Math.hypot(way.x, way.y, way.z);
    const x = hand.x - at.x;
    const y = hand.y - at.y;
    const z = hand.z - at.z;
    const along = (x * way.x + y * way.y + z * way.z) / size;
    const beside = Math.sqrt(Math.max(0, x * x + y * y + z * z - along * along));
    if (Math.abs(along) < (GRIP_LONG[name] ?? 0.2) && beside < nearest) {
      nearest = beside;
      found = way;
      gripOpen = AROUND[name] ?? 0;
      gripThumb = way === ACROSS ? (side ? -1 : 1) : thumb;
      gripShare = 1 - smooth((beside - 0.02) / 0.05);
    }
  }
  return found;
}

function poseArm(pose, side, body, fromRecording) {
  const [shoulder, arm, forearm, hand] = ARMS[side];
  const outwards = side ? 1 : -1;
  const target = pose.hands[side];
  const limb = body.arms[side];
  open[side] = lerp(1, RELAXED, fromRecording);
  if (fromRecording < 1) {
    const toX = target.x * METRES;
    const toY = target.y * METRES;
    const toZ = target.z * METRES;
    // The shoulder goes a little of the way with the hand.
    placeBone(arm, body.joints);
    const raised = clamp((toY - places[arm * 3 + 1]) / 0.5, -0.2, 1) * 0.42;
    const forwards = clamp((toZ - places[arm * 3 + 2]) / 0.55, -0.6, 1) * 0.3;
    leanAndTwist(lean, 0, -outwards * forwards);
    multiply(small, 0, lean, 0, turns, shoulder * 4);
    lean[0] = lean[1] = 0;
    lean[2] = Math.sin((outwards * raised) / 2);
    lean[3] = Math.cos(raised / 2);
    multiply(turns, shoulder * 4, lean, 0, small, 0);
    placeBone(arm, body.joints);

    const grip = gripOf(pose, target, side);
    // Nobody holds their fingers spread, least of all with folded arms.
    const closed = pose.fists
      ? 1
      : Math.max(grip ? gripShare * (1 - gripOpen) : 0, 0.35 + pose.elbowsOut * 0.35);
    open[side] *= 1 - closed * (1 - fromRecording);
    let wristX = toX;
    let wristY = toY;
    let wristZ = toZ;
    // Elbows point down and back, and out to the side once the hand is above the shoulder.
    const high = smooth((toY - places[arm * 3 + 1] + 0.15) / 0.45);
    const own = pose.elbows[side];
    const usual = own.x || own.y || own.z ? 0 : 1;
    const folded = pose.elbowsOut;
    const hintX = usual ? outwards * lerp(lerp(0.75, 1.1, high), 1, folded) : own.x;
    const hintY = usual ? lerp(lerp(-0.7, -0.35, high), -0.55, folded) : own.y;
    const hintZ = usual ? lerp(lerp(-0.5, 0.05, high), 0.25, folded) : own.z;
    const reach = () => bendLimb(arm, forearm, limb, wristX, wristY, wristZ, hintX, hintY, hintZ);
    // The wrist goes where the middle of the fist gets to the right place.
    const moveWrist = () => {
      turnVector(v, 0, turns, hand * 4, ...limb.grip);
      wristX = toX - v[0];
      wristY = toY - v[1];
      wristZ = toZ - v[2];
    };
    for (let round = 0; round < 3; round++) {
      reach();
      turns.copyWithin(hand * 4, forearm * 4, forearm * 4 + 4);
      moveWrist();
    }
    if (grip) {
      // The hand is turned once, and then the arm follows it. Going round again would make the elbow jump about.
      turnVector(v, 0, turns, forearm * 4, ...limb.axis);
      const way = gripThumb < 0 ? -1 : 1;
      turnTowards(small, v[0], v[1], v[2], way * grip.x, way * grip.y, way * grip.z);
      multiply(gripped, 0, small, 0, turns, forearm * 4);
      // A wrist bends only so far, so the grip loosens before the hand would have to turn right round.
      const same = Math.abs(dotTurn(gripped, 0, turns, forearm * 4));
      blendTurn(turns, hand * 4, gripped, 0, gripShare * Math.abs(gripThumb) * smooth((same - 0.15) / 0.45));
      moveWrist();
    }
    reach();
  }
  for (const bone of [arm, forearm, hand]) {
    if (fromRecording === 1) {
      turns.set(recorded.subarray(bone * 4, bone * 4 + 4), bone * 4);
    } else if (fromRecording > 0) {
      blendTurn(turns, bone * 4, recorded, bone * 4, fromRecording);
    }
  }
}

const FULL_TURN = Math.PI * 2;
// Somebody who stands still sways slowly. The clock of a pose runs about three times as fast as a real one.
const SWAY = 0.3;

function blendAll(share) {
  for (let bone = 0; bone < BONE_COUNT; bone++) {
    blendTurn(recorded, bone * 4, other, bone * 4, share);
  }
  for (let i = 0; i < 3; i++) {
    hips[i] = lerp(hips[i], otherHips[i], share);
  }
}

function smooth(amount) {
  const share = clamp(amount, 0, 1);
  return share * share * (3 - 2 * share);
}

function readRecordings(pose, body) {
  const seconds = pose.time * SWAY;
  playRecording("stand", seconds / recordings.stand.lasts, recorded, hips);
  // Every now and then they shift to another way of standing.
  const shifted = smooth(Math.sin(seconds * 0.4) * 2 + 0.5);
  if (shifted > 0) {
    playRecording("stand2", seconds / recordings.stand2.lasts, other, otherHips);
    blendAll(shifted);
  }
  const { amount, phase, running } = pose.walk;
  if (amount > 0) {
    playRecording(running ? "run" : "walk", phase / FULL_TURN - 0.25, other, otherHips);
    blendAll(amount);
  }
  const size = body.hipsHeight / measure("man").hipsHeight;
  for (let i = 0; i < 3; i++) {
    hips[i] *= size;
  }
}

/** Where something lies in the palm of the body that was posed last: `out` is how far it is from the middle of the fist. */
export function inPalm(at, side, bodyName, out) {
  const { grip, palm } = measure(bodyName).arms[side];
  const hand = ARMS[side][3];
  turnVector(v, 0, turns, hand * 4, ...grip.map((one, i) => one + palm[i] * out * METRES));
  return at.set(...v.map((one, i) => (places[hand * 3 + i] + one) * BODY_SCALE));
}

/** Fills `turns`, `places` and `open` for one person. */
export function poseBody(pose, bodyName) {
  const body = measure(bodyName);
  const { fromRecording } = pose;
  readRecordings(pose, body);

  const bend = pose.bend - pose.usualBend;
  const twist = pose.twist - pose.usualTwist;
  const { side: aside, hipTurn, look } = pose;
  for (const part of BACK) {
    const hipsShare = part.bone === B.hips && pose.seated ? 0.6 : 1;
    tilt(
      part.bone,
      bend * part.lean * hipsShare + pose.nod * part.nod,
      twist * part.twist + hipTurn * part.hipTurn + look * part.look,
      aside * part.lean,
    );
  }
  for (const shoulder of [B.leftShoulder, B.rightShoulder]) {
    const turned = twist * TWIST_SHARE.chest + hipTurn * HIP_TURN_SHARE.chest;
    tilt(shoulder, bend * LEAN_SHARE.chest, turned, aside * LEAN_SHARE.chest);
  }

  const legs = fromRecording.legs;
  const { hip } = pose;
  let hipY = body.ankle + ((hip.y - POSE_ANKLE) * body.leg) / POSE_LEG;
  if (!pose.seated) {
    // No higher than the legs can reach.
    for (let side = 0; side < 2; side++) {
      const foot = pose.feet[side];
      const thighX = body.joints[LEGS[side][0]][0];
      const aside = Math.hypot(foot.x * METRES - hip.x * METRES - thighX, (foot.z - hip.z) * METRES);
      const most = Math.sqrt(Math.max(0.01, (body.leg * 0.985) ** 2 - aside * aside));
      hipY = Math.min(hipY, body.ankle + (foot.y - POSE_ANKLE) * METRES + most);
    }
  }
  places[0] = lerp(hip.x * METRES, hips[0] + hip.x * METRES, legs);
  places[1] = lerp(hipY, hips[1] + (hip.y - STANDING_HIP) * METRES * (1 - pose.walk.amount), legs);
  places[2] = lerp(hip.z * METRES, hips[2] + hip.z * METRES, legs);

  for (const bone of [B.spine, B.chest, B.neck, B.head, B.leftShoulder, B.rightShoulder]) {
    placeBone(bone, body.joints);
  }
  for (let side = 0; side < 2; side++) {
    const [thigh, shin, foot] = LEGS[side];
    placeBone(thigh, body.joints);
    poseLeg(pose, side, body, legs);
    placeBone(shin, body.joints);
    placeBone(foot, body.joints);
    // Arms that hang go only part of the way when the back bends.
    const [, arm, forearm, hand] = ARMS[side];
    if (fromRecording.arms[side] > 0) {
      leanAndTwist(lean, bend * 0.45, twist);
      for (const bone of [arm, forearm, hand]) {
        multiply(small, 0, lean, 0, recorded, bone * 4);
        recorded.set(small, bone * 4);
      }
    }
    poseArm(pose, side, body, fromRecording.arms[side]);
    placeBone(arm, body.joints);
    placeBone(forearm, body.joints);
    placeBone(hand, body.joints);
  }
  return body.joints;
}
