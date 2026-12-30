// A raid on every city, with the cities that the same enemy comes for side by side. The first torch lands after nine seconds.
import { cityModels } from "../../src/art/city-models.js";
import { beginRaid, raid } from "../../src/movement/raid-clock.js";
import { raidersBurn } from "../../src/rules/city-harm.js";
import { landMemory } from "../../src/rules/land.js";
import { state } from "../../src/rules/state.js";
import { ABYDOS, enemiesWreck } from "../../src/rules/upkeep.js";
import { CITIES } from "../../src/text/cities.js";
import { growCity } from "./grown-city.js";

const ARMIES = [
  ["kush", "the Nubians", "The Nubians raid a city", ["wst", "edf", "ele"]],
  ["coast", "the people of the coast", "The people of the coast raid a city", ["bub", "sai"]],
  ["libya", "the Libyans", "The Libyans raid a city", ["mem", "her", "hrm", "abd"]],
];
const BUILT = 0.5; // how far the city has grown, where 0.8 is all of it
const WIDE = { d: 17, el: 0.62 }; // closer than in the game, because the pictures are small
const VIEWS = { osiris: { d: 12, el: 0.52 } };

function raidOn(id, foe, name) {
  const index = CITIES.findIndex((city) => city.id === id);
  let goal;
  let view;
  return {
    name: CITIES[index].n,
    lead: 3, // the ground of the city still has to spread, and nothing happens yet
    seconds: 22,
    wait: 14,
    follows: true,
    az: 0.05,
    get d() {
      return view.d;
    },
    get el() {
      return view.el;
    },
    set() {
      growCity(index, 75);
      landMemory().cities[index].built = BUILT;
      state.invasion = { id: 1, foe, city: index, over: 1 };
      enemiesWreck(index, name, foe);
      raidersBurn(index, foe);
      state.cities[index].held = { turn: state.turn };
      Object.assign(state.cities[index].statue, { cut: 1, enemy: 1 });
      // The map shows it whole until somebody has come and told the pharaoh.
      state.q = [{ look: { raid: index } }];
      goal = view = null;
    },
    at() {
      const { x, z } = cityModels[index];
      goal ??= { x, z, ...WIDE };
      view ??= { ...goal };
      for (const part in goal) {
        view[part] += (goal[part] - view[part]) * 0.1;
      }
      return [view.x, view.z];
    },
    last() {
      state.q = [];
      beginRaid(index, cityModels[index].x, (what, where) => {
        if (what) {
          goal = { x: where.x, z: where.z, ...(VIEWS[what] ?? WIDE) };
        }
      });
      raid.steered = false;
    },
  };
}

export const RAIDS = ARMIES.map(([foe, name, title, cities]) => ({
  id: "raids-" + foe,
  group: "raids",
  name: title,
  note: cities.includes(CITIES[ABYDOS].id) ? "At Abydos they pull down the great Osiris as well." : undefined,
  forms: cities.map((id) => raidOn(id, foe, name)),
}));
