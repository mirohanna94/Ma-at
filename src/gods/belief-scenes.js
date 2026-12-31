// What comes of people's own gods: banning one, the commander who couldn't give the order, the great wife who raises the
// heir to a god the pharaoh has wronged, and two gods who have too many followers in one city.
import { doDeed } from "../rules/feelings.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { addLove } from "../rules/family.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { GOD_FACETS, GODS } from "../text/god-facets.js";
import { BAN, BELIEF_NOTES, HEIR, LATER, QUARREL } from "./beliefs-text.js";
import {
  belief,
  cityBelief,
  godName,
  godOfCity,
  isBanned,
  beliefDice,
  wrongGod,
  wrongTo,
} from "./belief-store.js";
import { believersPassSeason, beliefOf, expectedGod, HESITATES, nameOf, shiftFor } from "./beliefs.js";
import {
  calmQuarrel,
  allowGod,
  banGod,
  followingsPassSeason,
  quarrelStep,
  rivalIn,
  shiftFollowers,
} from "./followings.js";

const QUIET = 5; // seasons between two of these scenes
const HEIR_AGES = [5, 13];
const HEIR_COMES = 0.5; // each season, once everything else fits
const A_PAGE = 5; // gods to choose from at once, on a phone

const capital = (word) => word[0].toUpperCase() + word.slice(1);
const godWords = (god) => {
  const { f } = GOD_FACETS[god];
  return { god: godName(god), he: f ? "she" : "he", him: f ? "her" : "him" };
};
const fill = (text, words) =>
  text.replace(
    /\{(\w+)\}/g,
    (whole, name) => words[name] ?? (words[name.toLowerCase()] ? capital(words[name.toLowerCase()]) : whole),
  );

const say = (who, mood, text, opts) => ({ who, mood, text, ...(opts ? { opts } : {}) });
// An answer that may cost something.
const choose = (words, t, { sub, cost = {}, does, who, mood = "calm", text, opts }) => ({
  t: fill(t, words),
  ...(sub ? { sub } : {}),
  ok: () => Object.keys(cost).every((thing) => state[thing] >= cost[thing]),
  f: () => {
    Object.keys(cost).forEach((thing) => (state[thing] -= cost[thing]));
    does?.();
    return text
      ? { ...(who ? { who } : {}), mood, text: fill(text, words), ...(opts ? { opts } : {}) }
      : null;
  },
});

// ---- Banning a god. The high priest is the one who has to have it carried out.

export function banOptions() {
  if (state.childhood) {
    return [];
  }
  const allowed = GODS.filter((god) => god !== "amun" && isBanned(god));
  return [
    ...allowed.slice(0, 1).map((god) =>
      choose(godWords(god), BAN.allow, {
        does: () => {
          allowGod(god);
          doDeed("You let people pray to " + godName(god) + " again", { mercy: 1, gods: 2 });
          comeBackLater("belief-lamps", [1, 3], { god });
        },
        text: BAN.allowText,
      }),
    ),
    ...(allowed.length ? [] : [{ t: BAN.ask, f: () => whichGod(0) }]),
  ];
}

function whichGod(from) {
  const list = GODS.filter((god) => god !== "amun" && !isBanned(god));
  const page = list.slice(from, from + A_PAGE);
  return say("priest", "afraid", BAN.which, [
    ...page.map((god) => ({ t: fill(BAN.choose, godWords(god)), f: () => areYouSure(god) })),
    ...(list.length > from + A_PAGE ? [{ t: BAN.more, f: () => whichGod(from + A_PAGE) }] : []),
    { t: BAN.never, f: () => say("priest", "calm", BAN.neverText) },
  ]);
}

function areYouSure(god) {
  const words = godWords(god);
  return say("priest", "afraid", fill(BAN.sure, words), [
    choose(words, BAN.yes, {
      does: () => {
        banGod(god);
        doDeed("You forbade people to pray to " + words.god, { gods: -3, old: -2, mercy: -2 });
        comeBackLater("belief-lamps", [3, 6], { god });
      },
      text: BAN.yesText,
    }),
    choose(words, BAN.no, { text: BAN.neverText }),
  ]);
}

// ---- The commander

function atFault(god) {
  return isBanned(god) ? LATER.hesitated.whyBanned : LATER.hesitated.whyTemple;
}

function mends(god, gold) {
  wrongGod(god, -gold * 12);
}

