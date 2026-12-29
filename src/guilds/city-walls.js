// What only the builders' guild can do for a city: put a high wall round it, and put it up again after an enemy has been there.
// They do one of these at a time, with other crews to help them if the pharaoh sends any (guild-tasks.js). A city that nobody helps mends by itself, but slowly.
// The scenes are in city-walls-scenes.js. This file is asked by the battle and the map, so it knows nothing of either.
import { expertsGoTo, jobAt, taskPower } from "./guild-tasks.js";
import { guildsOf, strengthOf } from "./guilds.js";
import { inStore, round, take } from "./supplies.js";
import { housesStandAgain } from "../rules/city-harm.js";
import { greatCityGoal } from "../rules/great-cities.js";
import { state } from "../rules/state.js";

const COSTS = { wall: { stone: 8, grain: 4 }, rebuild: { stone: 4 } };
export const WALL_A_SEASON = 1 / 3;
const A_SEASON = { wall: WALL_A_SEASON, rebuild: 0.45 }; // what a full guild gets done alone
const BY_THEMSELVES = 0.1; // of a wrecked city, each season
const LEFT_STANDING = 0.5; // of a high wall, once an enemy has been through it
const HOLDS = 2; // battles that can be lost outside a high wall before the city is

const grown = () => guildsOf("builders").filter((guild) => guild.how !== "learning");
// The one that has most people at work.
export const buildersGuild = () => grown().sort((one, other) => strengthOf(other) - strengthOf(one))[0];

// ---- The high wall ----

export const highWall = (city) => state.cities[city].highWall;
export const isWalled = (city) => highWall(city)?.done >= 1;

export function breakHighWall(city) {
  const wall = highWall(city);
  if (wall) {
    wall.broken = wall.done;
    wall.done = Math.min(wall.done, LEFT_STANDING);
    delete wall.paid;
  }
}

// Whether a city is still ours after a battle was lost outside it. `sieges` is how often that has happened already.
export const wallHolds = (city, sieges = 0) => isWalled(city) && sieges < HOLDS;
export const wallIsFailing = (sieges = 0) => sieges >= HOLDS;

// ---- The work ----

// { what: "wall" or "rebuild", city }
export const cityWork = () => state.guilds?.cityWork ?? null;

const alive = (city) => !state.cities[city].dead && !state.cities[city].held;
const camped = (city) =>
  !!state.invasion && !state.invasion.over && !!state.invasion.here && state.invasion.city === city;
const canBeWorkedOn = (city) => alive(city) && !camped(city);

const needs = {
  wall: (city) => !isWalled(city),
  rebuild: (city) => state.cities[city].wrecked > 0,
};
// What the builders could be asked to do there. Nobody puts a wall round a heap of bricks.
export function workNeeded(city) {
  return !canBeWorkedOn(city) ? null : needs.rebuild(city) ? "rebuild" : needs.wall(city) ? "wall" : null;
}

const leftOf = (what, city) =>
  what === "wall" ? 1 - (highWall(city)?.done ?? 0) : state.cities[city].wrecked;

export function workCosts(what, city) {
  const paid = what === "wall" ? highWall(city)?.paid : false;
  return paid
    ? []
    : Object.entries(COSTS[what]).map(([thing, amount]) => [
        thing,
        Math.max(1, Math.round(amount * leftOf(what, city))),
      ]);
}
export const canPay = (costs) => costs.every(([thing, amount]) => inStore(thing) >= amount);

// How much gets done by the builders who were sent there, and by whoever is helping them.
export const buildersFree = () => taskPower("works");

// Everything that they could be asked to do now, for somebody who wants to choose from a list.
export const cityJobs = () =>
  state.cities.flatMap((_, city) => {
    const what = workNeeded(city);
    return what ? [{ what, city, costs: workCosts(what, city), seasons: seasonsLeft(what, city) }] : [];
  });

// Seasons until it's done with the people who are at it, or with the whole guild if they haven't gone yet.
export function seasonsLeft(what, city) {
  const power =
    buildersFree() ||
    Math.min(
      1.5,
      grown().reduce((sum, guild) => sum + strengthOf(guild), 0),
    ) ||
    1;
  const pace = A_SEASON[what] * power + (what === "rebuild" ? BY_THEMSELVES : 0);
  return Math.max(1, Math.ceil(leftOf(what, city) / pace - 0.01));
}
export const seasonsByThemselves = (city) =>
  Math.max(1, Math.ceil(state.cities[city].wrecked / BY_THEMSELVES - 0.01));

export function startCityWork(what, city) {
  const costs = workCosts(what, city);
  if (jobAt("works") || !buildersGuild() || workNeeded(city) !== what || !canPay(costs)) {
    return false;
  }
  costs.forEach(([thing, amount]) => take(thing, amount));
  if (what === "wall") {
    const wall = (state.cities[city].highWall ??= { done: 0, name: "pharaoh" });
    wall.paid = 1;
    wall.by = state.king.n;
    wall.size ??= greatCityGoal(city); // the city may grow past it later
    delete wall.broken;
  }
  state.guilds.cityWork = { what, city, led: 1 };
  expertsGoTo("works");
  return true;
}

// Once a season. Returns what was finished, as { what, city }.
export function cityWorkPassesSeason() {
  const work = cityWork();
  if (!work) {
    return null;
  }
  const { what, city } = work;
  if (!grown().length || !alive(city) || !needs[what](city)) {
    delete state.guilds.cityWork;
    return null;
  }
  const helped = what === "rebuild" ? BY_THEMSELVES : 0; // the people who live there don’t stop
  const done = canBeWorkedOn(city) ? A_SEASON[what] * buildersFree() + helped : 0;
  const home = state.cities[city];
  if (what === "wall") {
    home.highWall.done = Math.min(1, round(home.highWall.done + done));
    if (home.highWall.done > 0.98) {
      home.highWall.done = 1;
    }
  } else {
    home.wrecked = Math.max(0, round(home.wrecked - done));
    housesStandAgain(city, 1 - home.wrecked);
  }
  if (needs[what](city)) {
    return null;
  }
  delete state.guilds.cityWork;
  return work;
}

// What people get done in a wrecked city without the builders. Returns whether that was the last of it.
export function wreckedCityMends(city) {
  const home = state.cities[city];
  if (cityWork()?.city === city) {
    return false; // counted with what the builders do
  }
  home.wrecked = Math.max(0, round(home.wrecked - BY_THEMSELVES));
  housesStandAgain(city, 1 - home.wrecked);
  return !home.wrecked;
}

const LESS_WORK = 0.4;
// People without a roof can't do a full day's work for anybody else.
export const workFrom = (city) => 1 - LESS_WORK * (state.cities[city].wrecked || 0);
