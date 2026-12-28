// What an angry crowd does to the golden god that the pharaoh gave a city. The head is the part worth taking.
import { clamp } from "../lib/maths.js";
import { note } from "./chronicle.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { CITY_GODS } from "../text/gods.js";
import { STATUE_LINES } from "../text/statue-damage.js";

export const hasWholeStatue = (city) => !!city.statue && !city.statue.cut;

// A god broken by a crowd can be given again. One whose name was cut out by an heir still stands for that heir.
export const canBeGivenStatue = (city) => !city.statue || !!city.statue.crowd;

// The crowd takes the god's head for its gold. Returns whether there was a head to take.
export function crowdBreaksStatue(cityIndex) {
  const city = state.cities[cityIndex];
  if (!hasWholeStatue(city)) {
    return false;
  }
  city.statue.cut = 1;
  city.statue.crowd = 1;
  city.god = clamp(city.god - 18, 0, 100);
  const god = CITY_GODS[CITIES[cityIndex].id];
  note(STATUE_LINES.note(god, CITIES[cityIndex].n), "bad");
  return true;
}

// What the pharaoh can ask the crowd's new leader about it.
export function askAboutStatue(cityIndex) {
  const god = CITY_GODS[CITIES[cityIndex].id];
  return { t: STATUE_LINES.question(god), mood: "calm", text: STATUE_LINES.answer(god) };
}
