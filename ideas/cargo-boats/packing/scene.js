// The quay at Memphis with the cedar boat beside it, the people, the light and the camera.
//
// Everything stands in `place`, where x goes from the quay to the river and z from the bow to the stern. The water of the game
// runs along the world's x, so `place` is turned a quarter to lie along it.
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  BufferAttribute,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { palmShape } from "../../../src/art/palm-model.js";
import { buildPeople } from "../../../src/art/people-models.js";
import { world } from "../../../src/art/stage.js";
import { waterClock, waterMaterial } from "../../../src/art/water-look.js";
import { view } from "../../../src/movement/camera.js";
import { jobPose, walkPose } from "../../../src/movement/poses.js";
import { drawPerson, finishPeople, startPeople } from "../../../src/movement/skeleton.js";
import {
  boatShape,
  gangway,
  jars,
  makeBoat,
  makeQuay,
  mastAshore,
  mooringPost,
  mooringRope,
  mudHouse,
  QUAY,
  raisedMast,
  WATER,
} from "./models.js";
import { now } from "./rules.js";

export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TURNED = 4.2; // how much bigger the palms are drawn than in the game
export const PERSON = 2.7;
const HAIR = ["shortHair", "bobbedHair", null, "headcloth"];
const hairOf = (number) => HAIR[number % HAIR.length];

export let renderer;
export const place = new Group();
const scene = new Scene();
export const camera = new PerspectiveCamera(26, 1, 1, 220);
let water;
let moorings;
let ashore;

export const boat = { all: null, mast: null, x: 0, at: new Matrix4() };

// A plain sky and warm ground, only to be seen in the gold and the copper.
function surroundings() {
  const around = new Scene();
  const side = (width, height, colour, x, y, z) => {
    const wall = new Mesh(new BoxGeometry(width, height, width), new MeshBasicMaterial({ color: colour }));
    wall.position.set(x, y, z);
    around.add(wall);
  };
  around.background = new Color("#8f9fa3");
  side(60, 2, new Color("#9a7748"), 0, -9, 0);
  side(5, 5, new Color("#ffe2a8").multiplyScalar(9), -9, 13, 6);
  side(3, 6, new Color("#4a3320"), 10, 0, -8);
  side(4, 7, new Color("#3b2a1c"), -12, 0, -7);
  const maker = new PMREMGenerator(renderer);
  const picture = maker.fromScene(around, 0.03).texture;
  maker.dispose();
  return picture;
}

function buildWater() {
  const size = 1.7;
  const [long, wide] = [220 / size, 90 / size];
  const shape = new PlaneGeometry(long, wide, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -wide / 2);
  const { position } = shape.attributes;
  const shore = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    shore.set([0, -position.getZ(i), 0], i * 3);
  }
  shape.setAttribute("shore", new BufferAttribute(shore, 3));
  water = new Mesh(
    shape,
    waterMaterial({ shores: true, shallows: 0.9, foam: 0.05, flow: 0.16, light: 0.12 }),
  );
  water.scale.setScalar(size);
  water.position.y = WATER;
  water.receiveShadow = true;
  scene.add(water);
  // The dark bed, which shows only when somebody has to look for a boat down there.
  const bed = new Mesh(
    new PlaneGeometry(220, 90).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: "#12383a" }),
  );
  bed.position.set(0, WATER - 4.5, -35);
  scene.add(bed);
}

const PALMS = [
  [-15.5, -13, 1.15, 0.1, 1, 1],
  [-17.5, -10.8, 0.9, -0.08, 2, 0.9],
  [-16, 12.5, 1.1, 0.16, 3, 1.05],
  [-18.5, 15, 0.86, -0.1, 4, 0.9],
  [-21, 3, 1.2, 0.12, 5, 1],
];

export function buildScene(canvas) {
  renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: location.search === "?hold",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.74;
  scene.background = new Color("#d9c08f");
  scene.environment = surroundings();
  scene.add(place);
  place.rotation.y = Math.PI / 2;
  place.updateMatrixWorld();

  const sky = new HemisphereLight("#cfe0ea", "#a57a48", 0.85);
  const sun = new DirectionalLight("#ffe0ac", 3.1);
  sun.position.set(-11, 19, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 1, far: 70 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.target.position.set(-3, 0, 0);
  place.add(sky, sun, sun.target);

  buildWater();
  place.add(makeQuay(120));
  place.add(
    jars([
      [-6.6, -7.6, 1.05],
      [-7.3, -7, 1],
      [-6.4, -6.7, 0.95],
      [-7.4, -8.1, 1],
      [-5, 9.2, 1],
      [-5.8, 9.6, 1.05],
      [-5.2, 10.3, 0.9],
    ]),
  );
  ashore = mastAshore(-8.4, -4.4, 7.2);
  place.add(ashore);
  place.add(
    mudHouse(-19.5, -4.5, 7, 8.5, 4.2),
    mudHouse(-18.5, 7.2, 5.5, 6, 3.4),
    mudHouse(-21, -17, 8, 9, 5),
  );
  const leaf = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: 2 });
  for (const [x, z, height, lean, seed, size] of PALMS) {
    const palm = new Mesh(palmShape(height, lean, seed), leaf);
    palm.position.set(x, QUAY, z);
    palm.scale.setScalar(TURNED * size);
    palm.rotation.y = seed;
    palm.castShadow = palm.receiveShadow = true;
    place.add(palm);
  }
  buildPeople();
  world.scale.setScalar(1);
  place.add(world);
  view.d = 10;
}

