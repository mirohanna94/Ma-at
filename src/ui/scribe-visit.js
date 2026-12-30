// Going to the scribe to give out the season's work. The camera flies into the palace court and turns to its left side, and there the
// scribe's own room (src/scribe/room.js) comes into view. While it covers the screen, the map underneath isn't drawn.
import { byId } from "../lib/dom.js";
import { flyToCourt } from "../movement/camera.js";
import { facingTheScribe, inTheAir } from "../movement/court-flight.js";
import { enterRoom, leaveRoom } from "../scribe/room.js";

const FADES = 750; // as in scribe-room.css
let covered = false;
let covering = 0;

export const scribeIsOpen = () => covered;

// `given` is whether the orders are sealed, and `changed` is told whenever somebody has been sent somewhere. Says whether you got
// there, because you can turn back on the way.
export async function flyToScribe(given, changed) {
  const page = byId("work");
  page.classList.add("on-the-way");
  document.body.classList.add("at-court", "at-the-scribe");
  await Promise.all([enterRoom(given, changed), flyToCourt(true)]);
  if (!facingTheScribe() || inTheAir() || page.hidden) {
    return false;
  }
  page.classList.remove("on-the-way");
  clearTimeout(covering);
  covering = setTimeout(() => (covered = true), FADES);
  return true;
}

export function leaveScribe() {
  clearTimeout(covering);
  covered = false;
  leaveRoom();
}
