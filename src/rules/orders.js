// The pharaoh's orders. Farming runs by itself. Everything big is done by crews, and grain is what limits them: the towns
// eat first, and whatever is left over can feed a crew. Crews stay at their work until they are sent home.
import { canalToOpen } from "../canals/opening-fields.js";
import { roomOnNewFields } from "../canals/settlers.js";
import { greatWorkPace } from "../guilds/great-works.js";
import { canSendTo, isGuildTask, nobodyStaysForNothing } from "../guilds/guild-tasks.js";
import { roomFor } from "./advisers.js";
import { note } from "./chronicle.js";
import {
  cityCrews,
  crewsAt,
  crewsAtHome,
  crewsInShops,
  crewsOf,
  crewsWorking,
  crewWorth,
  handsInTheFields,
  harvestFromHome,
} from "./city-crews.js";
import { crewText } from "./crews.js";
import { MORE_FIELDS, sownFirst } from "../guilds/farm-goods.js";
import { landYield } from "./farmland.js";
import { copperFound } from "./metals.js";
import { isDry } from "../mines/mines.js";
import { mineCost } from "./mine.js";
import { isSpecialist, takeUpTheirTrades } from "./own-trade.js";
import { pharaohSent } from "./placed-by-pharaoh.js";
import { state } from "./state.js";
import {
  CREW_HUNDREDS,
  crewCost,
  crewsEat,
  FIELDS,
  farmersAway,
  forecastHarvest,
  grainEaten,
  workRate,
  workResult,
  handsAt,
  stoneFrom,
} from "./work.js";
import { stoneComing } from "./stone-boats.js";
import { stoneNeeded } from "./towns.js";
import { ADVISER_LINES, CREWS_WENT_HOME, ESTIMATES, NO_BUILDERS } from "../text/orders.js";
import { WORKPLACES } from "../text/places.js";

export const CREW_PLACES = [
  "site",
  "quarry",
  "old",
  "canals",
  "newFields",
  "vines",
  "barracks",
  "border",
  "mine",
  "copper",
];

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

export const crewsHired = () => crewsWorking().length;

const canWorkAt = {
  site: () => !!state.site,
  old: () => state.old > 0,
  vines: () => state.season > 0 && !state.dry,
  copper: () => copperFound() && !isDry("copper"),
  mine: () => !isDry("gold"),
  newFields: () => !!canalToOpen(),
};
export const crewPlacesNow = () => CREW_PLACES.filter((place) => !canWorkAt[place] || canWorkAt[place]());

// For farmers: what the brewers' guild sows first, and the new fields beside canals.
const moreRoom = (place) =>
  FIELDS.includes(place) ? (place === sownFirst() ? MORE_FIELDS : 0) + roomOnNewFields(place) : 0;

// Everybody's place: the farmers do ordinary work, and the crews go where they were sent.
export function placeEveryone() {
  const at = Object.fromEntries(Object.keys(state.at).map((place) => [place, 0]));
  let hands = state.people + state.guests - farmersAway();
  const send = (place, wanted) => {
    const room = roomFor(place) + moreRoom(place);
    const going = Math.max(0, Math.min(hands, wanted, room - at[place]));
    at[place] += going;
    hands -= going;
  };
  if (state.season === 0) {
    FLOOD_WORK.forEach(([place, wanted]) => send(place, wanted));
  } else {
    send("ovens", 1);
    const fields = [...FIELDS].sort(
      (one, other) => (other === sownFirst()) - (one === sownFirst()) || landYield(other) - landYield(one),
    );
    for (const field of fields) {
      send(
        field,
        state.season === 1 ? WORKPLACES[field].cap + moreRoom(field) : Math.ceil(state.planted[field] || 0),
      );
    }
    send("canals", 2);
    send("barracks", 1);
    send("quarry", 2);
  }
  for (const place of CREW_PLACES) {
    at[place] = (at[place] || 0) + crewsAt(place) * CREW_HUNDREDS;
  }
  // People summoned from the masses go wherever the most hands are wanted.
  at[crewsAt("site") ? "site" : "quarry"] += state.called || 0;
  Object.assign(state.at, at);
}

// Sends one crew to a place, or home to the fields if there is none. Only the pharaoh does this, so no adviser's plan is
// being followed any more.
export function sendCrew(crew, place) {
  if (isGuildTask(place) && !canSendTo(crew, place)) {
    return;
  }
  if (isSpecialist(crew)) {
    pharaohSent(crew.id, crew.place, place); // or they'd go back to their own trade
  }
  crew.place = place;
  nobodyStaysForNothing();
  placeEveryone();
  state.advice = null;
  state.plan0 = null;
}

