// Sailing the king to a city, with the camera following.
import { riverZ } from "../map/geography.js";
import { barge } from "./boats.js";
import { endRide, rideBehind } from "./river-camera.js";

export let followingBarge = false;

export function startVoyage(spot, slowness) {
  const seconds = barge.sailTo(spot.x, spot.z > riverZ(spot.x) ? 1 : -1, null, slowness);
  followingBarge = seconds > 0;
  if (followingBarge) {
    rideBehind(barge, seconds);
  }
  return seconds;
}

export function endVoyage(spot) {
  followingBarge = false;
  endRide();
  barge.snap(spot.x, spot.z > riverZ(spot.x) ? 1 : -1);
}
