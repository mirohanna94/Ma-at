// What a canal does for the land it runs through. The builders' guild digs it like a road (src/roads/roads.js), and mud fills it
// again if nobody clears it.
import { madeOf } from "./making-fields.js";
import { clamp } from "../lib/maths.js";
import { TOWN_CANALS } from "../map/town-canal-lines.js";
import { roadOf } from "../roads/roads.js";
import { state } from "../rules/state.js";

// For each canal, its cities and how much of it has to be dug before the water gets there.
const WATERS = {
  arm: [
    [6, 0.3],
    [3, 0.58],
    [2, 0.86],
  ],
  edfu: [[7, 0.55]],
  wadi: [[0, 0.4]],
  sais: [[5, 0.35]],
  memphis: [[1, 0.5]],
  karnak: [[4, 0.55]],
  fayum: [],
};
const SPREADS = 0.14; // how much more has to be dug until all of a city's land there is green
const FIELDS = { delta: [0, 1, 5], middle: [2, 3], thebes: [4, 6, 7] };
// Fields where there was no city.
const FIELDS_ON_THE_WAY = 0.05; // for a canal to a town in the desert that is as long as the one behind Edfu
const fieldAt = (x) => (x < 26 ? "delta" : x < 48.5 ? "middle" : "thebes");
const NEW_LAND = {
  fayum: { field: "middle", share: 0.12 },
  ...Object.fromEntries(
    Object.entries(TOWN_CANALS).map(([id, { line, long }]) => [
      id,
      { field: fieldAt(line[0][0]), share: FIELDS_ON_THE_WAY * long },
    ]),
  ),
};
const MORE_IN_A_BAD_FLOOD = 0.15;

export const CANALS = [...new Set([...Object.keys(WATERS), ...Object.keys(NEW_LAND)])];
/** The farming area that most of a canal's fields belong to. */
export const areaOfCanal = (id) =>
  NEW_LAND[id]?.field ?? Object.keys(FIELDS).find((area) => FIELDS[area].includes(WATERS[id].at(-1)[0]));

const citiesOf = (id) => WATERS[id] ?? []; // a canal to a town in the desert passes none
export const wateredBy = (id) => citiesOf(id).map(([city]) => city);
export const citiesReached = (id, before, now) =>
  citiesOf(id)
    .filter(([, from]) => before < from && now >= from)
    .map(([city]) => city);

// What there is to eat comes in field by field, as people make them, and less of it when mud fills the canal.
const yieldOf = (road) => madeOf(road) * (1 - road.sand);

// How much greener a city's land is for its canal, from 0 to 1.
export function canalGreens(city) {
  let most = 0;
  for (const id in WATERS) {
    const road = roadOf(id);
    const [, from] = WATERS[id].find(([index]) => index === city) ?? [];
    if (road && from !== undefined) {
      most = Math.max(most, clamp((road.done - from) / SPREADS, 0, 1) * yieldOf(road));
    }
  }
  return most;
}

// What canals add to a farming area's harvest besides greener land, which src/rules/city-land.js counts: fields where there
// were none, and in a bad year they hold water back when the river is low and lead it away when it's too high.
export function canalsBring(field) {
  const cities = FIELDS[field] ?? [];
  const green = cities.reduce((sum, city) => sum + canalGreens(city), 0) / (cities.length || 1);
  const added = Object.entries(NEW_LAND).reduce((sum, [id, land]) => {
    const road = land.field === field && roadOf(id);
    return road ? sum + land.share * road.done * yieldOf(road) : sum;
  }, 0);
  const bad = state.flood === "low" || state.flood === "over";
  return 1 + added + (bad ? green * MORE_IN_A_BAD_FLOOD : 0);
}
