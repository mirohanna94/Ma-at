// The labels on workplaces and cities.
import { byId, make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { WORKPLACES } from "../text/places.js";
import { SETTLEMENTS } from "../text/settlements.js";
import { showCityInfo } from "./map-info.js";
import { cityDragged } from "./map-input.js";
import { busy } from "./session.js";

export const placeTags = {};
export let cityTags;
export const settlementTags = {};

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
  // These towns have a name on the map, but can't be visited. Tapping one says what it's known as today.
  for (const id in SETTLEMENTS) {
    settlementTags[id] = make("div", "settlement", SETTLEMENTS[id].n);
    settlementTags[id].hidden = true;
    byId("tags").append(settlementTags[id]);
  }
  byId("tags").hidden = true;
}
