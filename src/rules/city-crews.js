// Crews that come from the cities. Each has a banner, a trade, a foreman and its own opinion of the pharaoh. A crew without
// an order stays at home, farms, and works at its own trade. This file knows who the crews are; orders.js gives them work.
import { note, shiftBond } from "./chronicle.js";
import { remembers } from "./city-moods.js";
import { areaOf, citiesIn, landOf, landPassSeason, shareOfArea } from "./city-land.js";
import { landMemory } from "./land.js";
import { groupsWithSettlers } from "../canals/settlers.js";
import { random, rollTraits } from "./random.js";
import { state } from "./state.js";
import { stranger } from "../matters/tools.js";
import { forgetALittle, hasPractised, isShop, practise, shopSkill, skillDies } from "./workshops.js";
import {
  boatmenInTheWoods,
  grownIn,
  growsBackTo,
  guildOf,
  guildsAreOld,
  guildsAreOpen,
  guildSkill,
  learningNow,
  setUpGuilds,
} from "../guilds/guilds.js";
import { isGuildTask } from "../guilds/guild-tasks.js";
import { wentThemselves } from "./own-trade.js";
import { workFrom } from "../guilds/city-walls.js";
import { MINERS_WORTH, TRADES } from "../guilds/trades.js";
import { GUILD_PEOPLE } from "../guilds/people-text.js";
import { CITIES } from "../text/cities.js";
import { CREW_NOTES, CREW_TRADES, FARMERS } from "../text/city-crews.js";

export const FULL_CREW = 200;
export const MARCHING = "march"; // with the army, on the way to a war or back

const THEBES = 4;
const HOUSES_FOR_ANOTHER = [24, 36]; // how big a city is before it sends a second crew, and a third
const BEFORE_IT_SHRINKS = 4;
const SKILL = { best: 1.35, taught: 1.2, good: 1.1, other: 0.95 };
const SCHOOL_GETS = 2 / 3; // of what miners bring home beyond what anybody does
const HUNGRY = 0.75;
const QUARREL = [1, 0.85, 0.7, 0.6]; // by how far the quarrel has gone, see quarrels.js
// Of a city's harvest, when all of its people are away while the fields are sown, and again while they are cut. The rest is
// brought in by the villages.
const HARVEST_LOST = 0.2;
const CRAFTSMEN_FARM = 0.4; // how much a guild's people grow at home, where ordinary people grow 1
const CREWS_AT_FIRST = 10;
const LONG_AWAY = 4; // seasons
const LOVES = 75; // how fond a city is of the pharaoh before its tax becomes a tribute
export const TRIBUTE = 1.5; // times its tax
const MOURNED = 20; // how many dead at once a city speaks of for years
const FINDS_SOMETHING = 0.04; // for each crew at home, each season

// "wine", "wine and stone", "wine, stone and gold"
export const inAList = (things) =>
  [things.slice(0, -1).join(", "), things.at(-1)].filter(Boolean).join(" and ");

const lines = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
export const cityName = (crew) => CITIES[crew.city].n;

// Who they are, and what their city sends home. Without a guild they are farmers, and good at nothing in particular.
export function tradeOf(crew) {
  const homes = CREW_TRADES[CITIES[crew.city].id];
  const trade = guildOf(crew)?.trade;
  return {
    ...homes[crew.nth % homes.length],
    ...(trade ? { ...GUILD_PEOPLE[trade], best: TRADES[trade].best, trade } : { ...FARMERS, best: [] }),
  };
}

const standing = (city) => !state.cities[city].dead && !state.cities[city].held;

function newCrew(city, nth) {
  const id = (state.crewIds = (state.crewIds || 0) + 1);
  const { n, look } = stranger("", { f: 0 });
  return {
    id,
    city,
    nth,
    place: null, // at home
    men: FULL_CREW,
    love: Math.round(state.cities[city].bond),
    out: 0, // seasons away from home in a row
    foreman: { n, look, tr: rollTraits() },
  };
}

// How many crews a city is big enough to send. `now` is how many it sends already, so that it doesn't flicker.
function crewsItCanSend(city, now) {
  if (state.cities[city].dead) {
    return 0;
  }
  const { size } = landMemory().cities[city];
  const extra = HOUSES_FOR_ANOTHER.filter(
    (houses, index) => size >= houses - (now > index + 1 + (city === THEBES ? 1 : 0) ? BEFORE_IT_SHRINKS : 0),
  ).length;
  return 1 + (city === THEBES ? 1 : 0) + extra;
}
// Only the biggest cities have room for two guilds.
export const isBigCity = (city) => crewsItCanSend(city, 9) > 1;

