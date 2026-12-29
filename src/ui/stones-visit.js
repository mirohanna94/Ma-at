// Going to the four stones in the court to give out the season's work. They stand in the 3D court (src/art/court-stones.js),
// and the camera flies there. Once it stands before them, the page lies over them, so that the banners can be moved.
import { drawStones, placeStones, showCourtStones } from "../art/court-stones.js";
import { byId } from "../lib/dom.js";
import { FLOOR, STONES_SIDE } from "../map/palace-spot.js";
import { flyToCourt } from "../movement/camera.js";
import { facingStones, inTheAir, standBeforeStones } from "../movement/court-flight.js";
import { places } from "./court-stones.js";
import { drawPeopleOnly, drawStonesOnly, readyStones, roundness } from "./draw-stones.js";

const SEEN = Math.tan((14 * Math.PI) / 180) * 2; // how much of the court is seen, for each step back from the stones
const SHARPEST = 2;
const LARGEST = 4096; // some phones can't show a bigger picture

const page = () => byId("work");
const steles = () => byId("steles");

// How large the page is in the court, and from where it is seen just as it is on the screen.
function measure() {
  // Where they are going, because on the page they may still be moving there.
  const all = places().map(([left, , width, height]) => ({ left, width, height }));
  const left = Math.min(...all.map((place) => place.left));
  const right = Math.max(...all.map((place) => place.left + place.width));
  const foot = byId("room").getBoundingClientRect().bottom;
  const step = Math.min(STONES_SIDE.row / (right - left), (STONES_SIDE.farthest * SEEN) / innerHeight);
  const middle = (left + right) / 2;
  standBeforeStones(
    innerHeight * step,
    FLOOR + (foot - innerHeight / 2) * step,
    (innerWidth / 2 - middle) * step,
  );
  return { all, left, right, foot, middle, step };
}

let carved = "";

// Sets the 3D stones where they are on the page, and draws on them what is on the page.
function carveStones() {
  const { all, left, right, foot, middle, step } = measure();
  const now = [innerWidth, innerHeight, devicePixelRatio, left, right, foot, steles().innerHTML].join();
  if (now === carved) {
    return;
  }
  carved = now;
  placeStones(
    all.map((place) => ({
      across: (place.left + place.width / 2 - middle) * step,
      width: place.width * step,
      height: place.height * step,
    })),
    roundness(steles().querySelector(".slab")),
  );
  const top = byId("room").getBoundingClientRect().top;
  const frame = { left, top, width: right - left, height: foot - top };
  const sharpness = Math.min(
    SHARPEST,
    Math.max(1, devicePixelRatio || 1),
    LARGEST / Math.max(frame.width, frame.height),
  );
  const place = {
    across: 0,
    up: (frame.height / 2) * step,
    width: frame.width * step,
    height: frame.height * step,
  };
  drawStones(
    { canvas: drawStonesOnly(steles(), sharpness, frame), ...place },
    { canvas: drawPeopleOnly(steles(), sharpness, frame), ...place },
  );
}

const onTheWay = (yes) => page().classList.toggle("on-the-way", yes);

// Finishes in front of the stones. Says whether you got there, because you can turn back on the way.
export async function flyToStones() {
  onTheWay(true);
  await readyStones(steles());
  if (page().hidden) {
    return false;
  }
  document.body.classList.add("at-court", "at-stones");
  carveStones();
  showCourtStones(true);
  await flyToCourt(true);
  if (!facingStones() || inTheAir() || page().hidden) {
    return false;
  }
  onTheWay(false);
  showCourtStones(false);
  return true;
}

// Before the page is taken away, the stones get what was on it.
export function leaveStones() {
  onTheWay(true); // the stones on the page stop where they are going
  carveStones();
  showCourtStones(true);
}

// When something on the page has changed: the camera steps along, and the faces are made ready for the way back.
export function followStones() {
  if (facingStones() && !page().hidden) {
    if (inTheAir()) {
      readyStones(steles()).then(() => inTheAir() && !page().hidden && carveStones());
    } else {
      measure();
      readyStones(steles());
    }
  }
}
