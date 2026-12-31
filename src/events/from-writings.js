// Plays the stories in src/text/from-writings.js. What really happened is rolled at the start and never shown. The
// pharaoh can ask, and then decides, and hears by chance months later what came of it. Each story comes once in a game.
import { doDeed } from "../rules/feelings.js";
import { stranger } from "../matters/tools.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { pick, random, rollTraits } from "../rules/random.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";
import { keepFace } from "./hear-later.js";
import { CITY_STORIES as FIRST_IN_CITIES } from "../text/city-stories-from-writings.js";
import { STORIES as FIRST } from "../text/from-writings.js";
import { MORE_CITY_STORIES } from "../text/more-city-stories-from-writings.js";
import { LAST_TRIAL_STORIES } from "../text/last-trials-from-writings.js";
import { MORE_RIVER_STORIES } from "../text/more-river-stories-from-writings.js";
import { MORE_TRIAL_STORIES } from "../text/more-trials-from-writings.js";
import { RIVER_STORIES as FIRST_ON_THE_RIVER } from "../text/river-stories-from-writings.js";
import { TRIAL_STORIES as FIRST_TRIALS } from "../text/trials-from-writings.js";

const CITY_STORIES = { ...FIRST_IN_CITIES, ...MORE_CITY_STORIES };
const TRIAL_STORIES = { ...FIRST_TRIALS, ...MORE_TRIAL_STORIES, ...LAST_TRIAL_STORIES };
const RIVER_STORIES = { ...FIRST_ON_THE_RIVER, ...MORE_RIVER_STORIES };
export const STORIES = { ...FIRST, ...TRIAL_STORIES, ...CITY_STORIES, ...RIVER_STORIES };

const MOST_CHOICES = 7; // on a phone
const MONTHS_UNTIL_HEARD = [3, 7];
const ON_THE_RIVER = 0.35; // how often a trip home has a story in it
const IN_THE_CITY = 0.5; // how often a stay has one

const ONLY_ONE = {
  t: "Only one of you is to blame.",
  text: "Which of them, Pharaoh? If you’ve made up your mind, then I’ll tell the others that nothing will happen to them.",
  back: "Wait. I’m not sure yet.",
  wait: "Then I’ll put the pen down again, Pharaoh. They’re all still here.",
};

export const canTell = (id) => !state.written?.includes(id);

// Words, or a mood, or who speaks: the one for this truth, and then the one that suits the speaker's character.
function choose(words, { truth }, speaker) {
  let chosen = words;
  while (chosen && typeof chosen === "object") {
    chosen = chosen.any ? lineFor(speaker, chosen) : (chosen[truth] ?? chosen.other);
  }
  return chosen;
}

const place = (text, city) =>
  city === undefined ? text : text.replaceAll("{city}", CITIES[city].n).replaceAll("{god}", godOf(city).g);

const named = (text, { city, people, names }) =>
  place(text, city).replace(
    /\{([abc]|other)\}/g,
    (whole, who) => guestPerson(people[who])?.n ?? names?.[who] ?? "Khay", // his name in games from before `names`
  );

const costOf = (cost) =>
  Object.keys(cost)
    .map((goods) => cost[goods] + " " + goods)
    .join(" and ");

const withCost = (cost) =>
  cost
    ? {
        sub: "Costs " + costOf(cost),
        ok: () => Object.keys(cost).every((goods) => state[goods] >= cost[goods]),
      }
    : {};
const pay = (cost = {}) => Object.keys(cost).forEach((goods) => (state[goods] -= cost[goods]));

const line = (part, story, opts) => {
  const who = choose(part.who, story);
  const speaker = guestPerson(story.people[who]);
  return {
    who: story.people[who] || who,
    mood: choose(part.mood, story, speaker) || "calm",
    text: named(choose(part.text, story, speaker), story),
    ...(opts ? { opts } : {}),
  };
};

