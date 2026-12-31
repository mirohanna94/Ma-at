// How high people and statues stand in the streets of a city that has grown, where its floor lies over the land.
import { grownCities, STREET_LEVEL } from "./great-city.js";
import { groundHeight } from "./ground.js";

const EDGE = 0.01;
export const floorUnder = (x, z) => {
  const inCity = grownCities.some(({ plan, goal }) => goal && plan.coveredFrom(x, z) < goal + EDGE);
  return inCity ? Math.max(STREET_LEVEL, groundHeight(x, z)) : groundHeight(x, z);
};
