// The palace staff. Each has family in a city, and slowly comes to feel about the king as people there do.
// Servants who are fond of the king warn him. Servants who aren't look away.
import { clamp } from "../lib/maths.js";
import { note, queueScene } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { takeName } from "./family.js";
import "../events/later-court.js";
import { comeBackLater } from "./later.js";
import { pleaseCity } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { FACTION_NAMES } from "../text/people.js";
import {
  AT_WORK,
  CITY_HELPED,
  FAMILY_HELPED,
  FROM_HOME,
  KEEPS_AWAY,
  LETTERS_SAY,
  STAFF,
  THANKS,
  TOLD_TO_WORK,
  WATCHES_FOR_HIM,
} from "../text/staff.js";

const COLD = 36;
const WARM = 62;
const NEWS = 0.3; // how much of the way they move each season towards what people at home feel
const FAMILY_BREAD = 3;
const CITY_BREAD = 10;
const WATCHED = 8; // how far a plot is set back when a servant watches for the plotters

const livingCities = () =>
  state.cities.map((city, index) => (city.dead || city.held ? -1 : index)).filter((i) => i >= 0);

const feelingAtHome = (home) => (state.cities[home].folk + state.cities[home].you) / 2;

function hire(job) {
  const taken = Object.values(state.staff).map((servant) => servant.home);
  const free = livingCities().filter((index) => !taken.includes(index));
  const home = pick(free.length ? free : livingCities());
  state.staff[job] = {
    n: takeName(STAFF[job].names),
    home,
    L: feelingAtHome(home),
    look: {
      hat: pick(["short", "bald", "wig"]),
      skin: pick(["#a8683c", "#8f5630", "#b5774a", "#7f4a29"]),
      dark: "#754424",
      robe: STAFF[job].robe,
    },
  };
}

// Saves made before the staff existed hire them the first time they are needed.
function staff() {
  if (!state.staff) {
    state.staff = {};
    Object.keys(STAFF).forEach(hire);
  }
  return state.staff;
}

// For the picture and title next to what they say. `who` is "staff" and the job, such as "staffcook".
export function servantPerson(who) {
  const job = who.slice(5);
  const { n, look } = staff()[job];
  return { n, r: STAFF[job].title, look };
}

export const isCold = (job) => staff()[job].L < COLD;
export const isWarm = (job) => staff()[job].L > WARM;

const fill = (text, { n, home }) => text.replaceAll("{name}", n).replaceAll("{city}", CITIES[home].n);

// What is really wrong in the city where they come from.
function lettersSay({ folk, you, noble }) {
  return noble.greed > 0.5 ? "greedyLeader" : you < folk ? "angryWithYou" : "hungry";
}

// What the pharaoh can do for a servant whose family is in trouble.
function waysToHelp(job) {
  const servant = staff()[job];
  const { home } = servant;
  const likesYouMore = (change) => (servant.L = clamp(servant.L + change, 0, 100));
  return [
    {
      t: "Send bread to your " + STAFF[job].family + ".",
      sub: "Costs " + FAMILY_BREAD + " grain",
      ok: () => state.grain >= FAMILY_BREAD,
      f: () => {
        state.grain -= FAMILY_BREAD;
        likesYouMore(25);
        comeBackLater("breadSentHome", [2, 4], { job, name: servant.n });
        return { mood: "pleased", text: FAMILY_HELPED };
      },
    },
    {
      t: "Send bread to all of " + CITIES[home].n + ".",
      sub: "Costs " + CITY_BREAD + " grain",
      ok: () => state.grain >= CITY_BREAD,
      f: () => {
        state.grain -= CITY_BREAD;
        pleaseCity(home, 24);
        likesYouMore(30);
        return { mood: "pleased", text: fill(CITY_HELPED, servant) };
      },
    },
    {
      t: "I need you to think about your work.",
      f: () => {
        likesYouMore(-12);
        return {
          mood: "hurt",
          text: TOLD_TO_WORK,
          opts: [
            {
              t: "Wait. I was too quick with you. Tell me about your " + STAFF[job].family + ".",
              f: () => {
                likesYouMore(17);
                return { mood: "calm", text: STAFF[job].story };
              },
            },
            { t: "You may go.", f: () => null },
          ],
        };
      },
    },
  ];
}

function worriedAboutHome(job) {
  const servant = staff()[job];
  const { home } = servant;
  servant.asked = state.turn;
  const answers = waysToHelp(job);
  queueScene({
    who: "staff" + job,
    mood: "hurt",
    text: fill(STAFF[job].worried, servant),
    opts: [
      ...answers,
      {
        t: "What else do they write to you?",
        f: () => ({
          mood: "hurt",
          text: fill(LETTERS_SAY[lettersSay(state.cities[home])], servant),
          opts: answers,
        }),
      },
    ],
  });
}

