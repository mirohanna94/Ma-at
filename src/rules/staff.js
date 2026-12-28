// The palace staff. Each has family in a city, and slowly comes to feel about the king as people there do.
// Servants who are fond of the king warn him. Servants who aren't look away.
import { clamp } from "../lib/maths.js";
import { note, queueScene } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { takeName } from "./family.js";
import { pleaseCity } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { FACTION_NAMES } from "../text/people.js";
import { CITY_HELPED, FAMILY_HELPED, STAFF, THANKS, TOLD_TO_WORK } from "../text/staff.js";

const COLD = 36;
const WARM = 62;
const NEWS = 0.3; // how much of the way they move each season towards what people at home feel
const FAMILY_BREAD = 3;
const CITY_BREAD = 10;

const livingCities = () => state.cities.map((city, index) => (city.dead ? -1 : index)).filter((i) => i >= 0);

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

function worriedAboutHome(job) {
  const servant = staff()[job];
  const { home } = servant;
  servant.asked = state.turn;
  queueScene({
    who: "staff" + job,
    mood: "hurt",
    text: fill(STAFF[job].worried, servant),
    opts: [
      {
        t: "Send bread to your " + STAFF[job].family + ".",
        sub: "Costs " + FAMILY_BREAD + " grain",
        ok: () => state.grain >= FAMILY_BREAD,
        f: () => {
          state.grain -= FAMILY_BREAD;
          servant.L = clamp(servant.L + 25, 0, 100);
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
          servant.L = clamp(servant.L + 30, 0, 100);
          return { mood: "pleased", text: fill(CITY_HELPED, servant) };
        },
      },
      {
        t: "I need you to think about your work while you’re here.",
        f: () => {
          servant.L = clamp(servant.L - 12, 0, 100);
          return { mood: "hurt", text: TOLD_TO_WORK };
        },
      },
    ],
  });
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

// Between reigns some of them go home.
export function staffChangeWithReign() {
  for (const job in staff()) {
    if (random() < 0.4) {
      hire(job);
    }
  }
}
