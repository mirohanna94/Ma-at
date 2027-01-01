// Workers: what each place produces, moving hands about, bread eaten and the harvest forecast.
import { soldiersEat } from "../army/companies.js";
import { floodWithCanalsKept } from "../guilds/benefits.js";
import { guildSkill } from "../guilds/guilds.js";
import { greatWorkPace } from "../guilds/great-works.js";
import { stoneComing } from "./stone-boats.js";
import { clamp } from "../lib/maths.js";
import { nextFields } from "../canals/making-fields.js";
import { canalToOpen, helpFor } from "../canals/opening-fields.js";
import {
  crewsAt,
  crewsCount,
  crewsOf,
  crewsDifference,
  crewsWorking,
  handsInTheFields,
  hasCrews,
  MARCHING,
} from "./city-crews.js";
import { crewBonus } from "./crews.js";
import { landYield } from "./farmland.js";
import { mineGold, mineGrain } from "./mine.js";
import { medjayEat } from "../medjay/escorts.js";
import { toolsHelp } from "./copper-goods.js";
import { mineCopper } from "./metals.js";
import { state } from "./state.js";
import { stoneNeeded } from "./towns.js";
import { WORKPLACES } from "../text/places.js";

// A crew is 200 people, fed and paid from the royal store. Harder and more skilled work costs more grain a season. The
// costs come from the harvests: see
// ideas/towns-that-learn/README.md and tools/crews-and-grain.mjs.
export const CREW_HUNDREDS = 2;
export const CREW_GRAIN = {
  canals: 2,
  newFields: 3,
  vines: 2,
  old: 3,
  barracks: 3,
  border: 3,
  quarry: 4,
  site: 5,
  mine: 4,
  copper: 5,
  refine: 2,
  smithy: 2,
  crafts: 2,
  scrolls: 2,
  looms: 2,
  wood: 2,
  statues: 2,
  works: 3,
  shipyard: 2,
};

// What one more crew would eat there. Everything is carried out to the gold mine, so each crew there costs more.
export function crewCost(place) {
  const there = state.at.mine || 0;
  return CREW_GRAIN[place] + (place === "mine" ? mineGrain(there + CREW_HUNDREDS) - mineGrain(there) : 0);
}

// A guild is given grain every year for its own work, so its people need less from the store while they're at it.
const FROM_THE_GUILD = 1 / 2;
const eatsThere = (crew, place) =>
  CREW_GRAIN[place] * (guildSkill(crew, place) === null ? 1 : 1 - FROM_THE_GUILD);
export const eatenAt = (place) => crewsOf(place).reduce((sum, crew) => sum + eatsThere(crew, place), 0);

// Papyrus makers write down who ate what, so less of it goes missing wherever they are.
export const crewsEat = () =>
  Object.keys(CREW_GRAIN).reduce(
    (sum, place) => sum + eatenAt(place) - (crewsCount(place) ? COUNTED : 0),
    0,
  ) + mineGrain(state.at.mine || 0);
const COUNTED = 2;

export const FIELDS = ["delta", "middle", "thebes"];

// Everyone in the Two Lands. People work in hundreds, and one hundred may be short of people: `short` counts its dead.
export function headcount() {
  return state.people * 100 - (state.short || 0);
}

// The hundred that has lost people goes back to where they died. With nobody there, it joins the busiest place.
export function shortHandedPlace() {
  if (!state.short) {
    return null;
  }
  return state.at[state.shortAt] ? state.shortAt : busiestPlace();
}

// How many hundreds a place really has working. If 10 of a hundred are dead, that hundred does 10% less.
export function handsAt(place) {
  const hands = state.at[place] || 0;
  const missing =
    (place === shortHandedPlace() ? state.short : 0) +
    (place === busiestPlace() ? Math.min(hands, state.called || 0) * TOWNSPEOPLE_LESS : 0) -
    crewsDifference(place) * CREW_HUNDREDS * 100;
  return Math.max(0, Math.round(hands * 100 - missing) / 100);
}

// People summoned from the masses for one season. They join the busiest place, and they don't want to be there.
export const MOST_TOWNSPEOPLE = 3;
export const TOWNSPEOPLE_LESS = 40; // in a hundred

export function townspeopleText(place) {
  return state.called && place === busiestPlace()
    ? `Disgruntled: ${state.called}00 people, ${TOWNSPEOPLE_LESS}% less work`
    : "";
}

function busiestPlace() {
  const at = state.at;
  return Object.keys(at).reduce((most, place) => (at[place] > (at[most] || 0) ? place : most), null);
}

export function shortHandedText() {
  return `One hundred here is ${state.short} people short, and does ${state.short}% less`;
}

// Crews who marched with the army aren't missing from the farms. See marchOut in war.js.
export const farmersAway = () => (state.away ? state.away.n - crewsAt(MARCHING) * CREW_HUNDREDS : 0);

export function workersAtHome() {
  return (
    state.people + state.guests + (state.called || 0) + crewsWorking().length * CREW_HUNDREDS - farmersAway()
  );
}

export function kindOfWork(place) {
  return FIELDS.includes(place) || ["canals", "newFields", "vines"].includes(place)
    ? "fields"
    : place === "barracks"
      ? "army"
      : place === "ovens"
        ? ""
        : "build";
}

export function workRate(place) {
  return (
    (0.92 + 0.08 * Math.min(3, place === "ovens" ? 0 : handsAt("ovens")) + (state.know.sieve ? 0.05 : 0)) *
    (state.sick && (state.sick.g === "all" || state.sick.g === kindOfWork(place)) ? state.sick.eff : 1) *
    (state.stand === place ? 1.2 : 1) *
    crewBonus(place) *
    toolsHelp(place) *
    (place === "site" ? greatWorkPace() : 1)
  );
}

