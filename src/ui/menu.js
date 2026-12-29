// The pause menu, an upright stone like those the pharaohs set up beside the river: music, back to the title wall, and going out at night.
import { goOutAtNight } from "../events/night.js";
import { byId } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { carveHeading, engrave, makeStone, smoothOver } from "./big-stone.js";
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
  const pause = byId("mpop");
  const show = (open) => {
    sound.sfx("page");
    byId("info").hidden = true;
    pause.hidden = !open;
    if (open) {
      showMusic(sound.on);
      showNewPages();
      carveHeading(pause);
    }
    byId("more").setAttribute("aria-expanded", String(open));
  };
  byId("more").onclick = () => show(pause.hidden);
  byId("resume").onclick = () => show(false);
  pause.addEventListener("click", (event) => event.target === pause && show(false));
  addEventListener("keydown", (event) => event.key === "Escape" && !pause.hidden && show(false));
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
