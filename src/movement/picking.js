// Turns a point on the screen into a place on the map, and back.
import { Plane, Raycaster, Vector2 } from "three";
import { camera } from "../art/stage.js";
import { vec } from "../map/geography.js";
import { screenHeight, screenWidth } from "./camera.js";

const raycaster = new Raycaster();
const groundPlane = new Plane(vec(0, 1, 0), -0.1);
const pointer = new Vector2();
const projected = vec(0, 0, 0);

export function groundAt(screenX, screenY) {
  pointer.set((screenX / screenWidth) * 2 - 1, 1 - (screenY / screenHeight) * 2);
  raycaster.setFromCamera(pointer, camera);
  const spot = vec(0, 0, 0);
  if (raycaster.ray.intersectPlane(groundPlane, spot)) {
    spot.x = -spot.x;
    return spot;
  }
  return null;
}

export function screenAt(spot, lift = 0) {
  projected.set(-spot.x, spot.y + lift, spot.z);
  projected.project(camera);
  return [((projected.x + 1) / 2) * screenWidth, ((1 - projected.y) / 2) * screenHeight];
}