// The pharaoh comes to find a servant at work. It takes no time to speak of, so once a season is enough.
export const servantName = (job) => staff()[job].n;
export const canTalkTo = (job) => staff()[job].met !== state.turn;

export function talkToServant(job) {
  const servant = staff()[job];
  const manner = isWarm(job) ? "warm" : isCold(job) ? "cold" : "calm";
  const mood = { warm: "pleased", cold: "hurt", calm: "calm" }[manner];
  servant.met = state.turn;
  servant.L = clamp(servant.L + 3, 0, 100);
  const leave = { t: "I’ll let you get on.", f: () => null };
  const aboutFamily = {
    t: "Tell me about your " + STAFF[job].family + ".",
    f: () => ({ mood: "calm", text: AT_WORK[job].family, opts: [leave] }),
  };
  const aboutHome = {
    t: "What do you hear from " + CITIES[servant.home].n + "?",
    f: () => {
      if (manner !== "cold") {
        return { mood, text: fill(FROM_HOME[manner], servant), opts: [aboutFamily, leave] };
      }
      servant.asked = state.turn; // so that the same trouble isn't brought to court as well
      return {
        mood,
        text: fill(LETTERS_SAY[lettersSay(state.cities[servant.home])], servant),
        opts: waysToHelp(job),
      };
    },
  };
  return { who: "staff" + job, mood, text: AT_WORK[job][manner], opts: [aboutHome, aboutFamily, leave] };
}

function warnTheKing(job, faction) {
  const servant = staff()[job];
  state.fac[faction].exposed = 1;
  queueScene({
    who: "staff" + job,
    mood: "afraid",
    text: STAFF[job].warns.replace("{faction}", FACTION_NAMES[faction]),
    opts: [
      {
        t: "I won’t forget that you came to me with this.",
        f: () => {
          servant.L = clamp(servant.L + 5, 0, 100);
          return { mood: "calm", text: THANKS.replace("{family}", STAFF[job].family) };
        },
      },
      {
        t: "Would you know him if you saw him again?",
        f: () => ({
          mood: "afraid",
          text: STAFF[job].stranger,
          opts: [
            {
              t: "Then watch for him, and tell me if he comes back.",
              f: () => {
                state.fac[faction].plot = Math.max(0, state.fac[faction].plot - WATCHED);
                comeBackLater("breadIsBurnt", [1, 2], { job, name: servant.n, faction });
                return { mood: "afraid", text: WATCHES_FOR_HIM };
              },
            },
            {
              t: "Then keep away from him. I don’t want you to be hurt.",
              f: () => {
                servant.L = clamp(servant.L + 12, 0, 100);
                return { mood: "calm", text: KEEPS_AWAY };
              },
            },
          ],
        }),
      },
    ],
  });
}

// News from home arrives, and shows in small ways. At most one servant has something to say each season.
export function staffPassSeason() {
  const jobs = Object.keys(staff());
  for (const job of jobs) {
    const servant = state.staff[job];
    if (state.cities[servant.home].dead) {
      servant.home = pick(livingCities());
    }
    servant.L += (feelingAtHome(servant.home) - servant.L) * NEWS;
  }
  const cold = jobs.filter(isCold);
  const warm = jobs.filter(isWarm);
  // Somebody who looks away makes a plot easier.
  for (const faction of FACTIONS) {
    if (state.fac[faction].plot > 20) {
      state.fac[faction].plot += cold.length * 1.2;
    }
  }
  const plotters = FACTIONS.find((faction) => state.fac[faction].plot > 55 && !state.fac[faction].exposed);
  if (plotters && warm.length && random() < 0.5) {
    warnTheKing(pick(warm), plotters);
    return;
  }
  const worried = cold.filter((job) => !(state.turn - state.staff[job].asked < 6));
  if (worried.length && random() < 0.35) {
    worriedAboutHome(pick(worried));
    return;
  }
  const showing = pick([...cold, ...warm]);
  if (showing && random() < 0.4) {
    note(fill(pick(STAFF[showing][isCold(showing) ? "cold" : "warm"]), state.staff[showing]));
  }
}

// The cook is dead with the rest of the kitchen. The others knew them, and so did a whole street somewhere.
export function kitchenKilled() {
  pleaseCity(staff().cook.home, -16);
  for (const job in state.staff) {
    state.staff[job].L = clamp(state.staff[job].L - 25, 0, 100);
  }
  hire("cook");
  state.staff.cook.L = Math.min(state.staff.cook.L, 40);
}

// How much the doorkeeper helps when somebody comes for the king at night.
export const helpAtTheDoor = () => (isWarm("door") ? 8 : isCold("door") ? -8 : 0);

export const doorkeeperIs = () => (isWarm("door") ? "warm" : isCold("door") ? "cold" : "calm");

// Between reigns some of them go home.
export function staffChangeWithReign() {
  for (const job in staff()) {
    if (random() < 0.4) {
      hire(job);
    }
  }
}
