// The game with the camera in our hands: starts a reign, sets it up as asked, and draws one frame at a time.
// film.mjs bundles this with the whole game. It is not part of the game.
import {
  Box3,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Scene,
  Sphere,
} from "three";
import "../../src/main.js";
import { landKinds } from "../../src/art/land-models.js";
import { box, builtMaterial, cylinder, material, paintedMaterial } from "../../src/art/shapes.js";
import { showState } from "../../src/art/show-state.js";
import { drawLand } from "../../src/art/soft-shade.js";
import { camera, renderer, stage } from "../../src/art/stage.js";
import { view, viewGoal } from "../../src/movement/camera.js";
import { drawFrame } from "../../src/movement/frame.js";
import { riverZ } from "../../src/map/geography.js";
import { endRaid, raid } from "../../src/movement/raid-clock.js";
import { sendAway } from "../../src/movement/skeleton.js";
import { newGame } from "../../src/rules/new-game.js";
import { state } from "../../src/rules/state.js";
import { landMemory } from "../../src/rules/land.js";
import { beginTowns } from "../../src/rules/towns.js";
import { THINGS } from "./things.js";

// film.mjs --large makes them bigger, for a clip that somebody watches by itself.
const WIDE = innerWidth;
const HIGH = innerHeight;
const TURNS = 0.6; // how far to each side a model on the stand turns
const SWAYS = 0.09; // and how far the camera does over the map

// ---- A plain stand of sand, for looking at one model by itself ----

