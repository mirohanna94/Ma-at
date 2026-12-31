// A trade's secrets are only told to somebody who knows the trade. So the scribes can't work on them until Egypt has a guild
// that does the work, and they stop if it falls apart. What has been found out already stays known (findings.js).
import { guildsOf, isWholeGuild } from "./guilds.js";
import { FINDINGS } from "./findings-text.js";

/** The trade whose people the scribes have to ask, or undefined for what anybody can tell them. */
export const askedOf = (subject) => FINDINGS[subject].guild;
export const canBeStudied = (subject) =>
  !askedOf(subject) || guildsOf(askedOf(subject)).some((guild) => isWholeGuild(guild) && !guild.closed);
