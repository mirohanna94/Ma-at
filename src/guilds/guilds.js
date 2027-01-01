// Guilds. A city's children can be taught a trade, and then its people are the best in Egypt at it, for as long as the
// pharaoh keeps them supplied. This file knows which guilds there are and what they can do. It imports as little as it can,
// because the crews and the workshops ask it who is skilled. guilds-season.js is what happens as a season ends.
//
// A guild's people are a crew (src/rules/city-crews.js) with the guild's number on it, so how many are left is `crew.men`.
import { TRADE_IDS, TRADES, FIRST_GUILDS } from "./trades.js";
import { townHelps } from "../growing-towns/store.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

export const SEASONS_TO_LEARN = 6;
export const FULL_GUILD = 200;
export const MOST_IN_A_CITY = 2; // and only in the biggest cities
const WORKS = { thriving: 1, struggling: 0.6, fading: 0.4 }; // how well, by how it is supplied
const SCHOOLS_WORK = 2 / 3; // of what a guild does
const SCHOOLS_NEED = 1 / 2; // of what a guild takes in a year

// `how` is learning, thriving, struggling or fading.
const look = () => state.guilds?.list || [];
export const allGuilds = look;
export const guildsAreOpen = () => !!state.guilds?.begun;
export const guildById = (id) => look().find((guild) => guild.id === id);
export const guildOf = (crew) => (crew.guild ? guildById(crew.guild) : undefined);
export const guildsIn = (city) => look().filter((guild) => guild.city === city);
export const guildsOf = (trade) => look().filter((guild) => guild.trade === trade);
// A school is a step on the way to a guild (`school` is 1). Its people are better than anybody who only practised, but the
// work that somebody has to lead is still for a whole guild.
export const isWholeGuild = (guild) => guild.how !== "learning" && !guild.school;
export const learningNow = () => look().filter((guild) => guild.how === "learning");
// The pharaoh spent a week with the children, so they learn faster.
export function schoolIsVisited(city) {
  const school = learningNow().find((guild) => guild.city === city);
  if (school) {
    school.ready = Math.max(state.turn + 1, school.ready - 1);
  }
}
export const grownIn = (city) => guildsIn(city).filter((guild) => guild.how !== "learning");
export const crewOfGuild = (guild) => (state.cityCrews || []).find((crew) => crew.guild === guild.id);
export const peopleIn = (guild) => crewOfGuild(guild)?.men ?? 0;

// Missing in games saved before there were guilds. setUpGuilds below fills it, and marks it as begun.
export function guildStore() {
  return (state.guilds ??= { id: 0, list: [], gone: {}, scrolls: {}, honey: 0, herbs: 0, myrrh: 0 });
}

const NAMES = [
  "Hori",
  "Nebamun",
  "Khay",
  "Ipuy",
  "Sennedjem",
  "Amennakht",
  "Paser",
  "Huy",
  "Djehuty",
  "Meryre",
];
export const masterFor = (id, age = 52) => ({ n: NAMES[id % NAMES.length], age });

export function addGuild(city, trade, more = {}) {
  const store = guildStore();
  const guild = {
    id: ++store.id,
    city,
    trade,
    how: "thriving",
    since: state.turn,
    most: FULL_GUILD, // how many it can grow back to
    master: masterFor(store.id + city, 40 + ((store.id * 7) % 18)),
    ...more,
  };
  store.list.push(guild);
  return guild;
}

// The part of a guild's skill that is at work now. Its people do nothing for you at home if they've been sent elsewhere.
// `also` is a place where they'd be at work too, although it isn't what they were taught.
export function strengthOf(guild, also) {
  const crew = crewOfGuild(guild);
  const { best } = TRADES[guild.trade];
  const city = state.cities[guild.city];
  if (!crew || city.dead || city.held || (crew.place && crew.place !== also && !best.includes(crew.place))) {
    return 0;
  }
  const soft = guild.soft === undefined ? 1 : 0.6 + 0.4 * guild.soft;
  return (
    (guild.school ? SCHOOLS_WORK : 1) *
    WORKS[guild.how] *
    (crew.men / FULL_GUILD) *
    soft *
    townHelps(guild.city, guild.trade)
  );
}

// All of Egypt's guilds of one trade together, where 1 is one full guild that wants for nothing.
export const guildPower = (trade) =>
  Math.min(
    1.5,
    guildsOf(trade)
      .filter((guild) => guild.how !== "learning")
      .reduce((sum, guild) => sum + strengthOf(guild), 0),
  );

