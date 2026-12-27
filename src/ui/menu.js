// The menu: music, back to the title wall, and going out at night.
import { goOutAtNight } from "../events/night.js";
import { byId } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export function setUpMenu() {
  byId("mus").onclick = () => {
    sound.start();
    const on = sound.toggle();
    byId("mus").classList.toggle("off", !on);
    byId("mus").textContent = on ? "Turn music off" : "Turn music on";
  };
  byId("more").onclick = () => {
    sound.sfx("page");
    byId("info").hidden = true;
    const mpopEl = byId("mpop");
    mpopEl.hidden = !mpopEl.hidden;
    byId("more").setAttribute("aria-expanded", String(!mpopEl.hidden));
  };
  byId("towall").onclick = () => {
    if (!busy) {
      saveGame();
    }
    location.reload();
  };
}

export function setUpNightButton() {
  byId("night").onclick = () => {
    if (busy || state.out) {
      return;
    }
    openSheet(null);
    sound.start();
    byId("info").hidden = true;
    const scene = goOutAtNight();
    if (scene) {
      refreshHud();
      showDialog(scene).then(runQueue);
    }
  };
}
