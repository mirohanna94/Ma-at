// Moving, turning and zooming the view.
import { moveSigns } from "../art/room-signs.js";
import { lightTheLand } from "../art/daylight.js";
import { groundHeight } from "../art/ground.js";
import { camera, renderer, stage } from "../art/stage.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import {
  advanceFlight,
  atTheWall,
  flight,
  flyTo,
  nearTheWater,
  riverLens,
  turn,
  viewFromFlight,
} from "./court-flight.js";
import {
  advancePalace,
  awayInPalace,
  palaceLens,
  palaceMoving,
  rise,
  viewInPalace,
  signsUp,
} from "./palace-camera.js";
import { raid } from "./raid-clock.js";
import { MAP_LENS, ride, rideOn, riding, RIVER_LENS } from "./river-camera.js";
import { mayBeCity } from "../map/growing-cities.js";
import { yardsOf } from "../map/district-ground.js";
import {
  CITY_SPOTS,
  PALACE_X,
  riverZ,
  VIEW_EAST,
  VIEW_MAX_X,
  viewMinX,
  VIEW_WEST,
} from "../map/geography.js";

export const view = {
  x: PALACE_X,
  z: 1.8,
  d: 38,
  el: 0.72,
  az: 0,
  lift: 0, // how high above the ground it looks
};

export const viewGoal = {
  ...view,
};

export let screenWidth = 1;
export let screenHeight = 1;
let viewBeforeFar = null;
const CLOSE_TO_A_CITY = 5;

function resizeScene() {
  screenWidth = innerWidth;
  screenHeight = innerHeight;
  renderer.setSize(screenWidth, screenHeight, false);
  camera.aspect = screenWidth / screenHeight;
  camera.updateProjectionMatrix();
}

export function panView(right, down) {
  if (atTheWall() || awayInPalace()) {
    return;
  }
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
  if (atTheWall() || awayInPalace()) {
    return;
  }
  viewGoal.az += around;
  viewGoal.el = clamp(viewGoal.el + tilt, 0.34, 1.32);
}

export function levelView() {
  const turn = Math.round(view.az / TAU) * TAU;
  viewGoal.az = turn;
  viewGoal.el = 0.72;
}

export function isPortrait() {
  return screenWidth < screenHeight;
}

function farthestZoom() {
  return isPortrait()
    ? Math.max(120, 66 / (Math.tan((14 * Math.PI) / 180) * 0.8))
    : Math.min(260, 74 / ((Math.tan((14 * Math.PI) / 180) * screenWidth) / screenHeight));
}

const CLOSEST = 6; // from here a person is about a quarter as tall as the screen

function farZoomStart() {
  return isPortrait() ? 62 : 46;
}