// How good a guild's people are at a place, or null if they weren't taught it.
export function guildSkill(crew, place) {
  const guild = guildOf(crew);
  if (!guild || guild.how === "learning" || !TRADES[guild.trade].best.includes(place)) {
    return null;
  }
  const steps = ["good", "taught", "best"];
  const down = (guild.school ? 1 : 0) + { thriving: 0, struggling: 1, fading: 2 }[guild.how];
  return steps[Math.max(0, 2 - down)];
}

// What a guild or a school takes in a year.
export const yearlyOf = (guild) =>
  Object.fromEntries(
    Object.entries(TRADES[guild.trade].yearly).map(([thing, amount]) => [
      thing,
      amount * (guild.school ? SCHOOLS_NEED : 1),
    ]),
  );

// How many people a crew grows back to. A guild that isn't thriving doesn't grow, and a fading one gets smaller.
export function growsBackTo(crew) {
  const guild = guildOf(crew);
  return !guild ? FULL_GUILD : guild.how === "thriving" ? guild.most : crew.men;
}

// What the guilds will take of one thing at the new year, so that nobody gives it away or sells it before then.
export const guildsNeed = (thing) =>
  look()
    .filter((guild) => guild.how !== "learning" && !guild.closed)
    .reduce((sum, guild) => sum + (yearlyOf(guild)[thing] || 0), 0);

// Turns a crew into the people of a guild. If they were another guild's, that one is gone.
export function makeGuildOf(crew, trade) {
  const store = guildStore();
  store.list = store.list.filter((guild) => guild.id !== crew.guild);
  const guild = addGuild(crew.city, trade, { fed: state.turn });
  crew.guild = guild.id;
  return guild;
}

// Sets up the guilds that a new game begins with. In a game that was saved before there were any, people who have long been
// at one trade are a guild too, so that nothing the pharaoh relies on is gone.
export function setUpGuilds() {
  const store = guildStore();
  store.begun = SINCE_WOODCUTTERS;
  const crews = state.cityCrews;
  const cityOf = (id) => CITIES.findIndex((city) => city.id === id);
  const standing = (city) => !state.cities[city].dead;
  for (const crew of crews) {
    const trades = LONG_AT[CITIES[crew.city].id];
    const known = trades[crew.nth % trades.length];
    const works = TRADE_IDS.find(
      (trade) =>
        TRADES[trade].best.includes(crew.place) && (known === trade || (crew.metal?.[crew.place] || 0) >= 9),
    );
    if (works && state.turn > 0 && guildsIn(crew.city).length < MOST_IN_A_CITY) {
      makeGuildOf(crew, works);
    }
  }
  for (const id in FIRST_GUILDS) {
    const city = cityOf(id);
    const crew = crews.find((one) => one.city === city && !one.guild);
    if (standing(city) && !guildsOf(FIRST_GUILDS[id]).length && crew) {
      makeGuildOf(crew, FIRST_GUILDS[id]);
    }
  }
  return store;
}

// For a few hours the boatmen cut the acacia as well. Those who were in the woods in a game saved then are woodcutters.
const SINCE_WOODCUTTERS = 2;
export const guildsAreOld = () => state.guilds.begun < SINCE_WOODCUTTERS;
export function boatmenInTheWoods() {
  state.guilds.begun = SINCE_WOODCUTTERS;
  for (const guild of guildsOf("boatmen")) {
    if (crewOfGuild(guild)?.place === "wood") {
      guild.trade = "woodcutters";
      delete guild.master.person; // the same master, with another title
    }
  }
}

// Canal men had a guild of their own once. Now it's the builders who dig and look after the canals. This runs on a saved game
// before anything else looks at it.
export function canalMenAreBuilders({ guilds }) {
  for (const guild of guilds?.list || []) {
    if (guild.trade === "canalmen") {
      guild.trade = "builders";
      delete guild.master?.person; // the same master, with another title
    }
  }
  if (guilds?.waiting?.trade === "canalmen") {
    guilds.waiting.trade = "builders";
  }
  delete guilds?.gone?.canalmen;
}

// What each city was known for before there were guilds, for games that were saved then.
const LONG_AT = {
  bub: ["winemakers"],
  mem: ["builders", "smiths"],
  her: ["builders"],
  hrm: ["papyrusmakers"],
  wst: ["artists", "soldiers"],
  sai: ["weavers"],
  abd: ["artists"],
  edf: ["smiths"],
  ele: ["builders"],
};
