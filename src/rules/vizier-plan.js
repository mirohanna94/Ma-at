// The vizier writes the season's work out before the pharaoh sits down to it. It's only a plan: the pharaoh can change it, ask
// why, or put a seal on it as it is. A vizier who can't be trusted plans for somebody else. Nobody says so, but the plan then
// goes against something that the pharaoh can see. What is said about it is in src/scribe/vizier.js.
//
// The people of a guild are never moved by the plan: they're at their own trade (own-trade.js), and if the vizier wants them for
// something else, that goes into `wants`, and the vizier has to ask.
//
// state.plan is { turn, yours, lent, claims, goal, kept, wants }. See docs/STATE.md.
import { canLay, layRoad } from "../roads/roads.js";
import { guildOf } from "../guilds/guilds.js";
import { guildTasksNow, jobAt, whyNotTo } from "../guilds/guild-tasks.js";
import { wateredBy } from "../canals/canals.js";
import { ordersGiven } from "./changed-orders.js";
import { landOf } from "./city-land.js";
import { cityCrews, crewsAt, crewsAtHome, crewsOf, crewsWorking, skillAt } from "./city-crews.js";
import { mineGold } from "./mine.js";
import { CREW_PLACES, crewPlacesNow, placeEveryone, sendCrew, spareGrain } from "./orders.js";
import { isSpecialist, takeUpTheirTrades } from "./own-trade.js";
import { nameOfPost } from "./people-names.js";
import { isYours, planNow } from "./placed-by-pharaoh.js";
import { state } from "./state.js";
import { CREW_HUNDREDS, crewCost } from "./work.js";

const GREEDY = 0.6;
const DISHONEST = 0.5;
const TURNED = { loyalty: 35, plot: 25 }; // when the commander is working against the pharaoh
const STAYS_GOOD = 9; // seasons that a crooked vizier behaves after you've forgiven them
const UNTIL_THE_HARVEST = [2, 1, 3]; // seasons
const WORTH = { skill: 9, there: 4, homesick: 8, love: 0.05 }; // against hundreds of sacks lost at the harvest
const RESERVE = 10; // hundreds of measures of grain that stay in the store in case the river is bad
const HARVEST_LOST = 14; // hundreds of sacks, for the only group of a city with ordinary land
const CRAFTSMEN_FARM = 0.4;

export { pharaohSent, placedByPharaoh, planNow } from "./placed-by-pharaoh.js";

// "honest" does it well. "gold" sends more people to the mine than the scroll says, and keeps what they bring. "army" gives a
// commander who has turned against the pharaoh as many men as they ask for.
export function kindOfVizier() {
  const { greed, honest, forgiven } = state.pers.vizier;
  if (honest >= DISHONEST || state.turn - forgiven < STAYS_GOOD) {
    return "honest";
  }
  const { L: loyalty, plot } = state.fac.army;
  return loyalty < TURNED.loyalty || plot > TURNED.plot ? "army" : greed > GREEDY ? "gold" : "honest";
}

// ---------- what the pharaoh wants to see one day ----------
const CANALS = ["arm", "edfu", "sais", "memphis", "karnak", "wadi"];
const nextCanal = () =>
  CANALS.filter(canLay).sort(
    (one, other) => Math.min(...wateredBy(one).map(landOf)) - Math.min(...wateredBy(other).map(landOf)),
  )[0];
const digging = () => CANALS.includes(state.roads?.now) && !!jobAt("works");
// `can` says whether it can be wished for now, `done` whether it's there. `jobs` are what the plan sends people to first.
export const GOALS = {
  canal: {
    can: () => digging() || !!nextCanal(),
    done: () => !digging(),
    begin: () => digging() || layRoad(nextCanal()),
    jobs: ["works", "works", "works"],
  },
  building: { can: () => !!state.site, done: () => !state.site, jobs: ["site", "site", "quarry", "quarry"] },
  gold: {
    can: () => crewPlacesNow().includes("mine"),
    done: ({ from }) => state.gold >= from + 20 || !crewPlacesNow().includes("mine"),
    jobs: ["mine", "refine"],
  },
  soldiers: {
    can: () => state.training < 0.8,
    done: () => state.training >= 0.9,
    jobs: ["barracks", "barracks"],
  },
  grain: { can: () => true, done: ({ from }) => state.grain >= from + 60, jobs: [], keep: 0.35 },
};
export const goalsNow = () => (state.childhood ? [] : Object.keys(GOALS).filter((goal) => GOALS[goal].can()));
export function setGoal(which) {
  const plan = planNow();
  plan.goal = { which, since: state.turn, from: which === "gold" ? state.gold : state.grain };
  GOALS[which].begin?.();
  writeAgain();
}

// ---------- the plan ----------
// About how many hundreds of sacks the harvest loses without them.
export function missedAtHome(crew) {
  const own = cityCrews().filter(({ city }) => city === crew.city).length;
  return (HARVEST_LOST * landOf(crew.city) * (guildOf(crew) ? CRAFTSMEN_FARM : 1)) / own;
}
const open = (place) =>
  crewPlacesNow().includes(place) ||
  (guildTasksNow().includes(place) && !!jobAt(place)) ||
  (place === "refine" && crewsAt("mine"));

