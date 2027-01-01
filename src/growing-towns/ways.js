// Every way in which a town can start by itself, and whether the pharaoh is keeping that way alive this season. Nobody orders a
// town. One comes where people have had a reason to stay, season after season:
//
//   helper:<city>   beside a city whose guild has been kept at the work it was taught
//   canal:<id>      on a canal that is clear of sand
//   mine:<place>    at a mine with people in it and a road to it
//   wood:<valley>   beside a thick wood far out, with a road to it
//   stop:<road>     where the caravans rest on a soldiers' road
//   fort:<road>     at the border end of that road, while crews stand guard there
import { crewOfGuild, guildPower, guildsIn, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { TRADES } from "../guilds/trades.js";
import { isDry, minesNow, PLACE_OF, roadHelps } from "../mines/mines.js";
import { woodRoad } from "../map/far-woods.js";
import { wildStanding } from "../rules/acacia.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { roadIsWorth } from "../roads/roads.js";
import { canBecomeCity, FULL_HELPER, FULL_TOWN, growingTown, hasWater, VILLAGE, wayOf } from "./store.js";

const CLEAR = 0.5; // of sand, for a road or a canal to be used
const AT_WORK = 0.5; // of a full guild
const THICK = 5; // trees
const DIG_ALONE = 6; // houses, from which the settlers go on digging when no crew is sent

/** The guild that a town beside this city lives from, or undefined. */
export function busyGuild(city) {
  const busy = guildsIn(city).filter((guild) => {
    const crew = crewOfGuild(guild);
    const { best } = TRADES[guild.trade];
    return (
      isWholeGuild(guild) &&
      guild.how === "thriving" &&
      crew &&
      // Those who are taught to work at home are always at it.
      (!best.length || best.includes(crew.place)) &&
      strengthOf(guild) >= AT_WORK
    );
  });
  const { trade } = growingTown("helper:" + city) ?? {};
  return busy.find((guild) => guild.trade === trade) ?? busy[0];
}

const metalAt = (seam) => Object.keys(PLACE_OF).find((metal) => minesNow().at[metal] === seam);
const KEPT_ALIVE = {
  helper: (city) => !!busyGuild(+city),
  canal: (id) => roadIsWorth(id) >= CLEAR,
  mine(seam) {
    const metal = metalAt(seam);
    const settled = (growingTown("mine:" + seam)?.size ?? 0) >= DIG_ALONE;
    return (
      !!metal &&
      !isDry(metal) &&
      roadHelps(metal) >= CLEAR &&
      (settled || (state.last[state.season]?.[PLACE_OF[metal]] || state.at[PLACE_OF[metal]] || 0) > 0)
    );
  },
  wood: (wood) => roadIsWorth(woodRoad(wood)) >= CLEAR && wildStanding(wood) >= THICK,
  stop: (road) => roadIsWorth(road) >= CLEAR,
  fort: (road) => roadIsWorth(road) >= CLEAR && crewsOf("border").length > 0,
};
export const metalOfTown = (id) => metalAt(id.split(":")[1]);
export const isKeptAlive = (id) => KEPT_ALIVE[wayOf(id)](id.split(":")[1]);

/** How many houses it could come to, as things are now. */
export function housesPossible(id) {
  if (!isKeptAlive(id)) {
    return 0;
  }
  return !canBecomeCity(id) ? FULL_HELPER : hasWater(id) ? FULL_TOWN : VILLAGE;
}

/** How fast it fills up, where 1 is usual. */
export function paceOfTown(id) {
  const way = wayOf(id);
  return way === "stop" ? 0.8 + 0.5 * Math.min(1, guildPower("merchants")) : way === "helper" ? 0.8 : 1;
}
