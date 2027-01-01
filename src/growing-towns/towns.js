// How the towns that nobody ordered begin, fill up and empty, once a season. Why one begins is in ways.js, what it gives is in
// season.js, and what its people say is in scenes.js.
import { GROWING_IDS, GROWING_SPOTS } from "../map/growing-town-spots.js";
import { state } from "../rules/state.js";
import {
  canBecomeCity,
  governorOf,
  growingStore,
  growingTown,
  growingTowns,
  hasWater,
  isGrownCity,
  livingGrowingTowns,
  NEEDS_GOVERNOR,
  wayOf,
} from "./store.js";
import { templeGrows } from "./gods.js";
import { diggingGoesOn } from "./water.js";
import { busyGuild, housesPossible, isKeptAlive, paceOfTown } from "./ways.js";

const USED_BEFORE = 3; // seasons that people have had a reason to stay before anybody builds a house
const FIRST_HOUSES = 1.6;
const GROWS = 1;
const COMES_BACK = 1.6; // times as fast, where the old walls still stand
// A town beside a city lives from one guild, so it's the first to feel that something is wrong there.
const SHRINKS = { helper: 2.2, far: 1.2 };
const SEASONS_BETWEEN = 2; // so that two towns never begin together
const WAITS_FOR_GOVERNOR = NEEDS_GOVERNOR + 1.5;
export const REAL_TOWN = 8;
const GROWN_CITY = 22;
const SAND_COVERS_IT = 60;

const roomIn = (id) => Math.min(24, GROWING_SPOTS[id].houses.length);
export const nearlyTaken = (id) => {
  const { x, z } = GROWING_SPOTS[id];
  return livingGrowingTowns().some(
    (other) => other !== id && Math.hypot(GROWING_SPOTS[other].x - x, GROWING_SPOTS[other].z - z) < 5,
  );
};

/** Where a town would begin next, if there's any place whose people have stayed long enough. */
function nextToBegin(used) {
  return GROWING_IDS.filter(
    (id) => used[id] >= USED_BEFORE && isKeptAlive(id) && !growingTown(id)?.size && !nearlyTaken(id),
  ).sort((one, other) => used[other] - used[one])[0];
}

export function growingTownsGrow(report) {
  const store = growingStore();
  for (const id of GROWING_IDS) {
    if (isKeptAlive(id)) {
      store.used[id] = (store.used[id] ?? 0) + 1;
    } else if (store.used[id]) {
      store.used[id]--;
    }
    if (!store.used[id]) {
      delete store.used[id];
    }
  }
  for (const id in growingTowns()) {
    townPassesSeason(id, growingTown(id), report);
    if (!growingTown(id).size && growingTown(id).idle > SAND_COVERS_IT) {
      delete store.list[id];
    }
  }
  const next = nextToBegin(store.used);
  if (next && state.turn - (store.began ?? -SEASONS_BETWEEN) >= SEASONS_BETWEEN) {
    begin(next, report);
    store.began = state.turn;
  }
}

function begin(id, report) {
  const before = growingTown(id);
  const trade = wayOf(id) === "helper" ? { trade: busyGuild(+id.split(":")[1]).trade } : {};
  growingStore().list[id] = {
    since: state.turn,
    ...before,
    ...trade,
    size: FIRST_HOUSES,
    most: Math.max(before?.most ?? 0, FIRST_HOUSES),
    idle: 0,
  };
  report(before ? "growingAgain" : "growingBegins", ["growing", id], 14, id);
}

function townPassesSeason(id, town, report) {
  const tell = (kind, weight) => report(kind, ["growing", id], weight, id);
  if (!town.size) {
    town.idle++;
    return;
  }
  const far = canBecomeCity(id);
  const governor = governorOf(id);
  const before = town.size;
  const possible = Math.min(roomIn(id), housesPossible(id));
  const goal = Math.max(
    governor ? Math.min(possible, roomIn(id)) : Math.min(possible, far ? WAITS_FOR_GOVERNOR : possible),
    governor ? Math.min(governor.stay, before) : 0,
    // Nobody leaves because it's dry. They only stop sending for others.
    far && !hasWater(id) && isKeptAlive(id) ? before : 0,
  );
  if (goal >= before) {
    const pace = paceOfTown(id) * (governor?.grows ?? 1) * (town.most > before + 1 ? COMES_BACK : 1);
    town.size = Math.min(goal, before + GROWS * pace);
  } else {
    town.size = Math.max(goal, before - (far ? SHRINKS.far : SHRINKS.helper));
  }
  town.most = Math.max(town.most, town.size);
  const found = diggingGoesOn(id);
  if (found) {
    tell(found, 15);
  }
  const passed = (step) => before < step && town.size >= step && town.told !== step;
  if (town.size < 1) {
    town.size = 0;
    town.idle = 0;
    tell("growingEmpty", 12);
  } else if (town.size < before) {
    // Said when it begins, and again when half of the houses are empty.
    if (!town.fading) {
      town.fading = 1;
      tell(far ? "farTownFades" : "helperFades", 13);
    }
  } else {
    delete town.fading;
    const step = [REAL_TOWN, GROWN_CITY].find(passed);
    if (step) {
      town.told = step;
      tell(step === GROWN_CITY ? "growingCity" : "growingTown", 13);
    }
    const built = templeGrows(id);
    if (built) {
      tell(built, 12);
    }
  }
}

/** Enemies who come through take what they can carry, and people run. Gives back whether there was anybody there. */
export function townIsRaided(id, share) {
  const town = growingTown(id);
  if (!town?.size) {
    return false;
  }
  town.size = Math.max(1, town.size * (1 - share));
  town.raided = state.turn;
  return true;
}

export const needsGovernor = (id) =>
  canBecomeCity(id) && !isGrownCity(id) && growingTown(id).size >= NEEDS_GOVERNOR;
