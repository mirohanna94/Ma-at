// Workers: what each place produces, moving hands about, bread eaten and the harvest forecast.
import { clamp } from "../lib/maths.js";
import { crewBonus } from "./crews.js";
import { landYield } from "./farmland.js";
import { mineGold, mineGrain } from "./mine.js";
import { state } from "./state.js";
import { stoneByBoat, stoneNeeded } from "./towns.js";
import { WORKPLACES } from "../text/places.js";

// A crew is 200 people, fed and paid from the royal store. Harder and more skilled work costs more grain a season. The
// costs come from the harvests: see
// ideas/towns-that-learn/README.md and tools/crews-and-grain.mjs.
export const CREW_HUNDREDS = 2;
export const CREW_GRAIN = { canals: 2, vines: 2, old: 3, barracks: 3, quarry: 4, site: 5, mine: 4 };

// What one more crew would eat there. Everything is carried out to the gold mine, so each crew there costs more.
export function crewCost(place) {
  const there = state.at.mine || 0;
  return CREW_GRAIN[place] + (place === "mine" ? mineGrain(there + CREW_HUNDREDS) - mineGrain(there) : 0);
}

export const crewsEat = () =>
  Object.entries(state.hire || {}).reduce((sum, [place, count]) => sum + count * CREW_GRAIN[place], 0) +
  mineGrain(state.at.mine || 0);

const crews = () => Object.values(state.hire || {}).reduce((sum, count) => sum + count, 0);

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

// A crew that asked for more food this season and didn't get it.
export const HUNGRY_CREW_LESS = 25; // in a hundred
export const hungryCrewAt = (place) =>
  !!(
    state.hungryCrew &&
    state.hungryCrew.place === place &&
    state.hungryCrew.turn === state.turn &&
    state.hire &&
    state.hire[place]
  );

// How many hundreds a place really has working. If 10 of a hundred are dead, that hundred does 10% less.
export function handsAt(place) {
  const hands = state.at[place] || 0;
  const missing =
    (place === shortHandedPlace() ? state.short : 0) +
    (place === busiestPlace() ? Math.min(hands, state.called || 0) * TOWNSPEOPLE_LESS : 0) +
    (hungryCrewAt(place) ? CREW_HUNDREDS * HUNGRY_CREW_LESS : 0);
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

// Crews who marched with the army are fed and paid as soldiers, and aren't missing from the farms. See marchOut in war.js.
export const farmersAway = () => (state.away ? state.away.n - (state.away.crews || 0) * CREW_HUNDREDS : 0);

// A crew's work has ended there, or only `most` of them may stay.
export function crewsLeave(place, most = 0) {
  if (state.hire && state.hire[place] > most) {
    state.hire[place] = most;
  }
}

export function workersAtHome() {
  return state.people + state.guests + (state.called || 0) + crews() * CREW_HUNDREDS - farmersAway();
}

export function kindOfWork(place) {
  return FIELDS.includes(place) || place === "canals" || place === "vines"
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
    crewBonus(place)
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
  while (!state.hire && spare < workersAtHome()) {
    const field = FIELDS.find((field2) => state.at[field2] < WORKPLACES[field2].cap) || "canals";
    state.at[field]++;
    spare++;
  }
}

export function grainEaten() {
  const share = state.season === 0 ? 0.5 : 1;
  const where = state.at;
  const hired = crews() * CREW_HUNDREDS;
  const atMine = ((state.hire && state.hire.mine) || 0) * CREW_HUNDREDS;
  const atVines = ((state.hire && state.hire.vines) || 0) * CREW_HUNDREDS;
  const hardWork =
    where.site + where.quarry + where.canals + where.old + where.barracks - (hired - atMine - atVines);
  return Math.round(
    workersAtHome() -
      hired +
      crewsEat() +
      Math.max(0, hardWork) * share +
      (state.away ? state.away.n * 2 : 0) +
      (state.at.ovens || 0) * 2,
  );
}

export function floodYield() {
  return {
    low: 0.5 + 0.3 * state.dyke,
    fair: 1,
    good: 1.24,
    over: 0.66 + 0.32 * state.dyke,
  }[state.flood];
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
    const yield2 = floodYield() * landYield(place) * workRate(place);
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
  if (place === "quarry") {
    return result(stoneFrom(hands), "stone", "");
  }
  if (place === "old") {
    return result(Math.round(Math.min(state.old, hands * 2) * 10) / 10, "stone", "");
  }
  if (place === "site") {
    if (!state.site) {
      return result(0, "", "");
    }
    const stoneReady = state.stone + stoneFrom(handsAt("quarry")) + Math.min(state.old, handsAt("old") * 2);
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
  return place === "canals"
    ? result(Math.round((clamp(state.dyke + hands * 0.07, 0, 1) - state.dyke) * 100), "%", "flood walls")
    : result(
        Math.round((clamp(state.training + hands * 0.05, 0, 1) - state.training) * 100),
        "%",
        "training",
      );
}

export function stoneFrom(hands) {
  return Math.round(hands * (state.season === 0 ? 2 : 1) * workRate("quarry") * stoneByBoat());
}

export function wineFrom(hands) {
  return Math.round(hands * (state.know.press ? 3 : 2) * workRate("vines"));
}
