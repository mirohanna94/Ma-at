// The palace seen from above with its roof off. Tap a place to go in. The pictures are made by tools/palace-walk/.
import { PALACE_VIEWS } from "../assets/palace-places.js";
import { canWalkThePalace, goInto, placeName } from "../events/palace.js";
import { byId, make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { setUpDoorways } from "./court-doors.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { slipOut } from "./menu.js";
import { fromThePalace } from "./sailing.js";
import { busy, setBusy } from "./session.js";
import { openCourt, openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";
import { palaceShape, readyCourt, readyPicture } from "./wall-picture.js";
import { openWorkers } from "./workers-sheet.js";

const ROOM_AROUND = 0.94; // how much of the screen the palace may fill
const TITLE = 64; // kept free at the top

let shown; // which picture is up, and its size

function fitToScreen() {
  if (byId("palace").hidden) {
    return;
  }
  if (shown.shape !== palaceShape()) {
    openPalace(); // the phone was turned
    return;
  }
  const { wide, high, palace } = PALACE_VIEWS[shown.shape];
  const [left, top, right, bottom] = palace.map((part) => part / 100);
  const scale = Math.min(
    (innerWidth * ROOM_AROUND) / ((right - left) * wide),
    ((innerHeight - TITLE) * ROOM_AROUND) / ((bottom - top) * high),
  );
  const { style } = shown.view;
  style.width = wide * scale + "px";
  style.height = high * scale + "px";
  style.left = innerWidth / 2 - ((left + right) / 2) * wide * scale + "px";
  style.top = (innerHeight + TITLE) / 2 - ((top + bottom) / 2) * high * scale + "px";
}

// One place to go into: a button with the outline of the room, and its name on the floor.
function placeButton(place, corners) {
  const button = make("button", "place");
  button.type = "button";
  button.style.clipPath = "polygon(" + corners.map(([x, y]) => x + "% " + y + "%").join(",") + ")";
  const name = make("span", "", placeName(place));
  const [[x0, front], [x1], , [, back]] = corners;
  name.style.left = (x0 + x1) / 2 + "%";
  name.style.top = front - (front - back) * 0.13 + "%";
  button.append(name);
  button.onclick = () => enter(place);
  return button;
}

async function openPalace() {
  const shape = palaceShape();
  const picture = await readyPicture("rooms/palace-" + shape);
  const view = make("div", "view");
  if (picture) {
    view.append(picture);
  }
  view.append(
    ...Object.entries(PALACE_VIEWS[shape].places).map(([place, corners]) => placeButton(place, corners)),
  );
  byId("palace").querySelector(".view")?.remove();
  byId("palace").prepend(view);
  shown = { shape, view };
  byId("palace").hidden = false;
  fitToScreen();
}

export function closePalace() {
  byId("palace").hidden = true;
}

// Leaves the palace, or the stones in the court if you went in from there.
function backToEgypt() {
  closePalace();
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
  const months = state.aud;
  let next;
  const scene = goInto(place);
  // Some answers lead out of the palace, to a part of the screen that the scene knows nothing about.
  scene.opts = scene.opts?.map((option) =>
    option.go ? { ...option, f: () => ((next = option.go), null) } : option,
  );
  await showDialog(scene);
  setBusy(false);
  if (next === "court") {
    closePalace();
    openCourt();
  } else if (next === "work") {
    await readyCourt();
    closePalace();
    openWorkers();
  } else if (next === "night") {
    closePalace();
    slipOut();
  } else if (state.q.length || state.aud !== months) {
    backToEgypt(); // a month has gone by, and it has brought things with it
    runQueue();
  } else {
    refreshHud();
  }
}

// From the court wall, or by tapping the palace on the map.
export function walkThePalace() {
  if (busy || !canWalkThePalace()) {
    return;
  }
  sound.start();
  sound.sfx("page");
  if (state.port != null || byId("court").hidden) {
    openSheet(null); // otherwise you are in the court already, and come back to it
  }
  byId("info").hidden = true;
  fromThePalace(() => {
    setBusy(false);
    openPalace();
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
  byId("pout").onclick = () => {
    if (!busy) {
      sound.sfx("page");
      closePalace();
    }
  };
  addEventListener("resize", fitToScreen);
}
