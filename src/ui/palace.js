// Walking through the palace. The camera rises over its rooms (src/movement/palace-camera.js), and here are their names and
// what to tap. In a room it goes up to the painted wall, and the page shows the same painting behind the conversation.
import { paintingIn } from "../art/palace-rooms.js";
import { canWalkThePalace, goInto, placeName, placeSign } from "../events/palace.js";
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
    Object.keys(PAINTED_ROOMS).map((place) => {
      const { near, wall, left, right } = ROOMS[place];
      return [place, outlineOf({ near, far: wall, left, right, high: 0.95 })];
    }),
  ),
  throne: outlineOf({
    near: -COURT.halfWidth,
    far: COURT.halfWidth,
    left: COURT.back,
    right: 0,
    high: 0,
  }),
};

// One place to go into: a button with the outline of the room. Its sign and its name are painted on the floor, as large as the
// room is wide, and lie over the button, because its outline would cut them off.
function placeButton(place, corners) {
  const button = make("button", "place");
  button.type = "button";
  button.ariaLabel = placeName(place);
  button.style.clipPath = "polygon(" + corners.map(([x, y]) => x + "% " + y + "%").join(",") + ")";
  button.onclick = () => enter(place);
  const name = make("span", "place-name", placeName(place));
  const sign = make("i", "", placeSign(place));
  sign.dataset.sign = sign.textContent;
  name.prepend(sign);
  name.ariaHidden = true;
  const [[x0, front], [x1], , [, back]] = corners;
  name.style.left = clamp((x0 + x1) / 2, 12, 88) + "%";
  name.style.top = `min(${front - (front - back) * 0.42}%, 100% - 2.8em)`;
  name.style.setProperty("--wide", x1 - x0 + "vw");
  return [button, name];
}

function showPlaces() {
  const aspect = innerWidth / innerHeight;
  page()
    .querySelector(".view")
    .replaceChildren(
      ...Object.entries(PLACES).flatMap(([place, corners]) =>
        placeButton(
          place,
          corners.map((corner) => onScreen(corner, aspect).map((share) => share * 100)),
        ),
      ),
    );
}

// Rises over the rooms, from the wall of the court or from the Nile.
export async function riseOverPalace() {
  await readyRooms();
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

async function enter(place) {
  if (busy) {
    return;
  }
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
  const scene = goInto(place);
  // Some answers lead out of the palace, to a part of the screen that the scene knows nothing about.
  scene.opts = scene.opts?.map((option) =>
    option.go ? { ...option, f: () => ((next = option.go), null) } : option,
  );
  if (walking) {
    moving(true);
    const atTheDoor = ROOM_WALLS[scene.room] !== PAINTED_ROOMS[place];
    await goInside(place, paintingIn(place), BEGINS_AT[place], atTheDoor);
  }
  await showDialog(scene);
  const happened = state.q.length || state.aud !== months; // a month has gone by, and it has brought things with it
  if (walking && (next || happened)) {
    await leavePalace();
  } else if (walking) {
    refreshHud();
    await comeOutside();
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
  page().prepend(make("div", "view"));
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
  addEventListener("resize", () => page().hidden || showPlaces());
}
