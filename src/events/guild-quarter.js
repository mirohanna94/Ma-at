// Walking into the quarter of a guild: what its master says, what you can ask of them, and an empty quarter that could have a
// guild. The words are in src/text/guild-quarters.js. What a guild needs and what becomes of it is in src/guilds/.
import { inWords } from "../guilds/in-words.js";
import { factsOf, fill, masterOf, schoolOpens } from "../guilds/scenes.js";
import { closeGuild, openGuildAgain, stopLeaving } from "../guilds/keeping.js";
import { goldFor, inStore, missingToStart, take } from "../guilds/supplies.js";
import {
  canTeach,
  canTeachIn,
  canStepUp,
  canTeachMore,
  moreChildrenNeed,
  startGuild,
  startNeeds,
  stepUp,
  stepUpNeeds,
  teachMore,
} from "../guilds/teaching.js";
import { GUILDS } from "../guilds/text.js";
import { TRADES } from "../guilds/trades.js";
import { yearlyNeeds } from "../guilds/guilds-season.js";
import { clamp } from "../lib/maths.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { costText } from "../rules/cities.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { papyrus } from "../rules/papyrus.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { workIsDone } from "../rules/thebes.js";
import { CITIES } from "../text/cities.js";
import { EMPTY_QUARTER, LATER_WORK, QUARTERS, TALK } from "../text/guild-quarters.js";

const YEARS_LATER = [96, 144]; // months
const leave = (t) => ({ t, f: () => null });

// Everything the people of a quarter say, with the name of their own city and god in it.
const fillAll = (words, facts) =>
  Object.fromEntries(
    Object.entries(words).map(([key, value]) => [
      key,
      typeof value === "string"
        ? fill(value, facts)
        : value && typeof value === "object" && !Array.isArray(value)
          ? fillAll(value, facts)
          : value,
    ]),
  );
const wordsOf = (trade, city) => fillAll(QUARTERS[trade], { city: CITIES[city].n, god: godOf(city).g });

export function visitGuild(guild) {
  const who = masterOf(guild);
  const words = wordsOf(guild.trade, guild.city);
  const asks = [
    {
      t: TALK.yearly,
      mood: "calm",
      text: fill(TALK.yearlyAnswer, { things: inWords(Object.entries(yearlyNeeds(guild))) }),
    },
  ];
  if (guild.how === "learning") {
    return withQuestions({ who, mood: "calm", text: words.young, opts: [leave(TALK.leave)], asks });
  }
  const failing = guild.how === "fading" || guild.closed;
  if (failing || guild.how === "struggling") {
    return withQuestions({
      who,
      mood: failing ? "hurt" : "afraid",
      text: GUILDS[guild.trade][failing ? "fading" : "short"],
      opts: [...helpThem(guild, who), leave(TALK.leave)],
      asks,
    });
  }
  return withQuestions({
    who,
    mood: "pleased",
    text: workIsDone(guild) ? words.after : words.thriving,
    opts: [
      ...(workIsDone(guild) ? [] : [greatWork(guild, who, words)]),
      ...becomeAGuild(guild, who),
      ...moreChildren(guild, who),
      {
        t: TALK.stop,
        sub: TALK.stopSub,
        f: () => {
          closeGuild(guild);
          return { who, mood: "hurt", text: GUILDS[guild.trade].fading };
        },
      },
      leave(TALK.leave),
    ],
    asks,
  });
}

function helpThem(guild, who) {
  const gold = goldFor(Object.entries(yearlyNeeds(guild)));
  return [
    {
      t: TALK.buy,
      sub: costText({ gold }),
      ok: () => state.gold >= gold,
      f: () => {
        state.gold -= gold;
        openGuildAgain(guild);
        stopLeaving(guild);
        return { who, mood: "pleased", text: TALK.bought };
      },
    },
    ...(guild.closed
      ? [
          {
            t: TALK.again,
            sub: TALK.againSub,
            f: () => {
              openGuildAgain(guild);
              return { who, mood: "calm", text: TALK.againAnswer };
            },
          },
        ]
      : []),
  ];
}

function becomeAGuild(guild, who) {
  if (!canStepUp(guild)) {
    return [];
  }
  const needs = stepUpNeeds(guild);
  return [
    {
      t: TALK.rise,
      sub: fill(TALK.riseSub, { things: inWords(Object.entries(needs)) || "nothing else" }),
      ok: () => !missingToStart(guild.trade, needs).length,
      f: () => {
        stepUp(guild);
        return { who, mood: "pleased", text: TALK.riseAnswer };
      },
    },
  ];
}

function moreChildren(guild, who) {
  if (!canTeachMore(guild)) {
    return [];
  }
  const needs = moreChildrenNeed(guild);
  return [
    {
      t: TALK.more,
      sub: fill(TALK.moreSub, { things: inWords(Object.entries(needs)) || "nothing else" }),
      ok: () => !missingToStart(guild.trade, needs).length,
      f: () => {
        teachMore(guild);
        return { who, mood: "pleased", text: TALK.moreAnswer };
      },
    },
  ];
}

function greatWork(guild, who, { order, brings, returns }) {
  return {
    t: order.t,
    sub: costText(order.cost),
    ok: () => Object.entries(order.cost).every(([thing, amount]) => inStore(thing) >= amount),
    f: () => {
      for (const thing in order.cost) {
        take(thing, order.cost[thing]);
      }
      guild.work = { reign: state.reign, turn: state.turn };
      bring(guild.city, brings);
      const facts = { trade: guild.trade, city: guild.city, heir: 1 };
      if (returns) {
        comeBackSurely("quarter-sends-home", returns.months, facts);
      }
      comeBackLater("quarter-is-remembered", YEARS_LATER, facts);
      return { who, mood: "pleased", text: order.text };
    },
  };
}

