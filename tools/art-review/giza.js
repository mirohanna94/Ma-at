// Close and far views of the pyramids and the Sphinx, only to look at while working on them.
import { day } from "../../src/art/daylight.js";
import { GIZA_Z } from "../../src/art/pyramids.js";
import { sphinxModel } from "../../src/art/sphinx.js";
import { onStand } from "./game-on-film.js";
import { GIZA_SHIFT } from "../../src/map/geography.js";

export const GIZA_VIEWS = {
  id: "giza-views",
  group: "cities",
  name: "The pyramids and the Sphinx",
  forms: [
    ["The whole field", -7.5, -6, 17, 0.42, 0.2],
    ["The Sphinx from the front", -3.6, -6, 7, 0.22, -0.35],
    ["The Sphinx from the side", -4.4, -6.6, 8, 0.3, 0.5],
    ["The foot of a pyramid", -8.4, -8.8, 3.6, 0.3, 0.3],
    ["The Sphinx and its pyramids", -6.6, -7.6, 12, 0.36, 0.05],
    ["From far away", -5, 0, 34, 0.7, 0],
  ].map(([name, x, z, d, el, az]) => ({
    name,
    set: () => (day.at = 0.12), // in the morning, so that it stays light
    at: [x + GIZA_SHIFT, GIZA_Z + z],
    ...{ d, el, az },
  })),
};

/** The Sphinx by itself, from both sides. */
export const SPHINX_ALONE = {
  id: "sphinx-alone",
  group: "buildings",
  name: "The great Sphinx",
  forms: [
    ["From the front", 0.5],
    ["From the side and above", 2.2],
    ["Its face", 0.45, { d: 4.4, look: 2 }],
    ["Its face from in front", 0, { d: 4.4, look: 2 }],
    ["Its face from the side", 1.4, { d: 4.8, look: 2 }],
    ["The dream stone", 0.12, { d: 4.6, look: 0.7 }],
  ].map(([name, az, fits]) => ({
    name,
    fits,
    model: () => onStand(sphinxModel()),
    az,
    el: name.endsWith("above") ? 0.6 : 0.2,
    turns: 0.4,
  })),
};
