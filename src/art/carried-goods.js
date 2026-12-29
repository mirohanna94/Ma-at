// Baskets and jars that people pick up, carry and put down. There is one drawing of each, in hands as well as on the
// ground, so that nothing changes its colour or size as it is lifted.
import { dome } from "./round-shapes.js";
import { cylinder, material } from "./shapes.js";

const REED = "#c9a868";
const REED_DARK = "#8a5a34";
const CLAY = "#a8603f";
const PALE_CLAY = "#c77a55";

// Without the marks of wear that things standing still have, because those would slide over whatever is carried past.
export const goodsMaterial = material("#ffffff", { vertexColors: true });

const basketOf = (filling) => ({
  parts: () => [
    cylinder(0.057, 0.08, 0.071, REED_DARK, 0, 0, 0, 10),
    cylinder(0.083, 0.085, 0.014, REED, 0, 0.066, 0, 10),
    dome(0.071, 0.042, filling, 0, 0.074, 0, 9),
  ],
});

export const CARRIED_BUILDERS = {
  basket: basketOf("#8a5a34"), // earth, clay or ore
  grainBasket: basketOf("#e2b95c"),
  fruitBasket: basketOf("#7a3b57"),
  breadBasket: basketOf("#c98d4a"),
  fishBasket: basketOf("#b9c7cc"),
  clothBasket: basketOf("#f3ead2"),
  carriedJar: {
    parts: () => [
      cylinder(0.024, 0.059, 0.13, CLAY, 0, 0, 0, 9),
      cylinder(0.059, 0.032, 0.054, CLAY, 0, 0.13, 0, 9),
      cylinder(0.032, 0.037, 0.02, PALE_CLAY, 0, 0.184, 0, 9),
    ],
  },
};
