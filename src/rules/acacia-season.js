// What happens to the acacia woods as each season ends: trees are cut and planted, the young ones grow, a wild wood seeds
// itself a little, and now and then somebody comes to talk about it.
import { TREES, WOOD_CITIES } from "../map/wood-spots.js";
import {
  cutTheWoods,
  furnacesBurnIt,
  grownAt,
  GROWN,
  howWoodsAreCut,
  stumpsAt,
  woodOf,
  woods,
  woodWork,
  youngAt,
} from "./acacia.js";
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsOf } from "./city-crews.js";
import { sendLoad, TO_THE_PALACE } from "./metals.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { practise } from "./workshops.js";
import {
  firstLogs,
  furnaceMaster,
  goatsInTheGrove,
  lastTrees,
  plantedBefore,
  treeOfOfferings,
} from "../events/acacia.js";
import { ACACIA_NOTES } from "../text/acacia.js";

const SEEDS = 0.02; // young trees that each grown one leaves in a season, where there's room
const FEW_LEFT = 6;
const COMES = 0.4; // how likely somebody is to come in a season when they have a reason to
const QUIET = 4; // seasons after that before anybody else does

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function grow(store) {
  for (const city of WOOD_CITIES) {
    const trees = store.trees[city];
    trees.forEach((age, i) => (trees[i] = age && Math.min(GROWN, age + 1)));
    const seeds = (store.seeds[city] || 0) + (stumpsAt(city) ? grownAt(city) * SEEDS : 0);
    if (seeds >= 1) {
      trees[trees.lastIndexOf(0)] = 1; // furthest from the people and their goats
    }
    store.seeds[city] = Math.round((seeds % 1) * 100) / 100;
  }
}

function cutAndPlant(store) {
  for (const crew of crewsOf("wood")) {
    const { wood, cut, planted } = woodWork(crew);
    const trees = store.trees[wood];
    for (let i = 0; i < cut; i++) {
      trees[trees.findIndex((age) => age >= GROWN)] = 0;
    }
    for (let i = 0; i < planted; i++) {
      trees[trees.indexOf(0)] = 1;
    }
    const facts = { city: cityName(crew), wood: cityName({ city: wood }), cut, planted: planted * 10 };
    if (cut) {
      sendLoad("acacia", cut, TO_THE_PALACE, wood);
      note(fill(ACACIA_NOTES.cut, facts), "good");
    }
    if (planted) {
      store.planter = state.reign;
      note(fill(ACACIA_NOTES.planted, facts), "good");
    }
    if (!cut && !planted) {
      note(fill(ACACIA_NOTES[stumpsAt(wood) ? "nothing" : "full"], facts), stumpsAt(wood) ? "bad" : "");
      continue;
    }
    const better = practise(crew, "wood");
    if (better) {
      note(fill(ACACIA_NOTES[better], facts), "good");
    }
  }
}

const metalIsWorked = () => [...crewsOf("refine"), ...crewsOf("smithy")];

function somebodyComes(store) {
  const [crew] = crewsOf("wood");
  if (store.came && !store.asked && crew) {
    store.asked = 1;
    store.quiet = state.turn + 1;
    queueScene(firstLogs(woodOf(crew), cutTheWoods));
    return;
  }
  if (state.turn < (store.quiet || 0) || random() >= COMES) {
    return;
  }
  const wood = crew && woodOf(crew);
  const [smith] = metalIsWorked();
  const scene =
    crew && howWoodsAreCut() === "all" && grownAt(wood) <= FEW_LEFT && grownAt(wood) && !store.last
      ? ((store.last = 1), lastTrees(wood))
      : store.planter && store.planter < state.reign && !store.heir
        ? ((store.heir = 1), plantedBefore(oldestGrove()))
        : (state.acacia || 0) >= 2 && smith && !furnacesBurnIt() && !store.furnace
          ? ((store.furnace = 1), furnaceMaster(smith.city))
          : store.planter && !store.goats && WOOD_CITIES.some((city) => youngAt(city) >= 3)
            ? ((store.goats = 1), goatsInTheGrove(WOOD_CITIES.find((city) => youngAt(city) >= 3)))
            : crew && howWoodsAreCut() !== "plant" && grownAt(wood) < TREES && grownAt(wood) && !store.holy
              ? ((store.holy = 1), treeOfOfferings(wood))
              : null;
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}

// The wood with the most trees in it that somebody may have planted.
const oldestGrove = () =>
  [...WOOD_CITIES].sort((one, other) => youngAt(other) - youngAt(one) || grownAt(one) - grownAt(other))[0];

// As a season ends, after the furnaces have burned what they need.
export function acaciaPassesSeason() {
  if (!state.woods && !crewsOf("wood").length) {
    return;
  }
  const store = woods();
  grow(store);
  cutAndPlant(store);
  if (!(state.away && state.away.king)) {
    somebodyComes(store);
  }
}
