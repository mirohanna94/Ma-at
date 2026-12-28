// Everybody who lives along the river and belongs to nobody's plan: what they do in each season, and what it does to
// the land. The happier people are, the more of them are out. Nothing here changes the numbers of the game.
import { finishThings, startThings } from "../art/river-life-models.js";
import { state } from "../rules/state.js";
import { animateCaravans } from "./caravans.js";
import { SITE_SPOTS } from "../map/geography.js";
import { animateDesert, animatePastures, animateRoad } from "./road-and-desert.js";
import { animateBanks, animateFishingBoats } from "./river-banks.js";
import { passRiverTime } from "./river-clock.js";
import { animatePlots } from "./river-fields.js";
import { startRiverPeople } from "./river-people.js";
import { animateYards } from "./river-yards.js";

// From 0.3 when every city is in misery or in ruins to 1 when all are content.
export function howBusy() {
  const content = state.cities.reduce((sum, city) => sum + (city.dead ? 0 : city.folk), 0);
  return 0.3 + 0.7 * Math.min(1, content / state.cities.length / 75);
}

export function animateRiverLife(seconds, time) {
  if (!state.cities || !state.king) {
    return;
  }
  const busy = howBusy();
  passRiverTime(seconds);
  startRiverPeople(seconds);
  startThings();
  animatePlots(time, busy);
  animateBanks(time, busy);
  animateFishingBoats(time, busy);
  const taken = [...state.built, state.site].filter((building) => SITE_SPOTS[building?.at]);
  const builtNear = ({ x, side }) =>
    taken.some(({ at }) => SITE_SPOTS[at].s === side && Math.abs(SITE_SPOTS[at].x - x) < 3.2);
  animateYards(time, busy, builtNear);
  animateCaravans(seconds, time);
  animatePastures(time, busy, builtNear);
  animateRoad(time, busy);
  animateDesert(time);
  finishThings();
}
