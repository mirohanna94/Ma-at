// The towns that grow out of what the pharaoh does, as they are saved, and what each one makes better. The guilds, the mines and
// the metals ask this file, so it imports only the state and which canals there can be. How the towns grow is in towns.js.
import { canalTo } from "../map/town-canal-lines.js";
import { state } from "../rules/state.js";

const HELPS_A_GUILD = 0.25; // with a full town beside it
const FULL_HELPER = 10; // houses
const FINISHES_METAL = 0.3; // what a mine is worth more, with a full town that melts what it digs
const SAWS = 0.4; // what wood is worth more, with a full town that saws it where it was cut
const FULL_TOWN = 22;
const GOVERNED_AT_LEAST = 14;

/** Houses at which a town far from any city can't go on without a governor. */
export const NEEDS_GOVERNOR = GOVERNED_AT_LEAST;
export { FULL_HELPER, FULL_TOWN };

// Missing in games saved before there were any.
export const growingStore = () => (state.growingTowns ??= { list: {}, used: {} });
export const growingTowns = () => state?.growingTowns?.list ?? {};
export const growingTown = (id) => growingTowns()[id];
export const livingGrowingTowns = () =>
  Object.keys(growingTowns()).filter((id) => growingTowns()[id].size > 0);
/** Far from any city, so it can become one. */
export const canBecomeCity = (id) => !/^(helper:|canal:(arm|edfu|memphis))/.test(id);
export const isGrownCity = (id) => !!growingTown(id)?.governor;
export const wayOf = (id) => id.split(":")[0];

/** Houses at which a town far from any city stops growing, as long as every jar of water has to be carried there. */
export const VILLAGE = 6;
export const DIGGING_TAKES = 3; // seasons
const CHOKED = 0.5; // with so much mud in it a canal brings no water this far
export const wellOf = (id) => (growingTown(id)?.water?.dug ?? 0) >= DIGGING_TAKES;
const canalRunsTo = (id) =>
  !!state?.roads?.list.some((road) => road.id === canalTo(id) && road.done >= 1 && road.sand < CHOKED);
/** A canal town has its canal, and where trees grow there is water close under the ground. The others have only what the pharaoh
 * had dug for them, a well or a canal (water.js). */
export const hasWater = (id) => ["canal", "wood"].includes(wayOf(id)) || wellOf(id) || canalRunsTo(id);
export const isDiggingWell = (id) => !!growingTown(id)?.water && !wellOf(id);
export const isDiggingCanal = (id) => state?.roads?.now === canalTo(id);
export const isDigging = (id) => !hasWater(id) && (isDiggingWell(id) || isDiggingCanal(id));

/** What kind of governor it has: how much the town then brings, how fast it grows, and how many houses stay lived in once the reason
 * for the town is gone. */
export const GOVERNORS = {
  liked: { brings: 0.8, grows: 1.3, stay: 10 },
  yours: { brings: 1.25, grows: 0.7, stay: 7 },
  ally: { brings: 1.1, grows: 0.75, stay: 6 },
  priest: { brings: 0.9, grows: 0.9, stay: 13 },
};
export const governorOf = (id) => GOVERNORS[growingTown(id)?.governor?.kind];
export const governorBrings = (id) => governorOf(id)?.brings ?? 1;

const sizeOf = (id) => growingTown(id)?.size ?? 0;

/** How many times better a guild works because of the town beside its city. */
export function townHelps(city, trade) {
  const town = growingTown("helper:" + city);
  return town?.trade === trade ? 1 + HELPS_A_GUILD * Math.min(1, town.size / FULL_HELPER) : 1;
}

/** How many times more the metal from this mine is worth, once its town melts and cleans it on the spot. */
export const townFinishes = (seam) =>
  1 + FINISHES_METAL * Math.min(1, sizeOf("mine:" + seam) / FULL_TOWN) * governorBrings("mine:" + seam);

/** How many times more the trunks from this wood are worth, once its town saws them on the spot. */
export const townSaws = (wood) => 1 + SAWS * Math.min(1, sizeOf("wood:" + wood) / FULL_TOWN);

/** The settlers at a mine dig all year. This is as many hundreds as they're worth beside the crews. */
export const settlersDig = (seam) => Math.min(1, sizeOf("mine:" + seam) / FULL_TOWN);
