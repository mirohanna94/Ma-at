// The daily life of the cities: the market, the boat that brings its goods, people who eat, drink, walk and laugh, and what
// belongs to one season. None of it changes the numbers of the game. A city that suffers has less of it.
import { cityModels } from "../art/city-models.js";
import { hatesKing } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { landShows, peopleShow } from "../movement/river-people.js";
import { workAt } from "../movement/river-clock.js";
import { animateGoodsBoat } from "./goods-boat.js";
import { animateMarket, takenFromTheQuay } from "./market.js";
import { animateMeals, animateWalks } from "./meals.js";
import { clearOldPlaces, startLooking } from "./places.js";
import { animateSeason } from "./seasons.js";

const NUMBERS = 12000; // tells these people apart from everybody else
const CONTENT = 55;
const FLOOD = 0;

const isCalm = (city) => !city.dead && !city.held && city.stage !== 2 && !hatesKing(city);

export function animateDailyLife(time, keptClear) {
  startLooking();
  clearOldPlaces();
  state.cities.forEach((city, index) => {
    const { x } = cityModels[index];
    if (x === undefined || !landShows(x) || !isCalm(city)) {
      return;
    }
    const number = NUMBERS + index * 100;
    const own = time + index * 23;
    animateMarket(index, own, number, keptClear);
    const { season, month, age } = workAt(x);
    animateGoodsBoat(index, time, number + 20, takenFromTheQuay(index, age));
    if (!peopleShow(x, 6)) {
      return;
    }
    const { size } = landMemory().cities[index];
    const content = city.folk >= CONTENT;
    if (content) {
      animateSeason(index, own, number + 60, keptClear);
    }
    // At the start of the flood, the whole country drank for Hathor.
    const feast = season === FLOOD && month === 1 && content ? 1 : 0;
    animateMeals(index, own, number + 30, keptClear, Math.min(3, 1 + (content && size > 12 ? 1 : 0) + feast));
    animateWalks(index, own, number + 48, Math.min(4, Math.floor(size / 7) + (content ? 1 : 0)));
  });
}
