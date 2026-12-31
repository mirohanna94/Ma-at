// The festival of drunkenness as it's told: the winemakers ask for it, the pharaoh chooses where to hold it and whether to be
// there, sits down at one lamp after another, and sees the goddess in the morning. Then it is heard of for nine months.
import { festivalStore } from "./held.js";
import {
  angriest,
  canPay,
  COSTS,
  dawnComes,
  festivalGuild,
  GREAT,
  holdFestival,
  SMALL,
  theyWereListenedTo,
  theyWouldAsk,
  whereToHold,
} from "./rules.js";
import { plotToHear, whatIsHeard } from "./slips.js";
import { ASKS_YOU, GUARDED, HOME, LATER, NIGHT, NOTES, QUESTIONS, WHERE, YOU } from "./text.js";
import { masterOf } from "../guilds/scenes.js";
import { clamp } from "../lib/maths.js";
import { note, queueScene } from "../rules/chronicle.js";
import { costText } from "../rules/cities.js";
import { moodText, standingCities } from "../rules/city-moods.js";
import { peopleJoin } from "../rules/deaths.js";
import { FACTION_LEADER } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { nameOfPost } from "../rules/people-names.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

const LAMPS = { [SMALL]: 2, [GREAT]: 3 };
const ONE_SHOUTS = 0.5; // how often the Medjay hear of a plot
const BORN = 10;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const cityName = (city) => ({ city: CITIES[city].n });
const unseen = (text, opts) => ({ who: "vizier", unseen: 1, mood: "calm", text, opts });
const goOn = (t, f) => ({ t, f });
const theEnd = { opts: [{ t: "Go on.", f: () => null }] };

/** Runs as each season begins. */
export function festivalPassesSeason() {
  if (theyWouldAsk()) {
    queueScene(theyAskForIt());
  }
}

/** The master of the winemakers asks, or with `yours`, the pharaoh has. */
export function theyAskForIt({ yours } = {}) {
  const guild = festivalGuild();
  const who = masterOf(guild);
  const store = festivalStore();
  const angry = angriest();
  // Kept from now on, because the winemakers may be gone by the time that they are heard.
  const places = whereToHold();
  const kind = !store.said ? "first" : yours ? "yours" : angry !== undefined ? "angry" : "again";
  store.said ??= state.turn;
  store.asked = state.year;
  const say = (text, opts) => ({ who, mood: "calm", text, opts });
  const cost = (size) => costText(COSTS[size]);
  return withQuestions({
    who,
    mood: kind === "angry" ? "calm" : "pleased",
    text:
      fill(ASKS_YOU[kind], angry === undefined ? {} : cityName(angry)) +
      (state.hungryYear ? ASKS_YOU.hungry : ""),
    asks: QUESTIONS.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      ...places.map((city) => ({
        t: fill(WHERE.one, cityName(city)),
        sub: cost(SMALL) + ". " + moodText(state.cities[city]),
        ok: () => canPay(SMALL) && !gone(city),
        f: () => say(WHERE.where, whereWillYouBe(city, SMALL)),
      })),
      {
        t: WHERE.all,
        sub: cost(GREAT),
        ok: () => canPay(GREAT) && standingCities().length > 2 && !gone(places[0]),
        f: () => say(WHERE.where, whereWillYouBe(places[0], GREAT)),
      },
      { t: WHERE.no, f: () => say(WHERE.noAnswer[state.hungryYear ? "hungry" : "any"]) },
    ],
  });
}

function begin(city, size, how) {
  const drowned = holdFestival(city, size, { guarded: how === "guarded" });
  const store = festivalStore();
  Object.assign(store.last, { seen: city, part: how === "there" ? "night" : "whole" });
  if (drowned) {
    comeBackLater("festival-widow", 1, { city });
  }
  comeBackLater("festival-born", 9, { city });
}

const whereWillYouBe = (city, size) => [
  {
    t: state.king.wine === "hate" || state.king.wine === "sober" ? YOU.thereDry : YOU.there,
    f: () => {
      begin(city, size, "there");
      if (!["hate", "sober"].includes(state.king.wine)) {
        state.king.cups = (state.king.cups || 0) + 1;
      }
      const heard = whatIsHeard(city, LAMPS[size]);
      return unseen(NIGHT[heard.length === 1 ? "hushed" : "arrive"], [
        goOn(NIGHT.sit, () => atTheLamp(heard, city)),
      ]);
    },
  },
  {
    t: YOU.guarded,
    sub: YOU.guardedSub,
    f: () => {
      begin(city, size, "guarded");
      return whatTheMedjaySaw(city);
    },
  },
  {
    t: YOU.home,
    f: () => {
      begin(city, size, "home");
      return whatTheVizierHeard(city);
    },
  },
];

// ---- The night ----

function atTheLamp([next, ...rest], city) {
  if (!next) {
    return unseen(NIGHT.drums, [goOn(NIGHT.look, () => theDawn(city))]);
  }
  const { who, mood, text, answers } = next();
  const onwards = (ends) =>
    goOn(rest.length && !ends ? NIGHT.move : "Go on.", () => atTheLamp(ends ? [] : rest, city));
  const options = (list) =>
    list.map((answer) => ({
      t: answer.t,
      f: () => {
        answer.does?.();
        return {
          who,
          mood: answer.mood,
          text: answer.text,
          opts: answer.answers ? options(answer.answers) : [onwards(answer.ends)],
        };
      },
    }));
  return { who, mood, text, opts: options(answers) };
}

