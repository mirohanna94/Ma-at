// What people let slip at the festival, to somebody in a borrowed cloak. It's always true, because it comes from what is
// really going on in the game: a plot, a tax that was kept back, something that a city can't forget, a lie, or a child who
// has followed the pharaoh there. When there's nothing to give away, they tell a story of their own.
import { letsSlip } from "./held.js";
import { peopleAreCareful, theyWereListenedTo } from "./rules.js";
import { CAREFUL, SLIPS, STORIES } from "./text.js";
import { clamp } from "../lib/maths.js";
import { note, shiftBond } from "../rules/chronicle.js";
import { easeMemory, memoriesOf, memoryText } from "../rules/city-moods.js";
import { FACTION_LEADER, FACTIONS } from "../rules/factions.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { comeBackLater, newGuest } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

const PLOTTING = 22; // what the spy could find as well
const GROWN = 15;
const FOLLOWS = 0.4; // how likely a grown child is to have come along
const TAKES_TO_IT = { sit: 0.15, blind: 0.45 };
const LIES_LOW = 4; // seasons a thief behaves after being found out

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

const plotNow = () =>
  FACTIONS.filter(
    (faction) =>
      state.fac[faction].plot > PLOTTING &&
      !state.fac[faction].exposed &&
      state.pers[FACTION_LEADER[faction]],
  ).sort((one, other) => state.fac[other].plot - state.fac[one].plot)[0];
export const plotToHear = plotNow;

// Each gives { who, mood, text, answers }. An answer is { t, text, mood, does, ends }, and `ends` stops the singing.
const KINDS = {
  plot: {
    when: () => !!plotNow(),
    tell(city) {
      const faction = plotNow();
      const plot = state.fac[faction];
      const facts = {
        n: nameOfPost(FACTION_LEADER[faction]),
        him: faction === "family" ? "her" : "him",
      };
      const guest = newGuest(SLIPS.plot.role[faction], { f: faction === "family" ? 1 : 0 });
      const words = SLIPS.plot;
      return {
        who: guest,
        mood: "calm",
        text: fill(words.open[faction], facts),
        answers: [
          {
            t: words.ask,
            text: words.askAnswer,
            mood: "afraid",
            does() {
              plot.exposed = 1;
              plot.plot = Math.min(100, plot.plot + 4); // somebody hears that he talked
            },
          },
          {
            t: words.seize,
            text: words.seizeAnswer,
            mood: "afraid",
            ends: 1,
            does() {
              plot.exposed = 1;
              plot.plot = Math.max(0, plot.plot - 15);
              theyWereListenedTo(city);
              comeBackLater("festival-hushed", 3, { city });
            },
          },
          {
            t: fill(words.cloak, facts),
            text: words.cloakAnswer,
            mood: "pleased",
            does: () => comeBackLater("festival-cloak", 1, { faction, name: facts.n, guest }),
          },
        ],
      };
    },
  },
  hold: {
    when: (city) => state.cities[city].hold > 0,
    tell(city) {
      const place = CITIES[city];
      const here = state.cities[city];
      const facts = { n: here.noble.n };
      const words = SLIPS.hold;
      const sends = (amount, bond) => () => {
        here.hold = 0;
        state[place.gives] += amount;
        shiftBond(city, bond);
        note(`The mice of ${place.n} have sent back ${amount} ${place.gives}.`, "good");
      };
      return {
        who: newGuest(words.role, { f: 0 }),
        mood: "pleased",
        text: fill(words.open, facts),
        answers: [
          { t: words.all, text: words.allAnswer, mood: "afraid", does: sends(place.amt, -8) },
          {
            t: fill(words.half, facts),
            text: fill(words.halfAnswer, facts),
            mood: "pleased",
            does: sends(Math.ceil(place.amt / 2), 6),
          },
          { t: words.none, text: words.noneAnswer, mood: "pleased" },
        ],
      };
    },
  },
  memory: {
    when: (city) => !!grudgeOf(city),
    tell(city) {
      const memory = grudgeOf(city);
      const words = SLIPS.memory;
      const here = state.cities[city];
      const own = {
        t: words.own,
        text: words.ownAnswer,
        mood: "calm",
        does() {
          easeMemory(city, memory.key);
          here.you = clamp(here.you + 9, 0, 100);
          here.folk = clamp(here.folk + 4, 0, 100);
        },
      };
      const quiet = { t: words.quiet, text: words.quietAnswer, mood: "calm" };
      return {
        who: newGuest(words.role, {}),
        mood: "hurt",
        text: words.before + " " + memoryText(memory, "says"),
        answers: [
          own,
          {
            t: words.should,
            text: memoryText(memory, "should"),
            mood: "hurt",
            answers: [own, quiet],
          },
          quiet,
        ],
      };
    },
  },
  lie: {
    when: () => (state.feel?.lies || []).length > 0,
    tell: () => twoAnswers(SLIPS.lie, "hurt", ["ask", "own"], { f: 0 }),
  },
  thief: {
    when: () => state.pers.priest.taken > 0 && !state.pers.priest.caught,
    tell() {
      const { priest } = state.pers;
      const told = twoAnswers(
        SLIPS.thief,
        "calm",
        ["send", "leave"],
        { f: 0, young: 1 },
        {
          n: nameOfPost("priest"),
        },
      );
      told.answers[0].does = () => {
        note("Gold from your treasury was found in the high priest’s bed.", "good");
        state.gold += priest.taken;
        Object.assign(priest, { taken: 0, caught: 1, liesLow: state.turn + LIES_LOW });
      };
      return told;
    },
  },
  child: {
    when: () => !!childWhoFollowed(),
    tell() {
      const child = childWhoFollowed();
      const words = SLIPS.child;
      const drinks = child.wine === "drink";
      child.followed = state.reign;
      const might = (chance) => {
        if (!child.wine && random() < chance) {
          child.wine = "drink";
        }
      };
      return {
        who: whoIs(child),
        mood: drinks ? "hurt" : "pleased",
        text: drinks ? words.drinks : words.any,
        answers: [
          { t: words.home, text: words.homeAnswer, mood: "angry", does: () => addLove(child, -5) },
          drinks
            ? {
                t: words.swap,
                text: words.swapAnswer,
                mood: "calm",
                does() {
                  addLove(child, 9);
                  if (random() < 0.35) {
                    child.wine = "sober";
                  }
                },
              }
            : {
                t: words.sit,
                text: words.sitAnswer,
                mood: "pleased",
                does() {
                  addLove(child, 9);
                  might(TAKES_TO_IT.sit);
                },
              },
          {
            t: words.blind,
            text: words.blindAnswer,
            mood: "pleased",
            does() {
              addLove(child, 3);
              might(TAKES_TO_IT.blind);
            },
          },
        ],
      };
    },
  },
};

