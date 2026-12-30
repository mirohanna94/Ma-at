// What the scrolls need to know about the season's work, from the game's own rules: who is where, what it eats, what comes of
// it, and what each city grows. A group is one of the crews of src/rules/city-crews.js, called by its number, and a job is a
// place of work, as in src/rules/orders.js.
import { areaOf } from "../rules/city-land.js";
import {
  cityCrews,
  crewById,
  crewsOf,
  cityName,
  FULL_CREW,
  harvestOfCity,
  hungryCrewAt,
  MARCHING,
  skillAt,
  tradeOf,
} from "../rules/city-crews.js";
import { crewPlacesNow, crewResult, estimateText, placeEveryone, sendCrew, spareGrain } from "../rules/orders.js";
import { quarrelAt } from "../rules/quarrels.js";
import { state } from "../rules/state.js";
import { stoneComing } from "../rules/stone-boats.js";
import {
  CREW_GRAIN,
  crewsEat,
  handsAt,
  harvestByField,
  shortHandedPlace,
  shortHandedText,
  stoneFrom,
} from "../rules/work.js";
import { mineGrain } from "../rules/mine.js";
import { isShop } from "../rules/workshops.js";
import { GUILD_TASKS, guildTasksNow, isGuildTask, jobAt, whyNotTo } from "../guilds/guild-tasks.js";
import { TASKS } from "../guilds/guild-tasks-text.js";
import { GUILD_PEOPLE } from "../guilds/people-text.js";
import { STONES } from "../text/agendas.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { SHOP_WORK } from "../text/metals.js";
import { CREW_WORK } from "../text/orders.js";
import { BUILDINGS } from "../text/places.js";
import { COIL, JOB_SIGNS, NAMES_OF_CITIES } from "./ink.js";
import { inUnits } from "../text/amounts.js";
import { yieldText } from "../ui/hud.js";
import { taskLines, taskName } from "../ui/guild-task-lines.js";
import { shopLines, shopsNow } from "../ui/workshop-lines.js";
import { COMES_TO, WHY_NOT } from "./text.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// The four kinds of work, each on its own scroll, and the cities as they lie along the river.
export const PARTS = STONES.map(({ n }) => n);
export const CITY_ROWS = NAMES_OF_CITIES.map((id) => CITIES.findIndex((city) => city.id === id));
export const partOf = (job) => STONES.findIndex(({ places }) => places.includes(job));
export function jobsOn(part) {
  const open = [...crewPlacesNow(), ...shopsNow(), ...(state.childhood ? [] : guildTasksNow())];
  return STONES[part].places.filter((place) => open.includes(place));
}

// ---------- the groups ----------
export const isLost = (city) => state.cities[city].dead || state.cities[city].held;
export const allGroups = () => cityCrews().filter(({ city }) => !isLost(city));
export const groups = () => allGroups().map(({ id }) => id);
export const crewsFrom = (city) =>
  allGroups()
    .filter((crew) => crew.city === city)
    .map(({ id }) => id);
export const cityOf = (crew) => crewById(crew).city;
export const nameOf = (crew) => cityName(crewById(crew));
export const jobOf = (crew) => crewById(crew).place || null;
export const isMarching = (crew) => jobOf(crew) === MARCHING;
// How many of them there are, where 1 is all two hundred.
export const share = (crew) => crewById(crew).men / FULL_CREW;
export const guildOf = (crew) => tradeOf(crewById(crew)).trade;
export const guildName = (crew) => tradeOf(crewById(crew)).n;
export const groupName = (crew) => `${guildName(crew)} of ${nameOf(crew)}`;
// What is written on the tag of a seal: "Theban builders", "Memphis artisans".
export const tagName = (crew) => `${nameOf(crew) === "Thebes" ? "Theban" : nameOf(crew)} ${guildName(crew)}`;
export const sealFile = (crew) => `seal-${nameOf(crew).toLowerCase()}-${guildOf(crew) || "farmers"}.webp`;

// ---------- the work ----------
export const isGuildWork = isGuildTask;
export const leaders = (job) => GUILD_PEOPLE[GUILD_TASKS[job].trade].n;
const isExpert = (crew, job) => guildOf(crew) === GUILD_TASKS[job].trade;
export const jobName = (job) =>
  job === "site"
    ? "Build " + BUILDINGS[state.site.type].n.replace(/^A/, "a")
    : isGuildTask(job)
      ? taskName(job)
      : (CREW_WORK[job] ?? SHOP_WORK[job]);
export const signsOf = (job) =>
  JOB_SIGNS[job === "site" ? (state.site.type === "temple" ? "temple" : "building") : job];
// Who is at a job. At a guild's work its own people come first, because they lead.
export const crewsAt = (job) =>
  crewsOf(job)
    .map(({ id }) => id)
    .sort((one, other) => (isGuildTask(job) ? isExpert(other, job) - isExpert(one, job) : 0));
