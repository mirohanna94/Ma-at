// What the scrolls need to know about the season's work, from the game's own rules: who is where, what it eats, what comes of
// it, and what each city grows. A group is one of the crews of src/rules/city-crews.js, called by its number, and a job is a
// place of work, as in src/rules/orders.js.
import { canalToOpen, fieldsReadyIn, withAllFields } from "../canals/opening-fields.js";
import { roomOnNewFields } from "../canals/settlers.js";
import { SHORT_NAMES } from "../canals/names.js";
import { areaLand, areaOf, shareOfArea } from "../rules/city-land.js";
import {
  cityCrews,
  crewById,
  crewsOf,
  cityName,
  FULL_CREW,
  harvestOfCity,
  hungryCrewAt,
  MARCHING,
  isTaught,
  skillAt,
  tradeOf,
} from "../rules/city-crews.js";
import {
  crewPlacesNow,
  crewResult,
  estimateText,
  placeEveryone,
  sendCrew,
  spareGrain,
} from "../rules/orders.js";
import { quarrelAt } from "../rules/quarrels.js";
import { state } from "../rules/state.js";
import { landYield } from "../rules/farmland.js";
import { stoneComing } from "../rules/stone-boats.js";
import {
  crewCost,
  crewsEat,
  eatenAt,
  handsAt,
  harvestByField,
  shortHandedPlace,
  shortHandedText,
  stoneFrom,
  workResult,
} from "../rules/work.js";
import { mineGrain } from "../rules/mine.js";
import { isShop } from "../rules/workshops.js";
import { GUILD_TASKS, guildTasksNow, isGuildTask, jobAt, whyNotTo } from "../guilds/guild-tasks.js";
import { TASKS } from "../guilds/guild-tasks-text.js";
import { GUILD_PEOPLE } from "../guilds/people-text.js";
import { STONES } from "../text/agendas.js";
import { inUnits, SACKS_IN_GRAIN } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { SHOP_WORK, SHOPS as SHOP_WORDS } from "../text/metals.js";
import { CREW_WORK } from "../text/orders.js";
import { BUILDINGS } from "../text/places.js";
import { COIL, JOB_SIGNS, NAMES_OF_CITIES } from "./ink.js";
import { yieldText } from "../ui/hud.js";
import { taskLines, taskName } from "../ui/guild-task-lines.js";
import { shopLines, shopsNow } from "../ui/workshop-lines.js";
import { COMES_TO, WHY_NOT } from "./text.js";
import { goodFor } from "./worth.js";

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
      : fill(CREW_WORK[job] ?? SHOP_WORK[job], { canal: SHORT_NAMES[canalToOpen()?.id] });
export const signsOf = (job) =>
  JOB_SIGNS[job === "site" ? (state.site.type === "temple" ? "temple" : "building") : job];
// Who is at a job. At a guild's work its own people come first, because they lead.
export const crewsAt = (job) =>
  crewsOf(job)
    .map(({ id }) => id)
    .sort((one, other) => (isGuildTask(job) ? isExpert(other, job) - isExpert(one, job) : 0));
export const isBest = (crew, job) => isTaught(skillAt(crewById(crew), job));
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

// ---------- grain, in hundreds of sacks ----------
const HUNDREDS = SACKS_IN_GRAIN / 100;
const inHundreds = (grain) => Math.round(grain * HUNDREDS);
const FULL_FIELDS = { delta: 7, middle: 5, thebes: 6 }; // hundreds of people in the fields of each area in a usual year
const A_FIELD = 5.6; // grain for each of them
function grownBy(city) {
  const field = areaOf(city);
  if (state.season === 0) {
    // Nothing is growing under the water, so nobody is missed there. This is what the land can bear in a usual year.
    return FULL_FIELDS[field] * A_FIELD * areaLand(field) * shareOfArea(city);
  }
  return harvestOfCity(city, state.season === 1 ? workResult(field).v : harvestByField()[field]);
}
const SOMEWHERE = "canals"; // it doesn't matter to the fields where people have gone
export const harvestOf = (city, without = null) =>
  inHundreds(
    without === null || jobOf(without) ? grownBy(city) : withCrew(without, SOMEWHERE, () => grownBy(city)),
  );
