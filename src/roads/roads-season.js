// What becomes of the roads as a season ends: the builders get on with the one they're laying, the desert blows over the others,
// and once a year, when the river is high, a god is carried along his.
import { pleaseCity } from "../rules/moods.js";
import { fill } from "../guilds/scenes.js";
import { guildPower } from "../guilds/guilds.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";
import {
  allRoads,
  buildersGuild,
  buildersLove,
  DISLIKED,
  isFinished,
  kindOf,
  LOVED,
  PAVED,
  paceOf,
  ROAD_KINDS,
  roadBeingLaid,
  ROADS,
  roadStore,
  seasonsOf,
} from "./roads.js";
import {
  askAboutRoads,
  heirFindsRoad,
  roadFacts,
  roadIsFinished,
  theyCarvedDogs,
  theyCarvedYourFace,
} from "./scenes.js";
import { citiesReached } from "../canals/canals.js";
import { CITIES } from "../text/cities.js";
import { CANAL_NOTES } from "../canals/text.js";
import { ROAD_NOTES } from "./text.js";

const QUIET_START = 5; // seasons before the master builder comes to court about roads
const SAND = 0.25; // of a road, each year that nobody looks after it
const SWEPT = 0.5;
const KEEPING = 0.3; // how much of a builders' guild it takes to keep them clear
const LYING = 0.5;
const FIRST_CARVED = 0.55; // of the work, before anybody carves something of their own

const atHome = () => !(state.away && state.away.king);
const notesOf = (road) => ({ ...ROAD_NOTES, ...(kindOf(road) === "canal" ? CANAL_NOTES : {}) });
const tell = (road, name, kind, more) =>
  note(fill(notesOf(road)[name], { ...roadFacts(road.id), ...more }), kind);

export function roadsPassSeason() {
  if (atHome() && !state.q.length) {
    somebodyOffers();
  }
  workGoesOn();
  if (state.season === 0) {
    sandBlows();
    godIsCarried();
  }
}

function somebodyOffers() {
  const road = roadBeingLaid();
  if (road) {
    if (road.reign !== state.reign && road.asked !== state.reign && buildersGuild()) {
      road.asked = state.reign;
      queueScene(heirFindsRoad(road));
    }
    return;
  }
  const guild = buildersGuild();
  if (!allRoads().length && !state.roads?.offered && state.turn >= QUIET_START && guild?.how === "thriving") {
    roadStore().offered = 1;
    queueScene(askAboutRoads(true));
  }
}

function workGoesOn() {
  const road = roadBeingLaid();
  if (!road) {
    return;
  }
  const pace = paceOf(road);
  if (!pace) {
    return;
  }
  const { each } = ROAD_KINDS[kindOf(road)];
  const missing = Object.keys(each).find((thing) => state[thing] < each[thing]);
  if (missing) {
    tell(road, "short", "bad", { thing: missing });
    return;
  }
  for (const thing in each) {
    state[thing] = Math.round((state[thing] - each[thing]) * 10) / 10;
  }
  const before = road.done;
  road.done = Math.min(1, road.done + pace / seasonsOf(road));
  if (kindOf(road) === "canal") {
    for (const index of citiesReached(road.id, before, road.done)) {
      tell(road, "reached", "good", { city: CITIES[index].n });
      pleaseCity(index, 8);
    }
  }
  if (road.done > 0.995) {
    road.done = 1;
    road.finished = state.turn;
    road.king2 = state.king.n;
    roadStore().now = null;
    tell(road, "finished", "good");
    queueScene(roadIsFinished(road));
    return;
  }
  if (kindOf(road) !== "sphinx") {
    return;
  }
  if (before < PAVED && road.done >= PAVED) {
    tell(road, "paved", "good");
  }
  if (!road.told && road.done >= FIRST_CARVED && atHome()) {
    const love = buildersLove();
    if (love >= LOVED || love < DISLIKED) {
      road.told = 1;
      queueScene(love >= LOVED ? theyCarvedYourFace(road) : theyCarvedDogs(road));
    }
  }
}

function sandBlows() {
  const kept = guildPower("builders") >= KEEPING;
  for (const road of allRoads().filter(isFinished)) {
    const before = road.sand;
    road.sand = clamp(before + (kept ? -SWEPT : SAND), 0, 1);
    if (before < LYING && road.sand >= LYING) {
      tell(road, "sand", "bad");
    } else if (before < 1 && road.sand >= 1) {
      tell(road, "covered", "bad");
    } else if (before >= LYING && road.sand < LYING) {
      tell(road, "clean", "good");
    }
  }
}

function godIsCarried() {
  for (const road of allRoads()) {
    const { city } = ROADS[road.id];
    if (city === undefined || !isFinished(road) || road.sand >= LYING) {
      continue;
    }
    const home = state.cities[city];
    if (home.dead || home.held) {
      continue;
    }
    home.god = clamp(home.god + 5, 0, 100);
    pleaseCity(city, 3);
    shiftLoyalty("priests", 2);
    tell(road, "festival", "good");
  }
}
