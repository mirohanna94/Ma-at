// Going to court. The people at court are carved on a real wall in the palace (src/art/court-wall.js), and the camera flies
// there (src/movement/court-flight.js). Once it stands before the wall, the page lies over it, to the pixel, so that the
// people can be pressed. On the way in and out the same drawing is on the stone itself.
import { showWriting, writeOnWall } from "../art/court-wall.js";
import { byId } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { COURT } from "../map/palace-spot.js";
import { flyBack, flyToCourt } from "../movement/camera.js";
import { awayInPalace, comeDown } from "../movement/palace-camera.js";
import { atTheWall, flight, hurryFlight, inTheAir, standBefore, turn } from "../movement/court-flight.js";
import { showChanges } from "./center-stage.js";
import { drawPagePart } from "./draw-page-part.js";
import { readyCourt } from "./wall-picture.js";

const MOST_SEEN = 1.247; // from the floor to just over the top of the wall
const BETWEEN_COLUMNS = COURT.open * 2 - 0.1;
const GAP = 6; // between the floor and what is carved, as in style.css
const SHARPEST = 2;
const LARGEST = 4096; // some phones can't show a bigger picture

const wall = () => byId("court");

// How much of the bottom of the screen shows the floor of the court. A phone needs the room for the people.
const floorShown = () => (innerHeight > 480 && innerWidth > 760 ? 0.045 : 0.015);

// On a small screen the top corners make way for the wall. The same sizes are in style.css.
const cramped = matchMedia("(max-height: 620px), (max-width: 760px) and (max-height: 700px)");
const SMALLEST = 0.6; // how far the people may shrink to fit

// Works out where to stand, so that everything carved fits between the columns, and where on the screen it goes.
function measure() {
  const floor = floorShown();
  const page = wall();
  const corners = cramped.matches ? [] : ["who", "res"];
  const top = Math.max(0, ...corners.map((id) => byId(id).getBoundingClientRect().bottom));
  const spare = () => innerHeight * (1 - floor) - GAP - top - page.scrollHeight;
  page.style.setProperty("--floor", floor * innerHeight + "px");
  page.style.setProperty("--lifted", "0px");
  page.style.removeProperty("--stand");
  if (spare() < 0) {
    const tall = parseFloat(getComputedStyle(page).getPropertyValue("--stand"));
    const rows = [...page.querySelectorAll(".register, #waysout")].reduce((sum, row) => {
      const share = Number(getComputedStyle(row).getPropertyValue("--share")) || 1;
      return sum + Number(row.style.getPropertyValue("--tallest")) * share;
    }, 0);
    page.style.setProperty("--stand", Math.max(tall * SMALLEST, tall + spare() / Math.max(1, rows)) + "px");
  }
  page.style.setProperty("--lifted", clamp(spare() * 0.45, 0, 200) + "px");
  const { width } = page.getBoundingClientRect();
  const most = cramped.matches ? COURT.wallHeight * (1 - floor) : MOST_SEEN;
  const seen = Math.min(most, (BETWEEN_COLUMNS * innerHeight) / width);
  standBefore(seen, floor);
  return { floor, step: seen / innerHeight };
}

let carved = "";

// Draws what is on the page onto the stone, in just the place where it is on the screen, unless it is there already.
function carveIntoWall() {
  const { floor, step } = measure();
  const now = [innerWidth, innerHeight, devicePixelRatio, wall().scrollTop, wall().innerHTML].join();
  if (now === carved) {
    return;
  }
  carved = now;
  const place = wall().getBoundingClientRect();
  const sharpness = Math.min(
    SHARPEST,
    Math.max(1, devicePixelRatio || 1),
    LARGEST / Math.max(place.width, place.height),
  );
  writeOnWall(drawPagePart(wall(), sharpness), {
    across: (place.left + place.width / 2 - innerWidth / 2) * step,
    up: (innerHeight * (1 - floor) - place.top - place.height / 2) * step,
    width: place.width * step,
    height: place.height * step,
  });
}

function showPage(shown) {
  wall().classList.toggle("on-the-way", !shown);
  showWriting(!shown);
}

// The wall can be seen from the river, over the gate, so it is kept up to date from there as well.
let refreshing = 0;

export function keepWallFresh() {
  straighten();
  clearTimeout(refreshing);
  refreshing = setTimeout(async () => {
    await readyCourt();
    if (wall().hidden && !byId("hud").hidden && !inTheAir()) {
      wall().hidden = false;
      wall().classList.add("on-the-way");
      carveIntoWall();
      wall().hidden = true;
    }
  }, 400);
}

// The top corners come back once you're out of the scribe's door.
export const leftTheScribe = () => !turn.at && document.body.classList.remove("at-the-scribe");

// Finishes in front of the wall, from the Nile or from above the rooms of the palace. Says whether you got there, because you can turn back on the way.
export async function flyIn() {
  leftTheScribe();
  document.body.classList.add("at-court");
  carveIntoWall();
  showPage(false);
  await Promise.all([flyToCourt(), comeDown()]);
  if (!atTheWall() || inTheAir() || awayInPalace()) {
    return false;
  }
  showPage(true);
  return true;
}

// Before the page is taken away, the stone gets what was on it.
export function leavePage() {
  if (!wall().classList.contains("on-the-way")) {
    carveIntoWall();
  }
  showWriting(true);
}

// The camera is about to turn away from the wall, but you are still at court.
export function turnAway() {
  leavePage();
  showPage(false);
}

export async function flyOut() {
  leftTheScribe();
  await flyBack();
  if (!atTheWall()) {
    document.body.classList.remove("at-court"); // the names on the map come back once the map is there again
    await showChanges(); // what was decided in front of the wall
  }
}

// After the window has changed, or somebody has lost their paint.
export function straighten() {
  if (atTheWall() && !wall().hidden) {
    if (inTheAir()) {
      carveIntoWall();
    } else {
      measure();
    }
  }
}

// A tap on the way hurries the camera on.
export function setUpFlight() {
  addEventListener(
    "pointerdown",
    (event) => {
      if (flight.at > 0 && inTheAir() && (atTheWall() || event.target === byId("c"))) {
        event.preventDefault();
        event.stopPropagation();
        hurryFlight();
      }
    },
    true,
  );
}