export function tell(id, { truth = pick(STORIES[id].truths), city } = {}) {
  (state.written ??= []).push(id);
  const { cast, asks, decide, blame, leave, named: talkedAbout = {}, ...opening } = STORIES[id];
  const story = { id, truth, city, people: {}, names: {} };
  for (const who in talkedAbout) {
    story.names[who] = stranger("", talkedAbout[who]).n;
  }
  for (const who in cast) {
    const [role, more] = cast[who];
    story.people[who] = newGuest(place(role, city), more);
    guestPerson(story.people[who]).tr = rollTraits();
  }

  // Asking never ends it. What can be decided is always there, under what is left to ask.
  // A question marked `then` only comes up once another has been asked.
  const deciding = (choice) => ({
    t: named(choice.t, story),
    tags: choice.deed[1],
    ...withCost(choice.cost),
    f: () => {
      pay(choice.cost);
      doDeed(...choice.deed);
      Object.assign(state, choice.sets);
      comeBackLater("from-writings", MONTHS_UNTIL_HEARD, {
        ...story,
        part: choice.later,
        face: { ...guestPerson(story.people.c) },
        guest: story.people.a,
        otherGuest: story.people.b,
      });
      return line(choice, story);
    },
  });
  // Punishing one of them and nobody else. It comes up once something has been asked, so that there's room on a phone.
  const blaming = (left) => ({
    t: ONLY_ONE.t,
    f: () => ({
      who: "scribe",
      mood: "calm",
      text: ONLY_ONE.text,
      opts: [
        ...blame.map(deciding),
        {
          t: ONLY_ONE.back,
          f: () => ({ ...line(opening, story, choices(left)), text: ONLY_ONE.wait, who: "scribe" }),
        },
      ],
    }),
  });
  const choices = (left) => [
    ...left
      .filter((ask) => !ask.then || left.length < asks.length)
      .map((ask) => ({
        t: named(ask.t, story),
        ...withCost(ask.cost),
        f: () => line(ask, story, choices(left.filter((other) => other !== ask))),
      })),
    ...decide.map(deciding),
    ...(blame && left.length < asks.length && left.length + decide.length < MOST_CHOICES
      ? [blaming(left)]
      : []),
    ...(leave ? [{ t: named(leave, story), f: () => null }] : []),
  ];
  return line(opening, story, choices(asks));
}

onLater({
  "from-writings": (story) => {
    const part = STORIES[story.id]?.later[story.part];
    if (!part) {
      return null;
    }
    // Only two people are kept between the parts, so the third is remembered by the face and name in the facts.
    if (story.people.c && !guestPerson(story.people.c)) {
      story.people.c = keepFace(story.face);
    }
    const answers = (part.opts || []).filter(({ only }) => !only || only.includes(story.truth));
    return line(part, story, [
      ...answers.map((answer) => ({
        t: named(answer.t, story),
        tags: answer.deed[1],
        ...withCost(answer.cost),
        f: () => {
          pay(answer.cost);
          doDeed(...answer.deed);
          return line({ who: part.who, text: answer.text }, story);
        },
      })),
      ...(answers.length > 1 ? [] : [{ t: "I’m glad that you told me.", f: () => null }]),
    ]);
  },
});

// One of them on the way home from a city, now and then. It can always be left to the crew.
export function storyOnTheRiver(from) {
  const untold = ["fish", ...Object.keys(RIVER_STORIES)].filter((id) => canTell(id) && fits(id, from));
  return untold.length && random() < ON_THE_RIVER ? tell(pick(untold)) : null;
}

const fits = (id, city) => {
  const { cities, notIn } = STORIES[id];
  return (!cities || cities.includes(city)) && !notIn?.includes(city);
};

// The ones that could happen in this city and haven't yet.
export const untoldIn = (city) =>
  ["stone", ...Object.keys(CITY_STORIES)].filter((id) => canTell(id) && fits(id, city));

export function storyInTheCity(city) {
  const untold = untoldIn(city);
  return untold.length && random() < IN_THE_CITY ? tell(pick(untold), { city }) : null;
}

// A trial nobody has heard yet joins the other things that come up at court. One that `waits` is written, but isn't
// played yet, and one that `needs` a city is only heard while that city stands.
const TRIAL_IDS = ["judges", "pawned", ...Object.keys(TRIAL_STORIES)].filter((id) => !STORIES[id].waits);
const stands = (city) => !state.cities[city].dead && !state.cities[city].held;
export const untoldTrials = () =>
  TRIAL_IDS.filter((id) => canTell(id) && (STORIES[id].needs ?? []).every(stands));
export const TRIALS = [
  {
    id: "trial",
    w: 4,
    max: TRIAL_IDS.length,
    ok: () => state.year > 1 && untoldTrials().length > 0,
    run: () => tell(pick(untoldTrials())),
  },
];
