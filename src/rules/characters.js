// The people who hold the jobs: what kind of person each one is, growing old, dying, being sent away and replaced.
import { clamp } from "../lib/maths.js";
import { note, queueScene, recordDeed } from "./chronicle.js";
import { newDoctor } from "./doctor.js";
import { FACTION_OF } from "./factions.js";
import { doDeed, forgetPerson } from "./feelings.js";
import { rememberSentAway } from "../events/later-court.js";
import { comeBackLater } from "./later.js";
import { formerly, nameOfPost, pickCourtName } from "./people-names.js";
import { pick, randInt, random } from "./random.js";
import { newScribe } from "./scribe.js";
import { state } from "./state.js";
import {
  ACCUSED,
  CHARACTERS,
  CLEARED,
  DEATHS,
  HOUSE_SEARCHED,
  PARDONED,
  PARTING,
  WHAT_NOW,
} from "../text/characters.js";
import { CITIES } from "../text/cities.js";

export const COURT_LOOKS_BY_POST = {
  priest: {
    hat: "bald",
    robe: "#f3ead3",
  },
  general: {
    hat: "libyan",
    dark: "#8a5330",
    robe: "#7c3a2a",
  },
  governor: {
    hat: "wig",
    robe: "#f3ead3",
  },
  vizier: {
    hat: "wig",
    old: 1,
    robe: "#e6d3a4",
  },
  eyes: {
    hat: "hood",
    robe: "#2b2440",
  },
};

// The jobs whose holders age here. The scribe and the doctor grow old in their own files.
export const POSTS = ["priest", "general", "governor", "vizier", "eyes"];

const JOB_NAMES = {
  priest: "high priest",
  general: "commander",
  governor: "governor",
  vizier: "vizier",
  eyes: "spy",
  scribe: "scribe",
  doctor: "doctor",
};

const between = ([low, high]) => low + random() * (high - low);

export function rollNature(kind = pick(Object.keys(CHARACTERS))) {
  const { honest, greed } = CHARACTERS[kind];
  return { honest: between(honest), greed: between(greed), kind, age: randInt(30, 52) };
}

// The chance of dying in one year.
const deathChance = (age) => (age < 45 ? 0.015 : 0.03 + (age - 45) * 0.0075);

// Saves made before people had ages start everyone at 42.
function yearsTakeTheirToll(person, years) {
  person.age = person.age || 42;
  for (let year = 0; year < years; year++) {
    person.age++;
    if (random() < deathChance(person.age)) {
      return true;
    }
  }
  return false;
}

export function newHolder(post) {
  const old = nameOfPost(post);
  if (post === "scribe") {
    newScribe();
  } else if (post === "doctor") {
    newDoctor(state.doc);
  } else {
    state.court[post] = {
      n: pickCourtName(post),
      look: {
        ...COURT_LOOKS_BY_POST[post],
        skin: pick(["#a8683c", "#8f5630", "#b5774a", "#c08a55"]),
      },
    };
    state.pers[post] = rollNature();
  }
  const faction = FACTION_OF[post];
  if (faction) {
    // The priests are still the priests, but whoever leads them now starts fresh.
    const { L: loyalty, plot } = state.fac[faction];
    Object.assign(state.fac[faction], {
      L: clamp(randInt(44, 60) + (loyalty - 50) * 0.25, 30, 72),
      plot: plot * 0.4,
      clue: 0,
      exposed: 0,
      seen: 0,
    });
    forgetPerson(faction);
  }
  state.seen[post] = 0;
  return old;
}

export function newNoble(cityIndex) {
  const place = CITIES[cityIndex];
  const city = state.cities[cityIndex];
  const taken = state.cities.map((other) => other.noble.n);
  const names = [
    place.noble.heir,
    place.noble.rebel,
    "Pashed",
    "Userhat the younger",
    "Nebamun",
    "Horemheb",
    "Djedptah",
    "Iufaa",
    "Pakhar",
  ].filter((name) => !taken.includes(name));
  city.noble = {
    ...rollNature(),
    n: pick(names.slice(0, 4)),
    r: "Leader of " + place.n,
    look: {
      hat: pick(["short", "wig", "bald", cityIndex === 0 || cityIndex === 5 ? "libyan" : "short"]),
      skin: pick(["#a8683c", "#8f5630", "#b5774a", "#7f4a29"]),
      dark: "#754424",
      robe: place.flag === "#e9e2cf" ? "#f3ead3" : place.flag,
    },
  };
  city.nob2 = 1;
  city.rebel = 0;
  forgetPerson("city" + cityIndex);
}

// You can ask somebody new about what they've just told you.
function firstMeeting(kind, goodbye) {
  const { hello, question, reply } = CHARACTERS[kind];
  const leave = { t: goodbye, f: () => null };
  return {
    mood: "calm",
    text: hello,
    opts: [{ t: question, f: () => ({ mood: "calm", text: reply, opts: [leave] }) }, leave],
  };
}