// The crew at home that would do most there.
export const bestCrewFor = (place, who = () => true) =>
  crewsAtHome()
    .filter(who)
    .sort((one, other) => crewWorth(other, place) - crewWorth(one, place))[0];

// More or fewer crews at a place, whoever suits it best.
export function changeCrews(place, change) {
  cityCrews();
  for (; change > 0 && crewsAtHome().length; change--) {
    sendCrew(bestCrewFor(place), place);
  }
  for (; change < 0 && crewsAt(place); change++) {
    sendCrew(crewsOf(place).sort((one, other) => crewWorth(one) - crewWorth(other))[0], null);
  }
}

// Grain that nobody will need before the next harvest is in, after the crews already chosen. Below 0, somebody goes hungry.
export function spareGrain() {
  const crews = crewsEat();
  const everyone = grainEaten() - crews;
  const seasonsToFeed = [2, 1, 3][state.season]; // until the harvest that is growing now, or the one after it
  const coming = state.season === 2 ? forecastHarvest() : 0;
  return state.grain + coming - everyone * seasonsToFeed - crews;
}

const isFarmer = (crew) => !isSpecialist(crew);

// The crews of last season carry on, as far as there is grain to feed them. The last to be fed go home first. The people of a guild
// aren't sent away from their trade like that. Somebody has to ask for it: src/rules/asks-for-specialists.js.
export function crewsCarryOn() {
  takeUpTheirTrades();
  const placesNow = crewPlacesNow();
  crewsWorking()
    .filter((crew) => !placesNow.includes(crew.place))
    .forEach((crew) => (crew.place = null));
  placeEveryone();
  let sentHome = 0;
  for (const place of [...CREW_PLACES].reverse()) {
    const farmers = crewsOf(place)
      .filter(isFarmer)
      .sort((one, other) => crewWorth(one) - crewWorth(other));
    while (spareGrain() < 0 && farmers.length) {
      sendCrew(farmers.shift(), null);
      sentHome++;
    }
  }
  // Whoever has practised a trade is the last to go hungry.
  for (const crew of crewsInShops().filter(isFarmer)) {
    if (spareGrain() < 0) {
      crew.place = null;
      sentHome++;
    }
  }
  nobodyStaysForNothing();
  if (sentHome) {
    note(CREWS_WENT_HOME[sentHome > 1 ? 1 : 0], "bad");
  }
  state.advice = null;
}

const isGreedy = (adviser) => !!(state.pers[adviser] && state.pers[adviser].greed > 0.6);

// An adviser never plans for more crews than can be fed, and keeps a year's crews in mind while the store is full. Only farmers
// are sent anywhere: whoever has a trade is at it.
export function followOrdersFrom(adviser) {
  cityCrews();
  crewsWorking()
    .filter(isFarmer)
    .forEach((crew) => (crew.place = null));
  takeUpTheirTrades();
  placeEveryone();
  const wants =
    adviser === "vizier" && isGreedy(adviser) ? ["mine", "site", "quarry"] : ADVISERS_WANT[adviser];
  const seasonsAhead = [2, 1, 3][state.season];
  let budget = spareGrain() / seasonsAhead;
  for (const place of wants) {
    const cost = crewCost(place);
    const crew = bestCrewFor(place, isFarmer);
    if (crew && cost <= budget && crewPlacesNow().includes(place)) {
      budget -= cost;
      sendCrew(crew, place);
    }
  }
  state.advice = adviser;
  state.plan0 = { ...state.at };
}

export function adviserSays(adviser) {
  const lines = ADVISER_LINES[adviser];
  if (!crewsHired()) {
    return lines.none;
  }
  if (lines.greedy && isGreedy(adviser) && crewsAt("mine")) {
    return lines.greedy;
  }
  return (!state.site && lines.notBuilding) || lines.crews;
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
  const aSeason = state.at.site * 1.1 * workRate("site") * greatWorkPace();
  if (!site || !aSeason) {
    return null;
  }
  const stone = (site.c - site.p) * stoneNeeded() - state.stone;
  const comes = stoneComing(stoneFrom(handsAt("quarry"))).comes;
  // Without any stone on its way, only the work is counted, and the stones say that there's none.
  return Math.max((site.c - site.p) / aSeason, stone > 0 && comes ? stone / comes : 0);
}

// Grain that the harvest will bring because of the crews who are at home to sow it or cut it.
export function harvestBecauseOfHome() {
  return Math.round(
    FIELDS.reduce(
      (sum, field) => sum + (workResult(field).v / handsInTheFields(field)) * harvestFromHome(field),
      0,
    ),
  );
}
