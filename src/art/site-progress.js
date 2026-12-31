// How far the map shows the pharaoh's building. The rules count in seasons, but the builders work every day, so what is shown grows a
// little at a time, all through the season. What is left when the rules say that it's finished is still built before your eyes.
import { buildingName as nameOf, buildingsToCome } from "../center-stage/on-the-way.js";
import { clamp } from "../lib/maths.js";
import { workAt, workDone } from "../movement/river-clock.js";
import { landHasTurned } from "../movement/season-turn.js";
import { state } from "../rules/state.js";
import { workResult } from "../rules/work.js";
import { siteSpot } from "./spots.js";

const MONTH = 40; // seconds that a month's work takes while you watch
const CATCHES_UP = 0.02; // of the building, in a second
let shown = null; // { name, share, pace }

function goalNow() {
  const { site } = state;
  if (!site) {
    return 1;
  }
  const [x] = siteSpot(site.at);
  const { p, c } = site;
  const thisSeason = state.at.site ? (workResult("site").v / 100) * c : 0;
  const done = landHasTurned(x) ? workDone(workAt(x), MONTH) : 0;
  return clamp(Math.min(Math.max(p, c * 0.98), p + thisSeason * done) / c, 0, 0.98);
}

/** The share of a building that stands: { type, at }. Everything that isn't being worked on is whole. */
export const shownShare = (building) =>
  globalThis.maatTrying?.siteShare ?? (shown?.name === nameOf(building) ? shown.share : 1);

/** `opened` for a game that has just been opened, which shows the building as it is. */
export function passSiteTime(seconds, opened = false) {
  const { site, built = [] } = state;
  if (site && (shown?.name !== nameOf(site) || opened)) {
    shown = {
      name: nameOf(site),
      share: opened || shown === null ? goalNow() : Math.min(goalNow(), site.p / site.c),
    };
  } else if (shown && !site && (opened || !built.some((one) => nameOf(one) === shown.name))) {
    shown = null;
  }
  if (shown) {
    // What is finished now is only seen to be finished when everybody can look.
    const step = buildingsToCome.has(shown.name) ? 0 : (shown.pace ?? CATCHES_UP) * seconds;
    shown.share += clamp(goalNow() - shown.share, -step, step);
    if (shown.share >= 1) {
      shown = null;
    }
  }
}

/** The last stones of a building that is finished go on in this many seconds. Says whether there are any left. */
export function finishWithin(building, seconds) {
  if (shown?.name !== nameOf(building)) {
    return false;
  }
  shown.pace = (1 - shown.share) / seconds;
  return true;
}
