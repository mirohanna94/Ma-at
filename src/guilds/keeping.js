// Whether a guild is thriving, struggling or falling apart. In a year that it's let down it gets by, and in a second one
// people begin to leave. A full year of supplies puts that right, but whoever has left doesn't come back.
import { peopleIn } from "./guilds.js";
import { state } from "../rules/state.js";

const ENOUGH = 0.98; // of what it needs
const HARDLY_ANYTHING = 0.1;

// `share` is how much of the year's supplies it had. Returns "recovered", "stopped", "short", "fading" or nothing.
export function yearOf(guild, share) {
  const before = guild.how;
  if (guild.closed) {
    guild.how = "fading";
    return before === "fading" ? null : "fading";
  }
  if (share >= ENOUGH) {
    return thrivesAgain(guild);
  }
  guild.how = before === "thriving" ? "struggling" : "fading";
  guild.bare = share < HARDLY_ANYTHING ? 1 : 0;
  return guild.how === "fading" ? "fading" : "short";
}

function thrivesAgain(guild) {
  const before = guild.how;
  guild.how = "thriving";
  guild.fed = state.turn;
  delete guild.bare;
  if (before === "fading") {
    guild.most = Math.min(guild.most, peopleIn(guild));
  }
  return { fading: "stopped", struggling: "recovered" }[before] ?? null;
}

// What was missing has been bought after all.
export const stopLeaving = thrivesAgain;

export function closeGuild(guild) {
  guild.closed = 1;
  guild.how = "fading";
}
// Until the next new year it's still short of whatever it didn't get.
export function openGuildAgain(guild) {
  delete guild.closed;
}