export function atMost(city) {
  const away = crewsFrom(city).filter((crew) => jobOf(crew));
  const home = (left) => (left.length ? withCrew(left[0], null, () => home(left.slice(1))) : grownBy(city));
  return inHundreds(home(away));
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
export const eatenNow = () => inHundreds(crewsEat());
export const leftNow = () => inHundreds(spareGrain());

// ---------- what comes of the work ----------
const eats = (job) => eatenAt(job) + (job === "mine" ? mineGrain(state.at.mine || 0) : 0);
export const oneEats = (job) => inHundreds(crewCost(job));
const good = (text) => ({ text, kind: "gain" });
const bad = (text) => ({ text, kind: "cost" });
const read = (lines) =>
  lines.map((line) => ({
    text: line.textContent,
    kind: line.classList.contains("gain") ? "gain" : line.classList.contains("cost") ? "cost" : "",
  }));
const RANK = { gain: 0, cost: 1, "": 2 };

// What every area brings in a usual year, once families have come to live on the new fields.
const usualHarvest = () =>
  Object.keys(FULL_FIELDS).reduce(
    (sum, field) => sum + (FULL_FIELDS[field] + roomOnNewFields(field)) * A_FIELD * landYield(field),
    0,
  );
function newFieldsBring() {
  const seasons = fieldsReadyIn();
  const sacks = inHundreds(withAllFields(usualHarvest) - usualHarvest()) * 100;
  return [
    good(fill(COMES_TO.ready[Math.min(seasons, 3) - 1], { seasons })),
    ...(sacks > 0 ? [good(fill(COMES_TO.more, { sacks: sacks.toLocaleString("en") }))] : []),
    ...(quarrelAt("newFields") ? [bad(COMES_TO.fighting)] : []),
    ...(hungryCrewAt("newFields") ? [bad(COMES_TO.hungry)] : []),
  ];
}

function resultOf(job) {
  if (isShop(job)) {
    return read(shopLines(job));
  }
  if (isGuildTask(job)) {
    return read(taskLines(job));
  }
  if (job === "newFields") {
    return newFieldsBring();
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
// What a job eats, in sacks, and what comes of it, the most important first. `more` is a group that isn't there yet.
export function outcomeOf(job, more = null, nobodyYet = more !== null) {
  const look = () => ({
    sacks: inHundreds(eats(job)) * 100,
    lines: resultOf(job)
      .filter(({ text }) => !nobodyYet || text !== SHOP_WORDS.stay) // first what they would bring in
      .sort((one, other) => RANK[one.kind] - RANK[other.kind]),
    use: goodFor(job),
    left: leftNow() * 100,
  });
  return more === null ? look() : withCrew(more, job, look);
}
// What an ordinary group would bring in, for work that nobody does yet, so that you know it before you pick anybody up.
export function wouldBring(job) {
  const ready = groups().filter((crew) => !isMarching(crew) && !cannotGo(crew, job));
  const somebody = ready.find((crew) => !jobOf(crew)) ?? ready[0];
  return somebody === undefined
    ? { sacks: oneEats(job) * 100, lines: [], use: "" }
    : outcomeOf(job, somebody);
}
// What the scroll says that a mine brings, when the vizier has written down only some of the people who are there.
export function claimOf(job) {
  const count = state.plan?.claims?.[job];
  if (!count) {
    return "";
  }
  const look = (left) =>
    left.length ? withCrew(left[0], null, () => look(left.slice(1))) : resultOf(job)[0].text;
  return look(crewsAt(job).slice(count));
}
