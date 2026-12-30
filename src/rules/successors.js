// Choosing who takes over an empty place at court: three people from different towns, with one line about each one's life
// that hints at their sliders. You can meet them before you decide, or turn them all down and wait for others.
//
// By the time anybody is asked, newHolder has already put somebody in the job, so the game never has an empty place. That
// person only stands in, and is replaced by whoever is chosen.
import { familyOfCandidate, writeInFamily } from "../families/families.js";
import { candidateFamily, familyIsRaised } from "../families/kinship.js";
import { CANDIDATE } from "../families/text.js";
import { matterStore, draw } from "../matters/tools.js";
import { note } from "./chronicle.js";
import { newDoctor } from "./doctor.js";
import { FACTION_OF } from "./factions.js";
import { forgetPerson } from "./feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater, stillToCome } from "./later.js";
import { freeCourtNames, nameOfPost } from "./people-names.js";
import { withQuestions } from "./questions.js";
import { pick, randInt, random } from "./random.js";
import { newScribe } from "./scribe.js";
import { ENDS, rollNature } from "./sliders.js";
import { state } from "./state.js";
import { CHARACTERS } from "../text/characters.js";
import { CITIES } from "../text/cities.js";
import {
  DOCTOR_LIVES,
  DOCTOR_MEETING,
  EMPTY_PLACE,
  HEARD_MORE,
  KEEP_STAND_IN,
  LIVES,
  NONE_ANSWER,
  NONE_OF_THEM,
  SCRIBE_LIVES,
  SCRIBE_MEETING,
} from "../text/successors.js";

export const JOB_NAMES = {
  priest: "high priest",
  general: "commander",
  governor: "governor",
  vizier: "vizier",
  eyes: "spymaster",
  scribe: "scribe",
  doctor: "doctor",
};

export const COURT_LOOKS_BY_POST = {
  priest: { hat: "bald", robe: "#f3ead3" },
  general: { hat: "libyan", dark: "#8a5330", robe: "#7c3a2a" },
  governor: { hat: "wig", robe: "#f3ead3" },
  vizier: { hat: "wig", old: 1, robe: "#e6d3a4" },
  eyes: { hat: "hood", robe: "#2b2440" },
};
const OTHER_LOOKS = {
  scribe: { dark: "#754424", robe: "#f3ead3" },
  doctor: { dark: "#754424", robe: "#e4eee0", old: 0 },
};
const SKINS = ["#a8683c", "#8f5630", "#b5774a", "#c08a55"];
const LIBYAN_TOWNS = ["Bubastis", "Sais"];

const CANDIDATES = 3;
const WAIT = 1; // months until others come, if you turn all three down
const HEARD_AFTER = [2, 4]; // months until something else comes out about the one you chose
const OLD = 48;

const adviserFor = (post) => (post === "vizier" ? "eyes" : "vizier");
const nameNow = (post) => (post === "doctor" ? state.doc.n : nameOfPost(post));

// The sliders somebody leans on, as { word, strong }. A life that went all the way to one end is talked about more.
function leanings({ tr }) {
  return tr.map((notch, slider) => ({
    word: ENDS[slider][notch < 2 ? 0 : 1],
    strong: notch === 0 || notch === 3,
  }));
}

const doctorLeanings = ({ skill, honest, bold }) =>
  [
    [skill, "unskilled", "skilled"],
    [honest, "dishonest", "honest"],
    [bold, "careful", "bold"],
  ].map(([value, low, high]) => ({ word: value < 0.5 ? low : high, strong: Math.abs(value - 0.5) > 0.3 }));

const tone = (warm) => (warm > 0.5 ? "flattering" : warm < -0.2 ? "stern" : "plain");

// Draws, so that two doctors who are alike don't say the same thing.
const wordsFor = ({ hello, question, reply }, one, other) => ({
  hello: draw("hello-" + one, hello[one]),
  question,
  reply: draw("reply-" + other, reply[other]),
});

