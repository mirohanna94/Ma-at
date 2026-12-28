// How far the desert has come to life. While Egypt does well, wells are dug and people settle further and further out;
// when it does badly the furthest places empty first. It only decides what the map shows.
import { clamp } from "../lib/maths.js";
import { DESERT_PLACES, DESERT_STAGES } from "../map/desert-spots.js";
import { state } from "./state.js";

// The next place is begun when the one before it is two stages of work ahead, and each step at a place takes three.
const BETWEEN_PLACES = 2;
const FOR_EACH_STEP = 3;
export const MOST_DESERT = (DESERT_PLACES.length - 1) * BETWEEN_PLACES + DESERT_STAGES * FOR_EACH_STEP;
// People this unhappy leave the desert to itself, and people this content fill all of it.
const MISERY = 46;
const CONTENT = 78;
const FIELDS_FILLED = 0.5;
const GROWS = 2; // in a season
const SHRINKS = 5;

// Games saved before the desert remembered anything start with what Egypt could keep now, so nothing grows from nothing.
export function desertMemory(land = state.land) {
  if (!land.desert) {
    const alive = state.turn ? Math.round(desertWanted(land) * clamp(state.turn / 12, 0, 1)) : 0;
    land.desert = { alive, most: alive };
  }
  return land.desert;
}

// From 0 to 1: how content the cities are, and how much of the farmland is lived in. A dead or captured city counts as 0.
export function successOf(land) {
  const content =
    state.cities.reduce((sum, city) => sum + (city.dead || city.held ? 0 : city.folk), 0) /
    state.cities.length;
  const farms = Object.values(land.farms).flatMap(({ idle }) => idle);
  const worked = farms.filter((idle) => idle < 3).length;
  const happy = clamp((content - MISERY) / (CONTENT - MISERY), 0, 1);
  return happy * (0.5 + 0.5 * clamp(worked / 132 / FIELDS_FILLED, 0, 1)) * (state.hungryYear ? 0.6 : 1);
}

export const desertWanted = (land) => Math.round(successOf(land) * MOST_DESERT);

// How far one place has come, 0 to 4, out of the work done at all of them. The first places are the furthest on.
export const stageAt = (index, work) =>
  clamp(Math.ceil((work - index * BETWEEN_PLACES) / FOR_EACH_STEP), 0, DESERT_STAGES);

export const desertStage = (index) => stageAt(index, desertMemory().alive);
export const desertOnce = (index) => stageAt(index, desertMemory().most);
export const desertShare = () => desertMemory().alive / MOST_DESERT;

export function desertPassesSeason(report) {
  const desert = desertMemory();
  const before = desert.alive;
  desert.alive += clamp(desertWanted(state.land) - before, -SHRINKS, GROWS);
  desert.most = Math.max(desert.most, desert.alive);
  DESERT_PLACES.forEach(({ kind }, index) => {
    const was = stageAt(index, before);
    const now = stageAt(index, desert.alive);
    if (now > was && (now === 1 || now === DESERT_STAGES)) {
      report(now === 1 ? "desertSettled" : "desertGrown", ["desert", index], 4 + now, kind);
    } else if (was && !now) {
      report("desertLeft", ["desert", index], 6, kind);
    }
  });
}
