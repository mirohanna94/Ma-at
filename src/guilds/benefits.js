// What each guild gives back as a season ends, or changes in the rest of the game while it's at work. How good a guild's
// people are at a job on the stones is in city-crews.js and workshops.js. This file is asked by the rules of boats, wine,
// building and the flood, so it only looks at guilds.js and never at scenes.
import { crewOfGuild, guildPower, guildsOf, isWholeGuild, strengthOf } from "./guilds.js";
import { state } from "../rules/state.js";

const LESS_STONE = 0.25;
const FEWER_SINK = 0.6;
const FLOOD_HURTS_LESS = 0.4;
const WALLS_HOLD = 0.5; // of what a year takes from the flood walls
const BETTER_WINE = 0.8;
const KEEPS_LONGER = 0.5;
const FEWER_DIE = 0.5;

const atWork = (trade, place) => guildsOf(trade).some((guild) => crewOfGuild(guild)?.place === place);

// Builders waste less, but only where they're the ones building.
export const stoneSaved = () =>
  atWork("builders", "site") ? 1 - LESS_STONE * Math.min(1, guildPower("builders")) : 1;

export const boatsSinkLess = () => 1 - FEWER_SINK * Math.min(1, guildPower("boatmen"));
// Without them nobody says when a boat needs mending.
export const boatmenAtWork = () => guildPower("boatmen") > 0;
// Without a whole guild the carpenters at Memphis build a smaller boat from more wood.
export const boatmenBuild = () =>
  guildsOf("boatmen").some((guild) => isWholeGuild(guild) && strengthOf(guild) > 0);
// They feel a boat going before she goes, and swim to the bank with what they can carry: more of it, the older the guild is.
// They're swimmers and not divers, so what sinks is for the divers.
const SAVES = { first: 0.2, eachYear: 0.04, most: 0.8 };
const CAN_CARRY = { linen: 1, papyrus: 1, acacia: 1, gold: 0.5 }; // copper is too heavy to swim with
export function savedFromTheRiver(thing) {
  if (!boatmenAtWork()) {
    return 0;
  }
  const oldest = Math.max(
    ...guildsOf("boatmen")
      .filter((guild) => strengthOf(guild) > 0)
      .map(({ since }) => (state.turn - (since ?? state.turn)) / 3),
  );
  return (CAN_CARRY[thing] || 0) * Math.min(SAVES.most, SAVES.first + SAVES.eachYear * oldest);
}
// Acacia trees are short and crooked. Only woodcutters can cut them into pieces that fit a big boat, whether she's a new one or
// has to be mended.
export const acaciaCanBeBoats = () => guildsOf("woodcutters").some(isWholeGuild);
// Only what the guild makes is fine enough for anybody abroad to want it.
export const papyrusIsFine = () =>
  guildsOf("papyrusmakers").some((guild) => isWholeGuild(guild) && strengthOf(guild) > 0);
// For as long as there's a weavers' guild, every boat on the river has a big whole sail, whatever the weavers are sent to do this
// season. The sails are up already. How they look is in src/art/sails.js.
export const sailsAreFine = () =>
  guildsOf("weavers").some(
    (guild) => isWholeGuild(guild) && !state.cities[guild.city].dead && !state.cities[guild.city].held,
  );
// Weavers cut a sail so that nothing is wasted.
const LESS_CLOTH = 0.5;
export const linenForSail = (usual) => (sailsAreFine() ? usual * LESS_CLOTH : usual);
// What a boat with a good sail does in a season, where 1 is what she does with a patched one.
const MORE_JOURNEYS = 1.25;
export const journeysWithSails = () => (sailsAreFine() ? MORE_JOURNEYS : 1);
// The ship from Byblos is home in one season and not in two.
export const seasonsToByblos = () => (sailsAreFine() ? 1 : 2);
// They know the people at Byblos too, and get more cedar for the same price.
const MORE_CEDAR = 0.5;
export const cedarFor = (usual) => Math.round(usual * (1 + MORE_CEDAR * Math.min(1, guildPower("boatmen"))));
export const boatsAreFaster = () => guildPower("boatmen") >= 0.5 || sailsAreFine();

// Builders look after the canals as well, but not while they're building or cutting stone.
const canalsKept = () =>
  Math.min(
    1,
    guildsOf("builders")
      .filter(
        (guild) =>
          guild.how !== "learning" && [null, undefined, "canals"].includes(crewOfGuild(guild)?.place),
      )
      .reduce((sum, guild) => sum + strengthOf(guild), 0),
  );
// `yields` is what a flood does to the harvest, where 1 is an ordinary year. It only helps in a bad one.
export const floodWithCanalsKept = (yields) =>
  yields < 1 ? yields + (1 - yields) * FLOOD_HURTS_LESS * canalsKept() : yields;
export const wallsKept = (left) => left + (1 - left) * WALLS_HOLD * canalsKept();

export const wineLuck = () => BETTER_WINE * Math.min(1, guildPower("winemakers"));
export const wineKeeps = () =>
  (1 + KEEPS_LONGER * Math.min(1, guildPower("winemakers"))) * (state.know.resin ? 2 : 1);

// What strangers give for wine that the guild made, next to anybody else's. Somebody from the scribes' guild goes down to the
// vineyards when the jars are filled, and a buyer trusts what they wrote. Shedeh is worth more again.
const GUILD_WINE = 0.5;
const LABELLED = 0.25;
const SHEDEH = 0.25;
export const winemakersAtWork = () => guildPower("winemakers") > 0;
export const scribesLabelJars = () =>
  winemakersAtWork() && guildsOf("scribes").some((guild) => isWholeGuild(guild) && strengthOf(guild) > 0);
export const wineIsWorth = () =>
  1 +
  GUILD_WINE * Math.min(1, guildPower("winemakers")) +
  (scribesLabelJars() ? LABELLED : 0) +
  (state.know.shedeh && winemakersAtWork() ? SHEDEH : 0);

// The part of the deaths at a mine that still happen, by how many of the crews there are miners.
export function minersDie(crewsThere) {
  const miners = crewsThere.filter((crew) => guildsOf("miners").some((guild) => guild.id === crew.guild));
  return 1 - FEWER_DIE * (crewsThere.length ? miners.length / crewsThere.length : 0);
}

// How much of a sickness's harm is left once there are physicians, and what they know from the scribes.
export const sicknessKills = () =>
  (1 - 0.65 * Math.min(1, guildPower("physicians"))) * (state.know.cures ? 0.75 : 1);

export const furnaceBurns = (usual) => (state.know.furnace ? usual / 2 : usual);
