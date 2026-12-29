// Following an adviser's plan for the season, and how good the advice was.
import { comeBackLater } from "./later.js";
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { FACTION_OF } from "./factions.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";
import { workersAtHome } from "./work.js";
import { isDry } from "../mines/mines.js";
import { ADVICE_LINES, ADVICE_PLANS } from "../text/advisers.js";
import { WORKPLACES } from "../text/places.js";

function isGreedy(who) {
  return !!(state.pers[who] && state.pers[who].greed > 0.6);
}

function cannotWork(place) {
  return (
    (place === "site" && !state.site) ||
    (place === "old" && state.old <= 0) ||
    (place === "mine" && isDry("gold")) ||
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
          ? "For three seasons now, Pharaoh, every man in Egypt has gone where " +
            name +
            " told you to send him. My men have noticed it, and they’ve asked me who gives the orders here. I didn’t like having to think about it before I answered."
          : "For three seasons now, great lord, every man in Egypt has gone where " +
            name +
            " told you to send him. The rest of us still come here every season with our advice prepared, and lately we’ve been asking each other why we do it.",
      asks: [
        {
          t: "What would you have done differently?",
          mood: "calm",
          text:
            rival === "general"
              ? "I’d have kept more men in the barracks, Pharaoh, and we’d have had less of something else, and I’d have told you so at the time. I don’t say that it would have gone better. I say that you’d have heard two opinions before you chose one."
              : "I’d have put more people on the canals, great lord, and I’d have been laughed at for it until the first dry summer. I don’t ask you to do what I say every time. I ask you to let me finish saying it.",
        },
      ],
      opts: [
        {
          t: "Because " + name + " has been right.",
          f: () => {
            shiftLoyalty(y[rival], -7);
            shiftLoyalty(y[advice], 4);
            return {
              mood: "hurt",
              text: "Then I won’t trouble you with my opinion next season. I hope that it goes on being right, because there won’t be anybody left who’ll tell you when it isn’t.",
            };
          },
        },
        {
          t: "I decide. I happened to agree.",
          f: () => {
            shiftLoyalty(y[rival], -2);
            return {
              mood: "calm",
              text: "If you say so, then I believe it. But the people who told me about it didn’t say that you’d agreed three times. They said that you’d been told three times.",
            };
          },
        },
        {
          t: "You’re right. I’ll listen to you next.",
          f: () => {
            shiftLoyalty(y[rival], 6);
            shiftLoyalty(y[advice], -3);
            state.heed = null;
            comeBackLater("did-you-listen", 5, { rival });
            return {
              mood: "pleased",
              text: "That’s all that I came for. I may not be right either, but I’d like to be wrong in front of you once in a while, and not only at home.",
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
