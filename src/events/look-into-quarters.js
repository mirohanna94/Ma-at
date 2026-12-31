// The two quarters for guilds in a city that you walk into: what their signs say, and a look inside that doesn't take a week.
import { fill } from "../guilds/scenes.js";
import { SIDES } from "../rules/city-quarters.js";
import { QUARTERS } from "../text/guild-quarters.js";
import { FREE, SIGNS } from "../text/thebes.js";
import { quarterName, visitEmptyQuarter, visitGuild } from "./guild-quarter.js";

/** { south, north }, each { about, sign, needs, scene }, all functions. `guildsOf` gives the guild of each side, or null. */
export const quartersToSee = (cityIndex, guildsOf) =>
  Object.fromEntries(
    SIDES.map((side) => {
      const guild = () => guildsOf()[side];
      return [
        side,
        {
          about: () =>
            guild() ? [fill(FREE.quarter[0], { trade: quarterName(guild()) }), FREE.quarter[1]] : FREE.empty,
          sign: () => (guild() ? fill(SIGNS.quarter, { trade: QUARTERS[guild().trade].sign }) : SIGNS.empty),
          needs: () => ["struggling", "fading"].includes(guild()?.how),
          scene: () => (guild() ? visitGuild(guild()) : visitEmptyQuarter(cityIndex)),
        },
      ];
    }),
  );
