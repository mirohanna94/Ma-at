// What the quarters of the cities show now: which guild has each, how well it does, and what people there love about their god.
// Nothing here changes the game.
import { GOD_FACETS } from "../text/god-facets.js";
import { sideOfCity } from "../gods/followings.js";
import { guildsInQuarters } from "../rules/city-quarters.js";
import { workIsDone } from "../rules/thebes.js";
import { FACET_CORNERS } from "./facet-corner.js";

// How many of the houses in its streets show the trade, how many groups are at work in the yard, and whether it has all of its buildings.
const LEVELS = {
  learning: { roofs: 0.35, groups: 0, whole: false },
  thriving: { roofs: 1, groups: 2, whole: true },
  struggling: { roofs: 0.6, groups: 1, whole: true },
  fading: { roofs: 0.22, groups: 0, whole: false },
};

/** { south, north }: each is null, or { guild, trade, how, roofs, groups, whole, done }. */
export function quartersNow(cityIndex) {
  const guilds = guildsInQuarters(cityIndex);
  return Object.fromEntries(
    Object.entries(guilds).map(([side, guild]) => {
      const how = guild?.closed ? "fading" : guild?.how;
      return [side, guild && { guild, trade: guild.trade, how, ...LEVELS[how], done: workIsDone(guild) }];
    }),
  );
}

/** "maker", "ears" or "truth" for a city of Ptah, and null for a god whose signs nobody has drawn yet. */
export function shownFacet(cityIndex) {
  const side = sideOfCity(cityIndex);
  return GOD_FACETS.ptah.sides.includes(side) && side.id in FACET_CORNERS ? side.id : null;
}
