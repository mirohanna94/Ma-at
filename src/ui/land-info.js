// The small window about one of the lands around Egypt, and the buttons that take the view there.
import { canaanOtherWords, canaanStanding, visitCanaan, writeToCanaan } from "../lands/canaan.js";
import { libyaOtherWords, libyaStanding, visitLibya, writeToLibya } from "../lands/libya.js";
import { visitNapata, writeToNapata } from "../lands/nubia-scenes.js";
import { otherWords, standingWords } from "../lands/nubia.js";
import { byId, make } from "../lib/dom.js";
import { PALACE_X } from "../map/geography.js";
import { CANAAN_TOWNS, FOREIGN_LANDS, LIBYAN_CAMPS } from "../map/foreign-lands.js";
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

// What each land shows of itself, where the barge goes, and who carries a message there.
const DEALINGS = {
  nubia: {
    town: "Napata",
    harbour: { x: 147, z: -5, d: 24 },
    visit: visitNapata,
    send: ["Write to Napata", writeToNapata],
    standing: standingWords,
    others: otherWords,
  },
  libya: {
    town: "the chief’s camp",
    journey: "Ride to",
    harbour: { x: LIBYAN_CAMPS[1].x, z: LIBYAN_CAMPS[1].z, d: 24 },
    visit: visitLibya,
    send: ["Send word to the chief", writeToLibya],
    standing: libyaStanding,
    others: libyaOtherWords,
  },
  canaan: {
    town: "Byblos",
    harbour: { x: CANAAN_TOWNS.byblos.x, z: CANAAN_TOWNS.byblos.z, d: 24 },
    visit: visitCanaan,
    send: ["Write to Byblos", writeToCanaan],
    standing: canaanStanding,
    others: canaanOtherWords,
  },
};

function dealings(land, infoEl) {
  const { town, journey = "Sail to", harbour, visit, send, standing, others } = DEALINGS[land];
  const ruled = !!state.lands?.[land]?.under;
  const go = make("button", "goto", boatReady() && !state.childhood ? `${journey} ${town}` : whyNoBoat());
  go.type = "button";
  go.disabled = !boatReady() || !!state.childhood;
  if (!go.disabled) {
    go.append(make("small", "", "Takes the rest of the season"));
  }
  go.onclick = () => {
    infoEl.hidden = true;
    sound.sfx("drop");
    lookAtPlace(harbour);
    showDialog(visit()).then(() => {
      backToPalace(PALACE_X);
      refreshHud();
      runQueue();
    });
  };
  const write = make("button", "goto", send[0]);
  write.type = "button";
  write.hidden = ruled || !!state.childhood;
  write.onclick = () => {
    infoEl.hidden = true;
    showDialog(send[1]()).then(runQueue);
  };
  return [
    make("div", "", standing()),
    ...others().map((words) => make("div", "", words)),
    ...(ruled || state.childhood
      ? []
      : [make("div", "dim", "Your commander can tell you what a war there would take.")]),
    go,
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
    ...dealings(land, infoEl),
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
