// The people of a guild work at their own trade without being told. The pharaoh can take them off it, and anybody else who wants
// them for something has to ask for them by name (src/rules/asks-for-specialists.js and src/scribe/court.js).
import { guildOf, guildSkill } from "../guilds/guilds.js";
import { isGreatWork } from "../guilds/great-works.js";
import { isGuildTask, jobAt, whyNotTo } from "../guilds/guild-tasks.js";
import { TRADES } from "../guilds/trades.js";
import { isDry } from "../mines/mines.js";
import { cityCrews, crewsAt, crewsOf, MARCHING } from "./city-crews.js";
import { copperFound, copperHeld } from "./metals.js";
import { placeEveryone, spareGrain } from "./orders.js";
import {
  backFromTheFields,
  isGrowingGrain,
  isYours,
  loansEnd,
  placedByPharaoh,
} from "./placed-by-pharaoh.js";
import { state } from "./state.js";
import { crewCost } from "./work.js";

const ENOUGH_STONE = 12;
const A_BLOCK = 2; // stone that carvers need before they can begin

// Children who are still at school aren't specialists yet, and neither are their parents.
export function isSpecialist(crew) {
  const guild = guildOf(crew);
  return !!guild && guild.how !== "learning";
}
export const isOwnTrade = (crew, place = crew.place) => !!place && guildSkill(crew, place) !== null;
// They went there by themselves, and nobody sent them.
export const wentThemselves = (crew) => isOwnTrade(crew) && !placedByPharaoh(crew.id);

const canWorkAt = {
  site: () => !!state.site,
  quarry: () => state.stone < ENOUGH_STONE,
  vines: () => state.season > 0 && !state.dry,
  mine: () => !isDry("gold"),
  copper: () => copperFound() && !isDry("copper"),
  refine: () => crewsAt("mine") > 0,
  smithy: () => copperFound() && copperHeld() > 0,
  crafts: () => copperFound() && copperHeld() > 0,
  // They paint and carve what the builders put up, and they do that from home.
  statues: () =>
    state.stone >= A_BLOCK && !isGreatWork(state.site) && !state.built.some(({ bare }) => bare > 0),
};
// What each trade would rather do first. The others have only one kind of work.
const FIRST = {
  builders: ["works", "site", "quarry", "canals"],
  smiths: ["refine", "smithy", "crafts"],
  soldiers: ["barracks"],
  miners: ["mine", "copper"],
};

const isOpen = (crew, place) =>
  isGuildTask(place) ? !!jobAt(place) && !whyNotTo(crew, place) : (canWorkAt[place]?.() ?? true);

// Where they'd go if nobody told them anything, or null if their work is done at home or there's none now.
export function ownTradeOf(crew) {
  const { trade } = guildOf(crew);
  const places = (FIRST[trade] ?? TRADES[trade].best).filter((place) => isOpen(crew, place));
  // Two guilds of one trade don't both go to the same place if there's something else to do.
  return (
    places.find((place) => !crewsOf(place).some((one) => one !== crew && isOwnTrade(one))) ??
    places[0] ??
    null
  );
}

// Whoever went home because there wasn't enough grain goes back once there's enough for them, and a little more.
function triesAgain(crew) {
  const place = ownTradeOf(crew);
  if (crew.place || !place || spareGrain() < crewCost(place)) {
    return;
  }
  backFromTheFields(crew);
  crew.place = place;
  placeEveryone();
}

// Everybody who was lent to somebody goes back, and nobody from a guild sits at home if there's work of their own.
export function takeUpTheirTrades() {
  const crews = cityCrews();
  const back = loansEnd();
  if (state.childhood) {
    return;
  }
  for (const crew of crews) {
    if (!isSpecialist(crew) || crew.place === MARCHING) {
      continue;
    }
    if (isGrowingGrain(crew)) {
      triesAgain(crew);
      continue;
    }
    if (isYours(crew)) {
      continue;
    }
    const { dead, held } = state.cities[crew.city];
    const stays = !back.includes(crew.id) && isOwnTrade(crew) && guildOf(crew).trade !== "builders";
    if (!stays || !isOpen(crew, crew.place)) {
      crew.place = dead || held ? null : ownTradeOf(crew);
    }
  }
}
