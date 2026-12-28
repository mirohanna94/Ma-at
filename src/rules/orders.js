// The pharaoh's orders. Farming runs by itself. Everything big is done by crews, and grain is what limits them: the towns
// eat first, and whatever is left over can feed a crew. Crews stay at their work until they are sent home.
import { roomFor } from "./advisers.js";
import { note } from "./chronicle.js";
import { crewText } from "./crews.js";
import { landYield } from "./farmland.js";
import { mineCost } from "./mine.js";
import { state } from "./state.js";
import {
  CREW_GRAIN,
  CREW_HUNDREDS,
  FIELDS,
  forecastHarvest,
  grainEaten,
  workRate,
  workResult,
} from "./work.js";
import { ADVISER_LINES, CREWS_WENT_HOME, ESTIMATES, NO_BUILDERS } from "../text/orders.js";
import { WORKPLACES } from "../text/places.js";

export const CREW_PLACES = ["site", "quarry", "canals", "barracks", "mine"];
const MOST_CREWS = { site: 3, quarry: 3, canals: 2, barracks: 3, mine: 5 };

// What farmers do in the season when their fields are under water, in hundreds. The rest stay at home.
const FLOOD_WORK = [
  ["ovens", 1],
  ["canals", 2],
  ["quarry", 1],
  ["barracks", 1],
];

// Who an adviser would feed first.
const ADVISERS_WANT = {
  vizier: ["site", "quarry", "canals", "quarry"],
  priest: ["site", "quarry", "site", "site"],
  general: ["barracks", "barracks", "barracks", "quarry"],
  governor: ["canals", "quarry", "canals", "site"],
};

export const crewsAt = (place) => (state.hire && state.hire[place]) || 0;
export const crewsHired = () => CREW_PLACES.reduce((sum, place) => sum + crewsAt(place), 0);

export const crewPlacesNow = () => CREW_PLACES.filter((place) => place !== "site" || state.site);

// Everybody's place: the farmers do ordinary work, and the crews go where they were sent.
export function placeEveryone() {
  const at = Object.fromEntries(Object.keys(state.at).map((place) => [place, 0]));
  let hands = state.people + state.guests - (state.away ? state.away.n : 0);
  const send = (place, wanted) => {
    const going = Math.max(0, Math.min(hands, wanted, roomFor(place) - at[place]));
    at[place] += going;
    hands -= going;
  };
  if (state.season === 0) {
    FLOOD_WORK.forEach(([place, wanted]) => send(place, wanted));
  } else {
    send("ovens", 1);
    const fields = [...FIELDS].sort((one, other) => landYield(other) - landYield(one));
    for (const field of fields) {
      send(field, state.season === 1 ? WORKPLACES[field].cap : Math.ceil(state.planted[field] || 0));
    }
    send("canals", 2);
    send("barracks", 1);
    send("quarry", 2);
  }
  for (const place of CREW_PLACES) {
    at[place] += crewsAt(place) * CREW_HUNDREDS;
  }
  // People summoned from the masses go wherever the most hands are wanted.
  at[crewsAt("site") ? "site" : "quarry"] += state.called || 0;
  Object.assign(state.at, at);
}

function sendCrews(hire) {
  state.hire = hire;
  placeEveryone();
}

export function changeCrews(place, change) {
  const crews = Math.max(0, Math.min(MOST_CREWS[place], crewsAt(place) + change));
  sendCrews({ ...state.hire, [place]: crews });
  state.advice = null;
  state.plan0 = null;
}

export const canAddCrew = (place) => crewsAt(place) < MOST_CREWS[place];

// Grain that nobody will need before the next harvest is in, after the crews already chosen. Below 0, somebody goes hungry.
export function spareGrain() {
  const crews = crewsHired() * CREW_GRAIN;
  const everyone = grainEaten() - crews;
  const seasonsToFeed = [2, 1, 3][state.season]; // until the harvest that is growing now, or the one after it
  const coming = state.season === 2 ? forecastHarvest() : 0;
  return state.grain + coming - everyone * seasonsToFeed - crews;
}

export const crewsToSpare = () => Math.max(0, Math.floor(spareGrain() / CREW_GRAIN));

// The crews of last season carry on, as far as there is grain to feed them.
export function crewsCarryOn() {
  const hire = { ...state.hire };
  if (!state.site) {
    hire.site = 0;
  }
  sendCrews(hire);
  let sentHome = 0;
  for (const place of [...CREW_PLACES].reverse()) {
    while (spareGrain() < 0 && crewsAt(place)) {
      sendCrews({ ...state.hire, [place]: crewsAt(place) - 1 });
      sentHome++;
    }
  }
  if (sentHome) {
    note(CREWS_WENT_HOME[sentHome > 1 ? 1 : 0], "bad");
  }
  state.advice = null;
}

const isGreedy = (adviser) => !!(state.pers[adviser] && state.pers[adviser].greed > 0.6);

// An adviser never plans for more crews than can be fed, and keeps a year's crews in mind while the store is full.
export function followOrdersFrom(adviser) {
  sendCrews({});
  const wants =
    adviser === "vizier" && isGreedy(adviser) ? ["mine", "site", "quarry"] : ADVISERS_WANT[adviser];
  const seasonsAhead = [2, 1, 3][state.season];
  const crews = Math.min(wants.length, Math.floor(spareGrain() / CREW_GRAIN / seasonsAhead));
  for (const place of wants.slice(0, Math.max(0, crews))) {
    if (crewPlacesNow().includes(place) && canAddCrew(place)) {
      sendCrews({ ...state.hire, [place]: crewsAt(place) + 1 });
    }
  }
  state.advice = adviser;
  state.plan0 = { ...state.at };
}

export function adviserSays(adviser) {
  const lines = ADVISER_LINES[adviser];
  return !crewsHired() ? lines.none : lines[adviser === "vizier" && isGreedy(adviser) ? "greedy" : "crews"];
}

// What a place brings with the crews it has now, and who gets hurt.
export function crewResult(place) {
  return {
    result: workResult(place),
    crew: crewText(place),
    cost: place === "mine" ? mineCost(state.at.mine) : "",
  };
}

// The overseer only guesses, and the pharaoh is never given a number.
export function estimateText() {
  const seasons = seasonsToFinish();
  return seasons === null ? NO_BUILDERS : ESTIMATES.find(([most]) => seasons <= most)[1];
}

// How long the building will still take, in seasons, if nothing changes.
export function seasonsToFinish() {
  const { site } = state;
  const aSeason = state.at.site * 1.1 * workRate("site");
  return site && aSeason ? (site.c - site.p) / aSeason : null;
}
