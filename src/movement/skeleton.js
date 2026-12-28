// Draws one person from a pose: where the hips, hands and feet are. Elbows and knees follow from that.
import { Matrix4, Vector3 } from "three";
import { BONES, MOST_PEOPLE, parts, tools } from "../art/people-models.js";

const counts = {};
let peopleDrawn = 0;

const across = new Vector3();
const along = new Vector3();
const front = new Vector3();
const reach = new Vector3();
const side = new Vector3();
const joint = new Vector3();
const start = new Vector3();
const end = new Vector3();
const hint = new Vector3();
const spine = new Matrix4();
const headTurn = new Matrix4();
const place = new Matrix4();
const result = new Matrix4();

export function startPeople() {
  peopleDrawn = 0;
  for (const name in parts) {
    counts[name] = 0;
  }
  for (const name in tools) {
    counts[name] = 0;
  }
}

export function roomForMore(most = MOST_PEOPLE) {
  return peopleDrawn < most;
}

export function finishPeople() {
  for (const group of [parts, tools]) {
    for (const name in group) {
      group[name].count = counts[name];
      group[name].instanceMatrix.needsUpdate = true;
    }
  }
}

function put(group, name, person, matrix) {
  group[name].setMatrixAt(counts[name]++, result.multiplyMatrices(person, matrix));
}

// A matrix at `from` whose upright line points along `direction`, keeping `sideways` level.
function pointAlong(from, direction, sideways) {
  along.copy(direction).normalize();
  front.set(sideways, 0, 0).cross(along);
  if (front.lengthSq() < 1e-4) {
    front.set(0, 0, 1);
  }
  front.normalize();
  across.crossVectors(along, front);
  return place.makeBasis(across, along, front).setPosition(from);
}

// Finds the elbow or knee between two ends, bending towards `hint`. Pulls `to` closer if it is out of reach.
function bend(from, to, first, second) {
  reach.subVectors(to, from);
  const distance = Math.min(
    Math.max(reach.length(), Math.abs(first - second) + 0.01),
    first + second - 0.002,
  );
  reach.normalize();
  to.copy(from).addScaledVector(reach, distance);
  const before = (first * first - second * second + distance * distance) / (2 * distance);
  side.copy(hint).addScaledVector(reach, -hint.dot(reach)).normalize();
  joint
    .copy(from)
    .addScaledVector(reach, before)
    .addScaledVector(side, Math.sqrt(Math.max(0, first * first - before * before)));
}

function drawLimb(person, upper, lower, sideways) {
  bend(start, end, BONES[upper], BONES[lower]);
  reach.subVectors(joint, start);
  put(parts, upper, person, pointAlong(start, reach, sideways));
  if (upper === "thigh") {
    put(parts, "lap", person, place);
  }
  reach.subVectors(end, joint);
  put(parts, lower, person, pointAlong(joint, reach, sideways));
}

export function drawThing(person, { name, at, direction }) {
  put(tools, name, person, pointAlong(at, direction, 1));
}

export function drawPerson(person, pose, hair, headSize = 1) {
  if (!roomForMore()) {
    return;
  }
  peopleDrawn++;
  const { hip } = pose;

  spine.makeRotationX(pose.bend);
  if (pose.twist) {
    spine.multiply(place.makeRotationY(pose.twist));
  }
  spine.setPosition(hip);
  put(parts, "torso", person, spine);
  headTurn.makeRotationX(pose.nod).setPosition(0, BONES.neckHeight, 0).premultiply(spine);
  if (headSize !== 1) {
    headTurn.multiply(result.makeScale(headSize, headSize, headSize));
  }
  put(parts, "head", person, headTurn);
  if (hair) {
    put(parts, hair, person, headTurn);
  }

  place.makeRotationX(pose.seated ? pose.bend * 0.5 : pose.bend * 0.25);
  if (!pose.seated) {
    const stride = Math.abs(pose.feet[0].z - pose.feet[1].z);
    place.multiply(result.makeScale(1, 1, 1 + stride * 1.3));
  }
  put(parts, pose.seated ? "seat" : "kilt", person, place.setPosition(hip));

  for (let i = 0; i < 2; i++) {
    const left = i ? 1 : -1;
    start.set(hip.x + left * BONES.hipWidth, hip.y, hip.z);
    end.copy(pose.feet[i]);
    hint.copy(pose.knees[i]);
    drawLimb(person, "thigh", "shin", -1);

    start.set(left * BONES.shoulderWidth, BONES.shoulderHeight, 0).applyMatrix4(spine);
    end.copy(pose.hands[i]);
    hint.set(left * 0.7, -0.6, -0.6);
    drawLimb(person, "upperArm", "forearm", 1);
  }

  for (let i = 0; i < pose.held; i++) {
    drawThing(person, pose.things[i]);
  }
}
