// What happens to the acacia woods as each season ends: trees are cut and planted, the young ones grow, a wild wood seeds
// itself a little, and now and then somebody comes to talk about it.
import { FAR_WOOD_IDS, woodRoad } from "../map/far-woods.js";
import { cityNear, VALLEY_TREES, WOOD_CITIES, WOODS } from "../map/wood-spots.js";
import {
  cityOfWood,
  cutAt,
  cutTheWoods,
  floodPlantsBanks,
  furnacesBurnIt,
  groveAt,
  groveGrown,
  groveIsKnown,
  GROWN,
  howWoodsAreCut,
  placesToPlant,
  plantAt,
  treesAt,
  treesToCut,
  wildGrown,
  oldWoodOf,
  plantNewWood,
  woods,
  woodWork,
  youngAt,
} from "./acacia.js";
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsOf } from "./city-crews.js";
import { sendLoad, TO_THE_PALACE } from "./metals.js";
import { pick, random } from "./random.js";
import { roadOf } from "../roads/roads.js";
import { isUnderCanal } from "../canals/woods-in-the-way.js";
import { state } from "./state.js";
import { practise } from "./workshops.js";
import {
  firstLogs,
  furnaceMaster,
  goatsInTheGrove,
  lastTrees,
  plantedBefore,
  treeOfOfferings,
  treesInValley,
} from "../events/acacia.js";
import { ACACIA_NOTES } from "../text/acacia.js";

const SEEDS = 0.025; // young trees that each grown one leaves in a season, where there's room
const FEW_LEFT = 6;
const COMES = 0.4; // how likely somebody is to come in a season when they have a reason to
const QUIET = 4; // seasons after that before anybody else does

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// Seeds don't go far, so a wood spreads from its own edge.
function nearestToGrownTree(city, places) {
  const spots = WOODS[city];
  const grown = spots.filter((spot, i) => treesAt(city)[i] >= GROWN);
  const far = (place) =>
    Math.min(...grown.map(({ x, z }) => Math.hypot(x - spots[place].x, z - spots[place].z)));
  return places.reduce((best, place) => (far(place) < far(best) ? place : best));
}

// A wood that is left alone spreads a little every year until its ground is full. One without grown trees has no seeds.
function grow(store) {
  for (const city of [...WOOD_CITIES, ...Object.keys(store.valleys)]) {
    const trees = store.trees[city];
    trees.forEach((age, i) => (trees[i] = age > 0 ? Math.min(GROWN, age + 1) : age));
    const room = placesToPlant(city, "few");
    const seeds = (store.seeds[city] || 0) + (room.length ? wildGrown(city) * SEEDS : 0);
    if (seeds >= 1) {
      plantAt(city, [nearestToGrownTree(city, room)]);
    }
    store.seeds[city] = Math.round((seeds % 1) * 100) / 100;
  }
}

const BANKS_GAIN = { over: 5, good: 2 };
const NEW_VALLEY = 0.07; // how likely trees are to come up somewhere new in a season
const FIRST_IN_VALLEY = 10;
const WORTH_CUTTING = 5;
const ASK_AGAIN = 18; // seasons

// Puts what has changed among the things that the view goes to at the end of a season.
const showOnMap = (t, at, w) => {
  if (state.land?.news) {
    state.land.news = [...state.land.news, { t, at, w, bad: 0 }].sort((one, other) => other.w - one.w);
  }
};

// Called as the new year begins, when the river has just been up.
function floodBringsTrees() {
  const most = BANKS_GAIN[state.flood];
  if (state.season !== 0 || !most) {
    return;
  }
  const came = WOOD_CITIES.filter((city) => floodPlantsBanks(city, most));
  if (came.length) {
    note(ACACIA_NOTES.banks, "good");
    showOnMap(ACACIA_NOTES.banksShort, ["banks", came[state.year % came.length]], BANKS_NEWS);
  }
}
const BANKS_NEWS = 6;
const VALLEY_NEWS = 30;

// Now and then, whatever the river does, trees come up in a dry valley where nobody was looking.
function treesComeUp(store) {
  const free = FAR_WOOD_IDS.filter((id) => !store.valleys[id]);
  if (!free.length || random() >= NEW_VALLEY) {
    return;
  }
  const next = pick(free);
  store.valleys[next] = { since: state.turn };
  store.trees[next] = Array.from({ length: VALLEY_TREES }, (_, i) =>
    i < FIRST_IN_VALLEY && !isUnderCanal(next, i) ? 4 + (i % 3) : -1,
  );
  const facts = { city: cityName({ city: cityNear(next) }) };
  note(fill(ACACIA_NOTES.valley, facts), "good");
  showOnMap(ACACIA_NOTES.valleyShort, ["wood", next], VALLEY_NEWS);
}