function facingTheCommander(facts) {
  const { god } = beliefOf("general");
  const words = { ...godWords(god), n: facts.n };
  return say("general", "hurt", fill(LATER.faced, words), [
    choose(words, LATER.sorry, {
      sub: LATER.sorrySub,
      cost: { gold: 3 },
      does: () => {
        mends(god, 3);
        beliefOf("general").peace = 1;
        shiftLoyalty("army", 12);
        doDeed("You told your commander that you had wronged his god", { truth: 2, gods: 1 });
      },
      mood: "pleased",
      text: LATER.sorryText,
    }),
    choose(words, LATER.men, { does: () => shiftLoyalty("army", -6), mood: "hurt", text: LATER.menText }),
  ]);
}

function heHesitated(facts) {
  if (nameOfPost("general") !== facts.n) {
    return null;
  }
  const own = beliefOf("general");
  own.known = 1;
  const words = { ...godWords(own.god), n: facts.n };
  const say2 = LATER.hesitated;
  const answers = (left) => [
    ...left.map(([t, text]) => ({
      t,
      asking: 1,
      f: () => say("eyes", "calm", fill(text, words), answers(left.filter((item) => item[0] !== t))),
    })),
    { t: say2.call, f: () => facingTheCommander(facts) },
    choose(words, say2.quiet, {
      sub: say2.quietSub,
      cost: { gold: 3 },
      does: () => {
        mends(own.god, 3);
        own.peace = 1;
        shiftLoyalty("army", 8);
      },
      text: say2.quietText,
    }),
    choose(words, say2.leave, { text: say2.leaveText }),
  ];
  return say(
    "eyes",
    "afraid",
    fill(facts.won ? say2.won : say2.lost, words),
    answers([
      [say2.why, atFault(own.god)],
      [say2.others, say2.othersText],
    ]),
  );
}

const speaker = (key) => (key.startsWith("city") ? "noble" + key.slice(4) : key);
const stillThere = ({ key, n }) =>
  nameOf(key) === n && !(key.startsWith("city") && state.cities[+key.slice(4)].dead);

function keptIt(facts) {
  if (!stillThere(facts)) {
    return null;
  }
  const { key } = facts;
  const thanks = choose({}, LATER.keptThanks, {
    does: () => {
      shiftFor(key, 5);
      // Somebody who meant harm has lost his chance.
      Object.values(state.fac).forEach((faction) => (faction.plot *= 0.8));
    },
    mood: "pleased",
    text: LATER.keptThanksText,
  });
  return say(speaker(key), "calm", LATER.kept, [
    { t: LATER.keptAsk, asking: 1, f: () => say(speaker(key), "calm", LATER.keptAskText, [thanks]) },
    thanks,
  ]);
}

function heldIt(facts) {
  if (!stillThere(facts)) {
    return null;
  }
  const { key } = facts;
  const words = godWords(beliefOf(key).god);
  return say(speaker(key), "calm", fill(LATER.held, words), [
    choose(words, LATER.heldGood, { does: () => shiftFor(key, 6), text: LATER.heldGoodText }),
    choose(words, LATER.heldCold, { does: () => shiftFor(key, -8), mood: "angry", text: LATER.heldColdText }),
  ]);
}

// ---- The great wife and the heir

function childOfHers() {
  const list = state.kids.filter(
    (child) =>
      child.at === "home" &&
      !child.sib &&
      child.age >= HEIR_AGES[0] &&
      child.age <= HEIR_AGES[1] &&
      !child.god,
  );
  return list.sort((one, other) => other.age - one.age)[0];
}

const childWords = (god, child) => ({ ...godWords(god), child: child.n });
const kidWho = (child) => "kid" + state.kids.indexOf(child);

export function heirSings(child) {
  const { god } = beliefOf("queen");
  const words = childWords(god, child);
  child.god = god;
  belief().heir = state.reign;
  const goTo = { t: HEIR.goTo, f: () => sheAnswers(child, god) };
  return say(kidWho(child), "pleased", fill(HEIR.sings, words), [
    {
      t: HEIR.who,
      asking: 1,
      f: () => say(kidWho(child), "calm", fill(HEIR.whoText, words), [goTo, hush(child)]),
    },
    {
      t: HEIR.learn,
      f: () => {
        addLove(child, 9);
        return say(kidWho(child), "pleased", HEIR.learnText, [goTo]);
      },
    },
    hush(child),
  ]);
}

function hush(child) {
  return {
    t: HEIR.hush,
    f: () => {
      addLove(child, -8);
      comeBackLater("belief-heir", [3, 6], { child: child.id, how: "stop" });
      return say(kidWho(child), "hurt", HEIR.hushText);
    },
  };
}

