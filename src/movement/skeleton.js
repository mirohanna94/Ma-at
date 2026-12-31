// Draws one person from a pose (src/movement/poses.js), with whatever they hold.
// Near the camera they are whole bodies, as detailed as their size on the screen asks for. From high up, and when
// there are more people than a phone can draw that way, the rest are small plain figures.
// Nobody is left out, so nobody disappears when the player zooms out.
import { Color, Frustum, Matrix4, Quaternion, Sphere, Vector3 } from "three";
import { cityCovers, insideAHouse } from "../art/great-city.js";
import { fitScene, goRoundRubble, inOpenCity } from "../art/small-scenes.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { addBody, finishBodies, MOST_BODIES, startBodies } from "../art/people-bodies.js";
import { farPeople, farWomen, MOST_FAR_PEOPLE, MOST_TOOLS, tools } from "../art/people-models.js";
import { camera, renderer, world } from "../art/stage.js";
import { clamp } from "../lib/maths.js";
import { BODY_SCALE, inPalm, open, places, poseBody, turns } from "./body-poses.js";
import { view } from "./camera.js";
import { BONES } from "./bones.js";
import { LOOKS, SKIN } from "./looks.js";

const counts = {};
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
const DOTS_FOR_DETAIL = [230, 105, 50];
// So many whole bodies are kept for people that near, so that nobody right in front of you is a plain figure.
const KEPT_FOR_NEAR = 130;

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
  peopleDrawn = 0;
  farDrawn = 0;
  farWomenDrawn = 0;
  startBodies();
  camera.updateMatrixWorld();
  seenFrom.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  seen.setFromProjectionMatrix(seenFrom);
  dotsAtOne = renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  mostInFull = Math.round(
    (MOST_BODIES - KEPT_FOR_NEAR) * clamp((HIGH_UP - view.d) / (HIGH_UP - CLOSE), 0, 1),
  );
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
  farPeople.instanceColor.needsUpdate = farWomen.instanceColor.needsUpdate = true;
  for (const name in tools) {
    tools[name].count = counts[name];
    tools[name].instanceMatrix.needsUpdate = true;
  }
  finishBodies();
}

// People of other lands. Their skin is drawn in this shade of the usual colour.
const USUAL = new Color(1, 1, 1);
let shade = USUAL;
// What everybody wears who is drawn meanwhile: { skin, head, chest, kilt, shield, far }. Without one they're Egyptians.
let clothes = null;
export function dressedAs(costume, draw) {
  clothes = costume;
  withSkin(costume.skin, draw);
  clothes = null;
}
/** Whoever is drawn meanwhile has this on the head: "blueCrown", or nothing. */
export function crowned(head, draw) {
  clothes = head ? { head } : null;
  draw();
  clothes = null;
}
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

// Out in the country people are drawn as small as the scene they are in, and inside a growing city nobody is bigger than
// those who live there.
const own = new Matrix4();
const scale = new Vector3();
function fitted(person) {
  const at = person.elements;
  const spot = fitScene({ x: at[12], y: at[13], z: at[14], size: 1 });
  goRoundRubble(spot, Math.atan2(at[8], at[10]));
  const size = person.getMaxScaleOnAxis() * spot.size;
  const inCity = cityCovers(spot.x, spot.z, 0.02);
  if (inCity && !inOpenCity() && insideAHouse(spot.x, spot.z)) {
    return null;
  }
  const most = inCity && size > CITIZEN_SIZE * 1.1 ? CITIZEN_SIZE / size : 1;
  const much = spot.size * most;
  return much === 1 && spot.x === at[12] && spot.y === at[13] && spot.z === at[14]
    ? person
    : own.copy(person).scale(scale.setScalar(much)).setPosition(spot.x, spot.y, spot.z);
}

// After dark everybody goes home. `whereAtNight` gives where somebody is by now and how they move, or null for somebody who
// stays as they are, or false for somebody who is in bed. It draws what they left behind by itself. See going-home.js.
let whereAtNight = null;
export const sendHome = (find) => (whereAtNight = find);
/** Those who are up all night are drawn as they are. */
export function awake(draw) {
  const atNight = whereAtNight;
  whereAtNight = null;
  draw();
  whereAtNight = atNight;
}

/** Somebody who works, at the size they have on the land. Everybody who goes home at night is drawn by this. */
export function drawWorker(person, pose, look = LOOKS.plain, headSize = 1) {
  const now = whereAtNight?.(person, pose, drawHeld);
  if (now) {
    ({ person, pose } = now);
  }
  if (now !== false) {
    drawTownsperson(person, pose, look, headSize);
  }
}

