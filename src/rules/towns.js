// Towns that learn. Once every two years the pharaoh chooses what Memphis's children learn, and the town becomes known
// for it. Only Memphis so far. Nothing here does anything in a game that didn't start with beginTowns().
import { stoneSaved } from "../guilds/benefits.js";
import { cityCrews, crewsOf, hasCrews } from "./city-crews.js";
import { note, queueScene } from "./chronicle.js";
import { peopleJoin } from "./deaths.js";
import { state } from "./state.js";
import { CHILDREN_QUESTION, OLDER_CHILDREN, TOWN_CRAFTS } from "../text/orders.js";

const MEMPHIS = 1;
const SEASONS_TO_LEARN = 6;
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
  askWhatToLearn();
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
  const town = memphisTown();
  if (cityIndex === MEMPHIS && town && town.learning) {
    town.learning.left = Math.max(1, town.learning.left - 1);
  }
}

export function askWhatToLearn() {
  const town = memphisTown();
  const known = town.craft && TOWN_CRAFTS[town.craft].n;
  const crafts = Object.keys(TOWN_CRAFTS);
  queueScene({
    kind: "learn",
    who: "vizier",
    mood: "calm",
    text: known ? CHILDREN_QUESTION.again.replace("{craft}", known) : CHILDREN_QUESTION.first,
    asks: [{ t: CHILDREN_QUESTION.cost, mood: "calm", text: CHILDREN_QUESTION.costAnswer }],
    opts: crafts.map((craft) => ({
      t: TOWN_CRAFTS[craft].learn,
      sub: craft === town.craft ? "They’ll be better than their parents" : TOWN_CRAFTS[craft].learnSub,
      f: () => {
        town.learning = { craft, left: SEASONS_TO_LEARN };
        note(TOWN_CRAFTS[craft].learning);
        return { mood: "pleased", text: CHILDREN_QUESTION.chosen };
      },
    })),
  });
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

// At the start of a flood nobody can farm, so that is when children start to learn.
export function childrenReadyToLearn() {
  const town = memphisTown();
  if (town && state.season === 0 && !town.learning && !state.q.some((scene) => scene.kind === "learn")) {
    askWhatToLearn();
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
