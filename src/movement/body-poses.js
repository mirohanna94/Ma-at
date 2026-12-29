// Turns a pose (src/movement/poses.js) into the turn and place of every bone of a body.
// Standing, walking and hanging arms come from recordings of real people. Hands and feet that have something to do
// go where the pose puts them, and the back, shoulders, elbows and knees follow.
import { bodies, BONE_COUNT } from "../art/people-bodies.js";
import { clamp, lerp } from "../lib/maths.js";
import {
  blendTurn,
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
const BACK = ["hips", "spine", "chest", "neck", "head"].map((name) => ({
  bone: B[name],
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
      return {
        upper: long(upper),
        lower: long(lower),
        upperRest: restFrame(upper, bends),
        lowerRest: restFrame(lower, bends),
        grip: away(grip[`at${letter}`], joints[hand]),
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

function tilt(bone, bend, twist) {
  leanAndTwist(lean, bend, twist);
  multiply(turns, bone * 4, lean, 0, recorded, bone * 4);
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
  const wide = Math.hypot(sideX, sideY, sideZ) || 1;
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
  "fruitBasket",
  "breadBasket",
  "carriedJar",
  "sheaf",
  "carriedStone",
  "plank",
  "seedBag",
  "copperPlate",
  "scroll",
  "workedStone",
  "grindstone",
];
const ACROSS = { x: 1, y: 0, z: 0 };
let gripShare = 0; // from 0, too far away to hold on, to 1

function gripOf(pose, hand) {
  for (let i = 0; i < pose.held; i++) {
    const { name, at, direction } = pose.things[i];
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
    if (Math.abs(along) < 0.2 && beside < 0.07) {
      gripShare = 1 - smooth((beside - 0.02) / 0.05);
      return way;
    }
  }
  return null;
}

function poseArm(pose, side, body, fromRecording) {
  const [shoulder, arm, forearm, hand] = ARMS[side];
  const outwards = side ? 1 : -1;
  const target = pose.hands[side];
  const limb = body.arms[side];
  open[side] = lerp(1, 0.6, fromRecording);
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

    const grip = gripOf(pose, target);
    const closed = pose.fists ? 1 : grip ? gripShare : 0;
    open[side] *= 1 - closed * (1 - fromRecording);
    let wristX = toX;
    let wristY = toY;
    let wristZ = toZ;
    for (let round = 0; round < 3; round++) {
      bendLimb(arm, forearm, limb, wristX, wristY, wristZ, outwards * 0.75, -0.7, -0.5);
      turns.copyWithin(hand * 4, forearm * 4, forearm * 4 + 4);
      if (grip) {
        turnVector(v, 0, turns, forearm * 4, ...limb.axis);
        const same = v[0] * grip.x + v[1] * grip.y + v[2] * grip.z < 0 ? -1 : 1;
        turnTowards(small, v[0], v[1], v[2], grip.x * same, grip.y * same, grip.z * same);
        multiply(gripped, 0, small, 0, turns, forearm * 4);
        blendTurn(turns, hand * 4, gripped, 0, gripShare);
      }
      turnVector(v, 0, turns, hand * 4, ...limb.grip);
      wristX = toX - v[0];
      wristY = toY - v[1];
      wristZ = toZ - v[2];
    }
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

/** Fills `turns`, `places` and `open` for one person. */
export function poseBody(pose, bodyName) {
  const body = measure(bodyName);
  const { fromRecording } = pose;
  readRecordings(pose, body);

  const bend = pose.bend - pose.usualBend;
  const twist = pose.twist - pose.usualTwist;
  for (const part of BACK) {
    const hipsShare = part.bone === B.hips && pose.seated ? 0.6 : 1;
    tilt(part.bone, bend * part.lean * hipsShare + pose.nod * part.nod, twist * part.twist);
  }
  tilt(B.leftShoulder, bend * LEAN_SHARE.chest, twist * TWIST_SHARE.chest);
  tilt(B.rightShoulder, bend * LEAN_SHARE.chest, twist * TWIST_SHARE.chest);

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

/** Moves a tool into the hand of somebody whose arm swings as in a recording. */
export function putInHand(pose, thing, bodyName) {
  const side = thing.inHand;
  const share = pose.fromRecording.arms[side];
  if (share === 0) {
    return;
  }
  const { arms } = measure(bodyName);
  const hand = ARMS[side][3];
  turnVector(v, 0, turns, hand * 4, ...arms[side].grip);
  thing.at.x = lerp(thing.at.x, (places[hand * 3] + v[0]) * BODY_SCALE, share);
  thing.at.y = lerp(thing.at.y, (places[hand * 3 + 1] + v[1]) * BODY_SCALE, share);
  thing.at.z = lerp(thing.at.z, (places[hand * 3 + 2] + v[2]) * BODY_SCALE, share);
  turnVector(v, 0, turns, hand * 4, ...arms[side].axis);
  thing.direction.set(
    lerp(thing.direction.x, v[0], share),
    lerp(thing.direction.y, v[1], share),
    lerp(thing.direction.z, v[2], share),
  );
}
