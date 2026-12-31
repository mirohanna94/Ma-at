// What happens when the grain runs out. The pharaoh shares out what is missing on a carved wall (src/ui/hunger-wall.js),
// where everybody still has a few baskets of grain. Each group minds by how much of it they had to give.
import { clamp } from "../lib/maths.js";
import { SACKS_IN_GRAIN } from "../text/amounts.js";
import {
  ASK,
  DEEDS,
  DONE,
  EMPTY,
  FULL,
  GIVING_BACK,
  LET_IT_STAND,
  NO_SHIPS,
  TAKING,
  TOO_MANY,
  WHO,
} from "../text/hunger.js";
import {
  isTempleTown,
  isWarriorTown,
  movesCity,
  poorestOf,
  standingCities,
  townHears,
} from "./city-moods.js";
import { note, queueScene, recordDeed } from "./chronicle.js";
import { peopleDie } from "./deaths.js";
import { doDeed } from "./feelings.js";
import { comeBackLater } from "./later.js";
import { withQuestions } from "./questions.js";
import { crownsForGrain } from "../regalia/scenes.js";
import { state } from "./state.js";

// Ships from the coast cost 4 gold for up to 12 grain, and 1 more for every 3 grain past that.
export function grainShipsPrice(missing) {
  return Math.max(4, Math.ceil(missing / 3));
}

// How many baskets each group still has. The palace can never fill the store by itself.
export const BASKETS = { villages: 7, gods: 4, soldiers: 3, palace: 2 };
export const GROUPS = Object.keys(BASKETS);
export const basketsMissing = (missing) => clamp(Math.ceil(missing / 4), 3, 7);

// How many sacks one of those baskets stands for, near enough: only what is missing is shared out.
export const sacksInBasket = (missing) =>
  Math.max(1, Math.round((missing * SACKS_IN_GRAIN) / 100 / basketsMissing(missing))) * 100;

const deadFrom = (missing, share) => (share ? Math.max(1, Math.round(missing * share * 1.1)) * 10 : 0);

// The vizier never gives a bare number.
export function aboutHowMany(dead) {
  const [, words] = [
    [15, "about ten people"],
    [35, "twenty or thirty people"],
    [65, "about fifty people"],
    [105, "nearly a hundred people"],
    [165, "more than a hundred people"],
    [255, "about two hundred people"],
    [605, "several hundred people"],
    [Infinity, "more people than I can count"],
  ].find(([below]) => dead < below);
  return words;
}

// What he says once `group` has given `given` baskets.
export function warningFor(group, given, missing) {
  const lines = TAKING[group];
  const line = given >= BASKETS[group] ? lines.at(-1) : lines[Math.min(given - 1, lines.length - 2)];
  return line.replace("{dead}", aboutHowMany(deadFrom(missing, given / basketsMissing(missing))));
}

// `taken` is how many baskets came from each group. Everything they feel goes by their share of what was missing.
export function takeGrain(taken, missing) {
  const all = GROUPS.reduce((sum, group) => sum + (taken[group] || 0), 0);
  const share = Object.fromEntries(GROUPS.map((group) => [group, (taken[group] || 0) / all]));
  const { villages, gods, soldiers, palace } = share;
  let dead = 0;
  if (villages) {
    recordDeed("hunger");
    doDeed(DEEDS.villages, { bread: -3 * villages, justice: -villages }, { to: { gov: -10 * villages } });
    dead = deadFrom(missing, villages);
    peopleDie(dead);
  }
  if (gods) {
    recordDeed("tables");
    doDeed(DEEDS.gods, { gods: -3 * gods, old: -gods }, { to: { priests: -5 * gods } });
  }
  if (soldiers) {
    doDeed(DEEDS.soldiers, { soldiers: -3 * soldiers, justice: -soldiers }, { to: { army: -5 * soldiers } });
    state.training = clamp(state.training - 0.25 * soldiers, 0, 1);
    if (state.site) {
      state.site.p = Math.max(0, Math.round((state.site.p - 2 * soldiers) * 10) / 10);
    }
  }
  if (palace) {
    // It counts for more than its size, because nobody expected it.
    const seen = Math.min(1, palace * 2.5);
    doDeed(DEEDS.palace, { justice: 2 * seen, bread: seen, kin: -palace });
    for (const servant of Object.values(state.staff || {})) {
      servant.L = clamp(servant.L - 6 * palace, 0, 100);
    }
    state.king.wentHungry = 1;
  } else {
    doDeed(DEEDS.notPalace, { justice: -0.5 });
  }
  note(
    "The store was empty, and the grain came from " +
      GROUPS.filter((group) => share[group])
        .map((group) => WHO[group].toLowerCase())
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1") +
      ".",
    "bad",
  );
  const [worst, ...others] = GROUPS.filter((group) => share[group]).sort(
    (one, other) => share[other] - share[one],
  );
  comeBackLater("hungry-year", [2, 4], { worst, shared: palace ? 1 : 0 });
  const towns = townsAfterHunger(share);
  const question = (key) => {
    const [t, text, mood] = ASK[key];
    return { t, text: text.replace("{dead}", aboutHowMany(dead)), mood };
  };
  const asks = [
    ["villages", "palace"].includes(worst) ? worst : "",
    ...others,
    palace ? "" : "notPalace",
  ].filter(Boolean);
  return withQuestions({
    who: "vizier",
    mood: worst === "palace" ? "calm" : "hurt",
    text: DONE[worst],
    look: { towns },
    asks: asks.map(question),
    opts: [{ t: LET_IT_STAND, f: () => null }],
  });
}

