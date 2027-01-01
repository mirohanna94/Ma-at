// Starts the game: builds the map, connects the buttons, then draws a frame over and over.
import { setUpTheDoor } from "./ui/at-the-door.js";
import { buildLandButtons } from "./ui/land-info.js";
import { buildWorld } from "./art/build-world.js";
import { watchWindowSize } from "./movement/camera.js";
import { drawFrame } from "./movement/frame.js";
import { newGame } from "./rules/new-game.js";
import { hushWhenHidden } from "./sound/music.js";
import { positionLabels } from "./ui/labels.js";
import { setUpMapInput } from "./ui/map-input.js";
import { buildMapTags } from "./ui/map-tags.js";
import { setUpMenu, setUpNightButton } from "./ui/menu.js";
import { setUpWhatNext } from "./ui/what-next.js";
import { setUpPalace } from "./ui/palace.js";
import { setUpRefresh } from "./ui/refresh-button.js";
import { setUpReviewFlags } from "./ui/review-flags.js";
import { setUpBook } from "./ui/scribe-book.js";
import { setUpSebayt } from "./ui/sebayt.js";
import { setUpSheets } from "./ui/sheets.js";
import { scrollIsOpen } from "./ui/scroll.js";
import { lookThroughTheDoor, scribeIsOpen } from "./ui/scribe-visit.js";
import { setUpStart } from "./ui/start-game.js";
import { setUpTitle, titleOpen } from "./ui/title-wall.js";
import { loadWallsEarly } from "./ui/wall-picture.js";
import { offerGardensNearby } from "./ui/move-gardens.js";
import { senetTable, setUpTurnButtons } from "./ui/turn.js";
import { setUpQuay } from "./ui/quay-view.js";
import { setUpWorkersSheet } from "./ui/workers-sheet.js";
import "./ui/try-mines.js";
import { keepSpeed } from "./art/steady-speed.js";

let framesDrawn = 0;
let lastFrame = 0;

function loop(now) {
  if ((senetTable && senetTable.open) || scrollIsOpen() || scribeIsOpen()) {
    lastFrame = now;
    requestAnimationFrame(loop);
    return;
  }
  const seconds = Math.min(0.05, (now - lastFrame) / 1e3 || 0.016);
  const before = lastFrame;
  lastFrame = now;
  if (!titleOpen || (framesDrawn = framesDrawn + 1) < 5) {
    keepSpeed((now - before) / 1e3);
    drawFrame(seconds);
    lookThroughTheDoor();
    positionLabels();
    offerGardensNearby();
  }
  requestAnimationFrame(loop);
}

buildWorld();
newGame();
setUpTurnButtons();
setUpMenu();
setUpWhatNext();
setUpTheDoor();
buildMapTags();
buildLandButtons();
setUpMapInput();
setUpSheets();
setUpWorkersSheet();
setUpQuay();
setUpBook();
setUpSebayt();
setUpNightButton();
setUpPalace();
setUpTitle();
setUpStart();
hushWhenHidden();
watchWindowSize();
setUpRefresh();
setUpReviewFlags();
requestAnimationFrame(loop);
// Only once the game itself is up, so that the pictures never hold it back.
addEventListener("load", loadWallsEarly);
