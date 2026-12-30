// Walking through the palace. The camera rises over its rooms (src/movement/palace-camera.js), and here are their names and
// what to tap. In a room it goes up to the painted wall, and the page shows the same painting behind the conversation.
import { paintingIn } from "../art/palace-rooms.js";
import { lightNoSign, lightSign, putUpSigns, readySigns } from "../art/room-signs.js";
import { canWalkThePalace, goInto, paintedIn, placeName, placeSign, whatIsIn } from "../events/palace.js";
import { byId, make } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { COURT, ROOMS } from "../map/palace-spot.js";
import { comeDownAtTheWall } from "../movement/camera.js";
import {
  comeDown,
  comeOutside,
  goInside,
  hurryPalace,
  onScreen,
  overThePalace,
  palaceMoving,
  riseOver,
} from "../movement/palace-camera.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { BEGINS_AT, PAINTED_ROOMS, ROOM_WALLS } from "../text/rooms.js";
import { setUpDoorways } from "./court-doors.js";
import { turnAway } from "./court-visit.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { slipOut } from "./menu.js";
import { fromThePalace } from "./sailing.js";
import { busy, setBusy } from "./session.js";
import { goToCourt, openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";
import { readyRooms } from "./wall-picture.js";

const page = () => byId("palace");
const moving = (yes) => page().classList.toggle("moving", yes);

// The outline of a place, from the floor in front to the top of the wall behind it: left, right, and back again.
const outlineOf = ({ near, far, left, right, high }) => [
  { x: near, y: 0, z: left },
  { x: near, y: 0, z: right },
  { x: far, y: high, z: right },
  { x: far, y: high, z: left },
];

const PLACES = {
  ...Object.fromEntries(
    Object.entries(ROOMS).map(([place, { near, wall, left, right }]) => [
      place,
      outlineOf({ near, far: wall, left, right, high: 0.95 }),
    ]),
  ),
  throne: outlineOf({
    near: -COURT.halfWidth,
    far: COURT.halfWidth,
    left: COURT.back,
    right: 0,
    high: 0,
  }),
};

// What a place is used for in this reign. The court and the rooms are always where they are.
const usedFor = (place) => (place === "throne" ? place : whatIsIn(place));

// Lamplight falls into the room that you point at, and everything around it grows dim.
function lightRoom(place, corners) {
  const [xs, ys] = [0, 1].map((axis) => corners.map((corner) => corner[axis]));
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const lamp = page().querySelector(".lamp");
  lamp.style.setProperty("--at", `${(left + right) / 2}% ${(top + bottom) / 2}%`);
  lamp.style.setProperty("--wide", (right - left) * 0.95 + "vw");
  lamp.style.setProperty("--high", (bottom - top) * 1.05 + "vh");
  lamp.classList.add("lit");
  lightNoSign();
  lightSign(place, true);
}

function lightNoRoom() {
  page().querySelector(".lamp").classList.remove("lit");
  lightNoSign();
}

// One place to go into: a button with the outline of the room. The name of the place is on a stone in the palace itself, which
// lights up together with the room (see src/art/room-signs.js).
function placeButton(place, corners) {
  const button = make("button", "place");
  button.type = "button";
  button.ariaLabel = placeName(usedFor(place));
  button.style.clipPath = "polygon(" + corners.map(([x, y]) => x + "% " + y + "%").join(",") + ")";
  button.onpointerenter = button.onpointerdown = button.onfocus = () => lightRoom(place, corners);
  button.onpointerleave = button.onblur = lightNoRoom;
  button.onclick = () => enter(place);
  return button;
}

const putUpNames = () =>
  putUpSigns(
    Object.fromEntries(
      Object.keys(PLACES).map((place) => [
        place,
        { sign: placeSign(usedFor(place)), name: placeName(usedFor(place)) },
      ]),
    ),
    innerWidth / innerHeight < 1,
  );

function showPlaces() {
  const aspect = innerWidth / innerHeight;
  page()
    .querySelector(".view")
    .replaceChildren(
      ...Object.entries(PLACES).map(([place, corners]) =>
        placeButton(
          place,
          corners.map((corner) => onScreen(corner, aspect).map((share) => share * 100)),
        ),
      ),
    );
}

// Rises over the rooms, from the wall of the court or from the Nile.
export async function riseOverPalace() {
  await Promise.all([readyRooms(), readySigns()]);
  putUpNames();
  if (!byId("court").hidden) {
    turnAway();
  }
  moving(true);
  page().hidden = false;
  document.body.classList.add("in-palace");
  await riseOver();
  if (overThePalace() && !palaceMoving()) {
    showPlaces();
    moving(false);
  }
}

// Goes down again, to the wall of the court or to the Nile, whichever you came from.
async function leavePalace(toCourt = !byId("court").hidden) {
  moving(true);
  document.body.classList.remove("in-palace");
  if (toCourt) {
    comeDownAtTheWall();
    await goToCourt();
  } else {
    await comeDown();
  }
  page().hidden = true;
}

// Whoever came in from the stones in the court goes back to the Nile.
function backToEgypt() {
  if (!byId("work").hidden) {
    fitWorkers();
    openSheet(null);
  }
}

// `place` is a room of the 3D palace, or what one is used for, if you came through a doorway of the court.
async function enter(place) {
  if (busy) {
    return;
  }
  lightNoRoom();
  sound.sfx("page");
  const walking = !page().hidden;
  if (place === "throne") {
    setBusy(true);
    await leavePalace(true);
    setBusy(false);
    return;
  }
  setBusy(true);
  const months = state.aud;
  let next;
  const scene = walking ? goInto(whatIsIn(place), place) : goInto(place);
  // Some answers lead out of the palace, to a part of the screen that the scene knows nothing about.
  scene.opts = scene.opts?.map((option) =>
    option.go ? { ...option, f: () => ((next = option.go), null) } : option,
  );
  if (walking) {
    moving(true);
    const painted = paintedIn(place);
    const atTheDoor = ROOM_WALLS[scene.room] !== PAINTED_ROOMS[painted];
    await goInside(place, paintingIn(place), BEGINS_AT[painted], atTheDoor);
  }
  await showDialog(scene);
  const happened = state.q.length || state.aud !== months; // a month has gone by, and it has brought things with it
  if (walking && (next || happened)) {
    await leavePalace();
  } else if (walking) {
    refreshHud();
    await readyRooms(true); // somebody may have moved in or out
    putUpNames();
    await comeOutside();
    showPlaces();
    moving(false);
  }
  setBusy(false);
  if (next === "night") {
    slipOut();
  } else if (happened) {
    backToEgypt();
    runQueue();
  } else {
    refreshHud();
  }
}

// From the court wall, or by tapping the palace on the map.
export function walkThePalace() {
  if (busy || !page().hidden || !canWalkThePalace()) {
    return;
  }
  sound.start();
  sound.sfx("page");
  if (state.port != null || byId("court").hidden) {
    openSheet(null); // otherwise you are in the court already, and come back to it
  }
  byId("info").hidden = true;
  fromThePalace(async () => {
    setBusy(true);
    await riseOverPalace();
    setBusy(false);
  });
}

// Through a doorway beside the stones. If nothing happens in there, you come back to the stones.
function enterFromTheCourt(place) {
  if (busy) {
    return;
  }
  if (state.port == null) {
    enter(place);
    return;
  }
  backToEgypt();
  fromThePalace(() => {
    setBusy(false);
    enter(place);
  });
}

export function setUpPalace() {
  setUpDoorways(enterFromTheCourt);
  byId("walk").onclick = walkThePalace;
  page().prepend(make("div", "lamp"), make("div", "view"));
  const leave = async () => {
    if (!busy && !page().hidden) {
      sound.sfx("page");
      setBusy(true);
      await leavePalace();
      setBusy(false);
      refreshHud();
    }
  };
  byId("pout").onclick = leave;
  addEventListener("keydown", (event) => event.key === "Escape" && byId("sebayt").hidden && leave());
  page().addEventListener("pointerdown", () => palaceMoving() && hurryPalace());
  addEventListener("resize", () => {
    if (!page().hidden) {
      putUpNames();
      showPlaces();
    }
  });
}
