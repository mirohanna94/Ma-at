// The menu: music, back to the title wall, and going out at night.
import { goOutAtNight } from "../events/night.js";
import { byId } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { engrave, makeStone, smoothOver } from "./big-stone.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";
import { showNewPages } from "./sebayt.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

// Music stays engraved in the stone for as long as it is on.
function showMusic(on) {
  const music = byId("mus");
  music.setAttribute("aria-pressed", String(on));
  if (on) {
    engrave(music);
  } else {
    smoothOver(music);
  }
}

export function setUpMenu() {
  makeStone(byId("mpop"));
  byId("mus").onclick = () => {
    sound.start();
    const on = sound.toggle();
    showMusic(on);
    sound.sfx("drop");
  };
  byId("more").onclick = () => {
    sound.sfx("page");
    byId("info").hidden = true;
    const mpopEl = byId("mpop");
    mpopEl.hidden = !mpopEl.hidden;
    if (!mpopEl.hidden) {
      showMusic(sound.on);
      showNewPages();
    }
    byId("more").setAttribute("aria-expanded", String(!mpopEl.hidden));
  };
  byId("towall").onclick = () => {
    if (!busy) {
      saveGame();
    }
    location.reload();
  };
}

export function slipOut() {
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
}

export function setUpNightButton() {
  byId("night").onclick = slipOut;
}
