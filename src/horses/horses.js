// The pharaoh's horses: how many there are, what they eat, who can ride them, and what the riders do. Good harvests feed them,
// patience breeds them, and only soldiers learn to ride. Horses are never bought by the hundred, so they're counted one by one.
// The scenes are in scenes.js and the numbers are explained in ideas/horses/README.md.
import { AT_WAR, companies, isVeteran } from "../army/companies.js";
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { random, randInt } from "../rules/random.js";
import { state } from "../rules/state.js";
import { NOTES } from "./text.js";

export const ENOUGH_RIDERS = 4; // fewer than this can't watch anything
const MANY_RIDERS = 8;
const EAT = 5; // horses for one grain a season
const MOST = 24;
const FOALS = { fed: 0.35, thin: 0.12 };

// Missing in games saved before there were horses. `herd` can carry somebody, `young` can't yet, `riders` are soldiers who can
// ride, `duty` is "scout", "border" or "home", and `thin` is 1 when they went hungry this year.
export const stable = () => state.horses ?? { herd: 0, young: 0, riders: 0, duty: null };
export const stableStore = () =>
  (state.horses ??= { herd: 0, young: 0, riders: 0, duty: null, thin: 0, asked: 0, keeper: null });

export const haveHorses = () => stable().herd > 0;
export const ridersReady = () => (state.away ? 0 : Math.min(stable().herd, stable().riders));
const onDuty = (duty) => stable().duty === duty && ridersReady() >= ENOUGH_RIDERS;

// Scouts see an enemy who's still far away, and see more the more of them there are.
export const scoutsSee = () => onDuty("scout") && random() < (ridersReady() >= MANY_RIDERS ? 0.95 : 0.7);
// Whoever wants to come over the border thinks twice, just as with a camp there.
export const ridersKeepPeace = () => (onDuty("border") ? (ridersReady() >= MANY_RIDERS ? 0.03 : 0.02) : 0);
// How well riders keep wild animals away, from 0 to 1. Those at the border pass by now and then.
export const ridersGuard = () => (onDuty("home") ? 0.6 : onDuty("border") ? 0.3 : 0);

export const grainForHorses = () => Math.ceil((stable().herd + stable().young) / EAT);

export function addHorses(number) {
  const store = stableStore();
  const more = Math.min(number, MOST - store.herd);
  store.herd += more;
  return more;
}

export function loseHorses(share) {
  const store = stableStore();
  store.herd = Math.floor(store.herd * (1 - share));
  store.young = Math.floor(store.young * (1 - share));
  store.riders = Math.min(store.riders, store.herd);
}

// Soldiers at home learn one after another: quicker when the army is well trained and has men who have seen a battle.
function soldiersLearn(store) {
  const home = companies().filter((company) => company.at !== AT_WAR && !company.way);
  if (state.away) {
    return;
  }
  if (!state.at.barracks && !home.length) {
    if (store.riders > 0 && --store.riders === ENOUGH_RIDERS - 1) {
      note(NOTES.forgotten, "bad");
    }
    return;
  }
  const learned = 1 + (state.training > 0.4 ? 1 : 0) + (home.some(isVeteran) ? 1 : 0);
  store.riders = clamp(store.riders + learned, 0, store.herd);
}

// Returns what the keeper has to come and ask about: "hunger", "ready" or "young", or nothing.
export function horsesPassSeason(hungry) {
  const store = stableStore();
  if (!store.herd) {
    return null;
  }
  const eaten = grainForHorses();
  if (hungry || state.grain < eaten) {
    store.thin = 1;
    return "hunger";
  }
  state.grain -= eaten;
  soldiersLearn(store);
  if (state.season === 2) {
    // The foals of a year when there was enough for everybody.
    const born = store.herd > 1 ? Math.round(store.herd * (store.thin ? FOALS.thin : FOALS.fed)) : 0;
    const room = MOST - store.herd - store.young;
    store.thin = 0;
    if (Math.min(born, room) > 0) {
      store.young += Math.min(born, room);
      store.born = state.turn;
      note(NOTES.foals, "good");
    }
  }
  if (store.slow && store.slow <= state.turn) {
    grownUp(store);
    store.slow = 0;
    return "learned";
  }
  if (store.young && !store.slow && state.turn - store.born >= 2 && state.season !== 2) {
    return "young";
  }
  return ridersReady() >= ENOUGH_RIDERS && !store.duty ? "ready" : null;
}

// The young ones carry a rider from now on.
export function grownUp(store = stableStore()) {
  store.herd = Math.min(MOST, store.herd + store.young);
  store.young = 0;
}

// After a battle that was won.
export const horsesCaught = () => (random() < 0.6 ? addHorses(randInt(2, 4)) : 0);
