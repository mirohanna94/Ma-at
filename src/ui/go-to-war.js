// "Go to war", from the room where the orders are written.
import { goToWar } from "../lands/war-council.js";
import { backToPalace } from "../movement/camera.js";
import { sound } from "../sound/music.js";
import { showDialog } from "./dialog.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export async function warFromTheScribe() {
  sound.sfx("page");
  backToPalace();
  await openSheet(null); // the camera leaves the court first
  await showDialog(goToWar());
  runQueue();
}
