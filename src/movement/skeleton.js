// Draws one person from a pose: where the hips, hands and feet are. Elbows and knees follow from that.
// From high up, and when there are more people than a phone can draw joint by joint, the rest are small whole figures.
// Nobody is left out, so nobody disappears when the player zooms out.
import { Color, Matrix4, Vector3 } from "three";
import { BONES, farPeople, MOST_FAR_PEOPLE, MOST_PEOPLE, parts, tools } from "../art/people-models.js";
import { clamp } from "../lib/maths.js";
import { view } from "./camera.js";

const counts = {};
let peopleDrawn = 0;
let farDrawn = 0;
let mostInFull = MOST_PEOPLE;
let farSize = 1;

// Between these heights fewer and fewer people are drawn joint by joint, a few at a time.
const CLOSE = 40;
const HIGH_UP = 78;
// From higher still, people are drawn larger than they are, so that they can still be made out.
const GROW_UNTIL = 190;
const LARGEST = 1.6;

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
  farDrawn = 0;
  mostInFull = Math.round(MOST_PEOPLE * clamp((HIGH_UP - view.d) / (HIGH_UP - CLOSE), 0, 1));
  farSize = 1 + (LARGEST - 1) * clamp((view.d - HIGH_UP) / (GROW_UNTIL - HIGH_UP), 0, 1);
  for (const name in parts) {
    counts[name] = 0;
  }
  for (const name in tools) {
    counts[name] = 0;
  }
}

export const roomForMore = () => peopleDrawn < mostInFull || farDrawn < MOST_FAR_PEOPLE;

export function finishPeople() {
  farPeople.count = farDrawn;
  farPeople.instanceMatrix.needsUpdate = true;
  for (const group of [parts, tools]) {
    for (const name in group) {
      group[name].count = counts[name];
      group[name].instanceMatrix.needsUpdate = true;
    }
  }
}

// People of other lands. The parts that show skin are drawn in this shade of the usual colour.
const SKIN_PARTS = ["torso", "head", "upperArm", "forearm", "thigh", "shin"];
const USUAL = new Color(1, 1, 1);
let shade = USUAL;
// What everybody wears who is drawn meanwhile: { skin, head, chest, kilt, shield, far }. Without one they're Egyptians.
let clothes = null;
export function dressedAs(costume, draw) {
  clothes = costume;
  shade = costume.skin;
  draw();
  clothes = null;
  shade = USUAL;
}

function put(group, name, person, matrix) {
  if (group === parts && SKIN_PARTS.includes(name) && (shade !== USUAL || parts[name].instanceColor)) {
    parts[name].setColorAt(counts[name], shade);
    parts[name].instanceColor.needsUpdate = true;
  }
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
  if (upper === "thigh" && !clothes) {
    put(parts, "lap", person, place);
  }
  reach.subVectors(end, joint);
  put(parts, lower, person, pointAlong(joint, reach, sideways));
}

export function drawThing(person, { name, at, direction }) {
  if (counts[name] < MOST_PEOPLE) {
    put(tools, name === "shield" && clothes ? clothes.shield : name, person, pointAlong(at, direction, 1));
  }
}

function drawFromFar(person, { bend: lean, seated, hip }, headSize) {
  if (farDrawn === MOST_FAR_PEOPLE) {
    return;
  }
  const size = farSize * (headSize > 1 ? 1.05 : 1);
  place.makeRotationX(lean * 0.7);
  place.multiply(result.makeScale(size, size * (seated ? 0.62 : clamp(hip.y / 0.35, 0.7, 1)), size));
  if (clothes || farPeople.instanceColor) {
    farPeople.setColorAt(farDrawn, clothes?.far ?? USUAL);
    farPeople.instanceColor.needsUpdate = true;
  }
  farPeople.setMatrixAt(farDrawn++, result.multiplyMatrices(person, place));
}

// While a city is being taken, `whereTo` sends everybody away from it: it gives where somebody is and how they move, or
// null for somebody who stays as they are, or false for somebody who is far away by now. See runaways.js.
let whereTo = null;
export const sendAway = (find) => (whereTo = find);

export function drawPerson(person, pose, hair, headSize = 1) {
  const sent = whereTo?.(person);
  if (sent === false) {
    return;
  }
  if (sent) {
    ({ person, pose } = sent);
  }
  if (peopleDrawn >= mostInFull) {
    drawFromFar(person, pose, headSize);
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
    put(parts, clothes?.head ?? hair, person, headTurn);
  }
  if (clothes) {
    put(parts, clothes.chest, person, spine);
  }

  place.makeRotationX(pose.seated ? pose.bend * 0.5 : pose.bend * 0.25);
  if (!pose.seated) {
    const stride = Math.abs(pose.feet[0].z - pose.feet[1].z);
    place.multiply(result.makeScale(1, 1, 1 + stride * 1.3));
  }
  put(parts, pose.seated ? "seat" : (clothes?.kilt ?? "kilt"), person, place.setPosition(hip));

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