export const isBest = (crew, job) => skillAt(crewById(crew), job) === "best";
// Why these people can't go there, or nothing if they can.
export function cannotGo(crew, job) {
  const why = isGuildTask(job) && whyNotTo(crewById(crew), job);
  return why ? fill(WHY_NOT[why], { leaders: leaders(job) }) : "";
}
export const nothingToDo = (job) => (isGuildTask(job) && !jobAt(job) ? TASKS[job].nothing : "");

// What it would be like with a group somewhere else.
function withCrew(crew, job, look) {
  const one = crewById(crew);
  const [place, at] = [one.place, { ...state.at }];
  one.place = job;
  placeEveryone();
  try {
    return look();
  } finally {
    one.place = place;
    state.at = at;
  }
}
// Sends them there. Gives back whoever went home because nobody was left to lead them.
export function send(crew, job) {
  const before = groups().filter((one) => one !== crew && jobOf(one));
  sendCrew(crewById(crew), job);
  return before.filter((one) => !jobOf(one));
}

// ---------- grain ----------
const round = Math.round;
function grownBy(city) {
  // Before anything is sown, the fields still have to be planted, so this is what a city would bring in from them.
  const area = harvestByField()[areaOf(city)] || usual(areaOf(city));
  return harvestOfCity(city, area);
}
const FULL_FIELDS = { delta: 7, middle: 5, thebes: 6 }; // hundreds of people in the fields of each area in a usual year
const usual = (field) => FULL_FIELDS[field] * 5.6;
export const harvestOf = (city, without = null) =>
  round(without === null || jobOf(without) ? grownBy(city) : withCrew(without, "canals", () => grownBy(city)));
export function atMost(city) {
  const away = crewsFrom(city).filter((crew) => jobOf(crew));
  const home = (left) => (left.length ? withCrew(left[0], null, () => home(left.slice(1))) : grownBy(city));
  return round(home(away));
}
const cities = () => CITY_ROWS.filter((city) => !isLost(city));
export const bestLand = () => Math.max(1, ...cities().map(atMost));
export const harvestNow = () => cities().reduce((sum, city) => sum + harvestOf(city), 0);
export const fullHarvest = () => cities().reduce((sum, city) => sum + atMost(city), 0);
export const missed = (crew) => {
  const city = cityOf(crew);
  return jobOf(crew)
    ? withCrew(crew, null, () => harvestOf(city)) - harvestOf(city)
    : harvestOf(city) - harvestOf(city, crew);
};
export const eatenNow = () => round(crewsEat());
export const leftNow = () => round(spareGrain());

// ---------- what comes of the work ----------
const eats = (job, count) => count * CREW_GRAIN[job] + (job === "mine" ? mineGrain(state.at.mine || 0) : 0);
export const oneEats = (job) => withoutAnybody(job);
const withoutAnybody = (job) => round(CREW_GRAIN[job] + (job === "mine" ? mineGrain(2) : 0));
const good = (text) => ({ text, kind: "gain" });
const bad = (text) => ({ text, kind: "cost" });
const read = (lines) =>
  lines.map((line) => ({
    text: line.textContent,
    kind: line.classList.contains("gain") ? "gain" : line.classList.contains("cost") ? "cost" : "",
  }));
const RANK = { gain: 0, cost: 1, "": 2 };

function resultOf(job) {
  if (isShop(job)) {
    return read(shopLines(job));
  }
  if (isGuildTask(job)) {
    return read(taskLines(job));
  }
  const { result, cost } = crewResult(job);
  const done = job === "site" && result.t !== "No stone" ? estimateText() : yieldText(result);
  const { waits } = job === "quarry" ? stoneComing(stoneFrom(handsAt("quarry"))) : { waits: 0 };
  return [
    good(COMES_TO.short[done] ?? (done || COMES_TO.nothing)),
    ...(waits >= 0.1 ? [bad(fill(COMES_TO.waits, { stone: inUnits(`${waits} stone`) }))] : []),
    ...(quarrelAt(job) ? [bad(COMES_TO.fighting)] : []),
    ...(hungryCrewAt(job) ? [bad(COMES_TO.hungry)] : []),
    ...(job === shortHandedPlace() ? [bad(shortHandedText())] : []),
    ...(cost ? [bad(inUnits(cost))] : []),
  ];
}
// What a job eats and brings, the most important first, for the red ink. `more` is a group that isn't there yet.
export function comesTo(job, more = null) {
  const look = () => [
    COMES_TO.eats + ` ${round(eats(job, crewsAt(job).length))} ${COIL}`,
    ...resultOf(job)
      .sort((one, other) => RANK[one.kind] - RANK[other.kind])
      .map(({ text }) => text.replace(/^\+(\d)/, "+$1")),
  ];
  return more === null ? look() : withCrew(more, job, look);
}
// The gold that a mine would bring with so many of these groups, as the scroll writes it.
export const goldWith = (count) => {
  const crews = crewsAt("mine");
  const [first, ...rest] = crews.slice(count);
  const look = (left) => (left.length ? withCrew(left[0], null, () => look(left.slice(1))) : crewResult("mine").result);
  return look(first === undefined ? [] : [first, ...rest]);
};
export const inGold = (amount) => `+${amountOf("gold", amount)} ${unitOf("gold")}`;
