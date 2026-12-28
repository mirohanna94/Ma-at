// What an angry crowd, or an enemy who has taken a city, does to the golden god that the pharaoh gave it.
// The head is the part worth taking.
import { clamp } from "../lib/maths.js";
import { note } from "./chronicle.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { CITY_GODS } from "../text/gods.js";
import { STATUE_LINES } from "../text/statue-damage.js";

export const hasWholeStatue = (city) => !!city.statue && !city.statue.cut;

// A god broken by a crowd or an enemy can be given again. One whose name was cut out by an heir still stands for that heir.
export const canBeGivenStatue = (city) => !city.statue || !!city.statue.crowd || !!city.statue.enemy;

// The crowd takes the god's head for its gold. Returns whether there was a head to take.
export function crowdBreaksStatue(cityIndex) {
  return takeHead(cityIndex, "crowd", STATUE_LINES.note);
}

// `foe` is what they're called: "the Libyans". They want the gold too, and they want it to be seen.
export function enemiesBreakStatue(cityIndex, foe) {
  return takeHead(cityIndex, "enemy", (god, city) => STATUE_LINES.enemyNote(god, city, foe));
}

function takeHead(cityIndex, who, words) {
  const city = state.cities[cityIndex];
  if (!hasWholeStatue(city)) {
    return false;
  }
  city.statue.cut = 1;
  city.statue[who] = 1;
  city.god = clamp(city.god - 18, 0, 100);
  note(words(CITY_GODS[CITIES[cityIndex].id], CITIES[cityIndex].n), "bad");
  return true;
}

// What the pharaoh can ask the crowd's new leader about it.
export function askAboutStatue(cityIndex) {
  const god = CITY_GODS[CITIES[cityIndex].id];
  return { t: STATUE_LINES.question(god), mood: "calm", text: STATUE_LINES.answer(god) };
}