// What is different about a job: how to make somebody for it, what there is to say about them, and the first meeting.
const officials = {
  lives: LIVES,
  nature: rollNature,
  leanings,
  sort: ({ kind }) => kind,
  meeting: ({ kind }) => CHARACTERS[kind],
};
const doctors = {
  lives: DOCTOR_LIVES,
  nature: () => ({ skill: random(), honest: random(), bold: random(), age: randInt(28, 46) }),
  leanings: doctorLeanings,
  meeting: ({ honest, bold }) =>
    wordsFor(DOCTOR_MEETING, bold < 0.5 ? "careful" : "bold", honest < 0.5 ? "dishonest" : "honest"),
};
const scribes = {
  lives: SCRIBE_LIVES,
  nature: () => ({ warm: random() * 2.4 - 1, age: randInt(24, 42) }),
  leanings: ({ warm }) => [{ word: tone(warm), strong: true }],
  sort: ({ warm }) => tone(warm),
  meeting: ({ warm }) => wordsFor(SCRIBE_MEETING, tone(warm), tone(warm)),
};
const kindOfPost = (post) => (post === "doctor" ? doctors : post === "scribe" ? scribes : officials);

function shuffled(list) {
  const left = [...list];
  return list.map(() => left.splice(Math.floor(random() * left.length), 1)[0]);
}

function townsToAsk() {
  const living = state.cities.flatMap((city, index) => (city.dead || city.held ? [] : [CITIES[index].n]));
  const towns = shuffled(living);
  while (towns.length < CANDIDATES) {
    towns.push("a village in the south");
  }
  return towns.slice(0, CANDIDATES);
}

function lookFor(post, town, age) {
  const look = { ...(COURT_LOOKS_BY_POST[post] || OTHER_LOOKS[post]), skin: pick(SKINS) };
  if (post === "general" && !LIBYAN_TOWNS.includes(town)) {
    look.hat = "short";
  }
  if (post === "scribe" || post === "doctor") {
    look.hat = pick(["wig", "short", "bald"]);
  } else {
    look.old = age >= OLD ? 1 : 0;
  }
  return look;
}

// Whether somebody would tell you about their family if you asked. Scribes have no honesty written down, and have it.
const saysSo = ({ honest = 1 }) => honest >= 0.5;

// Three people who differ: in town, in what they're like to meet, and in what is said about them.
export function findCandidates(post) {
  const { lives, nature, leanings: leaningsOf, sort, meeting } = kindOfPost(post);
  const names = shuffled(freeCourtNames(post));
  const sorts = [];
  const told = [];
  const said = [];
  return townsToAsk().map((from, index) => {
    let person = nature();
    while (sort && sorts.includes(sort(person))) {
      person = nature();
    }
    sorts.push(sort && sort(person));
    let words = meeting(person);
    while (said.includes(words.hello) || said.includes(words.reply)) {
      words = meeting(person);
    }
    said.push(words.hello, words.reply);
    const all = leaningsOf(person);
    const fresh = all.filter(({ word }) => !told.includes(word));
    const known = fresh.length ? fresh : all;
    const strong = known.filter((leaning) => leaning.strong);
    const { word } = pick(strong.length ? strong : known);
    told.push(word);
    return {
      n: names[index],
      from,
      nature: person,
      look: lookFor(post, from, person.age),
      word,
      meeting: words,
      family: familyOfCandidate(post, person.age, saysSo(person)),
      life: draw("life-" + word, lives[word]),
    };
  });
}

// Puts the one you chose in the job. The faction already has a new leader's feelings, from when the stand-in took over.
function appoint(post, { n: name, from, nature, look, word, family }) {
  const standIn = nameNow(post);
  // What the stand-in would have asked about the last one, the new one will ask.
  for (const { facts } of stillToCome()) {
    if (facts.post === post && facts.next === standIn) {
      facts.next = name;
    }
  }
  if (!isStandingIn(post)) {
    // Nobody ever met the stand-in, so somebody else can have the name.
    state.used = state.used.filter((used) => used !== standIn);
  }
  state.used.push(name);
  if (post === "scribe") {
    newScribe(name, nature.age, nature.warm);
    Object.assign(state.court.scribe, { look, from });
  } else if (post === "doctor") {
    newDoctor();
    state.used = state.used.filter((used) => used !== state.doc.n);
    Object.assign(state.doc, nature, { n: name, look, from });
  } else {
    state.court[post] = { n: name, look, from };
    state.pers[post] = nature;
    if (FACTION_OF[post]) {
      forgetPerson(FACTION_OF[post]);
    }
    comeBackLater("heardMoreAbout", HEARD_AFTER, { post, name, from, word });
  }
  forgetStandIn(post);
  writeInFamily(post, family);
  familyIsRaised(post);
  note(name + " from " + from + " is your " + JOB_NAMES[post] + " now.", "odd");
}