// Sets the crews up the first time. Older saves have none.
export function cityCrews() {
  if (!state.cityCrews) {
    state.cityCrews = [];
    raiseCrews();
  }
  if (!guildsAreOpen()) {
    setUpGuilds();
  } else if (guildsAreOld()) {
    boatmenInTheWoods();
  }
  return state.cityCrews;
}

// One more crew from a city, with the first number that is free.
export function raiseCrew(city) {
  const taken = state.cityCrews.filter((crew) => crew.city === city).map((crew) => crew.nth);
  let nth = 0;
  while (taken.includes(nth)) {
    nth++;
  }
  const crew = newCrew(city, nth);
  state.cityCrews.push(crew);
  return crew;
}

// Cities that have grown send another crew, and cities that have shrunk or died send fewer.
function raiseCrews(tell) {
  CITIES.forEach((place, city) => {
    const own = state.cityCrews.filter((crew) => crew.city === city);
    // While one trade takes over from another, there are people of both.
    const can = state.cities[city].dead
      ? 0
      : groupsWithSettlers(city, Math.max(crewsItCanSend(city, own.length), grownIn(city).length));
    for (let count = own.length; count < can; count++) {
      raiseCrew(city);
      tell?.("grown", city);
    }
    const ordinaryFirst = [...own].reverse().sort((one, other) => !!one.guild - !!other.guild);
    for (const crew of ordinaryFirst.slice(0, Math.max(0, own.length - can))) {
      if (crew.place !== MARCHING) {
        state.cityCrews.splice(state.cityCrews.indexOf(crew), 1);
        if (can) {
          tell?.("shrunk", city);
        }
      }
    }
  });
  state.cityCrews.sort((one, other) => one.city - other.city || one.nth - other.nth);
}

// These only look, so they are safe in a game that has no crews yet.
const all = () => state.cityCrews || [];
export const hasCrews = () => !!state.cityCrews;
export const crewById = (id) => all().find((crew) => crew.id === id);
export const crewsOf = (place) => all().filter((crew) => crew.place === place);
export const crewsAt = (place) => crewsOf(place).length;
// A guild's own work goes on until it's done, and a workshop for as long as the pharaoh likes.
const staysThere = (place) => isShop(place) || isGuildTask(place);
// Crews on an order. Specialists in their own city aren’t among them: nobody places those again each season.
export const crewsWorking = () =>
  all().filter((crew) => crew.place && crew.place !== MARCHING && !staysThere(crew.place));
export const crewsInShops = () => all().filter((crew) => staysThere(crew.place));
export const crewsAtHome = () => all().filter((crew) => !crew.place && standing(crew.city));

// Whether they learned that work at a school or in a guild.
export const isTaught = (skill) => skill === "best" || skill === "taught";
export function skillAt(crew, place) {
  if (isShop(place)) {
    return shopSkill(crew, place);
  }
  // A guild's people have learned how to learn, so they do other work well too.
  return guildSkill(crew, place) ?? (guildOf(crew) || hasPractised(crew, place) ? "good" : "other");
}

// How big a crew's banner is on the wall, where 1 is a full crew.
export const bannerSize = (crew) => 0.6 + 0.4 * Math.min(1, crew.men / FULL_CREW);

// A city that loves the pharaoh sends more than it owes.
export const sendsTribute = (crew) => state.cities[crew.city].bond >= LOVES;
export const citiesSendingTribute = () => [...new Set(crewsAtHome().filter(sendsTribute).map(cityName))];

// The tax that one crew pays in a season at home, or the tribute.
export function paysFromHome(crew) {
  const { home } = tradeOf(crew);
  const share = (crew.men / FULL_CREW) * (sendsTribute(crew) ? TRIBUTE : 1);
  return Object.fromEntries(Object.entries(home).map(([thing, amount]) => [thing, amount * share]));
}

// What the crews at home send the palace each season. It depends on the city: grain where there is a lot of farmland, and
// otherwise wine, stone or some tax in gold. It's far less than they'd bring in on an order, but it costs nothing.
export function madeAtHome() {
  const made = { grain: 0, gold: 0, stone: 0, wine: 0, linen: 0 };
  for (const crew of crewsAtHome()) {
    const theirs = paysFromHome(crew);
    for (const thing in theirs) {
      made[thing] += theirs[thing];
    }
  }
  return made;
}

