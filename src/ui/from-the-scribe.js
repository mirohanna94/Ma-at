// Talks that begin in the room where the orders are written, and go on in the court: "Go to war", and "You're hiding something".
import { confrontVizier } from "../events/crooked-vizier.js";
import { goToWar } from "../lands/war-council.js";
import { backToPalace } from "../movement/camera.js";
import { sound } from "../sound/music.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

async function talkAtCourt(begin) {
  sound.sfx("page");
  backToPalace();
  await openSheet(null); // the camera leaves the court first
  await showDialog(begin());
  refreshHud();
  saveGame();
  runQueue();
}
export const warFromTheScribe = () => talkAtCourt(goToWar);
export const accuseVizier = () => talkAtCourt(confrontVizier);
