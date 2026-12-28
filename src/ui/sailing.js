// The sailing scenes: out to a city, and home again when the season ends.
import { byId } from "../lib/dom.js";
import { PALACE_QUAY_X, PALACE_X, riverZ } from "../map/geography.js";
import { barge } from "../movement/boats.js";
import { backToPalace, viewGoal } from "../movement/camera.js";
import { endVoyage, startVoyage } from "../movement/voyage.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { SEASONS } from "../text/places.js";
import { showDialog } from "./dialog.js";
import { setBusy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export function sailTo(spot, arrive, cityIndex, ruined) {
  const eastward = spot.x > barge.st.x;
  state.port = cityIndex;
  state.portOld = ruined ? 1 : 0;
  sail(
    spot,
    (eastward ? "Upriver to " : "Downriver to ") + CITIES[cityIndex].n,
    eastward ? "The wind’s behind you. Tap to skip." : "The river does half the work. Tap to skip.",
    () => {
      viewGoal.x = spot.x;
      viewGoal.z = (spot.z - riverZ(spot.x) * 0.6) * 0.5 + 1;
    },
    () => {
      const done = arrive();
      if (done) {
        showDialog(done).then(runQueue);
      } else {
        setBusy(false);
      }
    },
  );
}

// Court is held at the palace, so a pharaoh who is in a city goes home first.
export function fromThePalace(then) {
  if (state.port == null) {
    then();
    return;
  }
  state.port = null;
  sailHome(then, "A new month begins. Tap to skip.");
}

export function sailHome(then, hint = SEASONS[state.season].n + " begins. Tap to skip.") {
  sail(
    {
      x: PALACE_QUAY_X,
      z: riverZ(PALACE_QUAY_X) - 1,
    },
    "Home to the palace",
    hint,
    () => {
      backToPalace(PALACE_X);
    },
    then,
  );
}

function sail(spot, title, hint, lookAround, then) {
  setBusy(true);
  openSheet(null);
  backToPalace(barge.st.x);
  const zoomBefore = viewGoal.d;
  const hudEl = byId("hud");
  viewGoal.d = Math.min(zoomBefore, innerWidth < innerHeight ? 34 : 25);
  viewGoal.z = 0;
  const voyage = startVoyage(spot);
  hudEl.classList.add("sailing");
  byId("sailn").textContent = title;
  byId("sailh").textContent = hint;
  byId("sailc").hidden = false;
  sound.sfx("page");
  let skipped = 0;
  let timer = 0;
  const arrive = () => {
    if (!skipped) {
      skipped = 1;
      clearTimeout(timer);
      removeEventListener("pointerdown", skip, true);
      endVoyage(spot);
      viewGoal.d = zoomBefore;
      lookAround();
      hudEl.classList.remove("sailing");
      byId("sailc").hidden = true;
      setTimeout(then, window.__fast ? 5 : 550);
    }
  };
  const skip = (event) => {
    event.preventDefault();
    event.stopPropagation();
    arrive();
  };
  setTimeout(() => {
    if (!skipped) {
      addEventListener("pointerdown", skip, true);
    }
  }, 350);
  timer = setTimeout(arrive, window.__fast ? 10 : voyage * 1e3 + 250);
}
