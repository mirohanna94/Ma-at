// Where everything is: the river's course, cities, building sites and workplaces.
import { Vector3 } from "three";
import { SITE_BY_ID } from "./sites.js";
import { islandRoom } from "./island.js";
import { CITIES } from "../text/cities.js";

const NILE_STRETCH = 2.2;
// The river was 1.15 to each side at first, and boats had no room to pass each other. Both banks have moved out by this much,
// with everything that stands on them. The places below are still written as they were, before `fromRiver` moves them.
export const WIDER = 2;
// Beside the island at Elephantine they are further apart still, so whatever stands near it says where it is.
export const widerAt = (x) => WIDER + islandRoom(x);
export const fromRiver = (away, x) => away + Math.sign(away) * (x === undefined ? WIDER : widerAt(x));
// Where a place was before that. Farms and trees keep their numbers in saved games, so what is uneven about them is still
// worked out from here.
export const beforeWider = (x, z) => beforeIsland(x, z) - Math.sign(z - riverZ(x)) * WIDER;
// The banks made room for the island after all the farms, woods and city lots had been laid out. Saved games know those by
// number, so they are still laid out as if it weren't there, and then moved out with the bank they are on.
export const besideIsland = (x, z) => z + Math.sign(z - riverZ(x)) * islandRoom(x);
export const beforeIsland = (x, z) => {
  const away = z - riverZ(x);
  return z - Math.sign(away) * Math.min(Math.abs(away), islandRoom(x));
};
export const GIZA_SHIFT = stretchX(-12.2) + 12.2;
export const EAST_EDGE = 108;
export const RIVER_END = stretchX(27);

// Where each city was when the farms and woods were laid out. Elephantine stood on the east bank.
export const BANK_CITY_SPOTS = CITIES.map((place) => ({
  ...place,
  x: stretchX(place.x),
}));
// Now it's on its island, and its quay is on the east side of that, across from the bank where it used to be.
export const CITY_SPOTS = BANK_CITY_SPOTS.map((spot) => (spot.id === "ele" ? { ...spot, s: -1 } : spot));

const SITE_X = {
  hawara: 28.6,
  mouth: 60.7,
  saqqara: 0.4 + GIZA_SHIFT,
  sphinx: -1.2 + GIZA_SHIFT,
  abyhill: 54,
  west: 64,
  edfhill: 72,
  qwst: 60.6,
  qele: 74.8,
  qbub: stretchX(-17.2) - 1.6,
  qher: stretchX(3.6) - 1.5,
};

export const SITE_SPOTS = Object.fromEntries(
  Object.entries(SITE_BY_ID).map(([siteId, spot]) => [
    siteId,
    {
      ...spot,
      x: SITE_X[siteId] ?? stretchX(spot.x),
      d: spot.d === "ch" ? spot.d : fromRiver(spot.d, SITE_X[siteId] ?? stretchX(spot.x)),
    },
  ]),
);

// Where Hermopolis, Abydos and the sites near them were at first. The farms and woods were laid out around these, and saved
// games know each farm and tree by its number, so the lists are still made from here (land-spots.js, wood-spots.js).
const FIRST_CITY_X = { hrm: stretchX(9.6), abd: stretchX(13.5) };
const FIRST_SITE_X = { hawara: stretchX(6.6), mouth: stretchX(6.6), abyhill: 59.1 };
export const FIRST_CITY_SPOTS = BANK_CITY_SPOTS.map((spot) => ({
  ...spot,
  x: FIRST_CITY_X[spot.id] ?? spot.x,
}));
export const FIRST_SITE_SPOTS = Object.fromEntries(
  Object.entries(SITE_SPOTS).map(([id, spot]) => [id, { ...spot, x: FIRST_SITE_X[id] ?? spot.x }]),
);

export const PALACE_X = -5.2;
export const VIEW_MIN_X = -23;
// As far up the river as Napata.
export const VIEW_MAX_X = 150;
// How far the view can go to each side: past the oases to the Libyan coast in the west, and to Canaan in the east.
export const VIEW_WEST = -74;
export const VIEW_EAST = 76;
// North of the Delta there is only sea, except along the coast of Canaan.
export const viewMinX = (z) => VIEW_MIN_X - 39 * Math.min(1, Math.max(0, (z - 34) / 26));

const WORK_PLACES = {
  delta: [-14, 3.6],
  middle: [35.5, 3.1],
  thebes: [59.7, -3.1], // on the west bank, because the city takes up the other one
  canals: [18.6, 3.7],
  site: [12, -5.6],
  old: [-8.4 + GIZA_SHIFT, -4.1],
  barracks: [2.2, 4.9],
  border: [87.4, -4.3],
  quarry: [82, 4.6],
  ovens: [27, 5],
  vines: [10.8, 4.5],
  mine: [49, 21.6],
  copper: [17.5, 21.6],
};
export const WORK_SPOTS = Object.fromEntries(
  Object.entries(WORK_PLACES).map(([place, [x, away]]) => [place, [x, fromRiver(away, x)]]),
);

// Where the track from the gold mine comes out of the hills. Loads and water are left here on their way in and out.
export const VALLEY_MOUTH = [49, fromRiver(7)];

export const PALACE_QUAY_X = stretchX(-16.6);

export function vec(x, y, z) {
  return new Vector3(x, y, z);
}

export function riverZ(x) {
  return 1.5 * Math.sin(x * 0.21 + 0.4) + 0.8 * Math.sin(x * 0.093 + 1.2);
}

export function stretchX(x) {
  return -25 + (x + 25) * NILE_STRETCH;
}

export function unstretchX(x) {
  return -25 + (x + 25) / NILE_STRETCH;
}

// The mines move when one runs dry (src/mines/mines.js).
export function placeWork(place, x, z) {
  WORK_SPOTS[place] = [x, z - riverZ(x)];
}

export function workSpot(place) {
  const [spotX, spotZ] = WORK_SPOTS[place];
  return vec(spotX, 0, riverZ(spotX) + spotZ);
}