function theDawn(city) {
  dawnComes();
  const here = state.cities[city];
  return unseen(NIGHT.dawn, [
    goOn(NIGHT.askForThem, () => {
      pleaseCity(city, 4);
      here.god = clamp(here.god + 3, 0, 100);
      return unseen(NIGHT.asked, theEnd.opts);
    }),
    goOn(NIGHT.askForSelf, () => {
      doDeed("You asked Hathor for something for yourself", { gods: 1 });
      return unseen(NIGHT.askedSelf, theEnd.opts);
    }),
    goOn(NIGHT.keepQuiet, () => {
      pleaseCity(city, 2);
      return unseen(NIGHT.walked, theEnd.opts);
    }),
  ]);
}

function whatTheMedjaySaw(city) {
  const faction = random() < ONE_SHOUTS ? plotToHear() : undefined;
  const facts = { n: faction && nameOfPost(FACTION_LEADER[faction]) };
  const answer = (key, mood, does) => ({
    t: GUARDED[key],
    f: () => {
      does?.();
      return { who: "medjay", mood, text: fill(GUARDED[key + "Answer"], facts) };
    },
  });
  return {
    who: "medjay",
    mood: "calm",
    text: fill(GUARDED.open[faction ? "plot" : "any"], facts),
    opts: faction
      ? [
          answer("ask", "calm", () => {
            state.fac[faction].exposed = 1;
            theyWereListenedTo(city);
          }),
          answer("free", "calm", () => pleaseCity(city, 2)),
        ]
      : [answer("thanks", "pleased")],
  };
}

function whatTheVizierHeard(city) {
  const { you } = state.cities[city];
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text: HOME.open,
    asks: [{ t: HOME.ask, mood: "calm", text: HOME.said[you < 40 ? 0 : you < 62 ? 1 : 2] }],
    opts: [
      { t: HOME.sleep, f: () => ({ mood: "pleased", text: HOME.sleepAnswer }) },
      {
        t: HOME.names,
        f: () => {
          theyWereListenedTo(city);
          comeBackLater("festival-hushed", 3, { city });
          return { mood: "afraid", text: HOME.namesAnswer };
        },
      },
    ],
  });
}

// ---- Months later ----

const gone = (city) => state.cities[city].dead || state.cities[city].held;
// Somebody from the city, with their answers: [what the pharaoh says, how it's taken, what it does, what it costs].
const comes = (role, more, mood, line, answers) => (facts) => {
  if (facts.city !== undefined && gone(facts.city)) {
    return null;
  }
  const words = facts.city === undefined ? {} : cityName(facts.city);
  const who = facts.guest ?? newGuest(fill(LATER.role[role], words), more);
  return {
    who,
    mood,
    text: fill(LATER[line], { ...words, n: facts.name }),
    opts: answers.map(([key, how, does, cost]) => ({
      t: LATER[key],
      ...cost,
      f: () => {
        does?.(facts, who);
        return { who, mood: how, text: fill(LATER[key + "Answer"], words) };
      },
    })),
  };
};
const costs = (thing, amount, sub) => ({ sub, ok: () => state[thing] >= amount });

onLater({
  "festival-widow": comes("widow", { f: 1 }, "hurt", "widow", [
    [
      "bread",
      "calm",
      ({ city }) => {
        state.grain -= 1;
        note(fill(NOTES.widow, cityName(city)), "good");
        doDeed("You fed the family of somebody who drowned at your festival", { mercy: 1, bread: 1 });
      },
      costs("grain", 1, "Costs 1 grain"),
    ],
    [
      "rope",
      "calm",
      ({ city }) => {
        festivalStore().rope = 1;
        pleaseCity(city, 5);
        comeBackLater("festival-rope", [3, 5], { city });
      },
    ],
    [
      "dies",
      "hurt",
      ({ city }) => (pleaseCity(city, -8), doDeed("You told a widow that people drown", { mercy: -2 })),
    ],
  ]),
  "festival-rope": comes("fisher", { f: 0 }, "calm", "ropeLater", [
    ["ropeGood", "pleased", ({ city }) => pleaseCity(city, 3)],
  ]),
  "festival-cloak": (facts) => {
    const plot = state.fac[facts.faction];
    if (nameOfPost(FACTION_LEADER[facts.faction]) !== facts.name || plot.plot < 1) {
      return null;
    }
    return comes("cloak", {}, "afraid", "cloak", [
      [
        "cloakTell",
        "calm",
        () => {
          plot.exposed = 1;
          delete plot.door;
          plot.plot = Math.max(0, plot.plot - 12);
        },
      ],
    ])(facts);
  },
  "festival-born": comes("midwife", { f: 1, old: 1 }, "pleased", "born", [
    [
      "bornLinen",
      "pleased",
      ({ city }) => {
        state.linen -= 1;
        manyAreBorn(city);
        pleaseCity(city, 6);
      },
      costs("linen", 1, LATER.bornLinenSub),
    ],
    ["bornJug", "pleased", ({ city }) => (manyAreBorn(city), pleaseCity(city, 3))],
  ]),
  "festival-couple": comes("couple", { f: 0, young: 1 }, "calm", "couple", [
    ["coupleYes", "pleased", () => cheerEveryone(2)],
    ["coupleNo", "pleased", () => cheerEveryone(1)],
  ]),
  "festival-hushed": comes("owner", {}, "calm", "hushed", [
    [
      "hushedFree",
      "pleased",
      ({ city }) => {
        state.gold -= 1;
        delete festivalStore().hushed;
        delete state.cities[city].recalls?.festivalSpied;
        pleaseCity(city, 6);
      },
      costs("gold", 1, LATER.hushedFreeSub),
    ],
    ["hushedStay", "afraid", ({ city }) => pleaseCity(city, -5)],
  ]),
});

function manyAreBorn(city) {
  peopleJoin(BORN);
  note(fill(NOTES.born, cityName(city)), "good");
}
