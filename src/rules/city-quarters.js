// The two quarters for guilds in a city that can be walked into: which guild has which. Thebes keeps its own, in
// src/rules/thebes.js, and the others are here: state.quarters is { city: { south, north } }, each with the number of a guild.
import { guildById, guildsIn } from "../guilds/guilds.js";
import { state } from "./state.js";

export const SIDES = ["south", "north"];

/** One that has begun moves into whichever quarter is empty, and stays there. Changes `quarters`. */
export function settleGuilds(cityIndex, quarters) {
  const here = guildsIn(cityIndex);
  for (const side of SIDES) {
    if (!here.some((guild) => guild.id === quarters[side])) {
      delete quarters[side];
    }
  }
  for (const guild of here) {
    const free = SIDES.find((side) => !quarters[side]);
    if (free && !SIDES.some((side) => quarters[side] === guild.id)) {
      quarters[free] = guild.id;
    }
  }
  return Object.fromEntries(SIDES.map((side) => [side, quarters[side] ? guildById(quarters[side]) : null]));
}

export function guildsInQuarters(cityIndex) {
  const all = (state.quarters ??= {});
  return settleGuilds(cityIndex, (all[cityIndex] ??= {}));
}