export function zoomView(factor) {
  if (atTheWall() || awayInPalace()) {
    return;
  }
  const startZoom = viewGoal.d;
  const limit = farthestZoom();
  // Over the city that has its true size you can come much closer than anywhere else.
  const closest = mayBeCity(viewGoal.x, riverZ(viewGoal.x) * 0.6 + viewGoal.z) ? CLOSE_TO_A_CITY : CLOSEST;
  viewGoal.d = clamp(viewGoal.d * factor, closest, limit);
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
export function lookAtPlace({ x, z, d, el = 0.78, onPhone = 1.25 }) {
  viewBeforeFar = null;
  Object.assign(viewGoal, { x, z: z - riverZ(x) * 0.6, d: isPortrait() ? d * onPhone : d, el });
  viewGoal.az = Math.round((viewGoal.az + (isPortrait() ? Math.PI / 2 : 0)) / TAU) * TAU;
}

export function farness() {
  return clamp((view.d - farZoomStart() * 1.08) / ((farthestZoom() - farZoomStart()) * 0.55), 0, 1);
}

// How far along the river from the middle of the view people and animals are drawn. From high up, all of the way.
// A camera low over the river sees far along it, and nobody may appear out of nowhere on the way.
const ALONG_THE_RIVER = 34;
const ON_THE_WAY = 16;

const onTheRiver = () => Math.max(nearTheWater(), ride.amount);

export const reachOfView = () =>
  Math.max(
    view.d * lerp(0.42, 0.62, clamp((view.d - 40) / 20, 0, 1)),
    flight.at || rise.at || riding() ? lerp(ON_THE_WAY, ALONG_THE_RIVER, onTheRiver()) : 0,
  );

// When the map is quiet (calm.js). In the court it stays so, and on the way back it wakes up before the camera is there.
const NEARLY_BACK = 0.3;
export const flying = () => (awayInPalace() ? palaceMoving() : flight.goal === 1 || flight.at > NEARLY_BACK);
export const downBehindTheBarge = () => ride.amount > 0.1;
// When the view is still a long way from where it is going, as after a tap on a city. While the barge is being followed it
// glides all the time, and the world goes on.
const FAR_TO_GLIDE = 0.35;
export const gliding = () =>
  !flight.at &&
  !awayInPalace() &&
  !riding() &&
  (Math.abs(Math.log(viewGoal.d / view.d)) > FAR_TO_GLIDE ||
    Math.hypot(viewGoal.x - view.x, viewGoal.z - view.z) > view.d * FAR_TO_GLIDE);

const FARTHEST_NEAR = 2; // nothing on the map ever comes closer than this
const SHARPER = 0.6; // how much smaller the patch of land with shadows gets on the way to the court

// The gate of the palace passes close by, so the camera has to see things that are nearer than on the map.
function seeFrom(nearest, lens) {
  if (Math.abs(camera.near - nearest) > 0.001 || Math.abs(camera.fov - lens) > 0.001) {
    camera.near = nearest;
    camera.fov = lens;
    camera.updateProjectionMatrix();
  }
}

// Both finish once the camera is there.
export function flyToCourt(stones = false) {
  if (!flight.at) {
    Object.assign(viewGoal, view); // it leaves from what you see, even if the view was still gliding
  }
  return flyTo(1, viewGoal, stones);
}

export const flyBack = () => flyTo(0, viewGoal);

// From high over the palace nobody can see where the way down leads, so there it can be changed from the Nile to the wall.
export function comeDownAtTheWall() {
  flight.at = flight.goal = 1;
  turn.at = turn.goal = 0;
}

const above = { ...view }; // where the camera would be, if it weren't down behind the barge

// Something heavy has come down close by. It dies away in half a second.
let shaking = 0;
export const shakeView = (amount) => (shaking = Math.max(shaking, amount));
const stillPlease = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");

export function moveCamera(seconds) {
  let lift = 0;
  if (advanceFlight(seconds)) {
    rideOn(seconds, above); // a skipped trip still has to come to its end
    lift = viewFromFlight(view, viewGoal);
  } else {
    if (!ride.amount) {
      Object.assign(above, view);
    }
    const ease = 1 - Math.exp(-seconds * 6);
    for (const key in view) {
      above[key] = lerp(above[key], viewGoal[key], ease);
    }
    Object.assign(view, rideOn(seconds, above));
    lift = above.lift * (1 - ride.amount) + ride.lift;
  }
  advancePalace(seconds);
  moveSigns(signsUp(), seconds);
  lift = viewInPalace(view, lift, camera.aspect);
  seeFrom(
    flight.at || rise.at || ride.amount
      ? clamp((view.d - 3) * 0.12, 0.05, FARTHEST_NEAR)
      : Math.min(FARTHEST_NEAR, view.d * 0.15),
    rise.at ? palaceLens() : lerp(MAP_LENS, RIVER_LENS, Math.max(flight.at ? riverLens() : 0, ride.amount)),
  );
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const flat = Math.cos(view.el) * view.d;
  const cameraX = view.x - Math.sin(view.az) * flat;
  const cameraZ = lookZ + Math.cos(view.az) * flat;
  // Over the hills, and never inside one. Low over the river and in the court it may come much closer to the ground.
  const clearOfGround = lerp(
    Math.min(2.5, view.d * 0.19),
    0.2,
    Math.max(clamp(Math.max(flight.at, rise.at) * 4, 0, 1), ride.amount),
  );
  const height = Math.max(lift + Math.sin(view.el) * view.d, groundHeight(cameraX, cameraZ) + clearOfGround);
  camera.position.set(-cameraX, height, cameraZ);
  camera.lookAt(-view.x, lift, lookZ);
  if (shaking > 0.002) {
    if (!stillPlease?.matches) {
      camera.position.x += (Math.random() - 0.5) * shaking;
      camera.position.y += (Math.random() - 0.5) * shaking;
    }
    shaking *= Math.exp(-seconds * 7);
  }
  const inThePalace = Math.max(flight.at, rise.at) ** 4;
  const zoomScale = Math.max(1 - SHARPER * inThePalace + onTheRiver() * (1 - inThePalace), view.d / 40);
  stage.fog.near = view.d * 1.3 + 14;
  stage.fog.far = view.d * 2.6 + 60;
  const inside = Math.max(flight.at, rise.at);
  // The shadows of a town that you walk into only have to cover what you see of it, so they can be sharper.
  const clear = clearLight(lookZ);
  const zoom = zoomScale * lerp(1, clamp(view.d / 15, 0.45, 1), clear);
  lightTheLand(seconds, { x: -view.x, z: lookZ, distance: view.d, zoom, inside, clear });
}

// How much we look into a town with sharper light: all of it close by, and none far off or over other land.
const LIT = CITY_SPOTS.filter(({ id }) => yardsOf(id).length);
function clearLight(lookZ) {
  const towns = LIT.map(({ x, s }) => {
    const away = Math.hypot(view.x - x, (lookZ - riverZ(x) - s * 3) * 0.8);
    return (1 - clamp((away - 7) / 9, 0, 1)) * (1 - clamp((view.d - 22) / 16, 0, 1));
  });
  return Math.max(0, ...towns);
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

// Whether people at x are in the view.
export const peopleShow = (x, margin = 2) => Math.abs(x - view.x) < reachOfView() + margin;
// Things on the ground are drawn a little beyond the edge of the view.
export const landShows = (x) => Math.abs(x - view.x) < Math.max(view.d * 0.62, reachOfView()) + 5;