function sheAnswers(child, god) {
  const words = childWords(god, child);
  beliefOf("queen").known = 1;
  const later = (how) => comeBackLater("belief-heir", [3, 6], { child: child.id, how });
  const decide = [
    choose(words, HEIR.let, {
      does: () => {
        beliefOf("queen").peace = 1;
        shiftLoyalty("family", 12);
        addLove(child, 5);
        later("let");
      },
      mood: "pleased",
      text: HEIR.letText,
    }),
    choose(words, HEIR.mend, {
      sub: HEIR.mendSub,
      cost: { gold: 4 },
      does: () => {
        mends(god, 4);
        beliefOf("queen").peace = 1;
        shiftLoyalty("family", 14);
        addLove(child, 6);
        doDeed("You mended what you had done to " + words.god, { gods: 2, kin: 1 });
        later("let");
      },
      mood: "pleased",
      text: HEIR.mendText,
    }),
    choose(words, HEIR.stop, {
      does: () => {
        shiftLoyalty("family", -14);
        addLove(child, -5);
        later("stop");
      },
      mood: "hurt",
      text: HEIR.stopText,
    }),
  ];
  const asks = [
    [HEIR.herBefore, HEIR.herBeforeText],
    [HEIR.herWhy, HEIR.herWhyText],
  ];
  const answers = (left) => [
    ...left.map(([t, text]) => ({
      t,
      asking: 1,
      f: () => say("queen", "hurt", fill(text, words), answers(left.filter((item) => item[0] !== t))),
    })),
    ...decide.filter((option) => option.ok()),
  ];
  return say("queen", "hurt", fill(HEIR.her, words), answers(asks));
}

function heirLater({ child: id, how }) {
  const child = state.kids.find((item) => item.id === id);
  if (!child?.god || child.at !== "home") {
    return null;
  }
  const words = childWords(child.god, child);
  const { later } = HEIR;
  if (how === "let") {
    pleaseCity(4, 3);
    return say("vizier", "pleased", fill(later.let, words), [
      choose(words, later.proud, { does: () => addLove(child, 5), text: later.proudText }),
    ]);
  }
  return say("vizier", "calm", fill(later.stop, words), [
    choose(words, later.seen, { does: () => addLove(child, 8), text: later.seenText }),
    choose(words, later.take, { does: () => addLove(child, -14), mood: "hurt", text: later.takeText }),
  ]);
}

// ---- Two gods in one city

const quarrelWords = (city) => {
  const other = rivalIn(city).god;
  return { city: CITIES[city].n, own: godName(godOfCity(city)), other: godName(other), key: other };
};

export function cityQuarrels(city) {
  const words = quarrelWords(city);
  const who = "noble" + city;
  const asks = QUARREL.asks;
  cityBelief(city).heard = state.turn;
  const later = (how) =>
    comeBackLater("belief-quarrel", [2, 4], { city, how, own: words.own, other: words.other });
  const { days, medjay, own, wait } = QUARREL.ways;
  const decide = [
    choose(words, days.t, {
      sub: days.sub,
      cost: { grain: 6, gold: 1 },
      does: () => {
        calmQuarrel(city, -45);
        pleaseCity(city, 5);
        doDeed("You sat two gods’ people down to one feast", { mercy: 1, bread: 2, gods: 1 });
        later("days");
      },
      text: days.text,
    }),
    choose(words, medjay.t, {
      does: () => {
        calmQuarrel(city, -30);
        pleaseCity(city, -6);
        later("medjay");
      },
      mood: "hurt",
      text: medjay.text,
    }),
    choose(words, own.t, {
      does: () => {
        calmQuarrel(city, -25);
        wrongGod(words.key, 15);
        shiftFollowers(words.key, city, 6);
        shiftFollowers(godOfCity(city) || "amun", city, 6);
        pleaseCity(city, -2);
        doDeed("You told one god’s people to stay indoors", { old: 2, mercy: -1 });
        later("own");
      },
      text: own.text,
    }),
    choose(words, wait.t, {
      does: () => {
        cityBelief(city).refused = 1;
        calmQuarrel(city, 8);
      },
      mood: "hurt",
      text: wait.text,
    }),
  ];
  const why = state.hungryYear
    ? asks.why.hungry
    : Object.keys(belief().banned).some((god) => cityBelief(city).also[god] > 20)
      ? asks.why.banned
      : asks.why.any;
  const list = [
    [asks.own.t, asks.own.text, "folk", "angry"],
    [asks.other.t, asks.other.text, "folk", "hurt"],
    [asks.why.t, why, who, "calm"],
  ];
  const answers = (left) => [
    ...left.map(([t, text, speaks, mood]) => ({
      t: fill(t, words),
      asking: 1,
      f: () => say(speaks, mood, fill(text, words), answers(left.filter((item) => item[0] !== t))),
    })),
    ...decide.filter((option) => option.ok()),
  ];
  return say(who, "afraid", fill(QUARREL.open, words), answers(list));
}

