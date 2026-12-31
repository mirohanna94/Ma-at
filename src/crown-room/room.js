// The room where the crowns are kept: a row of stands along a painted wall, with a lamp on each. From the
// door you see all of it, and you can go up to a crown and turn it round by hand. It has a canvas of its own, which only draws while somebody is in the room.
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Fog,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SphereGeometry,
  SplineCurve,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Raycaster,
  RepeatWrapping,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { byId } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { COLOURS, paletteOf } from "../regalia/store.js";
import { crownModel, SIZES } from "./models.js";

const APART = 2.9; // between two stands
const HALF_WIDTH = 5.6; // of the room
const FLOOR = -2.35; // under their brows
const WALLS_HIGH = 6.4;
const LENS = 30;
const TURNS = 0.16; // radians a second, by itself

let renderer;
let stage;
let camera;
let spot;
let glow;
const lamps = [0, 1, 2, 3].map(() => new PointLight("#ffb264", 0, 15, 1.7)); // for the room as a whole
let bands; // what is painted in the pharaoh's colour
let paintings = [];
let stands = [];
let looking = null; // the stand that somebody has gone up to, or none
let spread; // how far the room goes
const eye = { from: new Vector3(), to: new Vector3(), aside: 0 };
let there = false; // the camera is already where it's going
let tapped = () => {};
let bright = 0;
let wanted = 1;
let frame = 0;
let last = 0;
let held = null;

const wood = new MeshStandardMaterial({ color: "#4a2a17", roughness: 0.55 });
const plaster = new MeshStandardMaterial({ color: "#d8c096", roughness: 0.95 });
const paving = new MeshStandardMaterial({ color: "#8f7450", roughness: 0.8 });
const goldLeaf = new MeshStandardMaterial({ color: "#e2a63c", metalness: 1, roughness: 0.33 });
const clay = new MeshStandardMaterial({ color: "#8a4a2a", roughness: 0.85 });

function add(parent, shape, surface, x, y, z, shadows = true) {
  const mesh = new Mesh(shape, surface);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = shadows;
  parent.add(mesh);
  return mesh;
}

// What the gold mirrors: a dark room with lamps in it, and a doorway to the sky.
function whatGoldSees() {
  const room = new Scene();
  room.background = new Color("#1d1007");
  const shine = (colour, much, wide, high, x, y, z) => {
    const panel = new Mesh(
      new BoxGeometry(wide, high, 0.1),
      new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(much) }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  };
  shine("#ffb765", 16, 1.6, 3, -5, 2, 3);
  shine("#ffc987", 9, 1, 3.6, 5.4, 1, 2);
  shine("#fff0d6", 5, 5, 1.2, 0, 6, 1);
  shine("#9fc0e8", 2.4, 1.4, 3, 2.4, 0.6, 6.5);
  shine("#b06a33", 1.6, 10, 2, 0, -5, 2);
  shine("#c98544", 1.5, 9, 5, 0, 0, -6);
  const maker = new PMREMGenerator(renderer);
  const seen = maker.fromScene(room, 0.025).texture;
  maker.dispose();
  return seen;
}

function flame() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d");
  const light = pen.createRadialGradient(64, 78, 2, 64, 70, 62);
  light.addColorStop(0, "#fffbe8");
  light.addColorStop(0.12, "#ffd98a");
  light.addColorStop(0.3, "#ff9b3a66");
  light.addColorStop(1, "#ff7a1a00");
  pen.fillStyle = light;
  pen.fillRect(0, 0, 128, 128);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return new SpriteMaterial({ map, blending: AdditiveBlending, depthWrite: false, fog: false });
}