const grudgeOf = (city) =>
  memoriesOf(state.cities[city]).find(
    ({ liked, eased, key }) => !liked && !eased && !key.startsWith("festival"),
  );
const childWhoFollowed = () =>
  kidsAtHome().find(
    (child) =>
      child.age >= GROWN && child.followed !== state.reign && !["hate", "sober"].includes(child.wine),
  );

function twoAnswers(words, mood, keys, more, facts = {}) {
  return {
    who: newGuest(words.role, more),
    mood,
    text: fill(words.open, facts),
    answers: keys.map((key) => ({ t: words[key], text: words[key + "Answer"], mood: "calm" })),
  };
}

function aStory(told) {
  const story = pick(STORIES.filter((one) => !told.includes(one)));
  told.push(story);
  const woman = /^(Woman|Very old woman)/.test(story.role);
  return {
    who: newGuest(story.role, { f: woman ? 1 : 0, old: /old/.test(story.role) ? 1 : 0, young: story.loves }),
    mood: "calm",
    text: story.open,
    answers: story.opts.map((answer) => ({
      ...answer,
      mood: "pleased",
      does: () => story.loves && comeBackLater("festival-couple", [3, 5], {}),
    })),
  };
}

/** What is heard at a city in one night: at most `many` things, as makers of scenes. The last is always a story. */
export function whatIsHeard(city, many) {
  if (peopleAreCareful()) {
    return [
      () => ({
        who: newGuest(CAREFUL.role, {}),
        mood: "afraid",
        text: CAREFUL.open,
        answers: CAREFUL.opts.map((answer) => ({ ...answer, mood: "calm" })),
      }),
    ];
  }
  const told = [];
  const kinds = Object.keys(KINDS).filter(
    (kind) => KINDS[kind].when(city) && (kind !== "child" || random() < FOLLOWS),
  );
  // What matters most comes first, and it isn't the same thing every year.
  const first = kinds.includes("plot") ? ["plot"] : [];
  // Somebody may name their own god where they ought to name the city's (held.js).
  const god = letsSlip(city);
  const rest = [...kinds.filter((kind) => kind !== "plot"), ...(god ? ["god"] : [])].sort(
    () => random() - 0.5,
  );
  return [
    ...[...first, ...rest]
      .slice(0, many - 1)
      .map((kind) => () => (kind === "god" ? god : KINDS[kind].tell(city))),
    () => aStory(told),
  ];
}
