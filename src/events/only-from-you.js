// What only a certain kind of pharaoh would think of saying to the people at court. Each comes once in a reign, and is
// heard of again months later. The words are in src/text/only-from-you.js.
import { clamp } from "../lib/maths.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { deedPullsKing } from "../rules/nature.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { comesToMind } from "../rules/what-you-would-say.js";
import { LATER, SAYINGS } from "../text/only-from-you.js";
import { ask, enough } from "./asking.js";
import { hearLater } from "./hear-later.js";

const MOST_AT_ONCE = 2; // so that there's room for the rest on a phone
const GOODS = ["grain", "gold", "stone"];

const can = ({ cost = {} }) => Object.keys(cost).every((goods) => state[goods] >= cost[goods]);
const costLine = (cost) =>
  Object.entries(cost)
    .map(([goods, size]) => size + " " + goods)
    .join(" and ");

// `does` in the words: { did, tags, pulls, court: { army: 5 }, folk, training, and what comes into the stores }.
function carryOut({ cost = {}, does = {} }) {
  for (const goods of GOODS) {
    state[goods] = Math.max(0, state[goods] + (does[goods] || 0) - (cost[goods] || 0));
  }
  for (const faction in does.court) {
    shiftLoyalty(faction, does.court[faction]);
  }
  if (does.did) {
    doDeed(does.did, does.tags);
  }
  if (does.pulls) {
    deedPullsKing(does.pulls);
  }
  if (does.folk) {
    cheerEveryone(does.folk);
  }
  if (does.training) {
    state.training = clamp(state.training + does.training, 0, 1);
  }
}

const words = (text, who) => (typeof text === "string" ? text : lineFor(state.pers[who], text));

const answers = (list, who) =>
  list.map((one) =>
    one.text
      ? ask(one.t, words(one.text, who), {
          mood: one.mood,
          tags: one.does?.tags,
          sub: one.cost && "Costs " + costLine(one.cost),
          ok: () => can(one),
          does: () => carryOut(one),
        })
      : enough(one.t),
  );

// Whatever this pharaoh, and nobody else, might say to `who` today.
export function onlyFromYou(who) {
  return SAYINGS.filter(
    (one) => one.to === who && comesToMind(one) && !state.TK["only-" + one.id] && can(one),
  )
    .slice(0, MOST_AT_ONCE)
    .map((one) => ({
      t: one.t,
      only: one.only,
      ...(one.cost ? { sub: "Costs " + costLine(one.cost) } : {}),
      f: () => {
        state.TK["only-" + one.id] = 1;
        carryOut(one);
        hearLater("only-" + one.id, one.months);
        return { mood: one.mood || "calm", text: words(one.text, who), opts: answers(one.opts, who) };
      },
    }));
}

onLater(
  Object.fromEntries(
    Object.entries(LATER).map(([id, { who, mood, text, opts }]) => [
      "only-" + id,
      () =>
        state.pers[who] || who === "folk"
          ? { who, mood, text: words(text, who), opts: answers(opts, who) }
          : null,
    ]),
  ),
);
