// How good the farmland around each city is. It isn't a trade: it's the land itself, so the people of a green city are missed
// in the fields far more than the people of a dry one. Every game begins with different land, and it changes: fields that
// nobody works go to sand, when the river leaves a city its land dries out with it, and a canal turns dry land green.
//
// 1 is ordinary land, and the nine cities of a new game have 9 between them, so that Egypt as a whole is as rich as ever.
import { note } from "./chronicle.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import { LAND_NEWS } from "../text/city-land.js";

export const AREAS = {
  delta: ["bub", "sai", "mem"],
  middle: ["her", "hrm"],
  thebes: ["abd", "wst", "edf", "ele"],
};
// The real country: a wide Delta and the mouth of the Fayum, and a narrow valley in the far south.
const REAL = { sai: 2, bub: 1.65, mem: 0.95, her: 1.55, hrm: 1.05, abd: 0.6, wst: 0.7, edf: 0.35, ele: 0.15 };
const LIKE_THE_REAL = 0.35; // how much of that a new game keeps
const LUCK = [0.2, 3, 1.7]; // what each city's land is multiplied by after that: least, most, and how rare the most is
const LEAST = 0.12;
const MOST = 2.8;
const AREA_BY_AS_MUCH = [0.6, 1.7]; // a whole area is never poorer or richer than this, compared with the real one

const CANAL = 1.2; // what the best canal in good repair adds
const NEGLECTED = 0.03; // of what there is, in a season when all of a city's people are away
const REST = 0.02; // of the way back to what it was, in a season with people at home
const STEPS = [0.45, 0.8, 1.25, 1.7]; // dry, thin, ordinary, green, rich

const idOf = (city) => CITIES[city].id;
const areaOf = (city) => Object.keys(AREAS).find((area) => AREAS[area].includes(idOf(city)));
const citiesIn = (area) => AREAS[area].map((id) => CITIES.findIndex((city) => city.id === id));
const total = (list) => list.reduce((sum, one) => sum + one, 0);
const round = (value) => Math.round(value * 1000) / 1000;
const REAL_AREA = Object.fromEntries(
  Object.entries(AREAS).map(([area, ids]) => [area, total(ids.map((id) => REAL[id]))]),
);

// A game that was saved before there was any of this has the real country.
function land() {
  if (!state.soil) {
    const real = CITIES.map((city) => REAL[city.id]);
    state.soil = { now: real, first: [...real] };
  }
  return state.soil;
}

export function rollLand() {
  const rolled = CITIES.map(({ id }) => {
    const like = REAL[id] * LIKE_THE_REAL + (1 - LIKE_THE_REAL);
    return like * (LUCK[0] + random() ** LUCK[2] * (LUCK[1] - LUCK[0]));
  });
  let now = rolled;
  for (let turn = 0; turn < 4; turn++) {
    const share = CITIES.length / total(now);
    now = now.map((value) => round(Math.max(LEAST, Math.min(MOST, value * share))));
  }
  state.soil = { now, first: [...now] };
}

// How much a canal does for a city, from 0 to 1. Nothing yet: canals are being built in src/canals/ on another branch, and
// their canalGreens(city) takes the place of this when the two meet.
const canalGreens = () => 0;
// With the river gone, hardly anything grows there.
export const landOf = (city) =>
  Math.min(
    MOST,
    land().now[city] * (0.15 + 0.85 * (state.cities[city].water ?? 1)) + CANAL * canalGreens(city),
  );
// The same from 0 (sand) to 1 (as green as Sais really was), to draw it.
export const greenOf = (city) => Math.min(1, landOf(city) / REAL.sai);
// How much of its area's harvest a city grows, when everybody is at home.
export const shareOfArea = (city) => landOf(city) / total(citiesIn(areaOf(city)).map(landOf));
// How much better or worse a whole area is than the real one.
export const areaLand = (area) =>
  Math.max(
    AREA_BY_AS_MUCH[0],
    Math.min(AREA_BY_AS_MUCH[1], total(citiesIn(area).map(landOf)) / REAL_AREA[area]),
  );
export { areaOf, citiesIn };

export const kindOfLand = (city) => STEPS.filter((step) => landOf(city) >= step).length; // 0 dry to 4 rich

// Runs as each season ends. `away` gives the part of a city's people who aren't at home, from 0 to 1.
export function landPassSeason(away) {
  const { now, first } = land();
  CITIES.forEach((city, index) => {
    if (state.cities[index].dead) {
      return;
    }
    const before = kindOfLand(index);
    let value = now[index];
    if (away(index) >= 1) {
      value *= 1 - NEGLECTED;
    } else if (value < first[index]) {
      value += (first[index] - value) * REST;
    }
    now[index] = round(Math.max(LEAST, Math.min(MOST, value)));
    const after = kindOfLand(index);
    if (after !== before) {
      const better = after > before;
      note(
        LAND_NEWS[better ? "better" : "worse"][Math.min(before, after)].replace("{city}", city.n),
        better ? "good" : "bad",
      );
    }
  });
}
