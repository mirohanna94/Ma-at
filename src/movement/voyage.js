// Sailing the king to a city, with the camera following.
import { riverZ } from "../map/geography.js";
import { barge } from "./boats.js";

export let followingBarge = false;

export function startVoyage(spot) {
  const seconds = barge.sailTo(spot.x, spot.z > riverZ(spot.x) ? 1 : -1);
  followingBarge = seconds > 0;
  return seconds;
}

export function endVoyage(spot) {
  followingBarge = false;
  barge.snap(spot.x, spot.z > riverZ(spot.x) ? 1 : -1);
}
