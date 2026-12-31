// The sailing scenes: out to a city, and home again when the season ends.
import { homeName } from "../palace/name.js";
import { citySpot, mooringSpot } from "../art/spots.js";
import { byId } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { fromRiver, PALACE_QUAY_X, PALACE_X, riverZ } from "../map/geography.js";
import { barge } from "../movement/boats.js";
import { backToPalace, viewGoal } from "../movement/camera.js";
import { endSeasonTurn, startSeasonTurn } from "../movement/season-turn.js";
import { endVoyage, startVoyage } from "../movement/voyage.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { SEASONS } from "../text/places.js";
import { loadCityEarly } from "./city-view.js";
import { showDialog } from "./dialog.js";
import { hideFamilyTalk, startFamilyTalk } from "./on-the-water.js";
import { setBusy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

// Seconds for each unit of river. The way home at the end of a season is slow enough to watch the season change.
const OUTWARD = 0.13;
const HOMEWARD = 0.18;
// A trip to a place nearby still lasts about this long, but the barge never crawls.
const SHORTEST_TRIP = 8;
const SLOWEST = 0.4;
const SKIPPED = 900; // after a skipped trip the camera has further to rise

const palaceQuay = () => ({ x: PALACE_QUAY_X, z: riverZ(PALACE_QUAY_X) - fromRiver(1) });

export function sailTo(spot, arrive, cityIndex, ruined) {
  goByRiver(spot, cityIndex, ruined, () => {
    const done = arrive();
    if (done) {
      showDialog(done).then(runQueue);
    } else {
      setBusy(false);
    }
  });
}

// Carries on with whatever was happening once the barge is there.
export const sailInScene = (cityIndex) =>
  new Promise((arrived) => goByRiver(citySpot(cityIndex), cityIndex, 0, arrived));

function goByRiver(spot, cityIndex, ruined, arrived) {
  const eastward = spot.x > barge.st.x;
  state.port = cityIndex;
  state.portOld = ruined ? 1 : 0;
  loadCityEarly(cityIndex);
  sail(
    ruined ? spot : mooringSpot(cityIndex),
    (eastward ? "Upriver to " : "Downriver to ") + CITIES[cityIndex].n,
    eastward ? "The wind’s behind you. Tap to skip." : "The river does half the work. Tap to skip.",
    () => {
      viewGoal.x = spot.x;
      viewGoal.z = (spot.z - riverZ(spot.x) * 0.6) * 0.5 + 1;
    },
    arrived,
  );
}

// Court is held at the palace, so a pharaoh who is in a city goes home first. No season turns, so it is a quicker trip.
export function fromThePalace(then) {
  if (state.port == null) {
    then();
    return;
  }
  state.port = null;
  sail(palaceQuay(), "Home to " + homeName(), "A new month begins. Tap to skip.", comeAshore, then);
}

export function sailHome(then) {
  const fromX = barge.st.x;
  startSeasonTurn();
  const seconds = sail(
    palaceQuay(),
    "Home to " + homeName(),
    SEASONS[state.season].n + " begins. Tap to skip.",
    () => {
      endSeasonTurn();
      comeAshore();
    },
    then,
    HOMEWARD,
  );
  startFamilyTalk(fromX, PALACE_QUAY_X, seconds);
}

// They are home now, and nobody is on board until the next trip.
function comeAshore() {
  if ("aboard" in state) {
    state.aboard = null;
  }
  backToPalace(PALACE_X);
}

function sail(spot, title, hint, lookAround, then, usual = OUTWARD) {
  const slowness = clamp((SHORTEST_TRIP - 2.6) / Math.abs(spot.x - barge.st.x), usual, SLOWEST);
  setBusy(true);
  openSheet(null);
  backToPalace(barge.st.x);
  const zoomBefore = viewGoal.d;
  const hudEl = byId("hud");
  viewGoal.d = Math.min(zoomBefore, innerWidth < innerHeight ? 34 : 25);
  viewGoal.z = 0;
  const voyage = startVoyage(spot, slowness);
  hudEl.classList.add("sailing");
  byId("sailn").textContent = title;
  byId("sailh").textContent = hint;
  byId("sailc").hidden = false;
  sound.sfx("page");
  let skipped = 0;
  let timer = 0;
  const arrive = (early) => {
    if (!skipped) {
      skipped = 1;
      clearTimeout(timer);
      hideFamilyTalk();
      removeEventListener("pointerdown", skip, true);
      endVoyage(spot);
      viewGoal.d = zoomBefore;
      lookAround();
      hudEl.classList.remove("sailing");
      byId("sailc").hidden = true;
      setTimeout(then, window.__fast ? 5 : early === true ? SKIPPED : 550);
    }
  };
  const skip = (event) => {
    event.preventDefault();
    event.stopPropagation();
    arrive(true);
  };
  setTimeout(() => {
    if (!skipped) {
      addEventListener("pointerdown", skip, true);
    }
  }, 350);
  timer = setTimeout(arrive, window.__fast ? 10 : voyage * 1e3 + 250);
  return voyage;
}
