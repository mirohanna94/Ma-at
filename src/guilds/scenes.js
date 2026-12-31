// What the masters of the guilds and their people say to the pharaoh, and what comes back months later.
import { guildById } from "./guilds.js";
import { GUILD_PEOPLE } from "./people-text.js";
import { give, goldFor, goldToStart, inStore } from "./supplies.js";
import { closeGuild, stopLeaving } from "./keeping.js";
import { knowsAlready, masterWaits, startGuild, startNeeds, stepUp, stepUpNeeds } from "./teaching.js";
import { FIRST_WORDS, GUILDS, SCENES } from "./text.js";
import { tradeFor } from "./trades.js";
import { cityName, crewsFeel, foremanOf, inAList } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, guestPerson, newGuest, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

export const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
export const says = (who, mood, text, opts, asks) => ({
  who,
  mood,
  text,
  ...(opts ? { opts } : {}),
  ...(asks ? { asks } : {}),
});
export const tradeName = (trade) => GUILD_PEOPLE[trade].n;
export const factsOf = (guild) => ({
  city: CITIES[guild.city].n,
  trade: tradeName(guild.trade),
  age: guild.master.age,
});
export const calmAsks = (asks) => asks.map((ask) => ({ mood: "calm", ...ask }));

// The same master each time, with the same face, until somebody else teaches there.
export function masterOf(guild) {
  const who = newGuest(`${GUILDS[guild.trade].master} at ${CITIES[guild.city].n}`, {
    f: guild.trade === "weavers" ? 1 : 0,
    old: 1,
  });
  const { person } = guild.master;
  if (person) {
    Object.assign(guestPerson(who), person);
  } else {
    if (guild.trade !== "weavers") {
      guestPerson(who).n = guild.master.n;
    }
    guild.master.person = { ...guestPerson(who) };
  }
  return who;
}

export function schoolOpens(guild) {
  const who = masterOf(guild);
  return says(
    who,
    "pleased",
    GUILDS[guild.trade].teach,
    [
      { t: SCENES.teach, f: () => says(who, "pleased", SCENES.teachAnswer) },
      {
        t: SCENES.visit,
        f: () => {
          comeBackLater("guild-children-half-way", [8, 12], { id: guild.id, months: "nine" });
          pleaseCity(guild.city, 4);
          return says(who, "pleased", SCENES.visitAnswer);
        },
      },
    ],
    calmAsks(SCENES.teachAsks),
  );
}

// What the pharaoh is told about the guilds that there are already.
export const guildsAreShown = () =>
  says(
    "vizier",
    "calm",
    FIRST_WORDS.open,
    [{ t: FIRST_WORDS.look, f: () => says("vizier", "pleased", FIRST_WORDS.lookAnswer) }],
    calmAsks(FIRST_WORDS.asks),
  );

export function theyAreGrown(guild, older) {
  const who = masterOf(guild);
  const more = older ? " " + fill(SCENES.grownBoth, { ...factsOf(guild), old: tradeName(older.trade) }) : "";
  return says(who, "pleased", GUILDS[guild.trade].grown + more, [{ t: SCENES.grown, f: () => null }]);
}

// The year's supplies didn't come, or not all of them. `missing` is what wasn't there.
// `broken` is whether the pharaoh had promised that it wouldn't happen again.
export function wentShort(guild, missing, broken) {
  const who = masterOf(guild);
  const fading = guild.how === "fading";
  const gold = goldFor(missing);
  return says(
    who,
    fading ? "hurt" : "afraid",
    (broken ? SCENES.broken + " " : "") + GUILDS[guild.trade][fading ? "fading" : "short"],
    [
      {
        t: SCENES.buy,
        sub: `Costs ${gold} gold`,
        ok: () => state.gold >= gold,
        f: () => {
          state.gold -= gold;
          stopLeaving(guild);
          return says(who, "pleased", SCENES.bought);
        },
      },
      {
        t: SCENES.promise,
        f: () => {
          guild.promised = state.reign;
          return says(who, "calm", SCENES.promiseAnswer);
        },
      },
      { t: SCENES.manage, f: () => says(who, "hurt", SCENES.manageAnswer) },
      {
        t: SCENES.letGo,
        f: () => {
          closeGuild(guild);
          return says(who, "hurt", SCENES.letGoAnswer);
        },
      },
    ],
    fading ? undefined : calmAsks([SCENES.shortAsks]),
  );
}

export function wordWasKept(guild) {
  const who = masterOf(guild);
  doDeed("You kept your word to people who had been waiting for it", { justice: 1 });
  return says(who, "pleased", fill(SCENES.kept, factsOf(guild)), [{ t: SCENES.keptAnswer, f: () => null }]);
}

// Two trades in a city that has children for one.
export function oldTradeAsks(older, newer) {
  const who = masterOf(older);
  const facts = { ...factsOf(older), old: tradeName(older.trade) };
  const say = (text) => fill(text, facts);
  return says(
    who,
    "calm",
    say(SCENES.leaving.open),
    [
      {
        t: say(SCENES.leaving.keepOld),
        f: () => {
          delete older.leaves;
          newer.leaves = state.turn;
          return says(who, "pleased", SCENES.leaving.keepOldAnswer);
        },
      },
      { t: SCENES.leaving.keepNew, f: () => says(who, "calm", SCENES.leaving.keepNewAnswer) },
    ],
    SCENES.leaving.asks.map((ask) => ({ mood: "calm", t: say(ask.t), text: say(ask.text) })),
  );
}