function bring(cityIndex, { gods = 0, city = 0, priests = 0, army = 0, papyrus: rolls = 0 }) {
  const place = state.cities[cityIndex];
  place.god = clamp(place.god + gods, 0, 100);
  pleaseCity(cityIndex, city);
  shiftLoyalty("priests", priests);
  shiftLoyalty("army", army);
  if (rolls) {
    papyrus().n += rolls;
  }
}

// ---------- A quarter without a guild ----------

export function visitEmptyQuarter(cityIndex) {
  const who = "folk";
  if (!canTeachIn(cityIndex)) {
    return { who, mood: "calm", text: EMPTY_QUARTER.busy, opts: [leave(EMPTY_QUARTER.leave)] };
  }
  const groups = () =>
    EMPTY_QUARTER.groups
      .map(([t, trades]) => [t, trades.filter((trade) => canTeach(cityIndex, trade))])
      .filter(([, trades]) => trades.length)
      .map(([t, trades]) => ({ t, f: () => choose(trades) }));
  const choose = (trades) => ({
    who,
    mood: "calm",
    text: EMPTY_QUARTER.which,
    opts: [
      ...trades.map((trade) => ({ t: GUILDS[trade].n + ".", f: () => offer(trade) })),
      { t: EMPTY_QUARTER.other, f: () => ({ who, mood: "calm", text: EMPTY_QUARTER.text, opts: again() }) },
    ],
  });
  const again = () => [...groups(), leave(EMPTY_QUARTER.leave)];
  const offer = (trade) => {
    const needs = startNeeds(cityIndex, trade);
    const missing = missingToStart(trade, needs);
    const less = startNeeds(cityIndex, trade, true);
    const begin = (t, cost, school) =>
      missingToStart(trade, cost).length
        ? []
        : [
            {
              t,
              sub: "Costs " + (inWords(Object.entries(cost)) || "nothing"),
              f: () => {
                const guild = startGuild(cityIndex, trade, false, school);
                return guild && schoolOpens(guild);
              },
            },
          ];
    return {
      who: "scribe",
      mood: "calm",
      text:
        fill(EMPTY_QUARTER.offer, {
          gives: GUILDS[trade].gives,
          things: inWords(Object.entries(needs)) || "nothing but a place to sit",
          yearly: inWords(Object.entries(TRADES[trade].yearly)),
        }) + fill(EMPTY_QUARTER.schoolOffer, { things: inWords(Object.entries(less)) || "nothing at all" }),
      opts: [
        ...begin(EMPTY_QUARTER.school, less, true),
        ...begin(EMPTY_QUARTER.begin, needs, false),
        {
          t: EMPTY_QUARTER.other,
          ...(missing.length ? { sub: fill(EMPTY_QUARTER.missing, { things: inWords(missing) }) } : {}),
          f: () => ({ who, mood: "calm", text: EMPTY_QUARTER.text, opts: again() }),
        },
      ],
    };
  };
  return withQuestions({
    who,
    mood: "calm",
    text: EMPTY_QUARTER.text,
    opts: again(),
    asks: EMPTY_QUARTER.asks.map((ask) => ({ mood: "calm", ...ask })),
  });
}

// ---------- What comes of it ----------

const stands = (cityIndex) => !state.cities[cityIndex].dead && !state.cities[cityIndex].held;

onLater({
  "quarter-sends-home": ({ trade: then, city }) => {
    const { gain, home } = wordsOf(then, city).returns;
    const trade = GUILDS[then] ? then : "builders"; // canal men, in an older game
    for (const thing in gain) {
      state[thing] += gain[thing];
    }
    const brought = Object.entries(gain)
      .map(([thing, amount]) => `${amount} ${thing}`)
      .join(" and ");
    note(`The ${GUILDS[trade].n.toLowerCase()} of ${CITIES[city].n} sent you ${brought}.`, "good");
    return {
      who: newGuest(GUILDS[trade].master + " at " + CITIES[city].n, {
        old: 1,
        f: trade === "weavers" ? 1 : 0,
      }),
      mood: "pleased",
      text: home,
      opts: [{ t: LATER_WORK.leave, sub: "Brings " + brought, f: () => null }],
    };
  },
  "quarter-is-remembered": ({ trade, city }) => {
    if (!stands(city)) {
      return null;
    }
    const who = newGuest(fill(LATER_WORK.who, { city: CITIES[city].n }), {
      f: trade === "weavers" ? 1 : undefined,
    });
    return withQuestions({
      who,
      mood: "pleased",
      text: wordsOf(trade, city).later,
      opts: [
        {
          t: LATER_WORK.give,
          sub: costText({ grain: 2 }),
          ok: () => state.grain >= 2,
          f: () => {
            state.grain -= 2;
            pleaseCity(city, 8);
            return { who, mood: "pleased", text: LATER_WORK.gave };
          },
        },
        {
          t: LATER_WORK.leave,
          f: () => {
            pleaseCity(city, 3);
            return null;
          },
        },
      ],
      asks: [{ t: LATER_WORK.ask, mood: "calm", text: LATER_WORK.answer }],
    });
  },
});

export const quarterName = (guild) => factsOf(guild).trade;
