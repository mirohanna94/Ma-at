// Acacia: the woods that grow wild at the edge of the desert, the crews who cut and plant them, and the furnaces that burn
// the wood. The pharaoh decides how the woods are treated, and can change that on the workers' wall. The amounts are in tens
// of logs, and one tree on the map gives one of them. What happens as a season ends is in acacia-season.js.
import { CITY_SPOTS } from "../map/geography.js";
import { AT_THE_START, BANK_TREES, GROVE_TREES, WILD_TREES, WOOD_CITIES } from "../map/wood-spots.js";
import { furnaceBurns } from "../guilds/benefits.js";
import { FULL_CREW } from "./city-crews.js";
import { loadsOnTheRiver } from "./metals.js";
import { state } from "./state.js";
import { shopSkill } from "./workshops.js";

export const GROWN = 18; // seasons until a young tree is worth cutting
const CUT = { other: 2, good: 3, best: 4 }; // trees that a full crew takes down in a season
const A_FEW = { other: 1, good: 1, best: 2 }; // if they only take what the wood can spare
const PLANTED = { other: 4, good: 5, best: 6 }; // young trees that a full crew puts in, if it does nothing else
export const HOW = ["all", "few", "plant"];

const NOTHING = -1; // bare ground, where no tree has stood yet

// Somebody has always cut a little, so there is a stump here and there, and nobody has planted a grove.
const untouchedWood = () => [
  ...Array.from({ length: AT_THE_START }, (_, i) => (i % 4 === 1 ? 0 : GROWN)),
  ...Array(WILD_TREES - AT_THE_START).fill(NOTHING),
  ...Array(GROVE_TREES + BANK_TREES).fill(NOTHING),
];

// Missing in games saved before anybody cut acacia. Then the woods are as they were.
export function woods() {
  return (state.woods ??= {
    how: "all",
    trees: Object.fromEntries(WOOD_CITIES.map((city) => [city, untouchedWood()])),
    seeds: {},
    groves: {},
    valleys: {},
  });
}
const untouched = untouchedWood();
// How old each tree is in seasons, in the order of src/map/wood-spots.js: the wild ones, those in the grove, and those on the river banks. 0 is a
// stump, and below 0 there is nothing yet.
export const treesAt = (city) => state.woods?.trees[city] ?? (WOOD_CITIES.includes(city) ? untouched : []);
export const howWoodsAreCut = () => state.woods?.how ?? "all";
export function cutTheWoods(how) {
  woods().how = how;
}

// Who had a grove planted, and in which reign. One from an earlier reign is only known about once somebody has told of it.
export const groveAt = (city) => state.woods?.groves[city];
export const groveIsKnown = (city) => {
  const grove = groveAt(city);
  return !!grove && (grove.reign === state.reign || !!grove.told);
};

const isWild = (i) => i < WILD_TREES;
const isGrove = (i) => i >= WILD_TREES && i < WILD_TREES + GROVE_TREES;
export const wildGrown = (city) => treesAt(city).filter((age, i) => isWild(i) && age >= GROWN).length;
export const wildStanding = (city) => treesAt(city).filter((age, i) => isWild(i) && age > 0).length;
export const groveGrown = (city) => treesAt(city).filter((age, i) => isGrove(i) && age >= GROWN).length;
export const youngAt = (city) => treesAt(city).filter((age) => age > 0 && age < GROWN).length;

// Where a crew cuts next. The wild trees go first, and a grove that nobody has told the pharaoh about is left alone.
export const treesToCut = (city) =>
  treesAt(city)
    .map((age, i) => (age >= GROWN && (!isGrove(i) || groveIsKnown(city)) ? i : -1))
    .filter((i) => i >= 0)
    .sort((one, other) => isGrove(one) - isGrove(other));
export const grownAt = (city) => treesToCut(city).length;

// Where a crew plants next: in place of what it cut, or in the rows of a grove, if it does nothing else. A grove that
// somebody planted long ago is left as it is until the pharaoh has heard about it.
export function placesToPlant(city, how = howWoodsAreCut()) {
  const empty = treesAt(city)
    .map((age, i) => (age <= 0 ? i : -1))
    .filter((i) => i >= 0);
  const wild = empty.filter(isWild);
  const grovesAreOpen = how === "plant" && (!groveAt(city) || groveIsKnown(city));
  return grovesAreOpen ? [...empty.filter(isGrove), ...wild] : wild;
}

export function plantAt(city, places) {
  for (const place of places) {
    woods().trees[city][place] = 1;
  }
  if (places.some(isGrove) && !groveIsKnown(city)) {
    woods().groves[city] = { by: state.king.n, f: state.king.f ? 1 : 0, reign: state.reign };
  }
}
export function cutAt(city, places) {
  for (const place of places) {
    woods().trees[city][place] = 0;
  }
}

// A big flood leaves wet ground and seeds along the edge of the fields.
export function floodPlantsBanks(city, most) {
  const trees = woods().trees[city];
  const first = WILD_TREES + GROVE_TREES;
  let left = most;
  for (let i = first; i < first + BANK_TREES && left; i++) {
    if (trees[i] <= 0) {
      trees[i] = 1;
      left--;
    }
  }
  return most - left;
}

// A crew cuts outside its own city, or walks to the nearest wood if there's none there.
export const woodOf = (crew) =>
  [...WOOD_CITIES].sort(
    (one, other) =>
      Math.abs(CITY_SPOTS[one].x - CITY_SPOTS[crew.city].x) -
      Math.abs(CITY_SPOTS[other].x - CITY_SPOTS[crew.city].x),
  )[0];

// What a crew will take down and put in this season. When only a few are cut, each is replaced.
export function woodWork(crew) {
  const how = howWoodsAreCut();
  const wood = woodOf(crew);
  const share = crew.men / FULL_CREW;
  const skill = shopSkill(crew, "wood");
  const few = Math.max(1, Math.round(A_FEW[skill] * share));
  const most = how === "all" ? Math.round(CUT[skill] * share) : how === "few" ? few : 0;
  const cut = Math.min(most, grownAt(wood));
  const planted = Math.min(
    how === "all" ? 0 : how === "few" ? cut + 1 : Math.round(PLANTED[skill] * share),
    placesToPlant(wood).length + (how === "few" ? cut : 0),
  );
  return { wood, cut, planted };
}

export const acaciaOnTheWay = () => loadsOnTheRiver().filter((load) => load.metal === "acacia");

// Logs have come to the palace. Called from metals.js.
export function acaciaArrives({ n }) {
  state.acacia = Math.round(((state.acacia || 0) + n) * 10) / 10;
  woods().came = 1;
}

// ---- The furnaces ----

export const BURNS = 2; // acacia for each crew that works metal in a season
export const HOTTER = 1.15; // times as much comes out of a furnace that has it

export const furnacesBurnIt = () => !!state.woods?.burn;
export function feedTheFurnaces(yes) {
  woods().burn = yes ? 1 : 0;
}
// How many crews there is enough wood for.
export const furnacesFed = () =>
  furnacesBurnIt() ? Math.floor((state.acacia || 0) / furnaceBurns(BURNS)) : 0;
export function burnForOneCrew() {
  state.acacia = Math.round((state.acacia - furnaceBurns(BURNS)) * 10) / 10;
}
