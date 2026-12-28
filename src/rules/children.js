// The people's children: they grow up in a city, learn its trade, and join the workforce years later. How many there
// are, and how good, depends on how the city was treated while they were small.
import { note } from "./chronicle.js";
import { teachCrew } from "./crews.js";
import { peopleJoin } from "./deaths.js";
import { state } from "./state.js";
import { townChildrenVisited } from "./towns.js";
import { CITIES } from "../text/cities.js";
import { CHILDREN_LINES } from "../text/children.js";

const YEARS_TO_GROW = 4;
const LESSON = 3; // one visit from the pharaoh counts like three good seasons

// The cities whose children learn a trade, by city id, and the place they go to work. Only one so far.
const TRADE_PLACES = { ele: "quarry" };

// Each city keeps one entry in `young` for every year of children: how well they are growing up, below 0 for badly.
function yearsOfChildren(city) {
  city.young = city.young || [];
  return city.young;
}

// The pharaoh did something for the children of a city. Called from teachChildren in teachers.js. `kind` is "trade" or "scribes".
export function childrenLearn(cityIndex, kind) {
  if (kind === "trade") {
    townChildrenVisited(cityIndex);
  }
  if (kind === "trade" && CITIES[cityIndex].id in TRADE_PLACES) {
    const city = state.cities[cityIndex];
    const young = yearsOfChildren(city);
    if (!young.length) {
      young.push(0);
    }
    city.young = young.map((care) => care + LESSON);
  }
}

// One area went hungry, and its small children with it.
export function childrenGoHungry(cityIndexes) {
  for (const index of cityIndexes) {
    const city = state.cities[index];
    if (city.young) {
      city.young = city.young.map((care) => care - 6);
    }
  }
}

export function childrenPassSeason(hungry) {
  state.cities.forEach((city, index) => {
    const place = TRADE_PLACES[CITIES[index].id];
    if (!place || city.dead || city.held) {
      return;
    }
    const season = (hungry ? -2 : 0) + (city.folk < 36 ? -1 : city.folk > 58 ? 1 : 0);
    city.young = yearsOfChildren(city).map((care) => care + season);
    if (state.season === 2) {
      city.young.push(0);
      if (city.young.length > YEARS_TO_GROW) {
        comeOfAge(CITIES[index].id, place, city.young.shift());
      }
    }
  });
}

// `care` runs from about -20 after four hungry years to about 12 after four good ones, and higher with visits.
function comeOfAge(cityId, place, care) {
  const grown = care < -5 ? 0 : care < 0 ? 10 : care < 6 ? 20 : care < 12 ? 30 : 40;
  if (grown) {
    peopleJoin(grown);
  }
  teachCrew(place, care < -5 ? -1 : care < 6 ? 0 : care < 12 ? 0.5 : 1);
  const line = CHILDREN_LINES[cityId][care < 0 ? "few" : care < 6 ? "some" : "many"];
  note(line.replace("{number}", grown || "None"), care < 0 ? "bad" : care < 6 ? "" : "good");
}
