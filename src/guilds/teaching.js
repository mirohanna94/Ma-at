// Starting a guild, teaching its children, and closing it again.
import {
  addGuild,
  allGuilds,
  crewOfGuild,
  FULL_GUILD,
  guildsIn,
  guildsOf,
  guildStore,
  masterFor,
  MOST_IN_A_CITY,
  peopleIn,
  SEASONS_TO_LEARN,
} from "./guilds.js";
import { give, goldToStart, missingToStart, take } from "./supplies.js";
import { A_STEP, MASTERS_GOLD, tradeFor, TRADES } from "./trades.js";
import { GUILD_PEOPLE } from "./people-text.js";
import { GUILD_NOTES } from "./text.js";
import { note } from "../rules/chronicle.js";
import { CITIES } from "../text/cities.js";
import { hasPractised } from "../rules/workshops.js";
import { isBigCity, MARCHING, raiseCrew } from "../rules/city-crews.js";
import { state } from "../rules/state.js";

const FROM_ABROAD = 3; // times what a master costs once nobody in Egypt knows the trade
const MORE_CHILDREN = 1; // times what it costs to begin, without the master
export const SEASONS_TO_RISE = 3; // from a school to a guild
export const TWO_TRADES = 4; // seasons that a small city has both, before the old one gives way

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const standing = (city) => !state.cities[city].dead && !state.cities[city].held;

// An old master who wants no gold, because their own school is gone.
export const masterIsWaiting = (trade) =>
  guildStore().waiting?.trade === trade && guildStore().waiting.until >= state.turn;
const havePractised = (crew, trade) =>
  Object.keys(crew.metal || {}).some((place) => tradeFor(place) === trade && hasPractised(crew, place));
// Whether there's a crew in that city who already know the work, or an old master waiting for a school.
export const knowsAlready = (city, trade) =>
  masterIsWaiting(trade) ||
  (state.cityCrews || []).some((crew) => crew.city === city && !crew.guild && havePractised(crew, trade));

const withGold = (gold, goods) => (gold ? { gold: Math.round(gold * 100) / 100, ...goods } : goods);
const aThird = (amount) => Math.max(0.1, Math.round(amount * A_STEP.goods * 10) / 10);
function aStep(trade, teacher) {
  const { gold = 0, ...goods } = TRADES[trade].start;
  const less = Object.fromEntries(Object.entries(goods).map(([thing, amount]) => [thing, aThird(amount)]));
  return withGold((gold && aThird(gold)) + teacher, less);
}

// What it costs to begin with a whole guild, or with a school. If nobody in Egypt knows the trade, the teacher comes from
// abroad, unless people there have found it out for themselves.
export function startNeeds(city, trade, school = false) {
  const gone = guildStore().gone[trade] ? FROM_ABROAD : 1;
  if (school) {
    const far = knowsAlready(city, trade) ? 1 : gone;
    return aStep(trade, masterIsWaiting(trade) ? 0 : A_STEP.gold * far);
  }
  const { gold = 0, ...goods } = TRADES[trade].start;
  return withGold(gold + (masterIsWaiting(trade) ? 0 : MASTERS_GOLD * gone), goods);
}

// What it costs to make a guild of a school. A master who came for nothing still wants nothing.
export const stepUpNeeds = ({ trade, free }) => aStep(trade, free ? 0 : A_STEP.gold);
export const canStepUp = (guild) =>
  !!guild.school && guild.how === "thriving" && !guild.rising && !guild.closed && !guild.leaves;
export function stepUp(guild, buy = false) {
  const needs = stepUpNeeds(guild);
  const gold = goldToStart(guild.trade, needs);
  if (!canStepUp(guild) || gold === null || (gold && !buy)) {
    return false;
  }
  if (gold) {
    take("gold", gold);
  }
  give(guild.trade, needs);
  guild.rising = state.turn + SEASONS_TO_RISE;
  return true;
}
export const hasRisen = (guild) => guild.rising <= state.turn && guild.how === "thriving";
export function becomeAGuild(guild) {
  delete guild.rising;
  delete guild.school;
}

