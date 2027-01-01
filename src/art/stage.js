// The 3D stage itself: renderer, sky, fog, sun and camera.
import {
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { byId } from "../lib/dom.js";
import { isRich } from "./detail.js";
import { keepStillShadows } from "./still-shadows.js";

export let renderer;
export const stage = new Scene();
export const world = new Group();
const skyColour = new Color("#f1d9ab");
export let camera;
export let skyLight;
export let sunLight;

export function buildStage() {
  renderer = new WebGLRenderer({
    canvas: byId("c"),
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  world.scale.x = -1;
  stage.add(world);
  stage.background = skyColour;
  stage.fog = new Fog(skyColour, 60, 140);
  camera = new PerspectiveCamera(28, 1, 2, 1500);
  skyLight = new HemisphereLight("#fff8ea", "#d8b688", 1.75);
  stage.add(skyLight);
  sunLight = new DirectionalLight("#fff0d2", 2.3);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(isRich ? 4096 : 2048);
  Object.assign(sunLight.shadow.camera, {
    left: -17,
    right: 17,
    top: 13,
    bottom: -13,
    near: 1,
    far: 70,
  });
  sunLight.shadow.normalBias = 0.05;
  sunLight.shadow.bias = -5e-4;
  stage.add(sunLight, sunLight.target);
  keepStillShadows(renderer, stage, sunLight);
}