// A block of cedar with a rounded cornice, and on it a post with a round top like the ones that wigs were kept on.
function buildStand({ kind, gone, colour, reign, taste }, fire) {
  const stand = new Group();
  add(stand, new BoxGeometry(1.5, 1.05, 1.2), wood, 0, FLOOR + 0.52, 0);
  add(stand, new BoxGeometry(1.66, 0.08, 1.36), goldLeaf, 0, FLOOR + 1.1, 0);
  add(stand, new BoxGeometry(1.74, 0.07, 1.44), wood, 0, FLOOR + 1.17, 0);
  add(stand, new BoxGeometry(1.52, 0.03, 1.22), goldLeaf, 0, FLOOR + 0.16, 0);
  const post = [
    [0.36, 0],
    [0.36, 0.06],
    [0.13, 0.14],
    [0.1, 0.5],
    [0.12, 0.92],
    [0.34, 1.12],
    [0.42, 1.3],
    [0.38, 1.46],
    [0.2, 1.57],
    [0.0001, 1.6],
  ].map(([x, y]) => new Vector2(x, y));
  add(stand, new LatheGeometry(new SplineCurve(post).getPoints(70), 48), wood, 0, FLOOR + 1.2, 0);
  add(stand, new TorusGeometry(0.115, 0.022, 10, 40).rotateX(Math.PI / 2), goldLeaf, 0, FLOOR + 1.62, 0);

  // Its own lamp: a clay bowl with oil in it.
  const lamp = new Group();
  lamp.position.set(-0.62, FLOOR + 1.21, 0.46);
  const bowl = new SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  add(lamp, bowl, clay, 0, 0.12, 0).scale.y = 0.85;
  add(lamp, new CylinderGeometry(0.115, 0.115, 0.01, 24), wood, 0, 0.115, 0);
  const light = new Sprite(fire.clone());
  light.position.set(0.05, 0.2, 0.05);
  light.scale.setScalar(0.42);
  lamp.add(light);
  stand.add(lamp);

  const crown = gone ? null : crownModel(kind, reign ? paletteOf(colour)?.accent : undefined, taste);
  if (crown) {
    stand.add(crown);
  }
  const block = new Mesh(
    new BoxGeometry(1.8, 4.6, 1.8),
    new MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  block.position.y = FLOOR + 2.3;
  stand.add(block);
  return { stand, crown, kind, light, block, turned: 0.5, pushed: 0 };
}

function setUp() {
  renderer = new WebGLRenderer({ canvas: byId("crowncanvas"), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  stage = new Scene();
  stage.background = new Color("#120a05");
  stage.fog = new Fog("#120a05", 14, 46);
  stage.environment = whatGoldSees();
  camera = new PerspectiveCamera(LENS, 1, 0.1, 60);
  stage.add(new HemisphereLight("#ffdca8", "#3b2110", 0.6));
  spot = new SpotLight("#ffd49a", 90, 18, 0.62, 0.75, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 6;
  glow = new PointLight("#ff9a42", 5, 7, 2);
  stage.add(spot, spot.target, glow, ...lamps);

  const canvas = byId("crowncanvas");
  canvas.addEventListener("pointerdown", (event) => {
    held = { x: event.clientX, id: event.pointerId, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (held?.id === event.pointerId) {
      const far = event.clientX - held.x;
      held.x = event.clientX;
      held.moved += Math.abs(far);
      if (stands[looking]) {
        stands[looking].turned += far * 0.009;
        stands[looking].pushed = far * 0.36;
      }
    }
  });
  canvas.addEventListener("pointerup", (event) => {
    if (held && held.moved < 6 && looking === null) {
      const index = standAt(event);
      if (index >= 0) {
        tapped(index);
      }
    }
    held = null;
  });
  canvas.addEventListener("pointercancel", () => (held = null));
}

// Which stand is under the pointer. A crown is full of holes, so a block around each is what is looked for.
function standAt({ clientX, clientY }) {
  const { left, top, width, height } = renderer.domElement.getBoundingClientRect();
  const ray = new Raycaster();
  ray.setFromCamera(
    new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2),
    camera,
  );
  const [first] = ray.intersectObjects(stands.map(({ block }) => block));
  return stands.findIndex(({ block }) => block === first?.object);
}

// Where each stand is, the oldest in the middle of the far wall. The next ones go beside it, and then along the two sides towards the
// door, so that the room fills up around whoever stands in it. `turn` is the way that it looks.
export function placesFor(count) {
  const back = count === 2 ? [-0.5, 0.5] : [0, 1, -1];
  return Array.from({ length: count }, (_, index) => {
    if (index < back.length) {
      return { x: back[index] * APART, z: 0, turn: 0 };
    }
    const along = index - back.length;
    const side = [1, -1, -1, 1][along % 4];
    return {
      x: side * (HALF_WIDTH - 1.2),
      z: 2.6 + Math.floor(along / 2) * APART,
      turn: (-side * Math.PI) / 2,
    };
  });
}

function nightSky(long) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#1c3268";
  pen.fillRect(0, 0, 128, 128);
  pen.strokeStyle = "#d9a441";
  pen.lineCap = "round";
  pen.lineWidth = 4;
  for (const [x, y] of [
    [32, 32],
    [96, 96],
  ]) {
    for (let ray = 0; ray < 5; ray++) {
      const turn = (ray / 5) * Math.PI * 2;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + Math.sin(turn) * 17, y + Math.cos(turn) * 17);
      pen.stroke();
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(HALF_WIDTH * 1.4, long * 0.7);
  return new MeshStandardMaterial({ map, roughness: 1 });
}

// The far wall and the two sides: the painting that hangs in the throne room, over and over, between painted bands.
function buildWalls(picture, colour) {
  const walls = new Group();
  const back = -1.7;
  const front = spread + 9;
  const floor = add(
    walls,
    new PlaneGeometry(HALF_WIDTH * 2, front - back),
    paving,
    0,
    FLOOR,
    (front + back) / 2,
    false,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const { cloth, stone, others } = paletteOf(colour) ?? COLOURS.jewels;
  bands = [stone, cloth].map((is) => new MeshStandardMaterial({ color: is, roughness: 0.9 }));
  const red = new MeshStandardMaterial({ color: others[0], roughness: 0.9 });
  const map = new CanvasTexture(picture);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const painted = new MeshStandardMaterial({ map, roughness: 0.95, color: "#9a876a" });
  paintings = [painted];
  const high = 3.8;
  const wide = (high * picture.naturalWidth) / picture.naturalHeight;
  const wall = (long, x, z, turn) => {
    const one = new Group();
    one.position.set(x, FLOOR, z);
    one.rotation.y = turn;
    walls.add(one);
    add(one, new PlaneGeometry(long, WALLS_HIGH), plaster, 0, WALLS_HIGH / 2, 0, false).receiveShadow = true;
    for (const [surface, y, tall] of [
      [bands[0], 0.5, 1],
      [bands[1], 1.08, 0.1],
      [goldLeaf, 1.15, 0.03],
      [red, 1.22, 0.07],
      [red, 5.16, 0.07],
      [goldLeaf, 5.22, 0.03],
      [bands[1], 5.35, 0.18],
      [bands[0], 5.95, 0.9],
    ]) {
      add(one, new BoxGeometry(long, tall, 0.02), surface, 0, y, 0.012, false);
    }
    // As many whole ones as fit, and the last is cut off at the corner.
    for (let from = 0; from < long - 0.2; from += wide + 0.12) {
      const share = Math.min(1, (long - from) / wide);
      const sheet = new PlaneGeometry(wide * share, high);
      const uv = sheet.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setX(i, uv.getX(i) * share);
      }
      add(one, sheet, painted, -long / 2 + from + (wide * share) / 2, 3.19, 0.01, false).receiveShadow = true;
    }
  };
  // Stars on the ceiling, as in the tombs.
  const sky = add(
    walls,
    new PlaneGeometry(HALF_WIDTH * 2, front - back),
    nightSky(front - back),
    0,
    FLOOR + WALLS_HIGH,
    (front + back) / 2,
    false,
  );
  sky.rotation.x = Math.PI / 2;
  wall(HALF_WIDTH * 2, 0, back, 0);
  wall(front - back, HALF_WIDTH, (front + back) / 2, -Math.PI / 2);
  wall(front - back, -HALF_WIDTH, (front + back) / 2, Math.PI / 2);
  return walls;
}

function throwAway(group) {
  stage.remove(group);
  group.traverse((mesh) => mesh.isMesh && mesh.geometry.dispose());
}

let furniture;
/** Puts a stand for each crown into the room. `picture` is the painting for the wall, ready to draw. */
export function fillRoom(crowns, picture, colour) {
  if (!renderer) {
    setUp();
  }
  if (furniture) {
    throwAway(furniture);
    paintings.forEach((one) => (one.map.dispose(), one.dispose()));
  }
  furniture = new Group();
  const places = placesFor(crowns.length);
  spread = Math.max(0, ...places.map(({ z }) => z));
  furniture.add(buildWalls(picture, colour));
  const fire = flame();
  stands = crowns.map((crown, index) => {
    const built = buildStand(crown, fire);
    const { x, z, turn } = places[index];
    built.stand.position.set(x, 0, z);
    built.stand.rotation.y = turn;
    built.place = places[index];
    furniture.add(built.stand);
    return built;
  });
  stage.add(furniture);
}

/** Goes up to a stand, or back to the door if there is none. */
export function lookAtStand(index, atOnce) {
  looking = index;
  there = !!atOnce;
}
export const whenTapped = (act) => (tapped = act);

/** The lamps go down until nothing can be seen, or come up again. Finishes when they have. */
export function lampsTo(share) {
  wanted = share;
  return new Promise((done) => {
    const wait = () => (Math.abs(bright - wanted) < 0.01 || !frame ? done() : requestAnimationFrame(wait));
    requestAnimationFrame(wait);
  });
}

const goal = { from: new Vector3(), to: new Vector3() };
function placeCamera(tall, seconds) {
  const near = stands[looking];
  if (near) {
    const { x, z, turn } = near.place;
    const { middle, away } = SIZES[near.kind];
    const far = away * (tall ? 1.35 : 0.86);
    goal.to.set(x, middle - 0.1, z);
    // From straight ahead, but not through the wall across from it.
    goal.from.set(
      clamp(x + Math.sin(turn) * far, -HALF_WIDTH + 0.4, HALF_WIDTH - 0.4),
      middle + 0.4,
      z + Math.cos(turn) * far,
    );
  } else {
    // From the door, everything that there is.
    const far = spread + (tall ? 15 : 10.5);
    goal.to.set(0, -0.35, spread * 0.45);
    goal.from.set(0, 1.3 + spread * 0.06, far);
  }
  const share = there ? 1 : 1 - Math.exp(-seconds * 2.6);
  there = false;
  eye.from.lerp(goal.from, share);
  eye.to.lerp(goal.to, share);
  camera.position.copy(eye.from);
  camera.lookAt(eye.to);
  // The words stand on the right, or below on a tall screen, so what is looked at moves the other way.
  const { width, height } = renderer.domElement;
  const aside = near ? 1 : 0;
  eye.aside += (aside - eye.aside) * share;
  camera.setViewOffset(
    width,
    height,
    tall ? 0 : width * 0.12 * eye.aside,
    tall ? height * 0.13 : 0,
    width,
    height,
  );
  const { x, y, z } = eye.to;
  const turned = near ? near.place.turn : 0;
  spot.position.set(
    x + Math.sin(turned) * 4.6 - Math.cos(turned) * 2.4,
    y + 4.3,
    z + Math.cos(turned) * 4.6 + Math.sin(turned) * 2.4,
  );
  spot.target.position.set(x, y - 0.2, z);
  const lit = near ?? stands[0];
  glow.position.copy(lit.stand.localToWorld(new Vector3(-0.55, FLOOR + 1.7, 0.75)));
}

function draw(now) {
  frame = requestAnimationFrame(draw);
  const seconds = Math.min(0.1, (now - last) / 1000);
  last = now;
  const canvas = renderer.domElement;
  const [wide, high] = [canvas.clientWidth, canvas.clientHeight];
  const size = renderer.getSize(new Vector2());
  if (size.x !== wide || size.y !== high) {
    renderer.setSize(wide, high, false);
    camera.aspect = wide / high;
    camera.updateProjectionMatrix();
  }
  bright += clamp(wanted - bright, -seconds * 1.6, seconds * 1.6);
  const time = now / 1000;
  const flicker = 1 + Math.sin(time * 11) * 0.03 + Math.sin(time * 23.7) * 0.025;
  spot.intensity = (stands[looking] ? 42 : 30) * bright;
  lamps.forEach((lamp, index) => {
    lamp.position.set(0, 1.6, index * 7 + 2);
    lamp.intensity = (index * 7 < spread + 4 ? 34 : 0) * bright * flicker;
  });
  glow.intensity = 5 * bright * flicker;
  renderer.toneMappingExposure = 1;
  stands.forEach((one, index) => {
    one.pushed *= Math.exp(-seconds * 2.2);
    if (!held || index !== looking) {
      one.turned += (TURNS + one.pushed) * seconds;
    }
    if (one.crown) {
      one.crown.rotation.y = one.turned;
      // Gold shows what's around it, and in the dark that is nothing.
      one.crown.traverse((mesh) => {
        if (mesh.material && "envMapIntensity" in mesh.material) {
          mesh.material.envMapIntensity = 0.9 * bright;
        }
      });
    }
    one.light.material.opacity = bright * flicker;
    one.light.scale.set(0.42 * flicker, 0.46 * (2 - flicker), 1);
  });
  for (const surface of [wood, plaster, paving, goldLeaf, clay, ...bands, ...paintings]) {
    surface.envMapIntensity = 0.28 * bright;
  }
  placeCamera(wide < high, seconds);
  renderer.render(stage, camera);
}

export function openRoom() {
  if (!frame) {
    bright = 0;
    wanted = 1;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
}

export function closeRoom() {
  cancelAnimationFrame(frame);
  frame = 0;
  held = null;
}
