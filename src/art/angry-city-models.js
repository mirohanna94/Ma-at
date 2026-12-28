// What lies about in front of a city that has stopped working for the pharaoh.
import { ball } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const POLE = "#8d3a22";
const TRAMPLED = "#c9a27c";
const TORN = "#b88a66";
const REED = "#b98a4e";
const LINEN = "#e6d8bd";

export const ANGRY_CITY_MODELS = {
  // One of the pharaoh's tall poles from beside the gate, thrown down with its streamers still on it.
  fallenPole: {
    parts: () => [
      placeShape(cylinder(0.024, 0.018, 1.7, POLE, 0, -0.85, 0, 6), 0, 0.03, 0, 0, 0, Math.PI / 2),
      placeShape(box(0.5, 0.016, 0.17, TRAMPLED), -0.62, 0.012, 0.13, 0, 0.7),
      placeShape(box(0.34, 0.016, 0.15, TORN), -0.32, 0.018, 0.15, 0, 1.2),
      placeShape(box(0.2, 0.03, 0.12, TRAMPLED), -0.8, 0.01, 0.34, 0.12, 0.3),
    ],
  },
  clod: { parts: () => [ball(0.045, "#5d4327", 0, 0, 0, 0.85)], flat: true },
  mudSplash: {
    parts: () => [
      ball(0.075, "#5d4327", 0, 0, 0, 0.27),
      ball(0.03, "#5d4327", 0.1, 0, 0.03, 0.5),
      ball(0.026, "#6b4e30", -0.08, 0, 0.06, 0.5),
    ],
    flat: true,
  },
  emptyBasket: {
    parts: () => [
      placeShape(cylinder(0.1, 0.065, 0.13, REED, 0, -0.065, 0, 10), 0, 0.09, 0, Math.PI / 2 - 0.2),
      placeShape(cylinder(0.08, 0.07, 0.01, "#4d3620", 0, 0, 0, 10), 0, 0.105, 0.062, Math.PI / 2 - 0.2),
    ],
  },
  // Everything a family owns, tied on a donkey: bedding, a chest and a jar on either side.
  householdLoad: {
    parts: () => [
      placeShape(cylinder(0.075, 0.075, 0.34, LINEN, 0, -0.17, 0, 9), 0, 0.12, 0, Math.PI / 2),
      placeShape(cylinder(0.06, 0.06, 0.3, "#a9694a", 0, -0.15, 0, 9), 0.11, 0.1, 0, Math.PI / 2),
      box(0.17, 0.11, 0.2, "#7a4a26", -0.12, 0.03, 0),
      ball(0.06, "#9e6450", 0, 0, 0.17, 1.4),
      ball(0.06, "#9e6450", 0, 0, -0.17, 1.4),
    ],
  },
};
