// Going to the scribe to give out the season's work. The camera flies into the palace court, turns left and goes through the door
// there into the scribe's own room (src/scribe/room.js), without a cut. The room is drawn on its own page, which lies over the map
// and is cut out in the shape of the door. While it covers the screen, the map underneath isn't drawn.
import { Vector3 } from "three";
import { camera } from "../art/stage.js";
import { byId } from "../lib/dom.js";
import { COURT_WALL, PALACE_SPOT, SCRIBES_DOOR, SCRIBES_SIDE } from "../map/palace-spot.js";
import { flyToCourt } from "../movement/camera.js";
import {
  inTheAir,
  throughTheDoor,
  towardsTheScrolls,
  turn,
  withTheScribe,
} from "../movement/court-flight.js";
import { enterRoom, leaveRoom, seeFromTheCourt, standStill } from "../scribe/room.js";
import { leftTheScribe } from "./court-visit.js";
import { inFront, outline } from "./door-outline.js";

const DOOR = { x: COURT_WALL.x + SCRIBES_DOOR.face, y: COURT_WALL.y, z: PALACE_SPOT.z + SCRIBES_SIDE.middle };
const NOTHING = "polygon(0 0)";
let covered = false;
let visible = false; // the room can be seen through its door

export const scribeIsOpen = () => covered;

// `given` is whether the orders are sealed, and `changed` is told whenever somebody has been sent somewhere. Says whether you got
// there, because you can turn back on the way.
export async function flyToScribe(given, changed) {
  const page = byId("work");
  page.classList.add("on-the-way");
  if (!visible) {
    page.style.clipPath = NOTHING;
  }
  document.body.classList.add("at-court", "at-the-scribe");
  turn.ready = false;
  const there = flyToCourt(true);
  await enterRoom(given, changed);
  if (page.hidden) {
    leaveRoom();
    return false;
  }
  turn.ready = visible = true;
  await there;
  if (!withTheScribe() || inTheAir() || page.hidden) {
    return false;
  }
  page.style.clipPath = "";
  page.classList.remove("on-the-way");
  standStill();
  covered = true;
  return true;
}

// The room stays in view until you are out of its door.
export function leaveScribe() {
  covered = false;
  byId("work").classList.toggle("on-the-way", visible);
  leaveRoom();
}

// Every frame on the way in and out: the room as you see it from where you are in the court.
export function lookThroughTheDoor() {
  if (!visible) {
    return;
  }
  const page = byId("work");
  if (!turn.at) {
    page.style.clipPath = NOTHING;
    if (page.hidden) {
      visible = false;
      leftTheScribe();
      page.classList.remove("on-the-way");
      standStill();
    }
    return;
  }
  camera.updateMatrixWorld();
  const shape = throughTheDoor() ? null : doorOnScreen();
  page.style.clipPath = shape ? `polygon(${shape.map(([x, y]) => `${x}% ${y}%`).join()})` : "";
  if (shape?.length === 1) {
    return; // it isn't in view yet
  }
  const { x, y, z } = camera.position;
  seeFromTheCourt(
    { into: DOOR.x - x, up: y - DOOR.y, along: DOOR.z - z, quaternion: camera.quaternion, lens: camera.fov },
    towardsTheScrolls(),
  );
}

function doorOnScreen() {
  const { halfWidth, height } = SCRIBES_DOOR;
  const corners = [
    [0, -1],
    [0, 1],
    [1, 1],
    [1, -1],
  ].map(([up, side]) =>
    new Vector3(DOOR.x, DOOR.y + up * height, DOOR.z + side * halfWidth).applyMatrix4(
      camera.matrixWorldInverse,
    ),
  );
  return outline(inFront(corners), camera.projectionMatrix);
}