const WAITS = 6; // seasons
export function lastOfTheMasters(guild) {
  const who = masterOf(guild);
  return says(
    who,
    "hurt",
    fill(SCENES.lastMaster.open, factsOf(guild)),
    [
      {
        t: SCENES.lastMaster.keep,
        f: () => {
          masterWaits(guild, WAITS);
          return says(who, "calm", SCENES.lastMaster.keepAnswer);
        },
      },
      { t: SCENES.lastMaster.rest, f: () => says(who, "calm", SCENES.lastMaster.restAnswer) },
    ],
    calmAsks([SCENES.lastMaster.ask]),
  );
}

// People who have done the same work for years ask for a school of their own.
// What it would cost now, and whether there's enough. What isn't in the store is bought with gold.
function costsOf(trade, needs) {
  const gold = goldToStart(trade, needs);
  const bill = {};
  for (const [thing, amount] of Object.entries(needs)) {
    bill[thing] = gold ? Math.min(amount, inStore(thing)) : amount;
  }
  bill.gold = (bill.gold || 0) + (gold || 0);
  const things = Object.entries(bill)
    .filter(([, amount]) => amount > 0)
    .map(([thing, amount]) =>
      thing === "weapons"
        ? `weapons for ${Math.round(amount * 100)} men`
        : `${Math.round(amount * 10) / 10} ${thing}`,
    );
  return {
    ...(things.length ? { sub: `Costs ${inAList(things)}` } : {}),
    ok: () => goldToStart(trade, needs) !== null,
  };
}

export function theyAskForASchool(crew, place) {
  const who = foremanOf(crew);
  const { seed } = SCENES;
  const trade = tradeFor(place);
  return says(
    who,
    "calm",
    fill(seed.open, { doing: seed.doing[place], city: cityName(crew) }),
    [
      {
        t: seed.begin,
        ...costsOf(trade, startNeeds(crew.city, trade, true)),
        f: () => {
          startGuild(crew.city, trade, true, true);
          return says(who, "pleased", seed.beginAnswer);
        },
      },
      {
        t: seed.yes,
        f: () => {
          comeBackLater("guild-school-forgotten", [9, 12], { crew: crew.id, city: crew.city, trade });
          return says(who, "pleased", seed.yesAnswer);
        },
      },
      {
        t: seed.no,
        f: () => {
          crewsFeel(crew, -5);
          return says(who, "hurt", seed.noAnswer);
        },
      },
    ],
    calmAsks([seed.ask]),
  );
}

// A school that has done well for a while would like to be a guild.
export function theyAskToBeAGuild(guild) {
  const who = masterOf(guild);
  const { rise } = SCENES;
  return says(
    who,
    "calm",
    fill(rise.open, factsOf(guild)),
    [
      {
        t: rise.begin,
        ...costsOf(guild.trade, stepUpNeeds(guild)),
        f: () => {
          stepUp(guild, true);
          return says(who, "pleased", rise.beginAnswer);
        },
      },
      { t: rise.later, f: () => says(who, "calm", rise.laterAnswer) },
    ],
    calmAsks(rise.asks),
  );
}

export const theyAreAGuild = (guild) =>
  says(masterOf(guild), "pleased", fill(SCENES.rise.done, factsOf(guild)), [
    { t: SCENES.rise.thanks, f: () => null },
  ]);

onLater({
  "guild-children-half-way": ({ id, months }) => {
    const guild = guildById(id);
    if (guild?.how !== "learning") {
      return null;
    }
    const who = masterOf(guild);
    const { half } = SCENES;
    return says(who, "pleased", fill(half.open, { ...factsOf(guild), months }), [
      {
        t: half.let,
        f: () => {
          guild.ready = Math.max(state.turn + 1, guild.ready - 1);
          pleaseCity(guild.city, 5);
          return says(who, "pleased", half.letAnswer);
        },
      },
      {
        t: half.busy,
        f: () => {
          pleaseCity(guild.city, -2);
          return says(who, "calm", half.busyAnswer);
        },
      },
    ]);
  },
  "guild-school-forgotten": ({ crew: id, city, trade }) => {
    const crew = state.cityCrews?.find((one) => one.id === id);
    if (!crew || crew.guild || !knowsAlready(city, trade)) {
      return null;
    }
    const who = foremanOf(crew);
    return says(who, "calm", FORGOTTEN.open, [
      { t: FORGOTTEN.sorry, f: () => says(who, "pleased", FORGOTTEN.sorryAnswer) },
      {
        t: FORGOTTEN.no,
        f: () => {
          crewsFeel(crew, -8);
          return says(who, "hurt", FORGOTTEN.noAnswer);
        },
      },
    ]);
  },
});

const FORGOTTEN = {
  open: "I don’t want to be a nuisance, Pharaoh. You said that you’d think about a school for our children, and I told them so, and one of them asks me every evening whether you’ve finished thinking. She’s seven. I said I’d ask.",
  sorry: "I haven’t forgotten. Tell her that it needs more than I have this year.",
  sorryAnswer:
    "She’ll want to know how much more, Pharaoh, and whether she can help. She’s got a goose. But I’ll tell her, and she’ll wait, now that she knows that somebody’s counting.",
  no: "I’ve thought about it, and there won’t be one.",
  noAnswer: "Then I’ll tell her that, Pharaoh. I’d rather it was me than somebody else.",
};
