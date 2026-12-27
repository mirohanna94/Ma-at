// The sailing scene on the way to a city.
import { byId } from "../lib/dom.js";
import { riverZ } from "../map/geography.js";
import { barge } from "../movement/boats.js";
import { backToPalace, viewGoal } from "../movement/camera.js";
import { endVoyage, startVoyage } from "../movement/voyage.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { showDialog } from "./dialog.js";
import { setBusy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export function sailTo(spot, arrive, cityIndex, ruined) {
  setBusy(true);
  openSheet(null);
  backToPalace(barge.st.x);
  const zoomBefore = viewGoal.d;
  const eastward = spot.x > barge.st.x;
  const hudEl = byId("hud");
  state.port = cityIndex;
  state.portOld = ruined ? 1 : 0;
  viewGoal.d = Math.min(zoomBefore, innerWidth < innerHeight ? 34 : 25);
  viewGoal.z = 0;
  const voyage = startVoyage(spot);
  hudEl.classList.add("sailing");
  byId("sailn").textContent = (eastward ? "Upriver to " : "Downriver to ") + CITIES[cityIndex].n;
  byId("sailh").textContent = eastward
    ? "The wind’s behind you. Tap to skip."
    : "The river does half the work. Tap to skip.";
  byId("sailc").hidden = false;
  sound.sfx("page");
  let skipped = 0;
  let timer = 0;
  const arrive2 = () => {
    if (!skipped) {
      skipped = 1;
      clearTimeout(timer);
      removeEventListener("pointerdown", skip, true);
      endVoyage(spot);
      viewGoal.x = spot.x;
      viewGoal.z = (spot.z - riverZ(spot.x) * 0.6) * 0.5 + 1;
      viewGoal.d = zoomBefore;
      hudEl.classList.remove("sailing");
      byId("sailc").hidden = true;
      setTimeout(
        () => {
          const done = arrive();
          if (done) {
            showDialog(done).then(runQueue);
          } else {
            setBusy(false);
          }
        },
        window.__fast ? 5 : 550,
      );
    }
  };
  const skip = (event) => {
    event.preventDefault();
    event.stopPropagation();
    arrive2();
  };
  setTimeout(() => {
    if (!skipped) {
      addEventListener("pointerdown", skip, true);
    }
  }, 350);
  timer = setTimeout(arrive2, window.__fast ? 10 : voyage * 1e3 + 250);
}
