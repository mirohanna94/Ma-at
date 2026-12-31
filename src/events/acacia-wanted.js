// The furnaces and the boats want the same acacia. When there isn't enough for both, the masters of the two guilds come about it. In a
// war the smiths ask for what is kept for the boats, and once it's quiet again the boatmen ask for it back.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { furnaceBurns } from "../guilds/benefits.js";
import { guildsOf, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { marching } from "../invasion/enemies.js";
import { boatsComeFirst, BURNS, FOR_BOATS, furnacesBurnIt, keepForBoats, woods } from "../rules/acacia.js";
import { queueScene } from "../rules/chronicle.js";
import { crewsOf } from "../rules/city-crews.js";
import { boatsKnown } from "../rules/boats.js";
import { state } from "../rules/state.js";
import { AT_PEACE, AT_WAR, WANTED } from "../text/acacia-wanted.js";

const ASKS_AGAIN = 12; // seasons
const IT_IS_QUIET = 3; // seasons after the enemy has gone

const atWork = (trade) => guildsOf(trade).find((guild) => isWholeGuild(guild) && strengthOf(guild) > 0);
const fires = () => ["refine", "smithy", "crafts"].flatMap(crewsOf).length;

export function acaciaIsWantedTwice() {
  if (!state.woods || !boatsKnown() || !furnacesBurnIt() || (state.away && state.away.king)) {
    return;
  }
  const [smiths, boatmen] = [atWork("smiths"), atWork("boatmen")];
  const store = woods();
  const logs = state.acacia || 0;
  if (marching()) {
    store.warAt = state.turn;
    if (smiths && crewsOf("smithy").length && boatsComeFirst() && logs >= FOR_BOATS && !store.warAsked) {
      store.warAsked = 1;
      queueScene(smithsWantItAll(masterOf(smiths)));
    }
    return;
  }
  delete store.warAsked;
  if (!boatmen) {
    return;
  }
  if (store.lent) {
    if (state.turn - store.warAt >= IT_IS_QUIET) {
      delete store.lent;
      queueScene(boatmenWantItBack(masterOf(boatmen)));
    }
    return;
  }
  const enoughForBoth = logs >= FOR_BOATS + fires() * furnaceBurns(BURNS);
  const asked = store.wanted !== undefined && state.turn - store.wanted < ASKS_AGAIN;
  if (smiths && fires() && logs >= 1 && !enoughForBoth && !boatsComeFirst() && !asked) {
    store.wanted = state.turn;
    queueScene(whoseLogs(masterOf(boatmen), masterOf(smiths), logs));
  }
}

export function whoseLogs(boatman, smith, logs) {
  const answers = () => [
    {
      t: WANTED.boats,
      f: () => {
        keepForBoats(true);
        return says(boatman, "pleased", WANTED.boatsAnswer);
      },
    },
    {
      t: WANTED.furnaces,
      f: () => {
        keepForBoats(false);
        return says(boatman, "hurt", WANTED.furnacesAnswer);
      },
    },
  ];
  return says(boatman, "calm", fill(WANTED.open, { logs: Math.round(logs * 10) }), [
    { t: WANTED.smith, f: () => says(smith, "calm", WANTED.smithSays, answers()) },
    ...answers(),
  ]);
}

const smithsWantItAll = (smith) =>
  says(smith, "afraid", AT_WAR.open, [
    {
      t: AT_WAR.burn,
      f: () => {
        keepForBoats(false);
        woods().lent = 1;
        return says(smith, "pleased", AT_WAR.burnAnswer);
      },
    },
    { t: AT_WAR.keep, f: () => says(smith, "hurt", AT_WAR.keepAnswer) },
  ]);

const boatmenWantItBack = (boatman) =>
  says(boatman, "calm", AT_PEACE.open, [
    {
      t: AT_PEACE.yes,
      f: () => {
        keepForBoats(true);
        return says(boatman, "pleased", AT_PEACE.yesAnswer);
      },
    },
    {
      t: AT_PEACE.no,
      f: () => {
        woods().wanted = state.turn;
        return says(boatman, "calm", AT_PEACE.noAnswer);
      },
    },
  ]);