// Somebody asks about a valley once its trees are big, and again years later if there is something left to decide.
const valleyToAskAbout = (store) =>
  Object.keys(store.valleys).find((id) => {
    const { asked, reign, planted } = store.valleys[id];
    const waited = asked === undefined || reign !== state.reign || state.turn - asked >= ASK_AGAIN;
    return !planted && !roadOf(woodRoad(id)) && waited && wildGrown(id) >= WORTH_CUTTING;
  });

function newWoodGrows(newWood, crew) {
  const { begun, full } = plantNewWood(newWood);
  const facts = { city: cityName(crew), near: cityName({ city: cityOfWood(newWood.id) }) };
  if (begun) {
    note(fill(ACACIA_NOTES.newWood, facts), "good");
    showOnMap(ACACIA_NOTES.newWoodShort, ["wood", newWood.id], VALLEY_NEWS);
  } else if (full) {
    note(fill(ACACIA_NOTES.newWoodFull, facts), "good");
  }
}

function cutAndPlant() {
  for (const crew of crewsOf("wood")) {
    const { wood, cut, logs, planted, newWood } = woodWork(crew, state.turn - 1); // the season that has just ended
    cutAt(wood, treesToCut(wood).slice(0, cut));
    plantAt(wood, placesToPlant(wood).slice(0, planted));
    const near = cityOfWood(wood);
    const facts = { city: cityName(crew), wood: cityName({ city: near }), cut: logs, planted: planted * 10 };
    if (cut) {
      sendLoad("acacia", logs, TO_THE_PALACE, near);
      note(fill(ACACIA_NOTES.cut, facts), "good");
    }
    if (planted) {
      note(fill(ACACIA_NOTES.planted, facts), "good");
    }
    if (newWood) {
      newWoodGrows(newWood, crew);
    }
    if (!cut && !planted && !newWood) {
      const full = howWoodsAreCut() === "plant";
      note(fill(ACACIA_NOTES[full ? "full" : "nothing"], facts), full ? "" : "bad");
      continue;
    }
    const better = practise(crew, "wood");
    if (better) {
      note(fill(ACACIA_NOTES[better], facts), "good");
    }
  }
}

const metalIsWorked = () => ["refine", "smithy", "crafts"].flatMap(crewsOf);

function somebodyComes(store) {
  const [crew] = crewsOf("wood");
  if (store.came && !store.asked && crew) {
    store.asked = 1;
    store.quiet = state.turn + 1;
    queueScene(firstLogs(oldWoodOf(crew), cutTheWoods));
    return;
  }
  if (state.turn < (store.quiet || 0) || random() >= COMES) {
    return;
  }
  const wood = crew && oldWoodOf(crew);
  const [smith] = metalIsWorked();
  const all = howWoodsAreCut() === "all";
  const inherited = WOOD_CITIES.find((city) => groveAt(city) && !groveIsKnown(city) && groveGrown(city) >= 4);
  const valley = valleyToAskAbout(store);
  const nibbled = WOOD_CITIES.find((city) => groveIsKnown(city) && youngAt(city) >= 3);
  let scene = null;
  if (inherited !== undefined) {
    scene = plantedBefore(inherited);
  } else if (valley) {
    scene = treesInValley(valley);
  } else if (crew && all && wildGrown(wood) <= FEW_LEFT && wildGrown(wood) && !store.last) {
    store.last = 1;
    scene = lastTrees(wood);
  } else if ((state.acacia || 0) >= 2 && smith && !furnacesBurnIt() && !store.furnace) {
    store.furnace = 1;
    scene = furnaceMaster(smith.city);
  } else if (nibbled !== undefined && !store.goats) {
    store.goats = 1;
    scene = goatsInTheGrove(nibbled);
  } else if (crew && howWoodsAreCut() !== "plant" && wildGrown(wood) && !store.holy) {
    store.holy = 1;
    scene = treeOfOfferings(wood);
  }
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}

// As a season ends, after the furnaces have burned what they need.
export function acaciaPassesSeason() {
  const store = woods();
  grow(store);
  floodBringsTrees();
  treesComeUp(store);
  cutAndPlant();
  if (!(state.away && state.away.king)) {
    somebodyComes(store);
  }
}