export function drawThing(person, thing) {
  const there = fitted(person);
  if (there) {
    drawHeld(there, thing);
  }
}

// What a hand closes around without a tool of its own: the scene draws it, or it is about to be picked up.
const NOT_DRAWN = ["heldElsewhere", "emptyPalm"];
const IN_PALM = 0.006; // how far out of the fist a stone sits
function drawHeld(person, { name: usual, at, direction, size = 1 }) {
  const name = usual === "shield" && clothes ? clothes.shield : usual;
  if (!NOT_DRAWN.includes(name) && counts[name] < MOST_TOOLS) {
    putTool(name, person, pointAlong(at, direction, 1).scale(sized.setScalar(size)));
  }
}

function drawFromFar(person, { bend: lean, seated, hip }, headSize, look) {
  const woman = look.body === "woman";
  if ((woman ? farWomenDrawn : farDrawn) === MOST_FAR_PEOPLE) {
    return;
  }
  const size = farSize * (headSize > 1 ? 1.05 : 1);
  place.makeRotationX(lean * 0.7);
  place.multiply(result.makeScale(size, size * (seated ? 0.62 : clamp(hip.y / 0.35, 0.7, 1)), size));
  result.multiplyMatrices(person, place);
  if (woman) {
    farWomen.setColorAt(farWomenDrawn, look.fromFar);
    farWomen.setMatrixAt(farWomenDrawn++, result);
  } else {
    farPeople.setColorAt(farDrawn, clothes?.far ?? look.fromFar);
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

// While a city is being taken, `whereTo` sends everybody away from it: it gives where somebody is and how they move, or
// null for somebody who stays as they are, or false for somebody who is far away by now. See runaways.js.
let whereTo = null;
export const sendAway = (find) => (whereTo = find);

// What an enemy wears goes over the body: [what, the bone it hangs from, how far above that].
const CHEST_DOWN = -0.05;
const HEAD_DOWN = -0.02;
const boneTurn = new Quaternion();
const boneAt = new Vector3();
const bigger = new Vector3(1 / BODY_SCALE, 1 / BODY_SCALE, 1 / BODY_SCALE);
const lifted = new Matrix4();
function wear(person, name, bone, up) {
  if (counts[name] < MOST_TOOLS) {
    boneTurn.fromArray(turns, bone * 4);
    boneAt.fromArray(places, bone * 3);
    place.multiplyMatrices(person, toMetres);
    place.multiply(result.compose(boneAt, boneTurn, bigger)).multiply(lifted.makeTranslation(0, up, 0));
    tools[name].setMatrixAt(counts[name]++, place);
  }
}

// `look` is one from src/movement/looks.js, or nothing for a plain worker.
export function drawPerson(person, pose, look, headSize) {
  // Whoever is in bed when an enemy comes stays indoors.
  const sent = whereAtNight ? null : whereTo?.(person);
  if (sent) {
    ({ person, pose } = sent);
  }
  const there = sent !== false && fitted(person);
  if (there) {
    drawWorker(there, pose, look, headSize);
  }
}

// Somebody whose size already fits the place.
export function drawTownsperson(person, pose, look = LOOKS.plain, headSize = 1) {
  const level = detailFor(person);
  if (level < 0) {
    return;
  }
  const most = level < DOTS_FOR_DETAIL.length && mostInFull ? mostInFull + KEPT_FOR_NEAR : mostInFull;
  if (peopleDrawn >= most) {
    drawFromFar(person, pose, headSize, look);
    return;
  }
  peopleDrawn++;
  if (shade === USUAL) {
    tone.copy(look.skin);
  } else {
    tone
      .copy(SKIN)
      .multiply(shade)
      .multiplyScalar(0.85 + 0.4 * look.seed);
  }
  const joints = poseBody(pose, look.body);
  addBody(look, level, place.multiplyMatrices(person, toMetres), turns, places, joints, open, tone);
  if (clothes) {
    wear(person, clothes.kilt, BONES.hips, 0);
    wear(person, clothes.chest, BONES.spine, CHEST_DOWN);
    wear(person, clothes.head, BONES.head, HEAD_DOWN);
  }
  for (let i = 0; i < pose.held; i++) {
    const thing = pose.things[i];
    if (thing.palm !== null) {
      inPalm(thing.at, thing.palm, look.body, IN_PALM);
    }
    drawHeld(person, thing);
  }
}
