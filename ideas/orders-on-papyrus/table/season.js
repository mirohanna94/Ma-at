// The season's orders: who is where, what it eats, and what is left of each harvest. The numbers come from draft/numbers.js.
/* global CREW_CITIES, LANDS, TIMES */
import { CITIES, COIL, GUILDS, JOBS, WORK } from "./ink.js";
export const PEOPLE = 200;
export const ROOM_FOR = 3; // groups at one job
export const FARMING = "Farming at home";
const LEFT_WITH_NOBODY = 0.6; // the villages bring in this much of a city's harvest by themselves
const CRAFTSMEN_FARM = 0.4; // a guild's people grow this much, where ordinary people grow 1

export const state = {
  egypt: 0,
  time: 0, // now, or two years later
  year: 3,
  season: 1, // the flood, planting or harvest
  jobs: CREW_CITIES.map(() => null), // each group's job, or null at home
  yours: new Set(), // the groups that you placed yourself. The vizier leaves them where you put them.
  goal: null, // what you told the vizier that you want to see: { which, seasons }
  wish: null, // what somebody at home asked for: { who, job }
  claims: {}, // what the vizier wrote that a job will bring, where that isn't true
};
export const crewsFrom = (city) => CREW_CITIES.flatMap((from, crew) => (from === city ? [crew] : []));
export const cityOf = (crew) => CREW_CITIES[crew];
export const nameOf = (crew) => CITIES[cityOf(crew)][0];
const now = () => TIMES[state.time];
export const guildOf = (crew) => now().guilds[crew];
export const guildName = (crew) => GUILDS[guildOf(crew)] || "farmers";
export const groupName = (crew) => `${guildName(crew)} of ${nameOf(crew)}`;
// What is written on the tag of a seal: "Theban builders", "Memphis artisans".
export const tagName = (crew) => `${nameOf(crew) === "Thebes" ? "Theban" : nameOf(crew)} ${guildName(crew)}`;
const isExpert = (crew, job) => guildOf(crew) === WORK[job].guild;
// Who is at a job. At a guild's work its own people come first, because they lead.
export const crewsAt = (job) =>
  CREW_CITIES.flatMap((_, crew) => (state.jobs[crew] === job ? [crew] : [])).sort((a, b) =>
    WORK[job].guild ? isExpert(b, job) - isExpert(a, job) : 0,
  );
export const isBest = (crew, job) =>
  WORK[job].guild ? isExpert(crew, job) : now().suits[job][crew] === "best";
export const isOpen = (job) => !WORK[job].guild || now().guilds.includes(WORK[job].guild);
// Why these people can't go there, or nothing if they can.
export function cannotGo(crew, job) {
  const { guild, alone } = WORK[job];
  const there = crewsAt(job);
  if (there.length >= ROOM_FOR) {
    return "No room for more";
  }
  if (!guild || isExpert(crew, job)) {
    return "";
  }
  return alone ? `Only ${GUILDS[guild]} can go` : there.length ? "" : `First send ${GUILDS[guild]}`;
}
// Whoever is left at a guild's work with nobody to lead them.
export const leftWithoutExperts = () =>
  state.jobs.flatMap((job, crew) =>
    job !== null && WORK[job].guild && !crewsAt(job).some((one) => isExpert(one, job)) ? [crew] : [],
  );
export const sealFile = (crew) => `seal-${nameOf(crew).toLowerCase()}-${guildOf(crew) || "farmers"}.webp`;

export const BEST_LAND = Math.max(...LANDS.flat(2));
const landOf = (city) => LANDS[state.egypt][state.time][city];
const farms = (crew) => (guildOf(crew) ? CRAFTSMEN_FARM : 1);
// What a city grows with these people at home.
function grownBy(city, home) {
  const hands = home.reduce((sum, crew) => sum + farms(crew), 0) / crewsFrom(city).length;
  return Math.round(landOf(city) * (LEFT_WITH_NOBODY + (1 - LEFT_WITH_NOBODY) * hands));
}
export const atMost = (city) => grownBy(city, crewsFrom(city));
export const harvestOf = (city, without = null) =>
  grownBy(
    city,
    crewsFrom(city).filter((crew) => state.jobs[crew] === null && crew !== without),
  );
export const harvestNow = () => CITIES.reduce((sum, _, city) => sum + harvestOf(city), 0);
export const fullHarvest = () => CITIES.reduce((sum, _, city) => sum + atMost(city), 0);
export const eatenNow = () =>
  JOBS.reduce((sum, _, job) => {
    const crews = crewsAt(job);
    return sum + (crews.length ? workOf(job, crews)[0] : 0);
  }, 0);
export const leftNow = () => now().spare - eatenNow();

const workOf = (job, crews) =>
  WORK[job].guild
    ? [crews.length * WORK[job].eats, WORK[job].does[crews.length - 1]]
    : now().brings[job][
        crews
          .map((crew) => now().kinds[crew])
          .sort((a, b) => a - b)
          .join()
      ];
// What a job eats and brings with these groups on it: ["Eats 8 𓍢", "+20 logs"], and how many will die of it.
export function comesTo(job, crews) {
  const [eats, brings, dies] = workOf(job, crews);
  const short = brings
    .replace(/ of (stone|acacia|wine|papyrus|linen|gold|copper)/, "")
    .replace(/^The overseer (says|thinks it’ll be|thinks it’ll take|would rather not say.*) ?/, "")
    .replace(/^\+weapons for/, "Arms")
    .replace(/ at harvest$/, "")
    .replace(/^./, (letter) => letter.toUpperCase());
  return [`Eats ${eats} ${COIL}`, short, dies?.replace(/About (\d+) will die.*/, "$1 may die")].filter(
    Boolean,
  );
}
// Whether there would still be grain to feed everybody.
export function canFeed(crew, job) {
  const was = state.jobs[crew];
  state.jobs[crew] = job;
  const left = leftNow();
  state.jobs[crew] = was;
  return left >= 0;
}
// The draft jumps two years, so that you see other cities learn a trade. Work whose guild has gone is given up.
export function nextSeason() {
  if (state.time === 0) {
    state.year += 2;
  } else {
    state.season = (state.season + 1) % 3;
    state.year += state.season ? 0 : 1;
  }
  state.time = 1;
  leftWithoutExperts().forEach((crew) => (state.jobs[crew] = null));
}
export const newGuilds = () =>
  TIMES[1].guilds.flatMap((guild, crew) => (guild && guild !== TIMES[0].guilds[crew] ? [crew] : []));
export const nextEgypt = () => (state.egypt = (state.egypt + 1) % LANDS.length);
