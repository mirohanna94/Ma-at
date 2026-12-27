// Opening and closing the side sheets.
import { byId } from "../lib/dom.js";
import { zoomView } from "../movement/camera.js";
import { state } from "../rules/state.js";
import { fitWorkers } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";

let openSheetName = null;

export function openSheet(name) {
  byId("mpop").hidden = true;
  byId("info").hidden = true;
  openSheetName = name;
  for (const sheetId of ["court", "work"]) {
    byId(sheetId).hidden = sheetId !== name;
  }
  byId("hud").classList.toggle("sheeted", !!name);
  if (name) {
    byId(name).scrollTop = 0;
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
  byId("s2").onclick = () => {
    if (!busy) {
      sound.start();
      sound.sfx("page");
      openSheet("court");
    }
  };
  byId("s3").onclick = () => {
    if (!busy) {
      sound.start();
      sound.sfx("page");
      state.sailed = state.turn;
      zoomView(99);
      refreshHud();
    }
  };
}
