// Opening and closing the side sheets.
import { byId } from "../lib/dom.js";
import { zoomView } from "../movement/camera.js";
import { atTheWall } from "../movement/court-flight.js";
import { letOrdersStand } from "../rules/changed-orders.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { flyIn, flyOut, leavePage, setUpFlight, straighten } from "./court-visit.js";
import { leaveScribe } from "./scribe-visit.js";
import { oneStepBack } from "../scribe/room.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";
import { readyCourt } from "./wall-picture.js";
import { openWorkers } from "./workers-sheet.js";

let openSheetName = null;
let cameFromWall = false; // whoever goes to the scribe from the wall comes back to it

// Without a name, closes whatever is open. That sends the camera back to the Nile.
export function openSheet(name) {
  if (openSheetName === "court" && name !== "court") {
    leavePage();
  }
  if (openSheetName === "work" && name !== "work") {
    leaveScribe();
  }
  byId("mpop").hidden = true;
  byId("info").hidden = true;
  letOrdersStand(); // whoever leaves without saying so be it hasn't changed anything
  cameFromWall = name === "work" && openSheetName === "court";
  openSheetName = name;
  for (const sheetId of ["court", "work"]) {
    byId(sheetId).hidden = sheetId !== name;
  }
  byId("hud").classList.toggle("sheeted", !!name);
  byId("hud").classList.toggle("ordering", name === "work");
  if (name) {
    byId(name).scrollTop = 0;
  } else if (atTheWall()) {
    return flyOut();
  }
  return Promise.resolve();
}

let waiting = false;

export async function openCourt() {
  if (busy || waiting) {
    return;
  }
  if (state.opening) {
    openWorkers(); // the court waits until the first orders are sealed
    return;
  }
  sound.start();
  sound.sfx("page");
  // The camera sets off once everybody can be drawn on the wall.
  waiting = true;
  await readyCourt();
  waiting = false;
  if (!busy && !openSheetName) {
    await goToCourt();
  }
}

// The flight itself, also for somebody who has just come home by boat. Says whether you got there.
export function goToCourt() {
  openSheet("court");
  refreshHud();
  return flyIn();
}

// Done with the scribe: back to the wall, or to the Nile, wherever the pharaoh came from.
export function leaveTheScribe() {
  if (cameFromWall) {
    return goToCourt();
  }
  openSheet(null);
  refreshHud();
}

const leaveSheet = () => {
  sound.sfx("page");
  if (openSheetName === "work") {
    fitWorkers();
    leaveTheScribe();
    return;
  }
  openSheet(null);
  refreshHud();
};

// Nothing lies over the wall, and nobody is talking.
const facingTheWall = () =>
  openSheetName === "court" &&
  !busy &&
  ["palace", "mpop", "door", "book", "families", "sebayt"].every((id) => byId(id).hidden);

const beforeTheScribe = () =>
  openSheetName === "work" &&
  !busy &&
  !byId("work").classList.contains("settling") &&
  ["palace", "mpop", "door", "book", "families", "sebayt", "trades", "guilds", "armies", "callup"].every(
    (id) => byId(id).hidden,
  );

export function setUpSheets() {
  for (const button of document.querySelectorAll(".sheet .x")) {
    button.onclick = leaveSheet;
  }
  byId("s2").onclick = openCourt;
  // The boat on the wall. The camera rises straight from the court to all of Egypt, where you choose a city.
  byId("sail").onclick = () => {
    if (!busy) {
      sound.sfx("page");
      openSheet(null);
      zoomView(99);
      refreshHud();
    }
  };
  setUpFlight();
  // Backing out works as on the map: zoom out, or press Escape.
  addEventListener(
    "keydown",
    (event) =>
      event.key === "Escape" && (facingTheWall() || (beforeTheScribe() && !oneStepBack())) && leaveSheet(),
  );
  addEventListener("wheel", (event) => {
    const page = byId("court");
    if (event.deltaY > 20 && facingTheWall() && page.scrollHeight <= page.clientHeight + 1) {
      leaveSheet();
    }
  });
  // Turning the phone changes how many people fit in a row.
  addEventListener("resize", () => {
    if (openSheetName === "court") {
      refreshHud();
      straighten();
    }
  });
  byId("s3").onclick = () => {
    if (!busy) {
      sound.start();
      sound.sfx("page");
      zoomView(99);
      refreshHud();
    }
  };
}
