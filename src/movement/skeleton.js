// Draws one person from a pose (src/movement/poses.js), with whatever they hold.
// Near the camera they are whole bodies, as detailed as their size on the screen asks for. From high up, and when
// there are more people than a phone can draw that way, the rest are small plain figures.
// Nobody is left out, so nobody disappears when the player zooms out.
import { Color, Frustum, Matrix4, Sphere, Vector3 } from "three";
import { addBody, bodyNameOf, finishBodies, MOST_BODIES, startBodies } from "../art/people-bodies.js";
import { farPeople, farWomen, MOST_FAR_PEOPLE, MOST_TOOLS, tools } from "../art/people-models.js";
import { camera, renderer, world } from "../art/stage.js";
import { clamp } from "../lib/maths.js";
import { BODY_SCALE, open, places, poseBody, turns } from "./body-poses.js";
import { view } from "./camera.js";

const counts = {};
let peopleAsked = 0; // everybody, also those outside the view
let peopleDrawn = 0;
let farDrawn = 0;
let farWomenDrawn = 0;
let mostInFull = MOST_BODIES;
let farSize = 1;

// Between these heights fewer and fewer people are drawn joint by joint, a few at a time.
const CLOSE = 40;
const HIGH_UP = 78;
// From higher still, people are drawn larger than they are, so that they can still be made out.
const GROW_UNTIL = 190;
const LARGEST = 1.6;

// How tall somebody is on the screen, in dots, above which they get more detail.
const DOTS_FOR_DETAIL = [170, 65];

const across = new Vector3();
const along = new Vector3();
const front = new Vector3();
const sized = new Vector3();
const place = new Matrix4();
const result = new Matrix4();
const toMetres = new Matrix4().makeScale(BODY_SCALE, BODY_SCALE, BODY_SCALE);
const seen = new Frustum();
const seenFrom = new Matrix4();
const around = new Sphere(new Vector3(), 1.6); // wide enough for a long shadow
let dotsAtOne = 1;

export function startPeople() {
  peopleAsked = 0;
  peopleDrawn = 0;
  farDrawn = 0;
  farWomenDrawn = 0;
  startBodies();
  camera.updateMatrixWorld();
  seenFrom.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  seen.setFromProjectionMatrix(seenFrom);
  dotsAtOne = renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  mostInFull = Math.round(MOST_BODIES * clamp((HIGH_UP - view.d) / (HIGH_UP - CLOSE), 0, 1));
  farSize = 1 + (LARGEST - 1) * clamp((view.d - HIGH_UP) / (GROW_UNTIL - HIGH_UP), 0, 1);
  for (const name in tools) {
    counts[name] = 0;
  }
}

export const roomForMore = () => peopleDrawn < mostInFull || farDrawn < MOST_FAR_PEOPLE;

export function finishPeople() {
  farPeople.count = farDrawn;
  farPeople.instanceMatrix.needsUpdate = true;
  farWomen.count = farWomenDrawn;
  farWomen.instanceMatrix.needsUpdate = true;
  for (const name in tools) {
    tools[name].count = counts[name];
    tools[name].instanceMatrix.needsUpdate = true;
  }
  finishBodies();
}

// People of other lands. Their skin is drawn in this shade of the usual colour.
const SKIN = new Color("#9c5530");
const USUAL = new Color(1, 1, 1);
let shade = USUAL;
export function withSkin(colour, draw) {
  shade = colour;
  draw();
  shade = USUAL;
}

function putTool(name, person, matrix) {
  tools[name].setMatrixAt(counts[name]++, result.multiplyMatrices(person, matrix));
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

export function drawThing(person, { name, at, direction, size = 1 }) {
  if (counts[name] < MOST_TOOLS) {
    putTool(name, person, pointAlong(at, direction, 1).scale(sized.setScalar(size)));
  }
}

function drawFromFar(person, { bend: lean, seated, hip }, headSize, body) {
  const woman = body === "woman";
  if ((woman ? farWomenDrawn : farDrawn) === MOST_FAR_PEOPLE) {
    return;
  }
  const size = farSize * (headSize > 1 ? 1.05 : 1);
  place.makeRotationX(lean * 0.7);
  place.multiply(result.makeScale(size, size * (seated ? 0.62 : clamp(hip.y / 0.35, 0.7, 1)), size));
  result.multiplyMatrices(person, place);
  if (woman) {
    farWomen.setMatrixAt(farWomenDrawn++, result);
  } else {
    farPeople.setMatrixAt(farDrawn++, result);
  }
}

const tone = new Color();

function detailFor(person) {
  around.center.setFromMatrixPosition(person).applyMatrix4(world.matrixWorld);
  if (!seen.intersectsSphere(around)) {
    return -1;
  }
  const height = person.getMaxScaleOnAxis() * 0.75;
  const dots = (height * dotsAtOne) / Math.max(0.5, around.center.distanceTo(camera.position));
  const level = DOTS_FOR_DETAIL.findIndex((least) => dots > least);
  return level < 0 ? DOTS_FOR_DETAIL.length : level;
}

export function drawPerson(person, pose, hair, headSize = 1) {
  const number = peopleAsked++;
  const level = detailFor(person);
  if (level < 0) {
    return;
  }
  const child = headSize > 1;
  const body = child ? "child" : bodyNameOf(hair || "shaven");
  if (peopleDrawn >= mostInFull) {
    drawFromFar(person, pose, headSize, body);
    return;
  }
  peopleDrawn++;
  // No two people have quite the same skin or linen.
  const unlike = (number * 0.618) % 1;
  tone
    .copy(SKIN)
    .multiply(shade)
    .multiplyScalar(0.85 + 0.4 * unlike);
  const joints = poseBody(pose, body);
  addBody(
    child ? "sidelock" : hair || "shaven",
    level,
    place.multiplyMatrices(person, toMetres),
    turns,
    places,
    joints,
    open[1],
    open[0],
    tone,
    0.86 + 0.14 * ((number * 0.37) % 1),
    unlike,
  );
  for (let i = 0; i < pose.held; i++) {
    drawThing(person, pose.things[i]);
  }
}