// Only whole amounts reach the store. The rest waits for the next season.
function homeSendsIn() {
  const made = madeAtHome();
  const waiting = (state.fromHome = state.fromHome || {});
  const things = [];
  for (const thing in made) {
    const total = Math.round(((waiting[thing] || 0) + made[thing]) * 100) / 100;
    const whole = Math.floor(total);
    waiting[thing] = total - whole;
    state[thing] = (state[thing] || 0) + whole;
    if (whole) {
      things.push(`${whole} ${thing}`);
    }
  }
  if (things.length) {
    const cities = citiesSendingTribute();
    const extra = cities.length
      ? " " + lines(CREW_NOTES[cities.length > 1 ? "tributes" : "tribute"], { cities: inAList(cities) })
      : "";
    note(lines(CREW_NOTES.tax, { things: inAList(things) }) + extra, "good");
  }
}

// Now and then a crew at home comes across something of its own.
function homeFindsSomething() {
  for (const crew of crewsAtHome()) {
    if (random() < FINDS_SOMETHING) {
      const { gives, text } = tradeOf(crew).find;
      const things = Object.keys(gives).map((thing) => {
        state[thing] += gives[thing];
        return `${gives[thing]} ${thing}`;
      });
      note(lines(text, { things: inAList(things) }), "good");
      return; // one piece of luck in a season is enough
    }
  }
}

function skillWorth(crew, place) {
  const skill = skillAt(crew, place);
  const more = (MINERS_WORTH[place] ?? 1) - 1;
  return more && skill === "best"
    ? 1 + more
    : more && skill === "taught"
      ? 1 + more * SCHOOL_GETS
      : SKILL[skill];
}

// How much a crew does there, where 1 is an ordinary crew of two hundred.
export function crewWorth(crew, place = crew.place) {
  const { quarrel } = state;
  const fighting = quarrel && quarrel.place === place && [quarrel.one, quarrel.other].includes(crew.id);
  return (
    skillWorth(crew, place) *
    workFrom(crew.city) *
    (0.85 + crew.love * 0.003) *
    (crew.men / FULL_CREW) *
    (crew.hungry === state.turn ? HUNGRY : 1) *
    (fighting ? (QUARREL[quarrel.step] ?? QUARREL.at(-1)) : 1)
  );
}

// What the crews at a place add to it, or take off, compared with ordinary ones. In crews.
export const crewsDifference = (place) =>
  crewsOf(place).reduce((sum, crew) => sum + crewWorth(crew, place) - 1, 0);

export const hungryCrewAt = (place) => crewsOf(place).some((crew) => crew.hungry === state.turn);
export const crewsCount = (place) => crewsOf(place).some((crew) => tradeOf(crew).counts);

// How much of a city's farming isn't being done, from none (0) to all of it (1). Whoever is on an order is missed, and so are
// children at a new school. A guild's people farm too when they're at home, but they aren't good at it.
const farms = (crew) => (crew.place ? 0 : guildOf(crew) ? CRAFTSMEN_FARM : 1);
export function awayFrom(city) {
  const own = all().filter((crew) => crew.city === city);
  const farming =
    own.reduce((sum, crew) => sum + farms(crew), 0) -
    learningNow().filter((guild) => guild.city === city).length;
  return own.length ? 1 - Math.max(0, farming) / own.length : 0;
}
const everyCity = () => CITIES.map((_, city) => awayFrom(city));
// Who was away when the fields were sown. Games saved before each city had its own land only have the number of crews.
function awayAtSowing() {
  const { away } = state.planted;
  return state.season === 1 || away === undefined
    ? everyCity()
    : Array.isArray(away)
      ? away
      : CITIES.map(() => Math.min(1, away / CREWS_AT_FIRST));
}
const citiesOf = (field) => (field ? citiesIn(field) : CITIES.map((_, city) => city));
// Green land counts for more than dry land does.
function byLand(field, partOf) {
  const cities = citiesOf(field);
  const whole = cities.reduce((sum, city) => sum + landOf(city), 0);
  return cities.reduce((sum, city) => sum + landOf(city) * partOf(city), 0) / whole;
}

// The part of a farming area's harvest that is left when these crews aren't there to sow it and cut it. Without an area,
// of all Egypt's.
export function handsInTheFields(field) {
  if (!hasCrews()) {
    return 1;
  }
  const [sowing, now] = [awayAtSowing(), everyCity()];
  return 1 - HARVEST_LOST * byLand(field, (city) => sowing[city] + now[city]);
}

