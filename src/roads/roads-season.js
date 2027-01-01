// What becomes of the roads as a season ends: the builders get on with the one they're laying, the desert blows over the others,
// and once a year, when the river is high, a god is carried along his.
import { pleaseCity } from "../rules/moods.js";
import { fill } from "../guilds/scenes.js";
import { expertsGoTo } from "../guilds/guild-tasks.js";
import { guildPower } from "../guilds/guilds.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { fieldsOf, hasFieldsToMake, passFields } from "../canals/making-fields.js";
import { helpFor } from "../canals/opening-fields.js";
import { clamp } from "../lib/maths.js";
import {
  allRoads,
  buildersAreFree,
  buildersGuild,
  buildersLove,
  DISLIKED,
  eachSeason,
  isFinished,
  kindOf,
  LOVED,
  isPaved,
  missingFor,
  needsCarvers,
  nextShare,
  PAVED,
  paceOf,
  roadBeingLaid,
  ROADS,
  roadStore,
} from "./roads.js";
import {
  askAboutRoads,
  heirFindsRoad,
  noCarvers,
  ramsWillBeRead,
  roadFacts,
  roadIsFinished,
  theyCarvedDogs,
  theyCarvedYourFace,
} from "./scenes.js";
import { cutTheWay } from "../canals/woods-in-the-way.js";
import { citiesReached } from "../canals/canals.js";
import { CITIES } from "../text/cities.js";
import { CANAL_NOTES } from "../canals/text.js";
import { ROAD_NOTES } from "./text.js";

const QUIET_START = 5; // seasons before the master builder comes to court about roads
const SAND = 0.25; // of a road, each year that nobody looks after it
const SWEPT = 0.5;
const BY_HAND = 0.1; // of a canal without a guild, because whoever has a field there clears some of the mud themselves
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
  fieldsAreMade();
  workGoesOn();
  if (state.season === 0) {
    sandBlows();
    godIsCarried();
  }
}

function fieldsAreMade() {
  const canals = allRoads().filter((road) => kindOf(road) === "canal" && hasFieldsToMake(road));
  const help = canals.map(helpFor); // before any of them is finished, because then they'd go on to the next one
  canals.forEach((road, i) => {
    passFields(road, help[i]);
    if (isFinished(road) && fieldsOf(road) >= 1 - 1e-6) {
      tell(road, "allFields", "good");
    }
  });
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

// The road stays as it is until there are carvers again, and meanwhile the builders are free for something else.
function stopForCarvers(road) {
  road.waits = 1;
  roadStore().now = null;
  if (atHome() && !road.toldCarvers) {
    road.toldCarvers = 1;
    queueScene(noCarvers(road));
  } else {
    tell(road, "carversGone", "bad");
  }
}

function carversComeBack() {
  const road = allRoads().find((one) => one.waits && !needsCarvers(one));
  if (road && buildersAreFree()) {
    delete road.waits;
    roadStore().now = road.id;
    roadStore().led = 1;
    expertsGoTo("works");
    tell(road, "carversBack", "good");
  }
}

function workGoesOn() {
  carversComeBack();
  const road = roadBeingLaid();
  if (!road) {
    return;
  }
  if (kindOf(road) === "canal" && !state.guilds?.cityWork) {
    expertsGoTo("works"); // a guild that began after the digging did, or has finished a wall
  }
  if (needsCarvers(road)) {
    stopForCarvers(road);
    return;
  }
  if (!paceOf(road)) {
    return;
  }
  const each = eachSeason(road);
  const missing = missingFor(road);
  if (missing) {
    tell(road, "short", "bad", { thing: missing });
    return;
  }
  const further = nextShare(road);
  const cut = cutTheWay(road.id);
  if (cut.trees) {
    tell(road, cut.wood ? "cut" : "cutYoung", "good", { wood: cut.wood });
  }
  for (const thing in each) {
    state[thing] = Math.round((state[thing] - each[thing]) * 10) / 10;
  }
  const before = road.done;
  road.done = Math.min(1, road.done + further);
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
    if (road.taken) {
      ramsWillBeRead(road);
    } else {
      queueScene(roadIsFinished(road));
    }
    return;
  }
  if (kindOf(road) !== "sphinx" || road.taken) {
    return;
  }
  if (before < PAVED && road.done >= PAVED) {
    if (needsCarvers(road)) {
      stopForCarvers(road);
      return;
    }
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
    const more = kept ? -SWEPT : kindOf(road) === "canal" ? BY_HAND : SAND;
    road.sand = clamp(Math.round((before + more) * 100) / 100, 0, 1);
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
    if (city === undefined || !isPaved(road) || road.sand >= LYING) {
      continue;
    }
    const home = state.cities[city];
    if (home.dead || home.held) {
      continue;
    }
    const lined = isFinished(road);
    home.god = clamp(home.god + (lined ? 5 : 2), 0, 100);
    pleaseCity(city, lined ? 3 : 1);
    shiftLoyalty("priests", lined ? 2 : 1);
    tell(road, lined ? "festival" : "festivalPlain", "good");
  }
}
