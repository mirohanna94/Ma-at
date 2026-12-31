// Pointing at a place on the map with a mouse: the ground lights up and its name appears over it, so that players learn what there is
// in Egypt by looking around. A finger can't point, so there the same light shows what was tapped.
import { byId, make } from "../lib/dom.js";
import { workSpot } from "../map/geography.js";
import { COURT, PALACE_SPOT } from "../map/palace-spot.js";
import { screenWidth } from "../movement/camera.js";
import { shineOn } from "../movement/ground-light.js";
import { screenAt } from "../movement/picking.js";
import { WAITING } from "../text/first-morning.js";
import { WORKPLACES } from "../text/places.js";
import { farView } from "./far-view.js";
import { hasSeen, palaceShines } from "./first-morning.js";
import { placeTags } from "./map-tags.js";
import { busy } from "./session.js";

export const PALACE = "palace";
// The sign on the name: what the place is there for.
const SIGNS = {
  delta: "𓇢",
  middle: "𓇢",
  thebes: "𓇢",
  canals: "𓈘",
  quarry: "𓊌",
  old: "𓉐",
  vines: "𓇭",
  mine: "𓋞",
  palace: "𓉐",
};
const TAPPED_FOR = 2600;

let pointed = null;
let pointedAt = null; // where on the ground, because a field is long
let timer = 0;
const tags = {};

const palaceSpot = () => ({
  x: PALACE_SPOT.x,
  z: PALACE_SPOT.z + COURT.back / 2,
  wide: 5,
  deep: 4,
});
function spotOf(place) {
  if (place === PALACE) {
    return palaceSpot();
  }
  const { x, z } = workSpot(place);
  return WORKPLACES[place].field ? { x, z, wide: 5, field: 1 } : { x, z, wide: 2.6, deep: 2.3 };
}

export function pointAt(place, ground = null, byFinger = false) {
  pointedAt = ground;
  clearTimeout(timer);
  if (byFinger && place) {
    timer = setTimeout(() => pointAt(null), TAPPED_FOR);
  }
  if (place === pointed) {
    return;
  }
  pointed = place;
  shineOn("pointed", place && spotOf(place));
  byId("c").classList.toggle("points", !!place);
  if (place) {
    hasSeen(place);
  }
}

function tagFor(name) {
  if (!tags[name]) {
    tags[name] = make("div", "pointed-name");
    tags[name].append(make("i", "hg"), make("span"));
    byId("tags").append(tags[name]);
  }
  return tags[name];
}
function showName(name, place, words) {
  const tag = tagFor(name);
  tag.classList.toggle("shown", !!place);
  if (!place) {
    return;
  }
  const [sign, text] = tag.children;
  if (text.textContent !== words) {
    sign.textContent = SIGNS[place] ?? "";
    text.textContent = words;
  }
  const spot = spotOf(place);
  const { x, z } = spot.field && pointedAt ? pointedAt : spot;
  // The name of the palace stands in front of its gate, where it hides nothing.
  const [left, top] =
    place === PALACE ? screenAt({ x, y: 0, z: PALACE_SPOT.z + 1.9 }) : screenAt({ x, y: 0, z }, 1.7);
  tag.classList.toggle("shown", left > 0 && left < screenWidth); // not while its place is off the screen
  const half = tag.offsetWidth / 2 + 8;
  const inside = Math.min(Math.max(left, half), screenWidth - half);
  tag.style.transform = `translate(-50%,-100%) translate(${inside}px,${Math.max(top, 118)}px)`;
}

const nameOf = (place) => (place === PALACE ? WAITING.palace : placeTags[place]._n.textContent);

// Once a frame, with the other names.
export function positionPointedName() {
  if (pointed && (busy || (pointed !== PALACE && placeTags[pointed].hidden))) {
    pointAt(null);
  }
  const shines = palaceShines() && !busy;
  shineOn("palace", shines ? palaceSpot() : null, true);
  showName("waiting", shines && pointed !== PALACE && !farView ? PALACE : null, WAITING.palace);
  showName("pointed", pointed, pointed && nameOf(pointed));
}
