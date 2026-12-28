// Opening and closing the side sheets.
import { byId } from "../lib/dom.js";
import { zoomView } from "../movement/camera.js";
import { letOrdersStand } from "../rules/changed-orders.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";
import { readyCourt } from "./wall-picture.js";

let openSheetName = null;

export function openSheet(name) {
  byId("mpop").hidden = true;
  byId("info").hidden = true;
  letOrdersStand(); // whoever leaves without saying so be it hasn't changed anything
  openSheetName = name;
  for (const sheetId of ["court", "work"]) {
    byId(sheetId).hidden = sheetId !== name;
  }
  byId("hud").classList.toggle("sheeted", !!name);
  if (name) {
    byId(name).scrollTop = 0;
  }
}

let waiting = false;

export async function openCourt() {
  if (busy || waiting) {
    return;
  }
  sound.start();
  sound.sfx("page");
  // The wall opens whole, with everybody already on it.
  waiting = true;
  await readyCourt();
  waiting = false;
  if (!busy && !openSheetName) {
    openSheet("court");
    refreshHud();
  }
}

export function setUpSheets() {
  for (const button of document.querySelectorAll(".sheet .x")) {
    button.onclick = () => {
      sound.sfx("page");
      if (openSheetName === "work") {
        fitWorkers();
      }
      openSheet(null);
      refreshHud();
    };
  }
  byId("s2").onclick = openCourt;
  // Turning the phone changes how many people fit in a row.
  addEventListener("resize", () => {
    if (openSheetName === "court") {
      refreshHud();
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