const isStandingIn = (post) => state.standIns?.[post]?.reign === state.reign;
const forgetStandIn = (post) => state.standIns && delete state.standIns[post];

function meetCandidate(post, candidate, backToAll) {
  const { hello, question, reply } = candidate.meeting;
  const guest = newGuest("From " + candidate.from, { f: 0 });
  Object.assign(guestPerson(guest), { n: candidate.n, look: candidate.look });
  const decide = [
    {
      t: "The place is yours. I’ll judge you by your work.",
      f: () => {
        appoint(post, candidate);
        return null;
      },
    },
    { t: "Wait outside. I’d like to see the others.", f: backToAll },
  ];
  return withQuestions({
    who: guest,
    mood: "calm",
    text: hello,
    asks: [
      { t: question, mood: "calm", text: reply },
      { t: CANDIDATE.ask, mood: "calm", text: candidateFamily(candidate.family) },
    ],
    opts: decide,
  });
}

// The scene. `why` is "gone", "died" or "again", and `before` is anything the adviser should say first.
export function chooseSuccessor(post, why = "gone", before = "") {
  const candidates = findCandidates(post);
  const standIn = nameNow(post);
  const start = EMPTY_PLACE[why](JOB_NAMES[post], standIn);
  const show = (text) => ({
    who: adviserFor(post),
    mood: "calm",
    text,
    opts: [
      ...candidates.map((candidate) => ({
        t: "Send in " + candidate.n + ", from " + candidate.from + ".",
        sub: candidate.life,
        f: () =>
          meetCandidate(post, candidate, () =>
            show("They’re all still here, Pharaoh. Which of them would you like?"),
          ),
      })),
      ...(why === "again"
        ? [
            {
              t: KEEP_STAND_IN(standIn),
              f: () => {
                forgetStandIn(post);
                note(standIn + " is your " + JOB_NAMES[post] + " for good now.", "odd");
                return null;
              },
            },
          ]
        : []),
      {
        t: NONE_OF_THEM,
        sub: "Others can be here in about a month",
        f: () => {
          state.standIns = {
            ...state.standIns,
            [post]: { at: matterStore().month + WAIT, reign: state.reign },
          };
          note(standIn + " is standing in as " + JOB_NAMES[post] + ".", "odd");
          return {
            who: adviserFor(post),
            mood: "calm",
            text: NONE_ANSWER(standIn),
            opts: [{ t: "Let him do that.", f: () => null }],
          };
        },
      },
    ],
  });
  return show(before + start);
}

// Once a month. Gives back the scene in which others have come, if they have. One who stands in when a reign ends keeps the job.
export function othersHaveCome() {
  const post = Object.keys(state.standIns || {}).find(
    (item) =>
      isStandingIn(item) &&
      state.standIns[item].at <= matterStore().month &&
      !(state.away && (state.away.king || item === "general")),
  );
  return post ? chooseSuccessor(post, "again") : null;
}

onLater({
  heardMoreAbout({ post, name, from, word }) {
    if (nameOfPost(post) !== name) {
      return null;
    }
    const others = leanings(state.pers[post]).filter((leaning) => leaning.word !== word);
    const strong = others.filter((leaning) => leaning.strong);
    const more = pick(strong.length ? strong : others).word;
    return {
      who: adviserFor(post),
      mood: "calm",
      text: HEARD_MORE.start(name, from) + draw("life-" + more, LIVES[more]),
      opts: [
        { t: HEARD_MORE.glad, f: () => ({ mood: "calm", text: HEARD_MORE.gladAnswer }) },
        { t: HEARD_MORE.sorry, f: () => ({ mood: "calm", text: HEARD_MORE.sorryAnswer }) },
      ],
    };
  },
});
