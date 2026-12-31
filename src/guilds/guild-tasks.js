// Work that only a guild knows how to lead. It's a place that crews are sent to, like the quarry, but it's only there while
// Egypt has that guild, and a school isn't enough. One of the guild's own crews has to be there. Other crews can join them, and do what they're told.
//
// The jobs themselves are kept where they belong: walls and ruined cities in city-walls.js, roads and canals in
// src/roads/roads.js, big boats in src/rules/boats.js.
import { crewOfGuild, guildOf, guildsOf, isWholeGuild, strengthOf } from "./guilds.js";
import { TRADES } from "./trades.js";
import { placedByPharaoh } from "../rules/placed-by-pharaoh.js";
import { state } from "../rules/state.js";

const HELPS = 0.5; // what a crew does that is told what to do, next to one that knows
export const CAN_LEAD = 2; // how many other crews one crew of the guild can keep busy
const MOST = 1.5; // full guilds that can work on one thing without standing in each other's way
const FULL = 200;

// Builders do one thing at a time: a wall, a ruined city, a road or a canal. { road } is the id of a road or a canal.
const roadNow = () => (state.roads?.now ? { road: state.roads.now } : null);

// `job` is what there is to do there now, if anything.
export const GUILD_TASKS = {
  works: { trade: "builders", job: () => state.guilds?.cityWork || roadNow() },
  shipyard: { trade: "boatmen", job: () => !state.fleet?.yard?.plain && state.fleet?.yard },
};
export const isGuildTask = (place) => place in GUILD_TASKS;
export const jobAt = (task) => GUILD_TASKS[task].job() || null;

const grown = (trade) => guildsOf(trade).filter((guild) => isWholeGuild(guild) && crewOfGuild(guild));
export const guildTasksNow = () =>
  Object.keys(GUILD_TASKS).filter((task) => grown(GUILD_TASKS[task].trade).length);

const isExpert = (crew, task) => {
  const guild = guildOf(crew);
  return !!guild && guild.trade === GUILD_TASKS[task].trade && isWholeGuild(guild);
};
const crewsAt = (task) => (state.cityCrews || []).filter((crew) => crew.place === task);
export const expertsAt = (task) => crewsAt(task).filter((crew) => isExpert(crew, task));
export const helpersAt = (task) => crewsAt(task).filter((crew) => !isExpert(crew, task));

// Why a crew can't be sent there: there is nothing to do, nobody to lead them, or no room for more. "" if it can.
export function whyNotTo(crew, task) {
  const experts = expertsAt(task).length;
  return !jobAt(task)
    ? "nothing"
    : isExpert(crew, task)
      ? ""
      : !experts
        ? "nobody"
        : helpersAt(task).filter((one) => one !== crew).length >= experts * CAN_LEAD
          ? "full"
          : "";
}
export const canSendTo = (crew, task) => !whyNotTo(crew, task);

// How much gets done, where 1 is one full guild that wants for nothing, with nobody to help.
export function taskPower(task) {
  const experts = Math.min(
    MOST,
    expertsAt(task).reduce((sum, crew) => sum + strengthOf(guildOf(crew)), 0),
  );
  return experts && experts + HELPS * helpersAt(task).reduce((sum, crew) => sum + crew.men / FULL, 0);
}

// Whoever is at home, or went to their usual work without being told.
const isFree = ({ id, place }, trade) =>
  !place || (TRADES[trade].best.includes(place) && !isGuildTask(place) && !placedByPharaoh(id));

// The guild's people go as soon as there is something to do, if the pharaoh hasn't sent them somewhere.
export function expertsGoTo(task) {
  const [best] = grown(GUILD_TASKS[task].trade)
    .filter((guild) => isFree(crewOfGuild(guild), guild.trade))
    .sort((one, other) => strengthOf(other) - strengthOf(one));
  if (best && !expertsAt(task).length) {
    crewOfGuild(best).place = task;
  }
}

// Nobody stays once the work is done, or once there is nobody left who knows how to do it. If a crew of the guild leaves, the
// ones that it was leading go with it.
export function nobodyStaysForNothing() {
  for (const task in GUILD_TASKS) {
    const lead = jobAt(task) ? expertsAt(task).length * CAN_LEAD : 0;
    const leaving = jobAt(task) ? helpersAt(task).slice(lead) : crewsAt(task);
    leaving.forEach((crew) => (crew.place = null));
  }
}

// In older games the builders did this from home. `game` is a saved one, before anything else has looked at it.
export function buildersAreSentToTheirWork({ guilds, cityCrews, roads }) {
  const work = guilds?.cityWork || (guilds && roads?.now && roads);
  if (work && !work.led) {
    const ids = guilds.list.filter(({ trade }) => trade === "builders").map(({ id }) => id);
    const crew = (cityCrews || []).find((one) => ids.includes(one.guild) && !one.place);
    if (crew) {
      crew.place = "works";
    }
    work.led = 1;
  }
}
