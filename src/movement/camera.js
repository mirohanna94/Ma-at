// Moving, turning and zooming the view.
import { groundHeight } from "../art/ground.js";
import { camera, renderer, stage, sunLight } from "../art/stage.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { PALACE_X, riverZ, VIEW_EAST, VIEW_MAX_X, viewMinX, VIEW_WEST } from "../map/geography.js";

export const view = {
  x: PALACE_X,
  z: 1.8,
  d: 38,
  el: 0.72,
  az: 0,
};

export const viewGoal = {
  ...view,
};

export let screenWidth = 1;
export let screenHeight = 1;
let viewBeforeFar = null;

function resizeScene() {
  screenWidth = innerWidth;
  screenHeight = innerHeight;
  renderer.setSize(screenWidth, screenHeight, false);
  camera.aspect = screenWidth / screenHeight;
  camera.updateProjectionMatrix();
}

export function panView(right, down) {
  const span = (viewGoal.d * 2 * Math.tan((14 * Math.PI) / 180)) / screenHeight;
  const cosTurn = Math.cos(viewGoal.az);
  const sinTurn = Math.sin(viewGoal.az);
  const moveX = right * span;
  const moveZ = down * span * Math.min(2.4, 0.92 / Math.sin(viewGoal.el));
  const dx = -moveX * cosTurn + moveZ * -sinTurn;
  const dz = moveX * sinTurn - moveZ * cosTurn;
  const startX = viewGoal.x;
  viewGoal.x = clamp(viewGoal.x - dx, viewMinX(viewGoal.z), VIEW_MAX_X);
  viewGoal.z = clamp(
    viewGoal.z + dz - (riverZ(viewGoal.x) - riverZ(startX)) * 0.6 * Math.abs(sinTurn),
    VIEW_WEST,
    VIEW_EAST,
  );
  viewGoal.x = Math.max(viewGoal.x, viewMinX(viewGoal.z));
}

export function turnView(around, tilt = 0) {
  viewGoal.az += around;
  viewGoal.el = clamp(viewGoal.el + tilt, 0.34, 1.32);
}

export function levelView() {
  const turn = Math.round(view.az / TAU) * TAU;
  viewGoal.az = turn;
  viewGoal.el = 0.72;
}

function isPortrait() {
  return screenWidth < screenHeight;
}

function farthestZoom() {
  return isPortrait()
    ? Math.max(120, 66 / (Math.tan((14 * Math.PI) / 180) * 0.8))
    : Math.min(260, 74 / ((Math.tan((14 * Math.PI) / 180) * screenWidth) / screenHeight));
}

function farZoomStart() {
  return isPortrait() ? 62 : 46;
}

export function zoomView(factor) {
  const startZoom = viewGoal.d;
  const limit = farthestZoom();
  viewGoal.d = clamp(viewGoal.d * factor, 13, limit);
  const amount = clamp((viewGoal.d - farZoomStart()) / (limit - farZoomStart()), 0, 1);
  if (viewGoal.d > startZoom && amount > 0) {
    if (!viewBeforeFar) {
      viewBeforeFar = {
        x: viewGoal.x,
        z: viewGoal.z,
        el: viewGoal.el,
        az: viewGoal.az,
      };
    }
    const eased = amount * amount * (3 - 2 * amount);
    viewGoal.x = lerp(viewBeforeFar.x, 33, eased);
    viewGoal.z = lerp(viewBeforeFar.z, isPortrait() ? 0 : 5, eased);
    viewGoal.el = lerp(viewBeforeFar.el, isPortrait() ? 1.02 : 0.92, eased);
    if (isPortrait()) {
      viewGoal.az = lerp(
        viewBeforeFar.az,
        Math.round((viewBeforeFar.az + Math.PI / 2) / TAU) * TAU - Math.PI / 2,
        eased,
      );
    }
  } else if (viewGoal.d < startZoom && viewBeforeFar) {
    const eased = amount * amount * (3 - 2 * amount);
    viewGoal.el = lerp(viewBeforeFar.el, isPortrait() ? 1.02 : 0.92, eased);
    if (isPortrait()) {
      viewGoal.az = lerp(
        viewBeforeFar.az,
        Math.round((viewBeforeFar.az + Math.PI / 2) / TAU) * TAU - Math.PI / 2,
        eased,
      );
    }
    if (amount === 0) {
      viewBeforeFar = null;
    }
  }
}

export function backToPalace(x) {
  viewBeforeFar = null;
  viewGoal.d = isPortrait() ? 48 : 38;
  viewGoal.el = 0.72;
  viewGoal.az = Math.round((viewGoal.az + (isPortrait() ? Math.PI / 2 : 0)) / TAU) * TAU;
  viewGoal.z = 1.8;
  if (x != null) {
    viewGoal.x = x;
  }
}

// To a place that may be far from the river. `z` is a place on the map, and not a distance from the river.
export function lookAtPlace({ x, z, d }) {
  viewBeforeFar = null;
  Object.assign(viewGoal, { x, z: z - riverZ(x) * 0.6, d: isPortrait() ? d * 1.25 : d, el: 0.78 });
  viewGoal.az = Math.round((viewGoal.az + (isPortrait() ? Math.PI / 2 : 0)) / TAU) * TAU;
}

export function farness() {
  return clamp((view.d - farZoomStart() * 1.08) / ((farthestZoom() - farZoomStart()) * 0.55), 0, 1);
}

// How far along the river from the middle of the view people and animals are drawn. From high up, all of the way.
export const reachOfView = () => view.d * lerp(0.42, 0.62, clamp((view.d - 40) / 20, 0, 1));

export function moveCamera(seconds) {
  const ease = 1 - Math.exp(-seconds * 6);
  for (const key in view) {
    view[key] = lerp(view[key], viewGoal[key], ease);
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const flat = Math.cos(view.el) * view.d;
  const cameraX = view.x - Math.sin(view.az) * flat;
  const cameraZ = lookZ + Math.cos(view.az) * flat;
  // Over the hills, and never inside one.
  const height = Math.max(Math.sin(view.el) * view.d, groundHeight(cameraX, cameraZ) + 2.5);
  camera.position.set(-cameraX, height, cameraZ);
  camera.lookAt(-view.x, 0, lookZ);
  const zoomScale = Math.max(1, view.d / 40);
  stage.fog.near = view.d * 1.3 + 14;
  stage.fog.far = view.d * 2.6 + 60;
  sunLight.position.set(-view.x - 13 * zoomScale, 20 * zoomScale, lookZ + 9 * zoomScale);
  sunLight.target.position.set(-view.x, 0, lookZ);
  if (Math.abs(zoomScale - (sunLight.q || 1)) > 0.02) {
    sunLight.q = zoomScale;
    const camera2 = sunLight.shadow.camera;
    camera2.left = -17 * zoomScale;
    camera2.right = 17 * zoomScale;
    camera2.top = 13 * zoomScale;
    camera2.bottom = -13 * zoomScale;
    camera2.far = 70 * zoomScale;
    camera2.updateProjectionMatrix();
    sunLight.shadow.normalBias = 0.05 * zoomScale;
  }
}

export function watchWindowSize() {
  addEventListener("resize", resizeScene);
  for (const delay of [250, 900]) {
    setTimeout(() => resizeScene(), delay);
  }
  addEventListener("pageshow", () => resizeScene());
  if (innerWidth < innerHeight) {
    viewGoal.d = 48;
    viewGoal.x = PALACE_X;
  }
}