// Puts the boat of this size at the quay.
export function moorBoat() {
  if (boat.all) {
    place.remove(boat.all, moorings);
  }
  const shape = boatShape(now.size);
  boat.x = shape.beam + 0.42;
  boat.all = makeBoat(now.size);
  boat.mast = raisedMast(now.size);
  boat.mast.visible = false;
  boat.all.add(boat.mast);
  moorings = new Group();
  const fore = shape.bow * 0.66;
  const aft = shape.stern * 0.72;
  const side = (z) => boat.x - shape.beam * (1 - (z < 0 ? z / shape.bow : z / shape.stern) ** 2.7);
  const postFore = shape.bow * 0.93;
  const postAft = shape.stern * 0.96;
  moorings.add(mooringPost(-0.75, postFore), mooringPost(-0.75, postAft));
  moorings.add(mooringRope([-0.6, QUAY + 0.4, postFore], [side(fore), 0.6, fore]));
  moorings.add(mooringRope([-0.6, QUAY + 0.4, postAft], [side(aft), 0.6, aft]));
  moorings.add(gangway(-1.25, side(shape.bow * 0.42) + 0.45, shape.bow * 0.42));
  place.add(boat.all, moorings);
  moveBoat({});
}

export const cast = (off) => {
  moorings.visible = !off;
  ashore.visible = !off;
  boat.mast.visible = off;
};

const rest = new Matrix4();
export function moveBoat({ x = 0, y = 0, z = 0, roll = 0, pitch = 0 }) {
  boat.all.position.set(boat.x + x, y, z);
  boat.all.rotation.set(pitch, 0, roll);
  boat.all.updateMatrix();
  // From where a thing stands while she's moored to where she has carried it.
  boat.at.copy(boat.all.matrix).multiply(rest.makeTranslation(-boat.x, 0, 0));
}

export const clearWater = (much) => (water.material.opacity = 0.94 - much * 0.55);

// ---- The people ----

// x, z, which way they face, what they do, and a number that decides on their hair.
const AT_WORK = [
  [-2.5, -8.9, 0.9, "write", 3],
  [-3.9, -9.7, 0.7, "watch", 1],
  [-6.3, 3.6, 0.7, "talk", 5],
  [-6.1, 4.8, 2.4, "talk", 8],
  [-6, -3.9, 1.5, "watch", 4],
  [-13.6, 9.5, 0.4, "talk", 12],
  [-13.1, 10.6, 3.4, "talk", 9],
];
// People who walk up and down behind the goods.
const WALKERS = [
  [-12.6, -14, 12, 0.55, null, 4],
  [-13.3, 10, -16, 0.5, "basket", 6],
  [-12, -9, 18, 0.42, "basket", 11],
];
const stand = new Matrix4();
const turned = new Matrix4();
const where = new Vector3();
export const personAt = (matrix, pose, number) => drawPerson(matrix, pose, hairOf(number));
export function person(x, y, z, turn, pose, number) {
  stand.makeRotationY(turn).scale(where.setScalar(PERSON * (0.96 + ((number * 7) % 5) * 0.02)));
  stand.setPosition(x, y, z);
  drawPerson(stand, pose, hairOf(number));
}
function drawPeople(time, others) {
  startPeople();
  for (const [x, z, turn, job, number] of AT_WORK) {
    person(x, QUAY, z, turn, jobPose(job, time + number), number);
  }
  for (const [x, from, to, speed, tool, number] of WALKERS) {
    const long = Math.abs(to - from);
    const gone = (time * speed + number * 5) % (long * 2);
    const back = gone > long;
    const z = from + Math.sign(to - from) * (back ? long * 2 - gone : gone);
    const north = to < from !== back;
    person(x, QUAY, z, north ? Math.PI : 0, walkPose((gone / PERSON) * 7, 1, tool, time), number);
  }
  // Two men with steering oars and one at the bow go with her.
  if (boat.mast.visible) {
    const { stern, bow } = boatShape(now.size);
    for (const [x, z, turn, number] of [
      [-0.75, stern - 1.6, Math.PI, 2],
      [0.75, stern - 1.6, Math.PI, 7],
      [0, bow + 2.3, Math.PI, 13],
    ]) {
      if (boat.all.position.y > -0.7) {
        turned
          .makeRotationY(turn)
          .scale(where.setScalar(PERSON))
          .setPosition(boat.x + x, 0.12, z);
        turned.premultiply(boat.at);
        drawPerson(turned, jobPose("watch", time + number), hairOf(number));
      }
    }
  }
  others();
  finishPeople();
}

