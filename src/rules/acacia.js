// Acacia: the woods that grow wild at the edge of the desert, the crews who cut and plant them, and the furnaces that burn
// the wood. The pharaoh decides how the woods are treated, and can change that on the workers' wall. The amounts are in tens
// of logs, and one tree on the map gives one of them. What happens as a season ends is in acacia-season.js.
import { CITY_SPOTS } from "../map/geography.js";
import { TREES, WOOD_CITIES } from "../map/wood-spots.js";
import { FULL_CREW } from "./city-crews.js";
import { loadsOnTheRiver } from "./metals.js";
import { state } from "./state.js";
import { shopSkill } from "./workshops.js";

export const GROWN = 18; // seasons until a young tree is worth cutting
const CUT = { other: 2, good: 3, best: 4 }; // trees that a full crew takes down in a season
const PLANTED = 4; // young trees that a full crew puts in, if it does nothing else
export const HOW = ["all", "few", "plant"];

// Somebody has always cut a little, so there is a stump here and there.
const wild = () => Array.from({ length: TREES }, (_, i) => (i % 4 === 1 ? 0 : GROWN));

// Missing in games saved before anybody cut acacia. Then the woods are as they were.
export function woods() {
  return (state.woods ??= {
    how: "all",
    trees: Object.fromEntries(WOOD_CITIES.map((city) => [city, wild()])),
    seeds: {},
  });
}
const untouched = wild();
// How old each tree of a wood is in seasons, in the order of src/map/wood-spots.js. 0 is a stump.
export const treesAt = (city) => state.woods?.trees[city] ?? untouched;
export const howWoodsAreCut = () => state.woods?.how ?? "all";
export function cutTheWoods(how) {
  woods().how = how;
}

export const grownAt = (city) => treesAt(city).filter((age) => age >= GROWN).length;
export const youngAt = (city) => treesAt(city).filter((age) => age > 0 && age < GROWN).length;
export const stumpsAt = (city) => treesAt(city).filter((age) => !age).length;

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
  const most = how === "all" ? Math.round(CUT[shopSkill(crew, "wood")] * share) : how === "few" ? 1 : 0;
  const cut = Math.min(most, grownAt(wood));
  const planted = Math.min(
    how === "all" ? 0 : how === "few" ? cut + 1 : Math.round(PLANTED * share),
    stumpsAt(wood) + cut,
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
export const furnacesFed = () => (furnacesBurnIt() ? Math.floor((state.acacia || 0) / BURNS) : 0);
export function burnForOneCrew() {
  state.acacia = Math.round((state.acacia - BURNS) * 10) / 10;
}
