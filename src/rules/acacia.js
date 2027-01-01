// Acacia: the woods that grow wild at the edge of the desert, the crews who cut and plant them, and the furnaces that burn
// the wood. The pharaoh decides how the woods are treated, and can change that on the workers' wall. The amounts are in tens
// of logs, and one tree on the map gives one of them. What happens as a season ends is in acacia-season.js.
import { CITY_SPOTS } from "../map/geography.js";
import {
  AT_THE_START,
  BANK_TREES,
  cityNear,
  GROVE_TREES,
  VALLEY_IDS,
  VALLEY_TREES,
  WILD_TREES,
  WOOD_CITIES,
  WOODS,
} from "../map/wood-spots.js";
import { woodRoad } from "../map/far-woods.js";
import { isUnderCanal } from "../canals/woods-in-the-way.js";
import { furnaceBurns } from "../guilds/benefits.js";
import { townSaws } from "../growing-towns/store.js";
import { roadIsWorth } from "../roads/roads.js";
import { FULL_CREW } from "./city-crews.js";
import { loadsOnTheRiver } from "./metals.js";
import { state } from "./state.js";
import { shopShare, shopSkill } from "./workshops.js";

export const GROWN = 18; // seasons until a young tree is worth cutting
const CUT = 2; // trees that a full crew takes down in a season
const A_FEW = 1; // if they only take what the wood can spare
export const FROM_EACH = 2; // acacia that a guild gets from one tree. Anybody else wastes more of it
const PLANTED = { other: 4, good: 5, taught: 5, best: 6 }; // young trees that a full crew puts in, if it does nothing else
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
    .map((age, i) => (age <= 0 && !isUnderCanal(city, i) ? i : -1))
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
    if (trees[i] <= 0 && !isUnderCanal(city, i)) {
      trees[i] = 1;
      left--;
    }
  }
  return most - left;
}

// The old wood outside a crew's own city, or the nearest one if there's none there.
export const oldWoodOf = (crew) =>
  [...WOOD_CITIES].sort(
    (one, other) =>
      Math.abs(CITY_SPOTS[one].x - CITY_SPOTS[crew.city].x) -
      Math.abs(CITY_SPOTS[other].x - CITY_SPOTS[crew.city].x),
  )[0];
const byDistance = (crew, valleys) => {
  const far = (id) => Math.abs(WOODS[id][0].x - CITY_SPOTS[crew.city].x);
  return [...valleys].sort((one, other) => far(one) - far(other));
};

// ---- New woods. A crew plants one in a dry valley, where nothing grew before, and it can be cut once it's grown ----

const NEW_TREES = { guild: 1, others: 2 }; // a full crew, in a season. The guild does it beside its other work
const ourValleys = () =>
  Object.keys(state.woods?.valleys || {}).filter((id) => state.woods.valleys[id].planted);
export const newWoodsWanted = () => !!state.woods?.grow;
export function growNewWoods(yes) {
  woods().grow = yes ? 1 : 0;
}
export const treesInNewWood = (id) => treesAt(id).filter((age) => age > 0).length;

// The one that has been begun and isn't full, or else the nearest valley where nothing grows. There are only so many.
const newWoodFor = (crew) =>
  ourValleys().find((id) => treesAt(id).includes(NOTHING)) ??
  byDistance(
    crew,
    VALLEY_IDS.filter((id) => !state.woods?.valleys[id]),
  )[0];