// A city that is already teaching, or that has as many trades as it can hold, can't begin another.
export const canTeachIn = (city) =>
  standing(city) &&
  guildsIn(city).length < MOST_IN_A_CITY &&
  !guildsIn(city).some((guild) => guild.how === "learning" || guild.teaching);
export const canTeach = (city, trade) =>
  canTeachIn(city) && !guildsIn(city).some((guild) => guild.trade === trade);

// The trade that would give way to a new one, if the city only has room for one.
export const givesWay = (city) =>
  isBigCity(city) ? undefined : guildsIn(city).find((guild) => guild.how !== "learning");

// What is missing can be bought from strangers, if the pharaoh says so.
export function startGuild(city, trade, buy = false, school = false) {
  const needs = startNeeds(city, trade, school);
  const gold = goldToStart(trade, needs);
  if (!canTeach(city, trade) || gold === null || (gold && !buy)) {
    return null;
  }
  if (gold) {
    take("gold", gold);
  }
  const { soft } = give(trade, needs);
  const store = guildStore();
  const old = store.waiting?.trade === trade ? store.waiting.master : null;
  const guild = addGuild(city, trade, {
    how: "learning",
    ready: state.turn + SEASONS_TO_LEARN,
    soft,
    ...(school ? { school: 1 } : {}),
  });
  note(fill(GUILD_NOTES.begun, { city: CITIES[city].n, trade: GUILD_PEOPLE[trade].n }), "good");
  if (old) {
    guild.master = old;
    guild.free = 1;
    delete store.waiting;
  }
  delete store.gone[trade];
  return guild;
}

export const moreChildrenNeed = (guild) =>
  guild.school
    ? aStep(guild.trade, 0)
    : Object.fromEntries(
        Object.entries(TRADES[guild.trade].start).map(([thing, amount]) => [thing, amount * MORE_CHILDREN]),
      );
// A guild that has lost people, and wants for nothing now.
export const canTeachMore = (guild) =>
  guild.how === "thriving" && !guild.teaching && guild.most < FULL_GUILD && !guild.leaves;
export function teachMore(guild) {
  const needs = moreChildrenNeed(guild);
  if (canTeachMore(guild) && !missingToStart(guild.trade, needs).length) {
    give(guild.trade, needs);
    guild.teaching = state.turn + SEASONS_TO_LEARN;
  }
}

// The children are grown. They join their parents who do that work already, or a crew that had no trade, or the city sends one more. If it's a small city, the older
// trade begins to count its days. Returns the older guild, if there is one.
export function childrenAreGrown(guild) {
  const older = guildsIn(guild.city).find((other) => other !== guild && other.how !== "learning");
  const free = state.cityCrews.filter(
    (one) => one.city === guild.city && !one.guild && one.place !== MARCHING,
  );
  const crew =
    free.find((one) => tradeFor(one.place) === guild.trade) ||
    free.find((one) => havePractised(one, guild.trade)) ||
    free[0] ||
    raiseCrew(guild.city);
  crew.guild = guild.id;
  crew.men = FULL_GUILD;
  guild.how = "thriving";
  guild.fed = guild.grown = state.turn;
  delete guild.ready;
  if (older && !isBigCity(guild.city) && !older.leaves) {
    older.leaves = state.turn + TWO_TRADES;
  }
  return older;
}

// Takes it off the wall. Whoever is left goes back to being a farmer.
export function endGuild(guild) {
  const store = guildStore();
  const crew = crewOfGuild(guild);
  if (crew) {
    delete crew.guild;
  }
  store.list = allGuilds().filter((other) => other !== guild);
  for (const other of allGuilds()) {
    if (other.city === guild.city && other.leaves) {
      delete other.leaves; // there's room for it again
    }
  }
  const last = !guildsOf(guild.trade).length;
  if (last) {
    store.gone[guild.trade] = 1;
  }
  return last;
}

// The last master of a trade waits near the court for a city that will have them.
export function masterWaits(guild, seasons) {
  guildStore().waiting = { trade: guild.trade, master: guild.master, until: state.turn + seasons };
}

export const newMaster = (guild) => (guild.master = masterFor(guild.id + state.turn, 41));
export const hardlyAnybody = (guild) => peopleIn(guild) <= 30;
