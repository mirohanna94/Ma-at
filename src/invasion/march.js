// Enemies who march on Egypt: rarely, and never without a warning. This file says when things happen. enemies.js says who
// marches and why, warning.js, talks.js, gate.js, battle.js and lost-city.js hold the scenes, and the words are beside them.
import { armyKeepsPeace } from "../army/army-season.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { stillServes } from "../rules/upkeep.js";
import "./afterwards.js";
import { crewsAt } from "../rules/city-crews.js";
import { enemyArrives } from "./battle.js";
import { heldCity, march, marching, setOut } from "./enemies.js";
import { senuHasLooked, somebodySawASupper } from "./gate.js";
import { lostCityPassesSeason } from "./lost-city.js";
import { marchWaits } from "./scene.js";
import { brotherTakesOver, chiefArrives, somethingIsWrong } from "./talks.js";
import { meetOnTheRoad } from "../roads/enemies-on-the-road.js";
import { comeByMineRoad, roadTemptsThem } from "../mines/enemies-by-mine-road.js";
import { townsAreInTheWay } from "../growing-towns/season.js";
import { ridersKeepPeace } from "../horses/horses.js";
import { childAsks, leaderFindsOut, warnPharaoh } from "./warning.js";

const QUIET_START = 8; // seasons at the start of a game
const PEACE = 12; // seasons after the last one
const CHANCE = 0.06; // a season, after that

// How likely it is that somebody sets out this season.
export function chanceOfMarch() {
  if (
    state.turn < QUIET_START ||
    state.turn - (state.lastMarch ?? -PEACE) < PEACE ||
    state.away ||
    state.sick
  ) {
    return 0;
  }
  const since = (turn) => state.turn - (turn ?? -Infinity);
  const forts = state.built.filter((building) => building.type === "fort" && stillServes(building)).length;
  return Math.max(
    0.01,
    CHANCE -
      (crewsAt("border") ? 0.03 : 0) +
      (state.grudge && since(state.grudge.turn) >= 3 ? 0.05 : 0) +
      (since(state.easyMark) < 24 ? 0.03 : 0) -
      Math.min(0.02, forts * 0.01) +
      roadTemptsThem() -
      armyKeepsPeace() -
      ridersKeepPeace(),
  );
}

// Once a season, after everything else.
export function invasionPassesSeason() {
  if (heldCity() >= 0) {
    lostCityPassesSeason();
  } else if (marching()) {
    if (state.turn >= march().at) {
      enemyArrives();
    }
  } else if (random() < chanceOfMarch() && setOut()) {
    if (meetOnTheRoad()) {
      return;
    }
    comeByMineRoad();
    townsAreInTheWay();
    march().rumour = random() < (march().inside ? 0.85 : 0.35) ? 1 : 0;
    march().child = random() < 0.6 ? 1 : 0;
    warnPharaoh();
  }
}

// Once a month, while they are on the way. Returns whether somebody has spoken.
export function invasionPassesMonth() {
  if (!marching() || march().siege || state.turn >= march().at || marchWaits()) {
    return false;
  }
  const { envoy, look, brother, hidden, quiet, warnedAgain, rumour, child } = march();
  if (envoy === 1) {
    chiefArrives();
  } else if (brother) {
    brotherTakesOver();
  } else if (look) {
    senuHasLooked();
  } else if (hidden && hidden !== 2) {
    march().hidden = 2; // the leader only asks once
    leaderFindsOut();
  } else if (quiet) {
    if (warnedAgain) {
      return false;
    }
    somethingIsWrong();
  } else if (rumour && !hidden) {
    somebodySawASupper();
  } else if (child) {
    march().child = 0;
    return childAsks();
  } else {
    return false;
  }
  return true;
}

// The years between two reigns: whoever was on the way has given up. A city that was lost stays lost.
export function marchForgotten() {
  if (marching()) {
    march().over = "gone";
    state.lastMarch = state.turn;
  }
}