export function fitWorkers() {
  let spare = 0;
  for (const place in state.at) {
    spare += state.at[place];
  }
  while (spare > workersAtHome()) {
    const order = [
      "canals",
      "quarry",
      "site",
      "old",
      "mine",
      "copper",
      "vines",
      "ovens",
      "barracks",
      "thebes",
      "middle",
      "delta",
    ].find((item) => state.at[item] > 0);
    state.at[order]--;
    spare--;
  }
  // Where the pharaoh hires crews, farmers with nothing to do stay at home.
  while (!hasCrews() && spare < workersAtHome()) {
    const field = FIELDS.find((field2) => state.at[field2] < WORKPLACES[field2].cap) || "canals";
    state.at[field]++;
    spare++;
  }
}

export function grainEaten() {
  const share = state.season === 0 ? 0.5 : 1;
  const where = state.at;
  const hired = crewsWorking().length * CREW_HUNDREDS;
  const atMine = crewsAt("mine") * CREW_HUNDREDS;
  const atVines = crewsAt("vines") * CREW_HUNDREDS;
  const atCopper = crewsAt("copper") * CREW_HUNDREDS;
  const atNewFields = crewsAt("newFields") * CREW_HUNDREDS;
  const hardWork =
    where.site +
    where.quarry +
    where.canals +
    where.old +
    where.barracks -
    (hired - atMine - atVines - atCopper - atNewFields);
  return Math.round(
    workersAtHome() -
      hired +
      crewsEat() +
      Math.max(0, hardWork) * share +
      (state.away ? state.away.n * 2 : 0) +
      (state.at.ovens || 0) * 2 +
      soldiersEat() +
      medjayEat(),
  );
}

export function floodYield() {
  return floodWithCanalsKept(
    {
      low: 0.5 + 0.3 * state.dyke,
      fair: 1,
      good: 1.24,
      over: 0.66 + 0.32 * state.dyke,
    }[state.flood],
  );
}

// What each farming area will bring in.
export function harvestByField() {
  const harvest = {};
  for (const field of FIELDS) {
    const planted = state.planted[field] || 0;
    harvest[field] = Math.round(
      floodYield() *
        landYield(field) *
        workRate(field) *
        handsInTheFields(field) *
        (planted * 3.15 + Math.min(handsAt(field), planted) * 2.45),
    );
  }
  return harvest;
}

export function forecastHarvest() {
  return Object.values(harvestByField()).reduce((sum, grain) => sum + grain, 0);
}

export function workResult(place, hands = handsAt(place)) {
  const flooding = state.season === 0;
  const result = (value, unit, text) => ({
    v: value,
    u: unit,
    t: text,
  });
  if (FIELDS.includes(place)) {
    if (flooding) {
      return result(0, "", "Underwater, no work");
    }
    const yield2 = floodYield() * landYield(place) * workRate(place) * handsInTheFields(place);
    const planted = state.planted[place] || 0;
    return state.season === 1
      ? result(Math.round(yield2 * hands * 5.6), "grain", "at harvest")
      : result(Math.round(yield2 * (planted * 3.15 + Math.min(hands, planted) * 2.45)), "grain", "");
  }
  if (place === "ovens") {
    return result(Math.round(Math.min(3, hands) * 8), "%", "work everywhere");
  }
  if (place === "vines") {
    return state.dry
      ? result(0, "", "Bare. Closed by you")
      : flooding
        ? result(0, "", "Bare vines, no work")
        : state.season === 1
          ? result(wineFrom(hands), "wine", "at harvest")
          : result(wineFrom(Math.min(hands, state.planted.vines || 0)), "wine", "");
  }
  if (place === "mine") {
    return result(state.nomine ? 0 : Math.round(mineGold(hands) * 10) / 10, "gold", "");
  }
  if (place === "copper") {
    return result(mineCopper(hands), "copper", "");
  }
  if (place === "quarry") {
    const { comes, waits } = stoneComing(stoneFrom(hands));
    return result(comes, "stone", waits && !comes ? "No boat" : "");
  }
  if (place === "old") {
    return result(Math.round(Math.min(state.old, hands * 2) * 10) / 10, "stone", "");
  }
  if (place === "site") {
    if (!state.site) {
      return result(0, "", "");
    }
    const stoneReady =
      state.stone + stoneComing(stoneFrom(handsAt("quarry"))).comes + Math.min(state.old, handsAt("old") * 2);
    const workDone = Math.min(
      hands * (flooding ? 1.5 : 0.9) * workRate("site"),
      stoneReady / stoneNeeded(),
      state.site.c - state.site.p,
    );
    return result(
      Math.round((workDone / state.site.c) * 100),
      "%",
      hands && stoneReady < 0.5 ? "No stone" : "built",
    );
  }
  if (place === "newFields") {
    const canal = canalToOpen();
    return result(canal ? Math.round(nextFields(canal, helpFor(canal)) * 100) : 0, "%", "new fields");
  }
  return place === "canals"
    ? result(Math.round((clamp(state.dyke + hands * 0.07, 0, 1) - state.dyke) * 100), "%", "flood walls")
    : result(
        Math.round((clamp(state.training + hands * 0.05, 0, 1) - state.training) * 100),
        "%",
        "training",
      );
}

const CUT = 4 / 3;
export function stoneFrom(hands) {
  // The rock is the same in every season. It's the boats that wait for the water (stone-boats.js).
  return Math.round(hands * CUT * workRate("quarry") * 10) / 10;
}

export function wineFrom(hands) {
  return Math.round(hands * (state.know.press ? 3 : 2) * workRate("vines"));
}