function quarrelLater({ city, how, own, other }) {
  if (state.cities[city].dead || state.cities[city].held) {
    return null;
  }
  const words = { city: CITIES[city].n, own, other };
  const who = "noble" + city;
  const { ask } = QUARREL.later;
  const opts = {
    days: () => [choose(words, ask.goat, { mood: "pleased", text: ask.goatText })],
    medjay: () => [
      choose(words, ask.line, {
        sub: ask.lineSub,
        cost: { grain: 6 },
        does: () => {
          calmQuarrel(city, -20);
          pleaseCity(city, 6);
        },
        mood: "pleased",
        text: ask.lineText,
      }),
      choose(words, ask.leaveLine, { does: () => calmQuarrel(city, 6), text: ask.leaveLineText }),
    ],
    own: () => [{ t: ask.yard, asking: 1, f: () => say(who, "calm", ask.yardText, yards()) }, ...yards()],
  };
  const yards = () => [
    choose(words, ask.yardOpen, {
      does: () => {
        calmQuarrel(city, -15);
        pleaseCity(city, 4);
      },
      mood: "pleased",
      text: ask.yardOpenText,
    }),
    choose(words, ask.yardShut, {
      does: () => {
        calmQuarrel(city, 15);
        pleaseCity(city, -4);
      },
      text: ask.yardShutText,
    }),
  ];
  return say(
    who,
    how === "medjay" ? "hurt" : "calm",
    fill(QUARREL.later[how], words),
    opts[how]().filter((option) => !option.ok || option.ok()),
  );
}

// ---- After a ban, or the end of one

function lamps({ god }) {
  const banned = isBanned(god);
  const words = godWords(god);
  const text = BAN.lamps;
  return say("eyes", "calm", fill(banned ? text.banned : text.allowed, words), [
    ...(banned
      ? [
          choose(words, text.leave, {
            does: () => {
              wrongGod(god, -8);
              doDeed("You left people alone who prayed in secret", { mercy: 2 });
            },
            text: text.leaveText,
          }),
          choose(words, text.punish, {
            does: () => {
              wrongGod(god, 12);
              doDeed("You had people taken away for praying", { mercy: -3, gods: -1 });
              state.cities.forEach((city, index) => shiftFollowers(god, index, 4));
            },
            mood: "hurt",
            text: text.punishText,
          }),
        ]
      : [choose(words, text.good, { text: text.goodText })]),
  ]);
}

onLater({
  "belief-hesitated": heHesitated,
  "belief-kept": keptIt,
  "belief-held": heldIt,
  "belief-heir": heirLater,
  "belief-quarrel": quarrelLater,
  "belief-lamps": lamps,
});

// ---- Each season

// A child who was raised to a god doesn't forget it on the throne.
function crownRemembers() {
  const store = belief();
  if (store.reign !== state.reign) {
    store.reign = state.reign;
    const { god } = state.king;
    if (god) {
      wrongGod(god, -40);
      delete store.banned[god];
      state.cities.forEach((city, index) => shiftFollowers(god, index, 8));
      note(BELIEF_NOTES.raised.replaceAll("{god}", godName(god)), "good");
    }
  }
}

export function beliefPassesSeason() {
  if (state.childhood) {
    return;
  }
  crownRemembers();
  followingsPassSeason();
  believersPassSeason();
}

function sheRaisesTheHeir() {
  const store = belief();
  if (store.heir === state.reign || !state.pers.queen || state.king.f || state.marriage?.alone) {
    return null;
  }
  const own = beliefOf("queen");
  const child = childOfHers();
  if (!child || own.peace || own.god === expectedGod("queen") || wrongTo(own.god) < HESITATES) {
    return null;
  }
  return beliefDice() < HEIR_COMES ? heirSings(child) : null;
}

// One of these at a time, when the court is quiet enough to hear it.
export function beliefIsAsked() {
  const store = belief();
  if (state.q.length > 1 || state.turn < store.quiet || state.turn < 3) {
    return;
  }
  const loud = state.cities.findIndex(
    (city, index) =>
      !city.dead && !city.held && quarrelStep(index) >= 2 && !(cityBelief(index).heard > state.turn - 9),
  );
  const scene = sheRaisesTheHeir() || (loud >= 0 ? cityQuarrels(loud) : null);
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}
