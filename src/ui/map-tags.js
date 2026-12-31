// The labels on workplaces and cities.
import { byId, make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { VALLEY_IDS, WOOD_CITIES } from "../map/wood-spots.js";
import { CITIES } from "../text/cities.js";
import { WORKPLACES } from "../text/places.js";
import { LAND_NAMES } from "../text/land-names.js";
import { SETTLEMENTS } from "../text/settlements.js";
import { buildGrowingTags } from "./growing-town-info.js";
import { showLandInfo } from "./land-info.js";
import { showCityInfo } from "./map-info.js";
import { cityDragged } from "./map-input.js";
import { busy } from "./session.js";

export const placeTags = {};
export let cityTags;
export const settlementTags = {};
export const woodTags = [];
export let landTags = [];

export function buildMapTags() {
  for (const place in WORKPLACES) {
    const button = make("button", "tag");
    button.type = "button";
    button._n = make("span");
    button._y = make("em");
    const label = make("span", "tl");
    label.append(button._n, button._y);
    button.append(make("b"), label);
    button.dataset.k = place;
    byId("tags").append(button);
    placeTags[place] = button;
  }
  cityTags = CITIES.map((place, index) => {
    const button = make("button", "city", place.n);
    button.type = "button";
    byId("tags").append(button);
    button.onclick = (event) => {
      if (!busy && !cityDragged) {
        sound.start();
        showCityInfo(
          index,
          event.clientX || button.getBoundingClientRect().x,
          event.clientY || button.getBoundingClientRect().y,
        );
      }
    };
    return button;
  });
  // These towns have a name on the map, but nothing happens when you tap them.
  for (const id in SETTLEMENTS) {
    settlementTags[id] = make("div", "settlement", SETTLEMENTS[id].n);
    settlementTags[id].hidden = true;
    byId("tags").append(settlementTags[id]);
  }
  buildGrowingTags(() => cityDragged);
  for (const city of [...WOOD_CITIES, ...VALLEY_IDS]) {
    for (const kind of WOOD_CITIES.includes(city) ? ["wood", "grove"] : ["valley"]) {
      const element = make("div", "settlement wood");
      element.hidden = true;
      byId("tags").append(element);
      woodTags.push({ city, kind, element });
    }
  }
  landTags = LAND_NAMES.map((land) => {
    const element = make(
      land.land ? "button" : "div",
      "land-name" + (land.water ? " water" : "") + (land.land ? " foreign" : "") + (land.town ? " town" : ""),
      land.n,
    );
    if (land.land) {
      element.type = "button";
      element.onclick = (event) => !cityDragged && showLandInfo(land.land, event.clientX, event.clientY);
    }
    byId("tags").append(element);
    return { ...land, element };
  });
  byId("tags").hidden = true;
}