const A_LOT = 0.25; // of what was missing, for a town to remember whose it was

// Each town remembers what touched it: its own grain, the bread of its soldiers or its god, and a palace that went hungry
// too. Gives back what the view goes to look at: where it hurt most, and somewhere that has heard about the palace.
function townsAfterHunger({ villages, gods, soldiers, palace }) {
  const cities = standingCities();
  const minds = (list, share, change, why) => {
    if (share < A_LOT || !list.length) {
      return [];
    }
    list.forEach((city) => movesCity(city, change * share, why));
    return [{ share, seen: townHears(poorestOf(list), why, 1) }];
  };
  const hurt = [
    ...minds(cities, villages, -10, "grainTaken"),
    ...minds(cities.filter(isTempleTown), gods, -14, "grainGods"),
    ...minds(cities.filter(isWarriorTown), soldiers, -14, "grainSoldiers"),
  ].sort((one, other) => other.share - one.share);
  const seen = hurt.slice(0, 1).map((town) => town.seen);
  if (palace >= A_LOT) {
    cities.forEach((city) => movesCity(city, 6, "grainPalace"));
    const other = poorestOf(cities.filter((city) => city !== seen[0]?.city));
    if (other !== undefined) {
      seen.push(townHears(other, "grainPalace"));
    }
  }
  return seen;
}

function buyGrain(price) {
  state.gold -= price;
  recordDeed("bought", 1);
  doDeed("You bought grain so that nobody went hungry", { bread: 2 });
  state.king.fed = 1;
  state.fedSave = 1;
  standingCities().forEach((city) => movesCity(city, 4, "grainBought"));
  return {
    who: "vizier",
    mood: "pleased",
    text: "The ships will be here from Byblos by the full moon. They’ve robbed us, of course, and their captain was very cheerful about it, but the ovens are lit.",
  };
}

export function askWhoGoesHungry(missing) {
  const price = grainShipsPrice(missing);
  const canBuy = () => state.gold >= price; // somebody heard before this may have been given the gold
  state.famR = state.reign;
  state.king.fed = 0;
  state.king.wentHungry = 0;
  const ships = {
    t: "Nobody. Buy grain from the coast.",
    sub: "Costs " + price + " gold, for " + missing + " grain",
    ok: canBuy,
    f: () => buyGrain(price),
  };
  const crowns = crownsForGrain(price, buyGrain);
  queueScene({
    kind: "hunger",
    who: "vizier",
    mood: "afraid",
    text: EMPTY + (canBuy() ? "" : " " + NO_SHIPS),
    // For the wall.
    baskets: BASKETS,
    short: basketsMissing(missing),
    sacks: sacksInBasket(missing),
    price,
    canBuy,
    warn: (group, given) => warningFor(group, given, missing),
    words: { GIVING_BACK, FULL, TOO_MANY },
    take: (taken) => takeGrain(taken, missing),
    buy: ships.f,
    crowns,
    // The same choice without the wall, all from one group, for the games that play themselves in tools/.
    opts: [
      ...GROUPS.filter((group) => group !== "palace").map((group) => ({
        t: WHO[group] + ".",
        f: () => takeGrain({ [group]: 1 }, missing),
      })),
      ...(canBuy() ? [ships] : []),
      ...(crowns ? [crowns] : []),
    ],
  });
  if (state.king.oath === "giver") {
    state.king.brk = 1;
  }
}