const stand = new Scene();
stand.background = new Color("#e9cf9f");
stand.add(new HemisphereLight("#fff8ea", "#d8b688", 1.75));
const sun = new DirectionalLight("#fff0d2", 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.02;
stand.add(sun, sun.target);
const ground = new Mesh(cylinder(400, 400, 0.02, "#ffffff", 0, -0.02, 0, 48), material("#e6c48d"));
ground.receiveShadow = true;
stand.add(ground);
const lens = new PerspectiveCamera(28, WIDE / HIGH, 0.05, 900);
let shown = null;
let fits = null; // how far and how high to look, so that the largest form of a thing fills the picture

function fitTo(models) {
  const reach = models.map((model) => new Box3().setFromObject(model).getBoundingSphere(new Sphere()));
  const radius = Math.max(...reach.map((ball) => ball.radius));
  const top = Math.max(...models.map((model) => new Box3().setFromObject(model).max.y));
  // A statue that has fallen over lies far out to one side of the middle that it turns round.
  const aside = Math.max(
    ...models.map((model) => {
      const { min, max } = new Box3().setFromObject(model);
      return Math.max(-min.x, max.x, -min.z, max.z);
    }),
  );
  const lens = Math.tan((14 * Math.PI) / 180);
  return {
    d: Math.max((1.08 * radius) / Math.sin((14 * Math.PI) / 180), (1.02 * aside) / ((lens * WIDE) / HIGH)),
    look: top * 0.46,
  };
}

// A model on the stand. `pieces` are [shape, look] or groups that are already made.
export function onStand(...pieces) {
  const group = new Group();
  for (const piece of pieces) {
    if (piece.isObject3D) {
      group.add(piece);
      continue;
    }
    const [shape, look = paintedMaterial] = piece;
    const mesh = new Mesh(shape, look);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
export const landModel = (kind) => onStand([landKinds[kind].shape, landKinds[kind].look]);
export { box, builtMaterial };

function drawStand(form, turn) {
  const { el = 0.35, az = 0.5 } = form;
  const { d, look } = fits;
  stand.fog = new Fog(stand.background, d * 1.6, d * 4);
  // The map is drawn mirrored, so models are too.
  shown.scale.x = -1;
  shown.rotation.y = az + turn;
  lens.position.set(0, look + Math.sin(el) * d, Math.cos(el) * d);
  lens.lookAt(0, look, 0);
  sun.position.set(-d * 0.5, d * 0.9, d * 0.6);
  const reach = d * 0.6;
  Object.assign(sun.shadow.camera, {
    left: -reach,
    right: reach,
    top: reach,
    bottom: -reach,
    near: 0.01,
    far: d * 3,
  });
  sun.shadow.camera.updateProjectionMatrix();
  renderer.render(stand, lens);
}

// ---- The map ----

function freshReign() {
  endRaid();
  raid.scene = -1; // nobody waits for the people to walk home
  sendAway(null);
  newGame();
  beginTowns();
  Object.assign(state, { q: [], log: [], turn: 24, year: 9, season: 1, grain: 90, gold: 20, stone: 20 });
  Object.assign(state, { flood: "good" });
  state.king.start = 1;
  state.cities.forEach((city) => Object.assign(city, { folk: 80, bond: 75, you: 70, stage: 0 }));
  Object.assign(state.at, { delta: 6, middle: 4, thebes: 5 });
  Object.assign(state.planted, { delta: 6, middle: 4, thebes: 5 });
  landMemory();
}

let form;
let middle = null;
let shadowsNext = false;

const nothing = () => {};
function quietly(work) {
  const draw = renderer.render;
  renderer.render = nothing;
  work();
  renderer.render = draw;
}

function drawMap(form, turn, seconds) {
  if (form.view) {
    Object.assign(viewGoal, form.view());
    Object.assign(view, viewGoal);
    drawFrame(seconds);
    return;
  }
  if (!middle || form.follows) {
    middle = typeof form.at === "function" ? form.at() : form.at;
  }
  const [x, z] = middle;
  const { d = 12, az = 0.15, el = 0.6 } = form;
  Object.assign(view, { x, z: z - riverZ(x) * 0.6, d, az: az + turn, el });
  Object.assign(viewGoal, view);
  drawFrame(seconds);
}

globalThis.film = {
  // How much the last picture took to draw.
  work: () => ({ ...renderer.info.render }),
  things: () => THINGS.map(({ forms, ...thing }) => ({ ...thing, forms: forms.map(({ name }) => name) })),
  // Puts one form of a thing in front of the camera.
  begin(id, index) {
    renderer.shadowMap.autoUpdate = true;
    shadowsNext = false;
    const { forms } = THINGS.find((thing) => thing.id === id);
    form = forms[index];
    if (shown) {
      stand.remove(shown);
      shown = null;
    }
    if (form.model) {
      fits = form.fits ?? fitTo(forms.map((each) => each.model()));
      shown = form.model();
      shown.rotation.order = "YXZ";
      stand.add(shown);
      return { kind: "model", seconds: form.seconds };
    }
    freshReign();
    form.set?.();
    showState(true);
    quietly(() => {
      drawFrame(0.02);
      middle = null;
      drawMap(form, 0, 0.02);
      for (let i = 0; i < 60; i++) {
        drawFrame(0.25);
      }
      form.then?.();
      middle = null;
      for (let i = 0; i < (form.wait ?? 4) * 4; i++) {
        drawMap(form, 0, 0.25);
      }
      // Dust that was raised far away settles, and the shadows find the camera.
      for (let i = 0; i < 4; i++) {
        drawMap(form, 0, 0.05);
      }
      form.last?.();
      for (let i = 0; i < (form.lead ?? 0) * 12; i++) {
        drawMap(form, 0, 1 / 12);
      }
    });
    return { kind: "map", seconds: form.seconds, rate: form.rate };
  },
  // Lets time pass without a picture.
  skip: (seconds) => quietly(() => drawMap(form, 0, seconds)),
  // The shadows on the map are only drawn every second time, because they take as long as all the rest.
  // `part` goes from 0 to 1. The camera ends where it began, so the clip can go round and round.
  draw(part, seconds) {
    renderer.info.autoReset = false; // every pass counts
    renderer.info.reset();
    const swing = Math.sin(part * Math.PI * 2);
    if (form.model) {
      renderer.shadowMap.autoUpdate = true;
      form.step?.(seconds, shown);
      drawStand(form, swing * (form.turns ?? TURNS));
    } else {
      renderer.shadowMap.autoUpdate = shadowsNext = !shadowsNext;
      drawMap(form, swing * SWAYS, seconds);
      if (shadowsNext) {
        // Without a graphics card, houses that have just changed can come out black in the picture that also draws shadows.
        renderer.shadowMap.autoUpdate = false;
        drawLand();
      }
    }
    return document.getElementById("c").toDataURL("image/jpeg", 0.93).split(",")[1];
  },
};
