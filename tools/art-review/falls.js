// The ways that big things come down: a temple's towers, and the great Osiris. They break as they fall, and then lie still.
import { onStand } from "./game-on-film.js";
import { breakingMonument, brokenMonument, RUINED } from "../../src/art/broken-monuments.js";
import { monumentModel } from "../../src/art/monuments.js";

const NOTE = "Not in the game yet. It breaks differently each time.";
const WAYS = [1, 2, 3, 4, 5, 6];
const TOWERS_FALL = [2, 3, 4, 6]; // in the other two they are broken where they stand
const WAITS = 0.7; // seconds that it still stands

const towers = (type, name, camera, ways = TOWERS_FALL) => ({
  id: "falls-" + type,
  group: "wear",
  name,
  note: NOTE,
  forms: ways.map((torn, i) => {
    let breaking;
    let passed = 0;
    return {
      name: `Fall ${i + 1}`,
      seconds: 6,
      turns: 0.12,
      ...camera,
      model() {
        const whole = monumentModel(type, 1);
        breaking = breakingMonument(type, RUINED, torn, whole);
        passed = 0;
        return breaking
          ? onStand(breaking.model, breaking.pieces)
          : brokenMonument(type, RUINED, torn, whole);
      },
      step(seconds) {
        passed += seconds;
        if (passed > WAITS) {
          breaking?.step(seconds);
        }
      },
    };
  }),
});

// film.mjs lets us at the fall itself, which the game keeps to the map.
const osiris = {
  id: "falls-osiris",
  group: "wear",
  name: "The great Osiris is pulled down",
  note: NOTE,
  // From some seeds he ends up as from the next, because no stone of his may reach the river or the houses.
  forms: [1, 2, 4, 5].map((seed, i) => {
    let fall;
    return {
      name: `Fall ${i + 1}`,
      seconds: 7,
      turns: 0.1,
      el: 0.4,
      az: 0.5,
      fits: { d: 11.5, look: 1.1 },
      model() {
        const { begun, model } = globalThis.osirisFalls(seed);
        fall = begun;
        return model;
      },
      step: (seconds) => fall.step(seconds),
    };
  }),
};

export const FALLS = [
  towers("temple", "Raiders pull your temple down", { el: 0.45, fits: { d: 13.5, look: 0.5 } }),
  towers("greaterTemple", "Raiders pull your greater temple down", { el: 0.42, fits: { d: 18, look: 0.6 } }),
  towers("obelisks", "Raiders pull your obelisks down", { el: 0.42, fits: { d: 8.5, look: 0.7 } }, WAYS),
  osiris,
];