// What a crew puts into a new wood this season: where, and which places there. The guild always does it.
function newWoodWork(crew) {
  const guild = shopSkill(crew, "wood") === "best";
  const id = guild || newWoodsWanted() ? newWoodFor(crew) : undefined;
  if (!id) {
    return null;
  }
  const count = Math.max(1, Math.round((NEW_TREES[guild ? "guild" : "others"] * crew.men) / FULL_CREW));
  const trees = state.woods?.valleys[id] ? treesAt(id) : Array(VALLEY_TREES).fill(NOTHING);
  const places = trees.flatMap((age, i) => (age === NOTHING ? [i] : [])).slice(0, count);
  return { id, places, costsTime: !guild };
}
export function plantNewWood({ id, places }) {
  const store = woods();
  const begun = !store.valleys[id];
  if (begun) {
    store.valleys[id] = { since: state.turn, planted: 1 };
    store.trees[id] = Array(VALLEY_TREES).fill(NOTHING);
  }
  plantAt(id, places);
  return { begun, full: !store.trees[id].includes(NOTHING) };
}

// ---- Woods far out in a valley. It takes as long to carry the wood home as it does to cut it, until there's a road ----

const USED = 0.5; // clear of sand
/** A crew and the people who live there never take the last ones, so that the wood goes on. */
export const LEFT_STANDING = 4;
export const roadReaches = (wood) => roadIsWorth(woodRoad(wood)) >= USED;
export const canSpare = (wood) => Math.max(0, grownAt(wood) - LEFT_STANDING);

// Where a crew cuts: the nearest far wood with a road to it, as long as it can spare a tree. Then the old wood, and then a new one
// if nothing in the old one is big enough.
export function woodOf(crew) {
  const old = oldWoodOf(crew);
  if (howWoodsAreCut() === "plant") {
    return old;
  }
  const reached = byDistance(crew, Object.keys(state.woods?.valleys || {}).filter(roadReaches)).find(
    canSpare,
  );
  if (reached || grownAt(old)) {
    return reached ?? old;
  }
  return byDistance(crew, ourValleys()).find((id) => grownAt(id)) ?? old;
}
// The city whose name people use for a wood.
export const cityOfWood = (wood) => cityNear(wood);

// Half of a crew's work, with whole trees: one more in every other season if it doesn't come out even.
const halfOf = (number, turn) => Math.floor(number / 2 + (turn % 2 ? 0.5 : 0));

// What a crew will take down and put in this season. When only a few are cut, each is replaced. Ordinary people who are also
// growing a new wood have half of their time left for this.
export function woodWork(crew, turn = state.turn) {
  const newWood = newWoodWork(crew);
  const timeFor = (number) => (newWood?.costsTime ? halfOf(number, turn) : number);
  const how = howWoodsAreCut();
  const wood = woodOf(crew);
  const share = crew.men / FULL_CREW;
  const skill = shopSkill(crew, "wood");
  const few = Math.max(1, Math.round(A_FEW * share));
  const most = how === "all" ? Math.round(CUT * share) : how === "few" ? few : 0;
  const isFar = typeof wood === "string";
  const cutInTime = (number) => (isFar && !roadReaches(wood) ? halfOf(number, turn) : number);
  const cut = cutInTime(timeFor(Math.min(most, roadReaches(wood) ? canSpare(wood) : grownAt(wood))));
  const planted = Math.min(
    how === "all" ? 0 : how === "few" ? cut + 1 : timeFor(Math.round(PLANTED[skill] * share)),
    placesToPlant(wood).length + (how === "few" ? cut : 0),
  );
  return {
    wood,
    cut,
    logs: Math.round(cut * FROM_EACH * shopShare(crew, "wood") * townSaws(wood) * 10) / 10,
    planted,
    newWood,
  };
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
// Logs that the furnaces may not touch, because a boat could need them.
export const FOR_BOATS = 2;
export const boatsComeFirst = () => !!state.woods?.keep;
export function keepForBoats(yes) {
  woods().keep = yes ? 1 : 0;
}
// How many crews there is enough wood for.
export const furnacesFed = () =>
  furnacesBurnIt()
    ? Math.max(
        0,
        Math.floor(((state.acacia || 0) - (boatsComeFirst() ? FOR_BOATS : 0)) / furnaceBurns(BURNS)),
      )
    : 0;
export function burnForOneCrew() {
  state.acacia = Math.round((state.acacia - furnaceBurns(BURNS)) * 10) / 10;
}
