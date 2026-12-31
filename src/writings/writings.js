// The poems and tales that a guild of scribes writes out for the pharaoh, in the background, once it has done well for
// years. Nobody orders them. Only one clean copy is made of each, and another only if somebody abroad asks for it and the
// pharaoh agrees. Nothing is sold: we know of nobody who ever sold a poem abroad.
import { guildPower, guildsOf, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { inStore, round, take } from "../guilds/supplies.js";
import { pullKing } from "../rules/nature.js";
import { state } from "../rules/state.js";
import { ENDS_OF_DOOMED, WORK_IDS, WORKS } from "./works.js";

export const YEARS_FOR_ONE = 3;
const NEEDED = YEARS_FOR_ONE * 3; // seasons of a full guild that wants for nothing
export const COPY_COSTS = 0.5; // hundreds of rolls: a scroll is copied many times before one is without a mistake

// Missing in older saves, and until a guild has begun. `sent` has the works that each land already has.
export function writings() {
  return (state.writings ??= { have: [], worked: 0, sent: {}, heard: [] });
}

export const worksHere = () => state.writings?.have || [];
export const nextWork = () => WORK_IDS.find((id) => !worksHere().includes(id));

const writingGuild = () =>
  guildsOf("scribes").find(
    (guild) => isWholeGuild(guild) && guild.how === "thriving" && !guild.closed && strengthOf(guild) > 0,
  );

/** Once a season. Gives back { guild, work } when one is finished. It waits while the pharaoh is away. */
export function scribesWrite(pharaohIsHome) {
  const guild = writingGuild();
  const work = nextWork();
  if (!guild || !work) {
    return null; // what they have begun stays in its chest until the guild does well again
  }
  const store = writings();
  store.worked = round(Math.min(NEEDED, store.worked + strengthOf(guild)));
  if (store.worked < NEEDED || !pharaohIsHome) {
    return null;
  }
  store.worked = 0;
  store.have.push(work);
  return { guild, work };
}

/** The pages of a scroll, from its right end. The Doomed Prince may have an end that was written for this pharaoh. */
export function pagesOf(work) {
  const end = work === "doomed" && ENDS_OF_DOOMED[state.writings?.end];
  return [...WORKS[work].passages, ...(end ? [end] : [])];
}

export function workChanges(work, longest) {
  const page = pagesOf(work).find(({ key }) => key === longest);
  if (page) {
    pullKing(page.pull);
  }
}

export const canCopyWork = () => guildPower("scribes") > 0 && inStore("papyrus") >= COPY_COSTS;

export function copyFor(land, work) {
  const { sent } = writings();
  take("papyrus", COPY_COSTS);
  (sent[land] ??= []).push(work);
}

export const notSentTo = (land) =>
  worksHere().filter((work) => !(state.writings.sent[land] || []).includes(work));
