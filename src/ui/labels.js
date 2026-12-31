// Keeps the labels in the right place over the map.
import { citySpot, oldCitySpot, siteSpot } from "../art/spots.js";
import { byId } from "../lib/dom.js";
import { workSpot } from "../map/geography.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { growingTowns } from "../growing-towns/store.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { cityNear, groveSpot, woodSpot } from "../map/wood-spots.js";
import { SITE_BY_ID } from "../map/sites.js";
import { flight, riverLens } from "../movement/court-flight.js";
import { awayInPalace } from "../movement/palace-camera.js";
import { ride, riding } from "../movement/river-camera.js";
import { screenHeight, screenWidth, view } from "../movement/camera.js";
import { screenAt } from "../movement/picking.js";
import { groveAt, groveIsKnown, wildStanding } from "../rules/acacia.js";
import { settlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { WOOD_NAMES } from "../text/acacia.js";
import { WORKPLACES } from "../text/places.js";
import { positionBoatLabels } from "./boat-labels.js";
import { siteMarks } from "./choose-site.js";
import { growingTags, wordsOnTag } from "./growing-town-info.js";
import { farView, refreshFarView } from "./far-view.js";
import { positionVoices } from "./map-voices.js";
import { positionPointedName } from "./pointed-place.js";
import { positionLandNews } from "./land-news.js";
import { cityTags, landTags, placeTags, settlementTags, woodTags } from "./map-tags.js";

// Hermopolis stands close between two cities on its own bank. Where the three names would touch, its own is lifted.
const HERMOPOLIS = 3;
const ITS_NEIGHBOURS = [2, 6];
const betweenNeighbours = (left) =>
  ITS_NEIGHBOURS.some((city) => {
    const room = (cityTags[city].offsetWidth + cityTags[HERMOPOLIS].offsetWidth) / 2;
    return Math.abs(screenAt(citySpot(city), 1.9)[0] - left) < room + 2;
  });

export function positionLabels() {
  // Nothing hangs over the picture while the camera is down on the river.
  document.body.classList.toggle("on-the-river", Math.max(ride.amount, flight.at ? riverLens() : 0) > 0.25);
  refreshFarView();
  positionLandNews();
  positionBoatLabels();
  positionVoices();
  positionPointedName();
  {
    const turn = view.az;
    const turned = Math.abs(Math.sin(turn / 2)) > 0.03 || Math.abs(view.el - 0.72) > 0.05;
    const covered = !byId("dlg").hidden || !byId("endc").hidden;
    byId("turn").hidden = !turned || covered || farView || flight.at > 0 || awayInPalace() || riding();
    byId("ndl").style.transform = `rotate(${turn}rad)`;
  }
  for (const mark of siteMarks) {
    const [markX, markZ] = siteSpot(mark.id);
    const [isVisible, onScreen] = screenAt(
      {
        x: markX,
        y: 0,
        z: markZ,
      },
      0.5,
    );
    mark.e.style.transform = `translate(-50%,-50%) translate(${isVisible}px,${onScreen}px)`;
    mark.e.style.visibility = onScreen < 60 ? "hidden" : "";
  }
  CITIES.forEach((place, index) => {
    const city = state && state.cities[index];
    const spot = city && city.dead ? oldCitySpot(index) : citySpot(index);
    const below = city && city.at ? SITE_BY_ID[city.at].s < 0 : place.s < 0;
    const [onScreen, onScreen2] = screenAt(spot, below ? 1.9 : -0.1);
    const tag = cityTags[index];
    const crowded = farView && screenWidth < 1e3;
    const upright = screenHeight > screenWidth;
    tag.style.transform =
      crowded && upright
        ? `translate(${below ? "-100%" : "0"},-50%) translate(${onScreen + (below ? -9 : 9)}px,${onScreen2}px)`
        : `translate(-50%,-50%) translate(${onScreen}px,${onScreen2 + (below ? 0 : 34) - (index === HERMOPOLIS && betweenNeighbours(onScreen) ? 27 : 0)}px)`;
    tag.style.visibility =
      onScreen < -60 || onScreen > screenWidth + 60 || onScreen2 < 70 || onScreen2 > screenHeight - 60
        ? "hidden"
        : "";
  });
  positionSettlementTags();
  for (const place in placeTags) {
    if (placeTags[place].hidden) {
      continue;
    }
    const spot = workSpot(place);
    const [onScreen, top] = screenAt(spot, WORKPLACES[place].field ? -0.3 : place === "old" ? -0.9 : 1.5);
    const halfWidth = placeTags[place].offsetWidth / 2;
    placeTags[place].style.transform = `translate(-50%,-50%) translate(${onScreen}px,${top}px)`;
    placeTags[place].style.visibility =
      onScreen < -halfWidth || onScreen > screenWidth + halfWidth || top < 70 || top > screenHeight - 60
        ? "hidden"
        : "";
  }
}

const boxOf = (tag, left, top) => ({ left, top, width: tag.offsetWidth, height: tag.offsetHeight });
const overlap = (one, other) =>
  Math.abs(one.left - other.left) < (one.width + other.width) / 2 - 6 &&
  Math.abs(one.top - other.top) < (one.height + other.height) / 2 - 5;

// The names of the smaller towns. They give way to the names of the cities where there isn't room for both.
function positionSettlementTags() {
  const towns = state?.land?.settlements ?? {};
  const taken = [];
  for (const tag of cityTags) {
    if (tag.style.visibility !== "hidden") {
      const place = tag.getBoundingClientRect();
      taken.push(boxOf(tag, place.left + place.width / 2, place.top + place.height / 2));
    }
  }
  for (const id in settlementTags) {
    placeTownTag(settlementTags[id], towns[id], SETTLEMENT_SPOTS[id], taken);
  }
  const growing = growingTowns();
  for (const id in growingTags) {
    if (growing[id]?.size > 0) {
      wordsOnTag(id);
    }
    placeTownTag(growingTags[id], growing[id], GROWING_SPOTS[id], taken);
  }
  positionWoodTags(taken);
  positionLandTags(taken);
}

function placeTownTag(tag, town, { x, z, side }, taken) {
  tag.hidden = !(town?.size > 0);
  if (tag.hidden) {
    return;
  }
  // The name stands on the side towards the river, where it is least likely to be off the screen.
  const [left, middle] = screenAt({ x, y: 0, z: side > 0 ? z - 1 : z + 2.4 }, side > 0 ? 1.5 : 0);
  const here = boxOf(tag, left, middle);
  const inside = left > -60 && left < screenWidth + 60 && middle > 70 && middle < screenHeight - 60;
  const fits = inside && !taken.some((other) => overlap(here, other));
  tag.style.transform = `translate(-50%,-50%) translate(${left}px,${middle}px)`;
  tag.style.visibility = fits ? "" : "hidden";
  tag.classList.toggle("small", town.size < 8);
  if (fits) {
    taken.push(here);
  }
}

// A wood has its name on the map for as long as anything stands in it, and a grove once the pharaoh knows about it.
function nameOfWood(city, kind) {
  if (!state?.king || state.childhood) {
    return "";
  }
  if (kind !== "grove") {
    return wildStanding(city) ? WOOD_NAMES[kind].replace("{city}", CITIES[cityNear(city)].n) : "";
  }
  const grove = groveIsKnown(city) && groveAt(city);
  return !grove
    ? ""
    : grove.reign === state.reign
      ? WOOD_NAMES.yours
      : WOOD_NAMES.theirs.replace("{by}", grove.by);
}

// The names of the lands around the valley give way to every other name.
function positionLandTags(taken) {
  const realm = byId("realm");
  const panel = realm.hidden ? null : realm.getBoundingClientRect();
  for (const { element, x, z } of landTags) {
    const [left, top] = screenAt({ x, y: 0, z }, 0);
    const here = boxOf(element, left, top);
    const half = here.width / 2;
    const covered = panel && left + half > panel.left && left - half < panel.right && top + 12 > panel.top;
    const inside = left > half && left < screenWidth - half && top > 70 && top < screenHeight - 24;
    const fits = inside && !covered && !taken.some((other) => overlap(here, other));
    element.style.transform = `translate(-50%,-50%) translate(${left}px,${top}px)`;
    element.style.visibility = fits ? "" : "hidden";
    if (fits) {
      taken.push(here);
    }
  }
}

// Under the trees if the name fits there, and otherwise among them or beside them.
const placesForName = ({ x, z, edge, left, right }) => [
  [x, edge + 1],
  [x, (z + edge) / 2],
  [x, z],
  [right + 2, edge],
  [right, z],
  [left, z],
  [left - 2, edge],
];

function positionWoodTags(taken) {
  for (const { city, kind, element } of woodTags) {
    const name = farView ? "" : nameOfWood(city, kind);
    element.hidden = !name;
    if (!name) {
      continue;
    }
    if (element.textContent !== name) {
      element.textContent = name;
    }
    const places = placesForName(kind === "grove" ? groveSpot(city) : woodSpot(city));
    const here = places
      .map(([x, z]) => boxOf(element, ...screenAt({ x, y: 0, z }, 0.4)))
      .find(
        (box) =>
          box.left > -60 &&
          box.left < screenWidth + 60 &&
          box.top > 70 &&
          box.top < screenHeight - 60 &&
          !taken.some((other) => overlap(box, other)),
      );
    element.style.visibility = here ? "" : "hidden";
    if (here) {
      element.style.transform = `translate(-50%,-50%) translate(${here.left}px,${here.top}px)`;
      taken.push(here);
    }
  }
}
