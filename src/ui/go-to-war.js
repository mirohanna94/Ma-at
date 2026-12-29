// The "Go to war" button at the foot of the war stone.
import { goToWar } from "../lands/war-council.js";
import { make } from "../lib/dom.js";
import { backToPalace } from "../movement/camera.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { showDialog } from "./dialog.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export function goToWarButton() {
  const button = make("button", "gowar stays", "Go to war");
  button.type = "button";
  button.hidden = !!state.childhood;
  button.onclick = async () => {
    sound.sfx("page");
    backToPalace();
    await openSheet(null); // the camera leaves the court first
    await showDialog(goToWar());
    runQueue();
  };
  return button;
}
