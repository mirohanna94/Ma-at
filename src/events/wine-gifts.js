// Wine as a present, or a bribe. Whoever gets it takes it in their own way (src/rules/taste.js), and some months later there
// is something to hear about it. Beforehand the pharaoh can ask those who see how somebody drinks.
import { ask, enough } from "./asking.js";
import { scribesLabelJars } from "../guilds/benefits.js";
import { clamp } from "../lib/maths.js";
import { shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { FACTION_OF, FACTIONS } from "../rules/factions.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { giftMoves, tasteOf } from "../rules/taste.js";
import { countCellar, drink, goldFor, lotById } from "../rules/wine.js";
import { nameOfLot } from "../text/wine.js";
import { ASK_THE_CUPS, GIVE, LATER, TAKES_GOLD, TAKES_WINE, WHO_LIKES_IT } from "../text/wine-gifts.js";

const POSTS = ["priest", "general", "governor"];
const GOLD = 2;
const CALMS = 0.7; // how much of what a gift moves comes off a plot
const OTHERS_MIND = 1.5;
const JARS_TO_CHOOSE = 3;
const TOO_MANY = 3; // jars after which somebody who likes it is drinking alone

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// `who` is a post at court, or "noble3" for the leader of a city.
const cityOf = (who) => (who.startsWith("noble") ? state.cities[+who.slice(5)] : null);
const personOf = (who) => cityOf(who)?.noble ?? state.pers[who];
const nameOf = (who) => cityOf(who)?.noble.n ?? nameOfPost(who);
const wordsFor = (who, lines) => lines[cityOf(who) ? "noble" : who];
export function giftFacts(who) {
  const woman = !!personOf(who).f;
  const words = woman ? ["she", "her", "her", "woman"] : ["he", "him", "his", "man"];
  const [he, him, his, man] = words;
  const upper = (word) => word[0].toUpperCase() + word.slice(1);
  return { n: nameOf(who), he, him, his, man, He: upper(he), His: upper(his) };
}
// They can have died, or been sent away, since they were given it.
const stillThere = ({ who, name }) => {
  const city = cityOf(who);
  return !(city && (city.dead || city.held)) && !!personOf(who) && nameOf(who) === name;
};

export function moves(who, change) {
  const city = cityOf(who);
  if (city) {
    shiftBond(state.cities.indexOf(city), change);
    return;
  }
  const faction = FACTION_OF[who];
  shiftLoyalty(faction, change);
  if (change > 0) {
    state.fac[faction].plot = clamp(state.fac[faction].plot - change * CALMS, 0, 100);
    FACTIONS.filter((other) => other !== faction).forEach((other) => shiftLoyalty(other, -OTHERS_MIND));
  }
}

function given(who, change) {
  const person = personOf(who);
  person.given = state.turn;
  moves(who, change);
}

function giveWine(who, id) {
  countCellar();
  const lot = lotById(id);
  const person = personOf(who);
  const quality = lot.q;
  const change = giftMoves(person, "wine", state.turn, { quality, labelled: scribesLabelJars() });
  drink(lot);
  given(who, change);
  const taste = tasteOf(person);
  const facts = { who, name: nameOf(who) };
  if (taste === "likes") {
    person.jars = (person.jars || 0) + 1;
    if (person.jars === TOO_MANY) {
      comeBackLater("wine-gift-drinks", [2, 4], facts);
    } else if (quality > 1 && person.jars === 1) {
      comeBackLater("wine-gift-likes", [1, 3], facts);
    }
  } else if (!person.sentBack) {
    person.sentBack = 1;
    if (taste === "offended") {
      comeBackLater("wine-gift-offended", 1, facts);
    } else {
      comeBackLater("wine-gift-gold", [1, 3], facts);
    }
  }
  const thin = taste === "likes" && quality === 1;
  return {
    mood: { likes: thin ? "calm" : "pleased", offended: "hurt", gold: "calm" }[taste],
    text: wordsFor(who, TAKES_WINE[thin ? "thin" : taste]),
  };
}

function giveGold(who) {
  const person = personOf(who);
  const taste = tasteOf(person);
  const change = giftMoves(person, "gold", state.turn);
  state.gold -= GOLD;
  given(who, change);
  return { mood: taste === "gold" ? "pleased" : "calm", text: TAKES_GOLD[taste][who] };
}

// The best jars first. Only the label can be seen from outside.
const jarsToGive = () =>
  countCellar()
    .filter(({ left }) => left >= 1)
    .sort((one, other) => goldFor(other) - goldFor(one))
    .slice(0, JARS_TO_CHOOSE);

const wineOptions = (who, end) =>
  jarsToGive().map((lot) => ({
    t: fill(GIVE.wine, { label: nameOfLot(lot) }),
    sub: GIVE.wineSub,
    f: () => end(giveWine(who, lot.id)),
  }));

/** What can be given to somebody at court, as an option in a talk with them. */
export const giftOptions = (who) =>
  jarsToGive().length
    ? [
        {
          t: GIVE.t,
          sub: GIVE.sub,
          f: () => ({
            mood: "calm",
            text: GIVE.opens[who],
            opts: [
              ...wineOptions(who, (scene) => scene),
              {
                t: GIVE.gold,
                sub: GIVE.goldSub,
                ok: () => state.gold >= GOLD,
                f: () => giveGold(who),
              },
              enough(GIVE.neither),
            ],
          }),
        },
      ]
    : [];

/** The same for the leader of a city. `end` turns what they say into a part of the visit. */
export const giftForNoble = (cityIndex, end) =>
  jarsToGive().length
    ? {
        t: GIVE.t,
        sub: GIVE.wineSub,
        f: () => ({
          ...end({ mood: "calm", text: GIVE.opens.noble }),
          opts: [
            ...wineOptions("noble" + cityIndex, end),
            { t: GIVE.neither, f: () => end({ mood: "calm", text: GIVE.neitherAnswer }) },
          ],
        }),
      }
    : null;

export function askTheCups(cityIndex) {
  const who = "noble" + cityIndex;
  return fill(ASK_THE_CUPS[tasteOf(personOf(who))], giftFacts(who));
}

/** The vizier has watched everybody at table. Those who give nothing away have him guessing. */
export function whoLikesWine() {
  const about = (left, t) =>
    left.map((who, i) => {
      const person = state.pers[who];
      const known = is(person, "guarded", true) ? WHO_LIKES_IT.guesses : WHO_LIKES_IT.knows;
      const others = left.filter((other) => other !== who);
      return ask(
        fill(i ? WHO_LIKES_IT.another : t, giftFacts(who)),
        fill(known[tasteOf(person)], giftFacts(who)),
        {
          opts: [...about(others, WHO_LIKES_IT.another), enough(WHO_LIKES_IT.enough)],
        },
      );
    });
  return ask(WHO_LIKES_IT.t, WHO_LIKES_IT.open, {
    opts: [...about(POSTS, WHO_LIKES_IT.about), enough(WHO_LIKES_IT.enough)],
  });
}

// ---- What is heard of it months later ----

// A scene about a gift, unless whoever got it is gone. `role` says who comes, and `build` gets the words and their facts.
const about = (role, mood, line, build, f) => (facts) => {
  if (!stillThere(facts)) {
    return null;
  }
  const words = giftFacts(facts.who);
  const guest = facts.guest ?? newGuest(fill(role, words), f === undefined ? {} : { f });
  const say = (text, how = "calm") => ({ who: guest, mood: how, text: fill(LATER[text], words) });
  const option = (key, how, act, more) => ({
    t: fill(LATER[key], words),
    ...more,
    f: () => {
      act?.();
      return say(key + "Answer", how);
    },
  });
  const kept = { who: facts.who, name: facts.name, guest };
  const { asks = [], opts } = build({ option, who: facts.who, kept, words });
  return { ...say(line, mood), asks, opts };
};

onLater({
  "wine-gift-likes": about(LATER.servant, "calm", "likes", ({ option, who, words }) => ({
    asks: [{ t: LATER.likesCount, mood: "calm", text: fill(LATER.likesCounted, words) }],
    opts: [
      option("likesGate", "pleased", () => moves(who, 5)),
      option(
        "likesMore",
        "pleased",
        () => {
          state.wine -= 1;
          personOf(who).jars += 1;
          moves(who, 8);
        },
        { sub: GIVE.wineSub, ok: () => state.wine >= 1 },
      ),
    ],
  })),
  "wine-gift-drinks": about(LATER.cook, "hurt", "drinks", ({ option, who, kept }) => ({
    opts: [
      option("drinksStop", "calm", () => {
        moves(who, -4);
        personOf(who).jars = 0;
        comeBackLater("wine-gift-sober", 3, kept);
      }),
      option("drinksGo", "hurt", () => comeBackLater("wine-gift-worse", [3, 5], kept)),
    ],
  })),
  "wine-gift-sober": about(LATER.cook, "pleased", "sober", ({ option, who }) => ({
    opts: [option("soberEat", "pleased", () => moves(who, 12))],
  })),
  "wine-gift-worse": about(LATER.cook, "hurt", "worse", ({ option, who }) => ({
    opts: [
      option("worsePay", "calm", () => ((state.gold -= 1), moves(who, 6)), {
        sub: LATER.goldBuySub,
        ok: () => state.gold >= 1,
      }),
      option("worseSay", "hurt", () => moves(who, -8)),
    ],
  })),
  "wine-gift-offended": about(LATER.servant, "calm", "offended", ({ option, who, kept }) => ({
    opts: [
      option("offendedSorry", "pleased", () => {
        moves(who, 7);
        comeBackLater("wine-gift-water", [6, 9], kept);
      }),
      option("offendedRiver", "calm", () => {
        moves(who, 10);
        comeBackLater("wine-gift-water", [6, 9], kept);
      }),
      option("offendedKeep", "hurt", () => {
        state.wine += 1;
        moves(who, -3);
      }),
    ],
  })),
  "wine-gift-water": about(LATER.servant, "pleased", "water", ({ option, who }) => ({
    opts: [option("waterDrink", "pleased", () => moves(who, 8))],
  })),
  "wine-gift-gold": about(
    LATER.merchant,
    "calm",
    "gold",
    ({ option, who, kept }) => ({
      opts: [
        option(
          "goldBuy",
          "pleased",
          () => {
            state.gold -= 1;
            comeBackLater("wine-gift-jar", 9, kept);
          },
          { sub: LATER.goldBuySub, ok: () => state.gold >= 1 },
        ),
        option(
          "goldRing",
          "pleased",
          () => {
            state.gold -= GOLD;
            moves(who, 16);
          },
          { sub: LATER.goldRingSub, ok: () => state.gold >= GOLD },
        ),
        option("goldLeave", "pleased", () => moves(who, -10)),
      ],
    }),
    0,
  ),
  "wine-gift-jar": about(LATER.merchant, "pleased", "jarAgain", ({ option }) => ({
    opts: [option("jarOpen", "calm"), option("jarKeep", "pleased")],
  })),
});
