// Following an adviser's plan for the season, and how good the advice was.
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { FACTION_OF } from "./factions.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";
import { workersAtHome } from "./work.js";
import { ADVICE_LINES, ADVICE_PLANS } from "../text/advisers.js";
import { WORKPLACES } from "../text/places.js";

function isGreedy(who) {
  return !!(state.pers[who] && state.pers[who].greed > 0.6);
}

function cannotWork(place) {
  return (
    (place === "site" && !state.site) ||
    (place === "old" && state.old <= 0) ||
    (place === "vines" && (state.dry || (state.season === 2 && !(state.planted.vines > 0))))
  );
}

// Nobody at court will be the one who said to send people where they die.
export const roomFor = (place) => WORKPLACES[place].safe ?? WORKPLACES[place].cap;

export function planFrom(who) {
  const plan = {};
  const season = state.season;
  const greedy = isGreedy(who) ? 1 : 0;
  for (const place in state.at) {
    plan[place] = 0;
  }
  let hands = workersAtHome();
  const y = (place, amount) => {
    if (!cannotWork(place)) {
      amount = Math.max(0, Math.min(hands, amount, roomFor(place) - plan[place]));
      plan[place] += amount;
      hands -= amount;
    }
  };
  if (season === 2) {
    for (const place of who === "governor"
      ? ["middle", "delta", "thebes"]
      : who === "priest"
        ? ["thebes", "vines", "delta", "middle"]
        : ["delta", "thebes", "middle"]) {
      y(
        place,
        Math.max(0, Math.ceil(state.planted[place] || 0) - (who === "general" && place === "middle" ? 2 : 0)),
      );
    }
  }
  if (season === 1 && state.grain < 40) {
    for (const place of ["delta", "thebes", "middle"]) {
      y(place, 3);
    }
  }
  for (const [place, share, greedyShare] of ADVICE_PLANS[who][season === 0 ? 0 : 1]) {
    const wanted = greedy && greedyShare != null ? greedyShare : share;
    y(
      place,
      Math.max(
        0,
        wanted -
          (season === 1 && state.grain < 40 && ["delta", "thebes", "middle"].includes(place)
            ? plan[place]
            : 0) -
          (season === 2 ? plan[place] : 0),
      ),
    );
  }
  for (const place of season === 0
    ? ["quarry", "canals", "barracks", "site", "ovens", "mine"]
    : ["delta", "thebes", "middle", "canals", "quarry", "barracks", "mine", "ovens"]) {
    y(place, 9);
  }
  return {
    w: who,
    at: plan,
    text: ADVICE_LINES[who][greedy][season],
  };
}

function takePlan(who) {
  const plan = planFrom(who);
  Object.assign(state.at, plan.at);
  state.advice = who;
  return plan;
}

export function adviceRemembered() {
  const advice = state.advice;
  state.advice = null;
  if (!advice || advice === "vizier") {
    if (advice) {
      state.heed = null;
    }
    return;
  }
  const plan = state.plan0;
  state.plan0 = null;
  if (!plan) {
    return;
  }
  let followed = 0;
  for (const place in state.at) {
    followed += Math.abs(state.at[place] - (plan[place] || 0));
  }
  if (
    !(followed > 4) &&
    (shiftLoyalty(FACTION_OF[advice], 2),
    (state.heed =
      state.heed && state.heed.w === advice
        ? {
            w: advice,
            n: state.heed.n + 1,
          }
        : {
            w: advice,
            n: 1,
          }),
    state.heed.n === 3)
  ) {
    const rival = advice === "general" ? "governor" : "general";
    const name = nameOfPost(advice);
    const y = FACTION_OF;
    queueScene({
      who: rival,
      mood: "angry",
      text:
        rival === "general"
          ? "Three seasons now, and every man in Egypt has gone where " +
            name +
            " pointed. I’d like to know which of you I’m saluting."
          : "Three seasons now, great lord, and every man in Egypt has gone where " +
            name +
            " pointed. The rest of us are starting to wonder why we come in.",
      opts: [
        {
          t: "Because " + name + " has been right.",
          f: () => {
            shiftLoyalty(y[rival], -7);
            shiftLoyalty(y[advice], 4);
            return {
              mood: "hurt",
              text: "Then I’ll save myself the walk.",
            };
          },
        },
        {
          t: "I decide. I happened to agree.",
          f: () => {
            shiftLoyalty(y[rival], -2);
            return {
              mood: "calm",
              text: "Three times. Of course.",
            };
          },
        },
        {
          t: "You’re right. I’ll listen to you next.",
          f: () => {
            shiftLoyalty(y[rival], 6);
            shiftLoyalty(y[advice], -3);
            state.heed = null;
            return {
              mood: "pleased",
              text: "That’s all I wanted. That, and for somebody to have been in the corridor to hear it.",
            };
          },
        },
      ],
    });
  }
}

export function followAdvice(who) {
  const plan = takePlan(who);
  state.plan0 = {
    ...plan.at,
  };
  return plan;
}
