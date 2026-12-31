// The room where the crowns are kept: a row of stands along a painted wall, with a lamp on each. The camera goes from one to the
// next, and a crown can be turned round by hand. It has a canvas of its own, which only draws while somebody is in the room.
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
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SplineCurve,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { byId } from "../lib/dom.js";
import { clamp, lerp } from "../lib/maths.js";
import { COLOURS } from "../regalia/store.js";
import { crownModel, SIZES } from "./models.js";

const APART = 6.4;
const WALL = -2.3; // behind the crowns
const FLOOR = -2.35; // under their brows
const LENS = 26;
const TURNS = 0.16; // radians a second, by itself

let renderer;
let stage;
let camera;
let spot;
let glow;
let bands; // what is painted in the pharaoh's colour
let paintings = [];
let stands = [];
let looking = 0;
let at = 0;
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
function buildStand(kind, gone, fire) {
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

  const crown = gone ? null : crownModel(kind);
  if (crown) {
    stand.add(crown);
  }
  return { stand, crown, kind, light, turned: 0.5, pushed: 0 };
}

function setUp() {
  renderer = new WebGLRenderer({ canvas: byId("crowncanvas"), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  stage = new Scene();
  stage.background = new Color("#120a05");
  stage.fog = new Fog("#120a05", 9, 19);
  stage.environment = whatGoldSees();
  camera = new PerspectiveCamera(LENS, 1, 0.1, 60);
  stage.add(new HemisphereLight("#ffdca8", "#3b2110", 0.35));
  spot = new SpotLight("#ffd49a", 90, 16, 0.6, 0.75, 2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 6;
  glow = new PointLight("#ff9a42", 5, 7, 2);
  stage.add(spot, spot.target, glow);

  const canvas = byId("crowncanvas");
  canvas.addEventListener("pointerdown", (event) => {
    held = { x: event.clientX, id: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (held?.id === event.pointerId && stands[looking]) {
      const far = (event.clientX - held.x) * 0.009;
      held.x = event.clientX;
      stands[looking].turned += far;
      stands[looking].pushed = far * 40;
    }
  });
  for (const over of ["pointerup", "pointercancel"]) {
    canvas.addEventListener(over, () => (held = null));
  }
}

// The wall: the painting that hangs in the throne room, over and over, between two painted bands.
function buildWall(count, picture, colour) {
  const wall = new Group();
  const long = (count + 3) * APART;
  const middle = ((count - 1) * APART) / 2;
  add(wall, new PlaneGeometry(long, 9), plaster, middle, FLOOR + 4.5, WALL, false).receiveShadow = true;
  const floor = add(wall, new PlaneGeometry(long, 12), paving, middle, FLOOR, WALL + 6, false);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const { cloth, stone } = COLOURS[colour] ?? COLOURS.blue;
  bands = [stone, cloth].map((is) => new MeshStandardMaterial({ color: is, roughness: 0.9 }));
  const band = (surface, y, tall) =>
    add(wall, new BoxGeometry(long, tall, 0.02), surface, middle, FLOOR + y, WALL + 0.012, false);
  const red = new MeshStandardMaterial({ color: "#7d2a17", roughness: 0.9 });
  band(bands[0], 0.5, 1);
  band(bands[1], 1.08, 0.1);
  band(goldLeaf, 1.15, 0.03);
  band(red, 1.22, 0.07);
  band(red, 5.16, 0.07);
  band(goldLeaf, 5.22, 0.03);
  band(bands[1], 5.35, 0.18);
  const high = 3.8;
  const wide = (high * picture.naturalWidth) / picture.naturalHeight;
  const map = new CanvasTexture(picture);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = RepeatWrapping;
  const painted = new MeshStandardMaterial({ map, roughness: 0.95, color: "#9a876a" });
  paintings = [painted];
  for (let x = middle - long / 2; x < middle + long / 2; x += wide + 0.12) {
    const mesh = add(
      wall,
      new PlaneGeometry(wide, high),
      painted,
      x + wide / 2,
      FLOOR + 3.19,
      WALL + 0.01,
      false,
    );
    mesh.receiveShadow = true;
  }
  return wall;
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
  furniture.add(buildWall(crowns.length, picture, colour));
  const fire = flame();
  stands = crowns.map(({ kind, gone }, index) => {
    const built = buildStand(kind, gone, fire);
    built.stand.position.x = index * APART;
    furniture.add(built.stand);
    return built;
  });
  stage.add(furniture);
}

/** Goes to a stand, or is there `at once`. */
export function lookAtStand(index, atOnce) {
  looking = index;
  if (atOnce) {
    at = index;
  }
}

/** The lamps go down until nothing can be seen, or come up again. Finishes when they have. */
export function lampsTo(share) {
  wanted = share;
  return new Promise((done) => {
    const wait = () => (Math.abs(bright - wanted) < 0.01 || !frame ? done() : requestAnimationFrame(wait));
    requestAnimationFrame(wait);
  });
}

function placeCamera(tall) {
  const [here, next] = [Math.floor(at), Math.ceil(at)].map((index) => SIZES[stands[index].kind]);
  const share = at - Math.floor(at);
  const middle = lerp(here.middle, next.middle, share);
  // While it goes by, it steps back a little.
  const away = (lerp(here.away, next.away, share) + Math.sin(share * Math.PI) * 1.2) * (tall ? 1.55 : 1);
  // The words stand on the right, or under it on a tall screen, so the crown is on the left or above them.
  const x = at * APART;
  const height = 2 * away * Math.tan((LENS * Math.PI) / 360);
  const [aside, down] = tall ? [0, height * 0.15] : [height * camera.aspect * 0.13, height * 0.02];
  camera.position.set(x + aside + 0.25, middle - down + 0.5, away);
  camera.lookAt(x + aside, middle - down, 0);
  spot.position.set(x - 2.4, middle + 4.2, 4.6);
  spot.target.position.set(x, middle - 0.2, 0);
  glow.position.set(x - 0.55, FLOOR + 1.7, 0.75);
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
  at += (looking - at) * Math.min(1, seconds * 3.4);
  if (Math.abs(looking - at) < 0.002) {
    at = looking;
  }
  bright += clamp(wanted - bright, -seconds * 1.6, seconds * 1.6);
  const time = now / 1000;
  const flicker = 1 + Math.sin(time * 11) * 0.03 + Math.sin(time * 23.7) * 0.025;
  spot.intensity = 90 * bright;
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
  placeCamera(wide < high);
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
