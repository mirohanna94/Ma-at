// The small window about one of the lands around Egypt, and the buttons that take the view there.
import { visitNapata, writeToNapata } from "../lands/nubia-scenes.js";
import { otherWords, standingWords } from "../lands/nubia.js";
import { byId, make } from "../lib/dom.js";
import { PALACE_X } from "../map/geography.js";
import { FOREIGN_LANDS } from "../map/foreign-lands.js";
import { backToPalace, lookAtPlace, screenHeight, screenWidth } from "../movement/camera.js";
import { state } from "../rules/state.js";
import { boatReady } from "../rules/time.js";
import { sound } from "../sound/music.js";
import { FOREIGN_LANDS_TEXT } from "../text/foreign-lands.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";

const whyNoBoat = () =>
  state.childhood
    ? "Your father isn’t going there"
    : state.away && state.away.king
      ? "You are at war"
      : "No time left this season";

function nubiaParts(infoEl) {
  const sail = make("button", "goto", boatReady() && !state.childhood ? "Sail to Napata" : whyNoBoat());
  sail.type = "button";
  sail.disabled = !boatReady() || !!state.childhood;
  if (!sail.disabled) {
    sail.append(make("small", "", "Takes the rest of the season"));
  }
  sail.onclick = () => {
    infoEl.hidden = true;
    sound.sfx("drop");
    lookAtPlace({ ...FOREIGN_LANDS.nubia, x: 147, z: -5, d: 24 });
    showDialog(visitNapata()).then(() => {
      backToPalace(PALACE_X);
      refreshHud();
      runQueue();
    });
  };
  const write = make("button", "goto", "Write to Napata");
  write.type = "button";
  write.hidden = !!state.lands?.nubia?.under || !!state.childhood;
  write.onclick = () => {
    infoEl.hidden = true;
    showDialog(writeToNapata()).then(runQueue);
  };
  return [
    make("div", "", standingWords()),
    ...otherWords().map((words) => make("div", "", words)),
    ...(state.lands?.nubia?.under || state.childhood
      ? []
      : [make("div", "dim", "Your commander can tell you what a war there would take.")]),
    sail,
    write,
  ];
}

export function showLandInfo(land, x, y) {
  if (busy || !state?.king) {
    return;
  }
  sound.start();
  const infoEl = byId("info");
  const words = FOREIGN_LANDS_TEXT[land];
  infoEl.replaceChildren(
    make("h3", "", words.n),
    make("div", "", words.people),
    make("div", "", words.gods),
    ...(land === "nubia" ? nubiaParts(infoEl) : []),
  );
  byId("tip").hidden = true;
  infoEl.hidden = false;
  const bounds = infoEl.getBoundingClientRect();
  infoEl.style.left = Math.max(8, Math.min(screenWidth - bounds.width - 8, x - bounds.width / 2)) + "px";
  infoEl.style.top = Math.max(84, Math.min(screenHeight - bounds.height - 10, y + 22)) + "px";
}

// The three names under "Your Egypt" in the far view take you to each land.
export function buildLandButtons() {
  const row = byId("rl");
  for (const land in FOREIGN_LANDS) {
    const button = make("button", "lk", FOREIGN_LANDS_TEXT[land].n);
    button.type = "button";
    button.onclick = () => {
      sound.sfx("page");
      lookAtPlace(FOREIGN_LANDS[land]);
    };
    row.append(button);
  }
}