function meet(post) {
  const kind = state.pers[post] && state.pers[post].kind;
  if (kind) {
    return { who: post, ...firstMeeting(kind, "I’ll judge you by your work.") };
  }
  return {
    who: post,
    mood: "calm",
    text: "I’ve come as I was asked to, Pharaoh, and I’ll do my best to be worth my bread.",
    opts: [{ t: "I’ll judge you by your work.", f: () => null }],
  };
}

// The years between two reigns. Gives back the jobs that changed hands.
export function peopleGrowOld(years) {
  state.cities.forEach((city, index) => {
    if (!city.dead && yearsTakeTheirToll(city.noble, years)) {
      newNoble(index);
    }
  });
  return POSTS.filter((post) => {
    const died = yearsTakeTheirToll(state.pers[post], years);
    if (died) {
      newHolder(post);
    }
    return died;
  });
}

// Each new year. Nobody at court dies in the same year as somebody else, so that each death gets its own scene.
export function deathsThisYear() {
  state.cities.forEach((city, index) => {
    if (!city.dead && city.stage < 2 && yearsTakeTheirToll(city.noble, 1)) {
      const { n: name } = city.noble;
      newNoble(index);
      city.bond = clamp(city.bond * 0.6 + 20, 0, 100);
      note(name + " of " + CITIES[index].n + " has died. " + city.noble.n + " leads the city now.", "odd");
    }
  });
  const dying = POSTS.filter((post) => yearsTakeTheirToll(state.pers[post], 1));
  const post = dying.find((item) => !(item === "general" && state.away));
  if (!post) {
    return;
  }
  const { age } = state.pers[post];
  const name = formerly(newHolder(post));
  note(name + " the " + JOB_NAMES[post] + " has died, aged " + age + ".", "odd");
  queueScene({
    who: post === "vizier" ? "eyes" : "vizier",
    mood: "hurt",
    text:
      name +
      pick(DEATHS) +
      " There’s a new " +
      JOB_NAMES[post] +
      " outside, " +
      nameOfPost(post) +
      ", waiting to be looked at.",
    opts: [
      {
        t: "Bury " + name + " as an official should be buried, and then send the new one in.",
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          doDeed("You gave " + name + " a proper burial", { kin: 1, gods: 1 });
          return meet(post);
        },
      },
      {
        t: "Send the new one in to me.",
        f: () => meet(post),
      },
    ],
  });
}

function guiltyOf(post) {
  const faction = FACTION_OF[post];
  return Boolean((faction && state.fac[faction].plot > 22) || (state.pers[post] || {}).caught);
}

const FATES = {
  dismiss: { did: "You dismissed ", tags: { justice: -1 }, plotLeft: 1.5 },
  exile: { did: "You sent away from Egypt ", tags: { justice: -1, mercy: -1 }, plotLeft: 0.5 },
  execute: { did: "You had put to death ", tags: { justice: -2, mercy: -3 }, plotLeft: 0 },
};

// Sends somebody away and brings in the next one. `replace` puts the new person in the job.
function sendAway({ name: nameNow, post, fate, guilty, last, replace, next }) {
  const name = formerly(nameNow);
  const { did, tags } = FATES[fate];
  if (fate === "execute") {
    recordDeed("kill");
    if (!guilty) {
      recordDeed("false");
    }
  }
  return {
    mood: fate === "execute" ? "afraid" : "hurt",
    text: pick(PARTING[fate]),
    opts: [
      {
        t: last,
        f: () => {
          replace();
          rememberSentAway({ name, fate, guilty, post, faction: FACTION_OF[post] });
          doDeed(did + name, guilty ? { ...tags, justice: 1 } : tags);
          note(
            {
              dismiss: "You dismissed " + name + ".",
              exile: "You sent " + name + " into exile.",
              execute: "You had " + name + " put to death.",
            }[fate],
            fate === "dismiss" ? "odd" : "bad",
          );
          return next();
        },
      },
    ],
  };
}

const choicesOfFate = (send, stay) => [
  {
    t: "You’re dismissed. You may go home.",
    sub: "They stay in Egypt, and so do their friends",
    f: () => send("dismiss"),
  },
  { t: "You’re to leave Egypt, and you won’t come back to it.", f: () => send("exile") },
  { t: "Take this one away to be put to death.", sub: "Death", f: () => send("execute") },
  { t: "I’ve changed my mind. Go back to your work.", f: stay },
];

const FAIRLY_HONEST = 0.5;
const LETTERS_FOUND = 0.65; // how often a search finds what a plotter has hidden

