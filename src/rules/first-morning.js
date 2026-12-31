// The first season of a new game, up to the moment when its orders are sealed. The player looks around Egypt, goes to the palace and
// hears the vizier's plan, and then somebody else wants it changed. src/ui/first-morning.js shows it.
//
// state.opening is { stage, rival }, and it's gone once the orders are sealed:
//   "look"   nobody has spoken yet
//   "rival"  the vizier has gone, and somebody else is about to come in
//   "seal"   the pharaoh has decided between them, and the scrolls wait for the seal
import { shiftLoyalty } from "./chronicle.js";
import { cityCrews, crewsWorking } from "./city-crews.js";
import { FACTION_OF } from "./factions.js";
import { newRoyalChild } from "./family.js";
import { doDeed } from "./feelings.js";
import { comeBackSurely, onLater } from "./later.js";
import { pullKing } from "./nature.js";
import { followOrdersFrom } from "./orders.js";
import { isSpecialist } from "./own-trade.js";
import { nameOfPost } from "./people-names.js";
import { withQuestions } from "./questions.js";
import { pick, rollTraits } from "./random.js";
import { state } from "./state.js";
import { missedAtHome, planNow, tearUpPlan } from "./vizier-plan.js";
import { DEEDS, REMEMBERS, REPLIES, RIVALS } from "../text/first-morning.js";

const PLEASED = 6; // loyalty
const REFUSED = -6;
const SPEAKS_OF_IT = [4, 7]; // months later
// What it says about the pharaoh: brave to timid, gentle to harsh, devout to doubting, generous to grasping, open to guarded.
const PULLS = {
  general: [-1, 0, 0, 0, 0],
  priest: [0, 0, -1, 0, 0],
  governor: [0, 0, 0, 1, 0],
  vizier: [0, 0, 0, -0.5, 0],
};

export const openingStage = () => state.opening?.stage ?? null;

export function beginOpening() {
  followOrdersFrom("vizier"); // somebody is at work already while the player looks around
  tearUpPlan();
  state.opening = { stage: "look", rival: pick(Object.keys(RIVALS)) };
}

// Nobody has played his childhood, so nobody knows him yet: whichever sign is chosen, he could turn out to be anybody.
export function rollPharaoh() {
  const { king, kids } = state;
  king.tr = rollTraits();
  kids.forEach((child) => (child.tr = newRoyalChild(king.tr, child.age, child.f).tr));
}

export function vizierHasSpoken() {
  const plan = planNow();
  plan.met = 1; // so they don't introduce themselves again next season
  state.opening.stage = "rival";
}

// Who the vizier has put to work.
export const plannedCrew = () => crewsWorking().find((crew) => !isSpecialist(crew));

// What the other one wants: the vizier's people, and one more group, whoever is missed least in the fields.
export function whatRivalWants() {
  const { rival } = state.opening;
  const planned = plannedCrew();
  const [more] = cityCrews()
    .filter((crew) => !crew.place && crew !== planned && !isSpecialist(crew))
    .sort((one, other) => missedAtHome(one) - missedAtHome(other));
  return {
    who: rival,
    place: RIVALS[rival].place,
    crews: [planned, more].filter(Boolean).map(({ id }) => id),
  };
}

// Whose plan gets the seal. The scrolls are written by whoever calls this.
export function choosePlan(rivals) {
  const { rival } = state.opening;
  const faction = FACTION_OF[rival];
  doDeed(DEEDS[rival][rivals ? "yes" : "no"], {}, { to: { [faction]: rivals ? PLEASED : REFUSED } });
  pullKing(PULLS[rivals ? rival : "vizier"]);
  const from = nameOfPost(rivals ? "vizier" : rival);
  comeBackSurely("first-morning", SPEAKS_OF_IT, { rival, rivals: rivals ? 1 : 0, from });
  state.opening.stage = "seal";
}

// Says whether these were the first orders of the game.
export function openingIsOver() {
  const first = !!state.opening;
  delete state.opening;
  return first;
}

// ---------- months later ----------
const EFFECTS = {
  sorry: () => pullKing([0, 0, 0, 0, -0.5]),
  firm: () => pullKing([0, 0.5, 0, 0, 0]),
  kind: (faction) => shiftLoyalty(faction, 4),
  cold: (faction) => {
    shiftLoyalty(faction, -4);
    pullKing([0, 0.5, 0, 0, 0]);
  },
  pay: (faction) => {
    state.gold -= 1;
    shiftLoyalty(faction, 6);
  },
  wine: (faction) => {
    state.wine -= 1;
    shiftLoyalty(faction, 6);
  },
};
const CAN = { pay: () => state.gold >= 1, wine: () => state.wine >= 1 };
const HAPPY = ["sorry", "kind", "pay", "wine"];

onLater({
  "first-morning": ({ rival, rivals, from }) => {
    const who = rivals ? "vizier" : rival;
    if (nameOfPost(who) !== from) {
      return null; // whoever remembered it has gone
    }
    const { asks, ...replies } = REPLIES[who];
    return withQuestions({
      who,
      mood: "hurt",
      text: rivals ? REMEMBERS.vizier[rival] : REMEMBERS[rival],
      asks: [{ ...asks, mood: "calm" }],
      opts: Object.entries(replies).map(([way, { t, sub, text }]) => ({
        t,
        sub,
        ok: CAN[way],
        f: () => {
          EFFECTS[way](FACTION_OF[who]);
          return { mood: HAPPY.includes(way) ? "pleased" : "calm", text };
        },
      })),
    });
  },
});
