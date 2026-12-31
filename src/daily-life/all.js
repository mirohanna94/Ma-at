// The daily life of the cities: the market, the boat that brings its goods, people who eat, drink, walk and laugh, and what
// belongs to one season. None of it changes the numbers of the game. A city that suffers has less of it.
import { cityModels } from "../art/city-models.js";
import { grownCities } from "../art/great-city.js";
import { drawScene } from "../art/small-scenes.js";
import { startCloths } from "./boat-fight-cloth.js";
import { finishSplashes, startSplashes } from "../art/splash-models.js";
import { hatesKing } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { drawOarWater } from "../movement/boats.js";
import { landShows, peopleShow } from "../movement/river-people.js";
import { workAt } from "../movement/river-clock.js";
import { animateGoodsBoat, cargoProgress, kindOf, quayOf } from "./goods-boat.js";
import { animateMarket, marketWay } from "./market.js";
import { animateMeals, animateWalks } from "./meals.js";
import { clearOldPlaces, startLooking } from "./places.js";
import { drawPorters, movePorters, portersAt } from "./porters.js";
import { animateSeason } from "./seasons.js";
import { wallsAre } from "../movement/step-aside.js";
import { blockedAround } from "../movement/town-ways.js";
import { animateQuarrels } from "../quarrels/city-quarrels.js";

const NUMBERS = 12000; // tells these people apart from everybody else
const CONTENT = 55;
const FLOOD = 0;

// A town that you walk into has a market of its own in its streets, with people of its own size. The one outside is no longer
// needed then, and the people at it would be as tall as the houses.
const hasItsOwnMarket = (index) => {
  const town = grownCities[index];
  return !!town?.plan.yards?.length && town.plan.squares.some(({ from }) => from <= town.size);
};

const isCalm = (city) => !city.dead && !city.held && city.stage !== 2 && !hatesKing(city);

// Nobody steps aside into a house. The land is looked at in squares, afresh each season.
const SQUARE = 6;
const squares = new Map();
let squaresFor = 0;
wallsAre((x, z) => {
  if (squaresFor !== state.turn) {
    squaresFor = state.turn;
    squares.clear();
  }
  const [i, j] = [Math.round(x / SQUARE), Math.round(z / SQUARE)];
  const key = i * 4096 + j;
  if (!squares.has(key)) {
    squares.set(key, blockedAround({ x: i * SQUARE, z: j * SQUARE }));
  }
  return squares.get(key)(x, z);
});

export function animateDailyLife(time, keptClear, lateTime = time) {
  startSplashes();
  startCloths();
  startLooking();
  clearOldPlaces();
  state.cities.forEach((city, index) => {
    const { x } = cityModels[index];
    if (x !== undefined) {
      animateQuarrels(index, lateTime, keptClear);
    }
    if (x === undefined || !landShows(x) || !isCalm(city)) {
      return;
    }
    const number = NUMBERS + index * 100;
    const own = time + index * 23;
    const outside = !hasItsOwnMarket(index);
    if (outside) {
      animateMarket(index, own, number, keptClear);
    }
    const { season, month, age } = workAt(x);
    const market = state.hungryYear || !outside ? null : marketWay(index);
    if (market) {
      const { ashore } = cargoProgress(age);
      const kind = kindOf(index, month);
      movePorters(index, time, { ...market, quay: null, ashore, kind, month: state.turn + "." + month });
      if (peopleShow(market.store.x, 3) || peopleShow(x, 3)) {
        drawScene(market.place, () => drawPorters(index, market.store, number + 16, time, false));
      }
    }
    const { x: quayX, z: quayZ } = quayOf(index).boat;
    drawScene({ x: quayX, z: quayZ, openCity: true }, () =>
      animateGoodsBoat(index, time, number + 20, portersAt(index)),
    );
    if (!peopleShow(x, 6)) {
      return;
    }
    const { size } = landMemory().cities[index];
    const content = city.folk >= CONTENT;
    if (content) {
      animateSeason(index, own, number + 60, keptClear, lateTime + index * 23);
    }
    // At the start of the flood, the whole country drank for Hathor.
    const feast = season === FLOOD && month === 1 && content ? 1 : 0;
    animateMeals(index, own, number + 30, keptClear, Math.min(3, 1 + (content && size > 12 ? 1 : 0) + feast));
    // In the streets of a great city its own people walk and talk.
    if (!grownCities[index]?.goal) {
      animateWalks(index, own, number + 48, Math.min(4, Math.floor(size / 7) + (content ? 1 : 0)));
    }
  });
  drawOarWater();
  finishSplashes();
}
