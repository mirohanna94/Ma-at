// What time and enemies do to things: monuments and statues wearing away, and a raid on every city.
import { box, builtMaterial, landModel, onStand } from "./game-on-film.js";
import { brokenMonument } from "../../src/art/broken-monuments.js";
import { cityModels } from "../../src/art/city-models.js";
import { brokenStoneLook, godShapes, goldenLook, tornGod } from "../../src/art/gods.js";
import { monumentModel } from "../../src/art/monuments.js";
import { osirisModel } from "../../src/art/osiris-statue.js";
import { SANDSTONE } from "../../src/art/palette.js";
import { beginRaid, endRaid, RAID_LASTS } from "../../src/movement/raid-clock.js";
import { state } from "../../src/rules/state.js";
import { ABYDOS, enemiesWreck } from "../../src/rules/upkeep.js";
import { CITIES } from "../../src/text/cities.js";
import { frontOf, growCity } from "./grown-city.js";

const NOT_YET = "Not in the game yet.";
const WEAR = ["Looked after", "Worn", "Crumbling", "Ruined"];

// ---- The golden gods ----

const GODS = ["Bastet", "Ptah", "Heryshef", "Thoth", "Amun", "Neith", "Osiris", "Horus", "Khnum"];
function god(index, torn) {
  const { id } = CITIES[index];
  const { body, head, depth } = godShapes(id);
  const plinth = [box(0.62, 0.2, Math.max(0.5, depth + 0.06), SANDSTONE), builtMaterial];
  if (!torn) {
    return onStand(plinth, [body, goldenLook], [head, goldenLook]);
  }
  const left = tornGod(id, torn === "headGone");
  return onStand(plinth, [left.gold, goldenLook], [left.stone, brokenStoneLook]);
}
export const gods = GODS.map((name, index) => ({
  id: "god-" + CITIES[index].id,
  group: "gods",
  name: `${name} of ${CITIES[index].n}`,
  note: "The broken ones aren’t in the game yet.",
  forms: [
    ["Whole", ""],
    ["Broken by an angry crowd", "headGone"],
    ["Broken by raiders", "torn"],
  ].map(([form, torn]) => ({ name: form, model: () => god(index, torn), el: 0.22 })),
}));

// ---- Wearing away ----

const wears = (id, name, modelAt, more = [], camera = {}) => ({
  id: "worn-" + id,
  group: "wear",
  name,
  note: NOT_YET,
  forms: [...WEAR.map((form, stage) => [form, () => modelAt(stage)]), ...more].map(([form, model]) => ({
    name: form,
    model,
    ...camera,
  })),
});
const MONUMENTS = [
  ["pyramid", "Your pyramid"],
  ["temple", "Your temple"],
  ["obelisks", "Your obelisks"],
  ["fort", "Your fort"],
  ["quay", "Your quay"],
];
const STATUES = [
  ["seatedPharaoh", "A city’s statue of you"],
  ["kneelingPharaoh", "The kneeling pharaoh"],
  ["sphinx", "The sphinx"],
  ["lionGoddess", "The lion goddess"],
  ["scribeStatue", "The scribe’s statue"],
  ["namingStone", "The naming stone"],
];
const wear = [
  wears("osiris", "The great Osiris at Abydos", osirisModel, [
    ["Pulled down by raiders", () => osirisModel("down")],
  ]),
  ...MONUMENTS.map(([type, name]) => {
    const whole = () => monumentModel(type, 1);
    return wears(
      type,
      name,
      (stage) => (stage ? brokenMonument(type, stage, false, whole()) : whole()),
      [["After raiders", () => brokenMonument(type, type === "pyramid" ? 1 : 2, true, whole())]],
      { el: 0.4 },
    );
  }),
  ...STATUES.map(([kind, name]) => wears(kind, name, (stage) => landModel(kind + (stage || "")))),
];

// ---- A raid on every city. The whole of it takes RAID_LASTS seconds ----

const FROM_NUBIA = ["wst", "edf", "ele"];
function loseCity(index) {
  growCity(index, 75);
  const city = state.cities[index];
  const nubians = FROM_NUBIA.includes(city.id ?? CITIES[index].id);
  state.invasion = { id: 1, foe: nubians ? "kush" : "libya", city: index, over: 1 };
  enemiesWreck(index, nubians ? "the Nubians" : "the Libyans");
  city.held = { turn: state.turn };
  Object.assign(city.statue, { cut: 1, enemy: 1 });
}
const raids = CITIES.map((city, index) => {
  const camera = {
    at: () => {
      const [x, z] = frontOf(index)();
      // At Abydos the great Osiris has to be in the picture too.
      return index === ABYDOS ? [x + 1, z + 1] : [x, z];
    },
    d: index === ABYDOS ? 23 : 15,
    el: 0.6,
    az: 0.12,
  };
  return {
    id: "raid-" + city.id,
    group: "raids",
    name: `The raid on ${city.n}`,
    note: NOT_YET,
    forms: [
      {
        ...camera,
        name: "From start to finish",
        seconds: RAID_LASTS,
        set() {
          loseCity(index);
          // The map shows it whole until somebody has come and told the pharaoh.
          state.q = [{ look: { raid: index } }];
        },
        then() {
          state.q = [];
          beginRaid(index, cityModels[index].x);
        },
        wait: 0,
      },
      {
        ...camera,
        name: "What is left",
        set() {
          endRaid();
          loseCity(index);
        },
      },
    ],
  };
});

export const BROKEN_THINGS = [...raids, ...wear];
