// Temples, pyramids and obelisks are the work of two guilds. Builders who are sent there raise them, and artisans carve and
// paint them. Artisans come by themselves while they're at home, or can be sent. Without the builders it goes slowly, and
// without the artisans the walls stay bare. Artisans who come later paint the bare ones, one after another.
//
// `site.carved` is how much of the work so far the artisans kept up with, in stone like `site.p`. A finished building that has
// `bare` was left plain, and `bare` is how much there is still to carve, from 1 down to 0.
import { crewOfGuild, guildsOf, strengthOf } from "./guilds.js";
import { MONUMENTS } from "../map/sites.js";
import { SHARED } from "./great-works-text.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { FACTIONS } from "../rules/factions.js";
import { state } from "../rules/state.js";

const WITHOUT_BUILDERS = 0.65; // of the pace that builders keep
const TOGETHER = 0.25; // more, because nobody waits for anybody
const ENOUGH = 0.5; // of a building, for it to count as carved and painted
const CARVES_LATER = 1 / 3; // of a bare building, each season

const round = (number) => Math.round(number * 1000) / 1000;
export const isGreatWork = (thing) => !!thing && MONUMENTS.includes(thing.type);

const strengthThere = (trade, places) =>
  Math.min(
    1,
    guildsOf(trade)
      .filter((guild) => guild.how !== "learning" && places.includes(crewOfGuild(guild)?.place ?? "home"))
      .reduce((sum, guild) => sum + strengthOf(guild, "site"), 0),
  );
export const buildersThere = () => strengthThere("builders", ["site"]);
export const artisansThere = () => strengthThere("artists", ["home", "site"]);

// How fast the pharaoh's building goes up, where 1 is with a full guild of builders and nobody else. A fort or a quay needs no guild.
export function greatWorkPace() {
  if (!isGreatWork(state.site)) {
    return 1;
  }
  const builders = buildersThere();
  return (
    WITHOUT_BUILDERS + (1 - WITHOUT_BUILDERS) * builders + TOGETHER * Math.min(builders, artisansThere())
  );
}

// `work` is what was put up this season.
export function artisansKeepUp(work) {
  const { site } = state;
  if (isGreatWork(site)) {
    site.carved = round((site.carved ?? site.p) + work * artisansThere());
  }
}

// Called with what stood on the site when the last stone was laid.
export function finishGreatWork(building, site) {
  if (!isGreatWork(building)) {
    return;
  }
  const carved = Math.min(1, (site.carved ?? site.c) / site.c);
  if (carved < ENOUGH) {
    building.bare = round(1 - carved);
  }
}

// What everybody thinks of one, compared with how it was before it took two guilds. A bare one still gets half.
export const isBare = (building) => building.bare > 0;
const GREATER = 1.5; // a greater temple on the ground of one that was destroyed
export const worthOf = (building) =>
  (isGreatWork(building) ? (isBare(building) ? 0.5 : 1.25) : 1) * (building.great ? GREATER : 1);

// Artisans who are at home carve what was left bare. Returns the building that they finished.
export function bareWallsAreCarved() {
  const building = state.built.find((one) => isBare(one) && !one.hacked);
  // They're needed at the new building first.
  const free = isGreatWork(state.site) && state.at.site ? 0 : strengthThere("artists", ["home"]);
  if (!building || !free) {
    return null;
  }
  building.bare = round(building.bare - CARVES_LATER * free);
  if (building.bare > 0.01) {
    return null;
  }
  delete building.bare;
  FACTIONS.forEach((faction) => shiftLoyalty(faction, 1));
  if (building.type === "temple") {
    shiftLoyalty("priests", 10);
  }
  note(SHARED.carved[building.type], "good");
  return building;
}

// Who is at the pharaoh's building now, in a sentence, or nothing if it isn't one that takes two guilds.
export function whoRaisesIt() {
  if (!isGreatWork(state.site)) {
    return "";
  }
  const [builders, artisans] = [buildersThere() > 0, artisansThere() > 0];
  return SHARED.now[builders ? (artisans ? "both" : "builders") : artisans ? "artisans" : "nobody"];
}
