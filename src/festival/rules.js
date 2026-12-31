// The festival of drunkenness, in Hathor's name: when the winemakers can hold one, what it costs, and what it does to a city
// that has had enough of the pharaoh. What people say to each other that night is in slips.js.
import { festivalIsHeld, festivalStore, followersOf, isBanned, lastFestival } from "./held.js";
import { guildsOf, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { remembers, standingCities } from "../rules/city-moods.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { NOTES } from "./text.js";
import { CITIES } from "../text/cities.js";

export const HATHOR = "hathor";
export const SMALL = 1;
export const GREAT = 2;
export const COSTS = { [SMALL]: { wine: 3, grain: 6 }, [GREAT]: { wine: 8, grain: 20 } };
export const ANGRY = 40; // a city where people are no better off than this has begun to turn on the pharaoh
const YEARS_APART = 3; // before the winemakers bring it up again when nobody is angry
const TOO_SOON = 5; // seasons in which another one does half as much
const HAPPY = 62; // what a good night brings people closer to
const LIFTS = { [SMALL]: [8, 0.45], [GREAT]: [5, 0.28] }; // at least, and how much of the way to HAPPY
const HUNGRY = 0.3;
const DROWNS = { open: 0.4, rope: 0.12, guarded: 0.06 };

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

export const festivalGuild = () =>
  guildsOf("winemakers").find(
    (guild) =>
      isWholeGuild(guild) &&
      !guild.closed &&
      guild.how !== "fading" &&
      crewIsThere(guild) &&
      !state.cities[guild.city].dead &&
      !state.cities[guild.city].held,
  );
const crewIsThere = (guild) => strengthOf(guild) > 0;

export const canPay = (size) =>
  Object.entries(COSTS[size]).every(([thing, amount]) => state[thing] >= amount);

/** The goddess came back with the flood, and that is when they drink to her. */
export const canHold = () =>
  state.season === 0 &&
  !state.dry &&
  !state.childhood &&
  !(state.away && state.away.king) &&
  !isBanned(HATHOR) &&
  !!festivalGuild() &&
  canPay(SMALL) &&
  lastFestival()?.turn !== state.turn;

const unhappiest = () =>
  standingCities().sort((one, other) => state.cities[one].folk - state.cities[other].folk);
export const angriest = () => unhappiest().find((index) => state.cities[index].folk < ANGRY);

/** The winemakers speak of it the first time that they can, then when a city needs it, or after some years without one. */
export function theyWouldAsk() {
  if (!canHold() || state.festival?.asked === state.year) {
    return false;
  }
  const { said, last } = state.festival ?? {};
  return !said || angriest() !== undefined || state.turn - (last?.turn ?? said) >= YEARS_APART * 3;
}

/** The unhappiest city, and the winemakers' own. */
export function whereToHold() {
  const [first, second] = unhappiest();
  const own = festivalGuild().city;
  return own === first ? [first, second].filter((index) => index !== undefined) : [first, own];
}

const lift = (index, size) => {
  const city = state.cities[index];
  const [least, share] = LIFTS[size];
  const believes = 0.7 + (0.6 * followersOf(HATHOR, index)) / 100;
  const soon = state.turn - (city.drank ?? -99) < TOO_SOON ? 0.5 : 1;
  return (least + Math.max(0, HAPPY - city.folk) * share) * believes * soon * (state.hungryYear ? HUNGRY : 1);
};

/** `guarded` is 1 when there are Medjay on the bank. Returns how many people didn't come home. */
export function holdFestival(city, size, { guarded } = {}) {
  for (const thing in COSTS[size]) {
    state[thing] -= COSTS[size][thing];
  }
  const cities = size === GREAT ? standingCities() : [city];
  const liked = !state.hungryYear;
  for (const index of cities) {
    const here = state.cities[index];
    const change = lift(index, size);
    here.folk = clamp(here.folk + change, 0, 100);
    here.you = clamp(here.you + change * (liked ? 0.7 : -0.4), 0, 100);
    here.god = clamp(here.god + 4, 0, 100);
    here.drank = state.turn;
    remembers(index, "festivalHeld", liked);
    // They're too tired to riot, and most of them have forgotten what it was about.
    here.hot = 0;
  }
  const name = size === GREAT ? NOTES.everywhere : CITIES[city].n;
  note(fill(NOTES[liked ? "held" : "hungry"], { city: name }), liked ? "good" : "bad");
  doDeed(fill(NOTES.deed, { city: name }), liked ? { gods: 1, bread: 1 } : { gods: 1, bread: -2 });
  const danger = DROWNS[guarded ? "guarded" : festivalStore().rope ? "rope" : "open"];
  const drowned =
    random() < danger * (size === GREAT ? 1.6 : 1) ? peopleDie(randInt(1, size === GREAT ? 5 : 2)) : 0;
  festivalIsHeld(HATHOR, size === GREAT ? null : city, size);
  Object.assign(festivalStore().last, { seen: city, part: "night" });
  return drowned;
}

/** The morning after, when she is carried out. It is watched by itself if the pharaoh was there in the night. */
export const dawnComes = () => (festivalStore().last.part = "dawn");

/** Somebody was seized for what they said when they were drunk, and now everybody watches their tongue. */
export function theyWereListenedTo(city) {
  festivalStore().hushed = state.turn;
  remembers(city, "festivalSpied", 0);
  state.cities[city].folk = clamp(state.cities[city].folk - 5, 0, 100);
}
const HUSHED = 9; // seasons
export const peopleAreCareful = () => state.turn - (state.festival?.hushed ?? -99) < HUSHED;