// The part of a full harvest that the crews at home bring in this season.
export function harvestFromHome(field) {
  const home = HARVEST_LOST * byLand(field, (city) => (standing(city) ? 1 - awayFrom(city) : 0));
  return state.season === 0 ? 0 : state.season === 1 ? home * 2 : home;
}

// What a city's fields will bring in, with these people at home. Part of its area's harvest.
export function harvestOfCity(city, areaHarvest) {
  const field = areaOf(city);
  const sowing = awayAtSowing()[city];
  return (
    (areaHarvest / handsInTheFields(field)) *
    shareOfArea(city) *
    (1 - HARVEST_LOST * (sowing + awayFrom(city)))
  );
}

export function crewsFeel(crew, change) {
  crew.love = Math.max(0, Math.min(100, crew.love + change));
}

// Some of the dead at a place belonged to crews. Their home cities hear of it. Returns how many.
export function crewsLosePeople(place, dead) {
  const there = place === "barracks" && !crewsAt(place) ? crewsOf(MARCHING) : crewsOf(place);
  const hands = there.length * 2;
  if (!hands || dead <= 0) {
    return 0;
  }
  const ours = Math.round(dead * Math.min(1, hands / Math.max(hands, state.at[place] || 0)));
  let left = ours;
  const byCity = {};
  there.forEach((crew, index) => {
    const share = Math.min(crew.men, Math.round(left / (there.length - index)));
    left -= share;
    skillDies(crew, share / crew.men);
    crew.men -= share;
    crewsFeel(crew, -Math.min(15, share * 0.2));
    byCity[crew.city] = (byCity[crew.city] || 0) + share;
  });
  for (const city in byCity) {
    const number = byCity[city];
    const home = state.cities[city];
    shiftBond(+city, -Math.min(8, number * 0.08));
    home.folk = Math.max(0, home.folk - Math.min(8, number * 0.08));
    const mourns = { mine: "menMine", barracks: "menLost" }[place];
    if (mourns && number >= MOURNED) {
      remembers(+city, mourns, 0, number);
    }
    if (number >= 5) {
      note(lines(CREW_NOTES.dead, { dead: number, city: CITIES[city].n }), "bad");
    }
  }
  return ours - left;
}

// Runs as each season ends.
export function cityCrewsPassSeason() {
  if (!hasCrews()) {
    return;
  }
  if (state.season === 1) {
    state.planted.away = everyCity();
  }
  landPassSeason(awayFrom);
  homeSendsIn();
  homeFindsSomething();
  for (const crew of all()) {
    if (!standing(crew.city)) {
      crew.place = crew.place === MARCHING ? MARCHING : null;
    }
    forgetALittle(crew);
    // Specialists are at home too, although they aren’t in the fields. Whoever is at their own trade comes and goes as they like.
    if (!crew.place || isShop(crew.place) || wentThemselves(crew)) {
      crew.out = 0;
      crew.men = Math.max(crew.men, Math.min(growsBackTo(crew), crew.men + 10)); // sons take their fathers' places
      crewsFeel(crew, (state.cities[crew.city].bond - crew.love) * 0.12);
      if (state.season === 2 && !crew.place && tradeOf(crew).weaves && standing(crew.city)) {
        state.gold += 3;
        note(lines(CREW_NOTES.linen, { city: cityName(crew), gold: 3 }), "good");
      }
      continue;
    }
    crew.out++;
    if (crew.place !== MARCHING) {
      // A guild's people do other work well, and mind it. Farmers don't expect anything else.
      const skill = skillAt(crew, crew.place);
      crewsFeel(crew, isTaught(skill) ? 1 : guildOf(crew) ? -1.5 : 0);
      practise(crew, crew.place);
    }
    if (crew.out > LONG_AWAY) {
      crewsFeel(crew, -2);
      if (crew.out === LONG_AWAY + 1) {
        note(lines(CREW_NOTES.homesick, { city: cityName(crew) }));
      }
    }
  }
  if (state.site) {
    state.site.painted =
      (state.site.painted || 0) + crewsOf("site").filter((crew) => tradeOf(crew).paints).length;
  }
  raiseCrews((what, city) =>
    note(lines(CREW_NOTES[what], { city: CITIES[city].n }), what === "grown" ? "good" : "bad"),
  );
}

export function foremanPerson(who) {
  const crew = crewById(+who.slice(7));
  return crew
    ? {
        n: crew.foreman.n,
        r: `Foreman of the ${tradeOf(crew).n} of ${cityName(crew)}`,
        look: crew.foreman.look,
      }
    : null;
}
export const foremanOf = (crew) => "foreman" + crew.id;
