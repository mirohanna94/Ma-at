// While the barge sails home at the end of a season, the land changes as it goes by, so that the player sees it.
import { barge } from "./boats.js";
import { stillToCome } from "./noticing.js";

const IN_VIEW = 8;
let sailingHome = false;

export function startSeasonTurn() {
  sailingHome = true;
}

export function endSeasonTurn() {
  sailingHome = false;
}

// Whether the land at x already looks the way it should in the new season.
export function landHasTurned(x) {
  return !sailingHome || !barge.moving || stillToCome(barge, x) < IN_VIEW;
}

// How fast things change that change everywhere at once, such as the flood and the colour of the grass.
export function seasonPace() {
  return sailingHome ? 0.24 : 1;
}
