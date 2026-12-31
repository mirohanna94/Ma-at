// Towns that learned a craft before there were guilds. Only Memphis did, and only in games that were saved then: what its
// children were learning is finished here, and it stays known for it. New games have guilds instead (src/guilds/). Nothing here does anything in a game that didn't start with beginTowns().
import { schoolIsVisited } from "../guilds/guilds.js";
import { guildsAreShown } from "../guilds/scenes.js";
import { stoneSaved } from "../guilds/benefits.js";
import { cityCrews, crewsOf, hasCrews } from "./city-crews.js";
import { note, queueScene } from "./chronicle.js";
import { peopleJoin } from "./deaths.js";
import { state } from "./state.js";
import { OLDER_CHILDREN, TOWN_CRAFTS } from "../text/orders.js";

const MEMPHIS = 1;
const GRAIN_WHILE_LEARNING = 3;
const NEW_PEOPLE = 60;
const MOST_LEVEL = 2;

// Towns don't start from nothing: the quarry crew at Aswan is skilled, and the builders have some practice.
export function beginTowns() {
  state.towns = { memphis: { craft: null, level: 0, learning: null } };
  state.crews = {
    quarry: { practice: 4, hands: 4, turn: 0 },
    site: { practice: 2, hands: 4, turn: 0 },
  };
  cityCrews();
}

// Once the first season is over, because the first morning has enough in it already.
export function guildsIntroduceThemselves() {
  if (state.reign === 1 && state.turn === 1 && state.towns) {
    queueScene({ kind: "guilds", ...guildsAreShown() });
  }
}

export const memphisTown = () => (state.towns && !state.cities[MEMPHIS].dead ? state.towns.memphis : null);

// 0 when Memphis isn't known for this craft, then 1, and 2 once a second year of children has learned it.
export function townLevel(craft) {
  const town = memphisTown();
  return town && town.craft === craft ? town.level : 0;
}

export const masonsAtHome = () =>
  townLevel("masons") > 0 &&
  (!hasCrews() || crewsOf("site").some((crew) => crew.city === MEMPHIS)) &&
  !(state.away && state.away.levy && state.away.levy.place === "site");

// Good masons waste less, so a building needs less stone while they are at it.
export const stoneNeeded = () => (masonsAtHome() ? 0.65 : 1) * stoneSaved();
export const stoneByBoat = () => 1 + 0.2 * townLevel("boats");
export const deltaFarmers = () => (townLevel("farmers") ? 1.15 + 0.1 * townLevel("farmers") : 1);

// The pharaoh spent a week with the children, so they learn faster.
export function townChildrenVisited(cityIndex) {
  schoolIsVisited(cityIndex);
  const town = memphisTown();
  if (cityIndex === MEMPHIS && town && town.learning) {
    town.learning.left = Math.max(1, town.learning.left - 1);
  }
}

// Runs while the old season is still being settled, before the new one begins.
export function townsPassSeason() {
  const town = memphisTown();
  if (!town) {
    return;
  }
  if (state.season === 2) {
    if (town.learning) {
      state.grain = Math.max(0, state.grain - GRAIN_WHILE_LEARNING);
      note(`Memphis kept back ${GRAIN_WHILE_LEARNING} grain, because so many people there are teaching.`);
    }
    if (townLevel("boats")) {
      const traded = 1 + town.level;
      state.gold += traded;
      note(`The boatmen of Memphis came home from trading with ${traded} gold.`, "good");
    }
  }
  if (state.turn === 2) {
    peopleJoin(20);
    note(OLDER_CHILDREN, "good");
  }
  if (town.learning && --town.learning.left <= 0) {
    const { craft } = town.learning;
    const same = town.craft === craft;
    town.level = same ? Math.min(MOST_LEVEL, town.level + 1) : 1;
    town.craft = craft;
    town.learning = null;
    peopleJoin(NEW_PEOPLE);
    note(TOWN_CRAFTS[craft][same ? "better" : "grown"], "good");
  }
}

// Masons who went to war with the army. `lived` is the part of the army that came home, from 0 to 1.
export function masonsHomeFromWar(place, lived) {
  const town = memphisTown();
  if (place === "site" && townLevel("masons") && lived < 0.85) {
    note(TOWN_CRAFTS.masons.lost, "bad");
    town.level--;
    if (!town.level) {
      town.craft = null;
    }
  }
}

export function townText(cityIndex) {
  const town = cityIndex === MEMPHIS && memphisTown();
  if (!town) {
    return "";
  }
  const known = town.craft
    ? `Known for its ${TOWN_CRAFTS[town.craft].n}${town.level > 1 ? ", the best in Egypt" : ""}. `
    : "";
  const learning = town.learning
    ? `Its children are learning to be ${TOWN_CRAFTS[town.learning.craft].n}.`
    : "";
  return (known + learning).trim();
}