// ---- The camera ----

const looking = { way: new Vector3(), target: new Vector3(), far: 40, up: new Vector3(0, 1, 0) };
const follow = new Vector3();
export const upright = () => innerWidth / innerHeight < 0.95;

// Finds the place from which everything that matters just fits into the free part of the screen.
export function frame({ top, bottom, right: taken = 0 }) {
  const [width, height] = [innerWidth, innerHeight];
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  const { beam, bow, stern } = boatShape(now.size);
  const right = boat.x + beam + (upright() ? 0.25 : 0.6);
  const left = upright() ? -4.75 : -7.6;
  const points = [bow - 0.6, stern + 0.9].flatMap((z) => [
    [left, QUAY, z * (upright() ? 1 : 0.82)],
    [right, 0, z],
    [boat.x, 1.6, z],
  ]);
  const tilt = upright() ? 1.13 : 0.86;
  looking.way.set(upright() ? 0 : Math.cos(tilt), Math.sin(tilt), upright() ? Math.cos(tilt) : 0);
  looking.target.set((left + right) / 2, 0, 0);
  looking.far = 40;
  near = 1;
  const point = new Vector3();
  const free = { left: 6, right: width - 6 - taken, top, bottom: height - bottom };
  const across = new Vector3();
  const upward = new Vector3();
  for (let round = 0; round < 14; round++) {
    aim(follow.set(0, 0, 0));
    const box = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 };
    for (const [x, y, z] of points) {
      place.localToWorld(point.set(x, y, z)).project(camera);
      const [px, py] = [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height];
      box.left = Math.min(box.left, px);
      box.right = Math.max(box.right, px);
      box.top = Math.min(box.top, py);
      box.bottom = Math.max(box.bottom, py);
    }
    const grow = Math.max(
      (box.right - box.left) / (free.right - free.left),
      (box.bottom - box.top) / (free.bottom - free.top),
    );
    const each = (2 * looking.far * Math.tan((camera.fov * Math.PI) / 360)) / height;
    camera.matrixWorld.extractBasis(across, upward, point);
    across.transformDirection(turned.copy(place.matrixWorld).invert());
    upward.transformDirection(turned);
    looking.target.addScaledVector(across, ((box.left + box.right - free.left - free.right) / 2) * each);
    looking.target.addScaledVector(upward, (-(box.top + box.bottom - free.top - free.bottom) / 2) * each);
    looking.far *= grow;
  }
  aim(follow);
}
const eye = new Vector3();
let near = 1;
function aim(aside) {
  const target = eye.copy(looking.target).add(aside).clone();
  eye.copy(target).addScaledVector(looking.way, looking.far * near);
  camera.position.copy(place.localToWorld(eye));
  camera.lookAt(place.localToWorld(target));
  camera.updateMatrixWorld();
}
export function followBoat(x, z, closer = 0) {
  near = 1 - closer;
  aim(follow.set(x, 0, z));
}

// ---- Between the screen and the place ----

const caster = new Raycaster();
const spot = new Vector2();
function castFrom(x, y) {
  spot.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
  caster.setFromCamera(spot, camera);
}
export function thingAt(x, y, things) {
  castFrom(x, y);
  return caster.intersectObjects(things, false)[0]?.object;
}
// Where a line from the eye through this point of the screen comes down to a height.
export function pointAt(x, y, height) {
  castFrom(x, y);
  const { origin, direction } = caster.ray;
  const found = origin.clone().addScaledVector(direction, (height - origin.y) / direction.y);
  return place.worldToLocal(found);
}
const shown = new Vector3();
export function onScreen(x, y, z) {
  place.localToWorld(shown.set(x, y, z)).project(camera);
  return [((shown.x + 1) / 2) * innerWidth, ((1 - shown.y) / 2) * innerHeight];
}

export function drawScene(time, others) {
  waterClock.value = time;
  drawPeople(calm ? 0.6 : time, others);
  renderer.render(scene, camera);
}
