// A reign that is already well under way. Earlier pharaohs and most of this one are played here in a moment, by the same
// rules as the game and with answers picked at random, so that everything people remember has really happened.
import { clamp } from "../lib/maths.js";
import { monthAtCourt } from "./court-month.js";
import { FACTIONS } from "./factions.js";
import { heirsAlive } from "./family.js";
import { nameHeir } from "./heirs.js";
import { newGame } from "./new-game.js";
import { crewsCarryOn, followOrdersFrom } from "./orders.js";
import { pick, randInt, random } from "./random.js";
import { claimsBeforeGods, finishReign, reignVerdict, succession } from "./reign.js";
import { passSeason } from "./season.js";
import { state } from "./state.js";
import { beginTowns } from "./towns.js";
import { offered } from "./what-you-would-say.js";

const REIGNS_TO_START_IN = [2, 4];
const SEASONS_LEFT = [2, 6]; // what the pharaoh still has to live, if nobody shortens it
const SEASONS_RULED = 6; // at least
const SETTLES_BY = 0.3; // how fast Egypt becomes what it was rolled to be, each season
const MOST_SEASONS = 240;
const MOST_ANSWERS = 300;
const MOST_TRIES = 40;
const ADVISERS = ["vizier", "priest", "general", "governor"];
const ORDERS_CHANGE = 0.25;
const HEIR_NAMED = 0.12;

// What the people and the court think, from 0 to 100.
const HEARTS = {
  loved: { people: [74, 94], court: [66, 86] },
  divided: { people: [18, 88], court: [28, 80] }, // every city and everybody at court has their own opinion
  hated: { people: [5, 24], court: [24, 42] },
};
const STORES = {
  full: { grain: [100, 160], gold: [16, 34], stone: [18, 40], wine: [6, 14] },
  enough: { grain: [48, 80], gold: [5, 12], stone: [6, 16], wine: [2, 5] },
  empty: { grain: [8, 22], gold: [0, 2], stone: [0, 4], wine: [0, 1] },
};

function rollEgypt() {
  const hearts = pick(Object.keys(HEARTS));
  const stores = pick(Object.keys(STORES));
  const { people, court } = HEARTS[hearts];
  const cities = state.cities.map(() => randInt(...people));
  if (hearts === "divided") {
    const [one, other] = state.cities.map((_, index) => index).sort(() => random() - 0.5);
    [cities[one], cities[other]] = people;
  }
  return {
    hearts,
    stores,
    cities,
    court: Object.fromEntries(FACTIONS.map((faction) => [faction, randInt(...court)])),
    children: randInt(...court),
    store: Object.fromEntries(
      Object.entries(STORES[stores]).map(([thing, range]) => [thing, randInt(...range)]),
    ),
  };
}

const towards = (now, goal, share) => clamp(now + (goal - now) * share, 0, 1000);

function settle(egypt, share) {
  state.cities.forEach((city, index) => {
    const goal = egypt.cities[index];
    city.folk = towards(city.folk, goal, share);
    city.you = towards(city.you, goal, share);
    city.bond = towards(city.bond, goal, share);
  });
  for (const faction of FACTIONS) {
    state.fac[faction].L = towards(state.fac[faction].L, egypt.court[faction], share);
  }
  state.kids.forEach((child) => (child.love = towards(child.love, egypt.children, share / 2)));
  for (const [thing, goal] of Object.entries(egypt.store)) {
    state[thing] = Math.round(towards(state[thing], goal, share));
  }
}

function endThisReign() {
  const verdict = reignVerdict();
  const lies = claimsBeforeGods(verdict).some((claim) => claim.sin);
  finishReign(verdict, 1, !lies || random() < 0.5);
  if (!state.over) {
    succession();
  }
}

// Does what the screens do with the scenes that wait their turn.
function answerEverybody() {
  for (let count = 0; state.q.length && !state.over; count++) {
    if (count > MOST_ANSWERS) {
      throw new Error("The court never went home");
    }
    let scene = state.q.shift();
    if (scene.kind === "battle") {
      scene.done(random() < 0.6);
      continue;
    }
    if (scene.kind === "place") {
      scene.pick(pick(scene.list.filter((site) => !site.ok || site.ok())).id);
      continue;
    }
    if (scene.kind === "end") {
      endThisReign();
      continue;
    }
    if (scene.kind === "sail") {
      scene = scene.reign === state.reign ? scene.arrive() : null;
    }
    for (let answers = 0; scene?.opts; answers++) {
      if (answers > MOST_ANSWERS) {
        throw new Error("Somebody never stopped talking");
      }
      scene = pick(offered(scene.opts)).f();
    }
  }
}

// The pharaoh sits at court, sees whoever has waited longest, and now and then thinks about who comes next.
function ruleForASeason() {
  monthAtCourt();
  const waiting = [...FACTIONS].sort((one, other) => state.fac[other].seen - state.fac[one].seen)[0];
  state.fac[waiting].seen = 0;
  if (state.heir == null && random() < HEIR_NAMED) {
    const oldEnough = heirsAlive().filter((child) => child.age >= 8);
    if (oldEnough.length) {
      nameHeir(pick(oldEnough));
    }
  }
  answerEverybody();
  passSeason();
  answerEverybody();
  if (state.over) {
    return;
  }
  if (random() < ORDERS_CHANGE) {
    followOrdersFrom(pick(ADVISERS));
  } else {
    crewsCarryOn();
  }
}

const nearTheEnd = (seasonsLeft) =>
  state.king.left >= SEASONS_LEFT[0] &&
  state.king.left <= seasonsLeft &&
  state.turn - state.king.t0 >= SEASONS_RULED &&
  !!state.king.oath &&
  !state.away &&
  heirsAlive().length > 0;

function playUntil(startIn) {
  newGame();
  beginTowns();
  answerEverybody();
  followOrdersFrom("vizier");
  const seasonsLeft = randInt(...SEASONS_LEFT);
  let reign = state.reign;
  let egypt = rollEgypt();
  for (let season = 0; season < MOST_SEASONS; season++) {
    ruleForASeason();
    if (state.over || state.reign > startIn) {
      return null;
    }
    if (state.reign !== reign) {
      reign = state.reign;
      egypt = rollEgypt();
    }
    settle(egypt, SETTLES_BY);
    if (reign === startIn && nearTheEnd(seasonsLeft)) {
      settle(egypt, 1);
      crewsCarryOn();
      return egypt;
    }
  }
  return null;
}

// Leaves a game that can be played on, and gives back what kind of Egypt it is.
export function startRandomReign() {
  const startIn = randInt(...REIGNS_TO_START_IN);
  for (let tries = 0; tries < MOST_TRIES; tries++) {
    try {
      const egypt = playUntil(startIn);
      if (egypt) {
        state.land.news = [];
        state.sampled = 1;
        return egypt;
      }
    } catch (problem) {
      console.error(problem);
    }
  }
  newGame();
  return null;
}