function searchHouse(post, guilty, faction, fates) {
  if (guilty && random() < LETTERS_FOUND) {
    faction.exposed = 1;
    return { mood: "afraid", text: HOUSE_SEARCHED.found, opts: fates };
  }
  doDeed("You had somebody’s house turned out into the street", { justice: -1 });
  const [dismiss, exile, execute] = fates;
  return {
    mood: "hurt",
    text: HOUSE_SEARCHED.foundNothing,
    opts: [
      {
        t: "Go home. I was wrong to doubt you.",
        f: () => {
          comeBackLater("whoAccusedThem", [2, 5], { post, name: nameOfPost(post) });
          doDeed("You admitted that you had been wrong", { truth: 1, justice: 1 });
          return { mood: "hurt", text: CLEARED };
        },
      },
      dismiss,
      exile,
      execute,
    ],
  };
}

// They can be asked straight out. Honest people who are plotting admit it, and the others don't.
function accuse(post, fates) {
  const guilty = guiltyOf(post);
  const faction = state.fac[FACTION_OF[post]];
  // The scribe keeps no record of being honest, and is.
  const { honest } = (post === "doctor" ? state.doc : state.pers[post]) || { honest: 1 };
  const isHonest = honest >= FAIRLY_HONEST;
  const decide = {
    t: "I’ve heard enough.",
    f: () => ({ mood: "afraid", text: WHAT_NOW, opts: fates }),
  };
  if (guilty && isHonest) {
    return {
      mood: "hurt",
      text: ACCUSED.guiltyHonest,
      opts: [
        {
          t: "Tell me who they are, and you can keep your place.",
          f: () => {
            faction.plot *= 0.4;
            comeBackLater("forgivenPlotter", [1, 3], {
              post,
              name: nameOfPost(post),
              faction: FACTION_OF[post],
            });
            doDeed("You forgave somebody who told you the truth", { mercy: 2, truth: 1 });
            return { mood: "afraid", text: PARDONED };
          },
        },
        decide,
      ],
    };
  }
  return {
    mood: guilty ? "calm" : "afraid",
    text: ACCUSED[guilty ? "guiltyLiar" : isHonest ? "innocentHonest" : "innocentLiar"],
    opts: [{ t: "Have the house searched.", f: () => searchHouse(post, guilty, faction, fates) }, decide],
  };
}

// Offered whenever the king talks to somebody who holds a job at court.
export function sendAwayOption(post) {
  const name = post === "doctor" ? state.doc.n : nameOfPost(post);
  const send = (fate) =>
    sendAway({
      name,
      post,
      fate,
      guilty: guiltyOf(post),
      last: "Send in the next one.",
      replace: () => {
        const faction = state.fac[FACTION_OF[post]];
        const plot = faction ? faction.plot : 0;
        newHolder(post);
        if (faction) {
          faction.plot = Math.min(60, plot * 0.4 * FATES[fate].plotLeft);
        }
      },
      next: () => meet(post),
    });
  const stay = () => ({
    mood: "hurt",
    text: "Yes, Pharaoh. I’ll go back to it now. I’d be grateful if nobody heard that we had spoken about this.",
  });
  const fates = choicesOfFate(send, stay);
  return {
    t: "I want somebody else to have your place.",
    f: () => ({
      mood: "afraid",
      text: "You want somebody else to have it, Pharaoh? Is there something that I’ve done, or has somebody been speaking to you about me?",
      opts: [
        { t: "I’ve heard that you’re working against me.", f: () => accuse(post, fates) },
        {
          t: "You’ve done nothing wrong. I’ve decided on it, that’s all.",
          f: () => ({ mood: "hurt", text: WHAT_NOW, opts: fates }),
        },
      ],
    }),
  };
}

// The same for the leader of a city, on a visit there.
export function sendNobleAwayOption(cityIndex) {
  const city = state.cities[cityIndex];
  const { n: name } = city.noble;
  const who = "noble" + cityIndex;
  return {
    t: "I want somebody else to lead " + CITIES[cityIndex].n + ".",
    f: () => ({
      who,
      mood: "afraid",
      text: "I was born in this house, Pharaoh, and my father led these people before me. What have I done? And where would you have me go?",
      opts: choicesOfFate(
        (fate) => ({
          who,
          ...sendAway({
            name,
            fate,
            guilty: false,
            last: "Who comes after you?",
            replace: () => {
              // A city that was unhappy with its leader is glad to see them go.
              const change = city.folk < 45 ? 12 : -8;
              newNoble(cityIndex);
              city.folk = clamp(city.folk + change, 0, 100);
              city.bond = randInt(44, 56);
              city.spoil = 0;
              city.hold = 0;
            },
            next: () => ({
              who,
              ...firstMeeting(city.noble.kind, "Go back to the boat."),
            }),
          }),
        }),
        () => ({
          who,
          mood: "hurt",
          text: "Yes, Pharaoh. I won’t forget that you changed your mind. I’d be grateful if the people here didn’t hear of it.",
          opts: [{ t: "Go back to the boat.", f: () => null }],
        }),
      ),
    }),
  };
}
