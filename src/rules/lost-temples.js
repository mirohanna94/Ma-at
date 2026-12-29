// A temple that has been destroyed, by an enemy or by the sand: building a greater one on the same ground, and the small stone
// that says what stood there. state.lostStones keeps the stones, explained in docs/STATE.md. They stay for good, and a greater
// temple goes up behind the one that was put up for the temple before it.
import { costOf, SITE_BY_ID } from "../map/sites.js";
import { CITIES } from "../text/cities.js";
import { GREATER_TEMPLE, LOSS_STONE } from "../text/lost-temple.js";
import { nameOfMonument } from "../text/upkeep.js";
import { note } from "./chronicle.js";
import { state } from "./state.js";
import { howWorn, isNearCity } from "./upkeep.js";

export const STONE_COSTS = 1;
export const OLD_BLOCKS = 5; // stone that is saved if the old blocks go inside the new walls

export const templeAtSite = (at) => state.built.find((one) => one.type === "temple" && one.at === at);

export const isDestroyed = (building) => building?.type === "temple" && howWorn(building) === 3;

// Nobody builds or carves beside an enemy's camp.
export const canBeReached = (building) =>
  !state.cities.some((city, index) => city.held && isNearCity(building, index));

export const greaterCost = (building, stones) =>
  costOf({ ...building, great: 1 }) - (stones === "inside" ? OLD_BLOCKS : 0);

// `stones` is what becomes of the old carved blocks: "inside" the new walls, or in the "front" for everybody to read.
export function buildGreater(building, stones) {
  if (state.site || !state.built.includes(building)) {
    return false;
  }
  note(GREATER_TEMPLE.begun.replace("{temple}", nameOfMonument(building)), "good");
  state.built.splice(state.built.indexOf(building), 1);
  state.site = {
    type: "temple",
    at: building.at,
    p: 0,
    c: greaterCost(building, stones),
    great: 1,
    stones,
    keeper: building.keeper,
    before: { king: building.king, r: building.r, torn: building.torn ? 1 : 0 },
  };
  return true;
}

// What a finished building keeps of all that.
export const greaterFacts = ({ great, stones, keeper }) =>
  great ? { great, stones, ...(keeper ? { keeper } : {}) } : {};

// Saves made before there were any have none.
export const lostStones = () => state.lostStones ?? [];
export const stoneAt = (at) => lostStones().find((stone) => stone.at === at);
export const hasItsStone = ({ at, king, r }) =>
  lostStones().some((stone) => stone.at === at && stone.king === king && stone.r === r);

export function putUpLossStone(building, says) {
  const { at, king, r, foe } = building;
  state.stone = Math.round((state.stone - STONE_COSTS) * 10) / 10;
  state.lostStones = [
    ...lostStones().filter((stone) => stone.at !== at),
    { at, king, r, ...(foe ? { foe } : {}), says, by: state.king.n, reign: state.reign, turn: state.turn },
  ];
  note(LOSS_STONE.up.replace("{temple}", nameOfMonument(building)));
}

// `named` and `also` are what was cut on it later.
export function wordsOnStone({ says, king, foe, named, also }) {
  const { names, later } = LOSS_STONE;
  const words = says === "names" && named ? names[named] : LOSS_STONE.says[says];
  return [words, also && later[says]]
    .filter(Boolean)
    .join(" ")
    .replace("{king}", king)
    .replace("{foe}", foe ?? "an enemy");
}

const siteX = ({ at }) => SITE_BY_ID[at].x;
export function nearestCity(building) {
  const near = state.cities.map((_, index) => index).filter((index) => !state.cities[index].dead);
  const far = (index) => Math.abs(CITIES[index].x - siteX(building));
  return near.sort((one, other) => far(one) - far(other))[0];
}