export function writeAgain() {
  const plan = planNow();
  plan.claims = {};
  delete plan.wants;
  cityCrews();
  const before = {};
  for (const crew of crewsWorking()) {
    if (CREW_PLACES.includes(crew.place) && !isYours(crew) && !isSpecialist(crew)) {
      before[crew.id] = crew.place;
      crew.place = null;
    }
  }
  placeEveryone();
  takeUpTheirTrades();
  placeEveryone();
  const goal = plan.goal && GOALS[plan.goal.which];
  const share = goal?.keep ?? 1;
  let budget = ((spareGrain() - (state.opening ? 0 : RESERVE)) / UNTIL_THE_HARVEST[state.season]) * share;
  const badly = (crew, place) =>
    missedAtHome(crew) -
    ({ best: 1, taught: 2 / 3 }[skillAt(crew, place)] || 0) * WORTH.skill -
    (before[crew.id] === place ? WORTH.there : 0) +
    (crew.out > 3 ? WORTH.homesick : 0) -
    crew.love * WORTH.love;
  const send = (place, choose = badly) => {
    if (!open(place)) {
      return;
    }
    const [crew] = crewsAtHome()
      .filter(
        (one) =>
          !isYours(one) && !isSpecialist(one) && !(guildTasksNow().includes(place) && whyNotTo(one, place)),
      )
      .sort((one, other) => choose(one, place) - choose(other, place));
    const cost = crewCost(place);
    if (crew && cost <= budget) {
      budget -= cost;
      sendCrew(crew, place);
    } else if (!crew && matters(place) && !crewsAt(place)) {
      plan.wants ??= place;
    }
  };
  const farmersFirst = (crew) => -missedAtHome(crew);

  // Worth asking the pharaoh for people who have a trade of their own.
  const matters = (place) => goal?.jobs.includes(place) || (place === "canals" && state.dyke < 0.5);

  // Whoever is there already because it's their trade counts as one of those.
  const there = {};
  goal?.jobs.forEach((place) => {
    there[place] ??= crewsAt(place);
    if (there[place]-- <= 0) {
      send(place);
    }
  });
  const kind = state.opening ? "honest" : kindOfVizier();
  if (kind === "gold" && open("mine")) {
    while (
      crewsAt("mine") < 2 &&
      budget >= crewCost("mine") &&
      crewsAtHome().some((one) => !isYours(one) && !isSpecialist(one))
    ) {
      const there = crewsAt("mine");
      send("mine", there ? farmersFirst : badly);
      if (crewsAt("mine") === there) {
        break;
      }
    }
    if (crewsAt("mine") > 1) {
      plan.claims.mine = 1; // the scroll says what one group would bring
    }
  } else if (kind === "army") {
    ["barracks", "barracks", "barracks"].forEach((place, turn) => send(place, turn ? farmersFirst : badly));
  }
  // On the first morning there’s one group to talk about, so that there isn’t too much to look at.
  for (const place of state.opening ? ["canals"] : usualWork()) {
    if (!crewsAt(place)) {
      send(place);
    }
  }
}

// What a careful vizier would have done this season, the most important first.
const usualWork = () => [
  ...(state.dyke < 0.5 ? ["canals"] : []),
  "site",
  ...(state.site || state.stone < 12 ? ["quarry"] : []),
  "canals",
  ...(state.gold < 15 ? ["mine"] : []),
  ...(state.season > 0 ? ["vines"] : []),
  ...(state.training < 0.6 ? ["barracks"] : []),
];

// Once a season, and never over orders that were given already or a plan that the pharaoh has just agreed to.
export function vizierWritesPlan() {
  const plan = planNow();
  if (state.childhood || plan.turn === state.turn || ordersGiven()) {
    return false;
  }
  plan.turn = state.turn;
  // What the last vizier kept went with them.
  if (plan.by !== nameOfPost("vizier")) {
    plan.by = nameOfPost("vizier");
    plan.kept = 0;
  }
  const { goal } = plan;
  plan.done = null;
  if (goal && GOALS[goal.which].done(goal)) {
    plan.done = goal.which;
    plan.goal = null;
  }
  if (state.advice) {
    return false;
  }
  writeAgain();
  return true;
}

// ---------- what a crooked plan does ----------
// Whether there is still something in it that the vizier would rather not talk about, and who should be brought home then.
export function whatIsHidden() {
  const kind = kindOfVizier();
  const place = { gold: "mine", army: "barracks" }[kind];
  const crews = place
    ? crewsOf(place).filter((crew) => !guildOf(crew) && planNow().yours[crew.id] === undefined)
    : [];
  return crewsAt(place) > 1 && crews.length ? { kind, crew: crews.at(-1).id } : null;
}
// What the vizier has really done, if anything: "gold", "army" or null. What you've only guessed about somebody who has done
// nothing isn't true, however greedy they are.
export function whatVizierDid() {
  const hidden = whatIsHidden();
  return hidden?.kind ?? (kindOfVizier() === "gold" && state.plan?.kept > 0 ? "gold" : null);
}
// So that the next plan is written by whoever is vizier then, as if this one had never been.
export function tearUpPlan() {
  const plan = planNow();
  plan.turn = -1;
  plan.claims = {};
  state.advice = null;
}
// The gold that never reaches the palace, as the season ends. `hands` are the hundreds of people who were digging.
export function vizierKeeps(hands) {
  const plan = state.plan;
  const groups = plan?.claims?.mine;
  if (!groups || kindOfVizier() !== "gold" || hands <= groups * CREW_HUNDREDS) {
    return 0;
  }
  const gone = Math.max(0, mineGold(hands) - mineGold(groups * CREW_HUNDREDS));
  plan.kept = Math.round((plan.kept + gone) * 100) / 100;
  return gone;
}
