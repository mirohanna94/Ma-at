// What time and enemies do to things: monuments and statues wearing away, and a raid on every city.
import { box, builtMaterial, landModel, onStand } from "./game-on-film.js";
import { brokenMonument } from "../../src/art/broken-monuments.js";
import { cityModels } from "../../src/art/city-models.js";
import { brokenStoneLook, godShapes, goldenLook, tornGod } from "../../src/art/gods.js";
import { monumentModel } from "../../src/art/monuments.js";
import { osirisModel } from "../../src/art/osiris-statue.js";
import { SANDSTONE } from "../../src/art/palette.js";
import { beginRaid, raid, RAID_LASTS } from "../../src/movement/raid-clock.js";
import { state } from "../../src/rules/state.js";
import { RAID_VIEWS, RAID_WIDE } from "../../src/ui/land-news.js";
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
  const left = tornGod(id, torn);
  return onStand(plinth, [left.gold, goldenLook], [left.stone, brokenStoneLook]);
}
export const gods = GODS.map((name, index) => ({
  id: "god-" + CITIES[index].id,
  group: "gods",
  name: `${name} of ${CITIES[index].n}`,
  note: "The broken ones aren’t in the game yet. An angry crowd or an enemy can cause any of them.",
  forms: [
    ["Whole", ""],
    ["Battered", "battered"],
    ["Toppled", "toppled"],
    ["In pieces", "pieces"],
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
const FOE_NAMES = { kush: "the Nubians", coast: "the people of the coast", libya: "the Libyans" };
const foeOf = (id) => (FROM_NUBIA.includes(id) ? "kush" : id === "bub" ? "coast" : "libya");
function loseCity(index) {
  growCity(index, 75);
  const city = state.cities[index];
  const foe = foeOf(CITIES[index].id);
  state.invasion = { id: 1, foe, city: index, over: 1 };
  enemiesWreck(index, FOE_NAMES[foe]);
  city.held = { turn: state.turn };
  Object.assign(city.statue, { cut: 1, enemy: 1 });
}
// Between them the nine cities show each army, and each way that the last of the guard can end.
const ENDS = [
  "The captain of the guard fights on alone.",
  "The last four guards stand back to back.",
  "The guard breaks and runs.",
];
const END_OF = { wst: 0, edf: 1, ele: 2, mem: 0, her: 1, hrm: 2, sai: 1, abd: 0, bub: 2 };
const SLOWED = 2.5; // the seconds that the two slowed-down moments add

const raids = CITIES.map((city, index) => {
  // The picture goes with what is happening, as watchRaid in src/ui/land-news.js does: close in for the fight.
  const view = {};
  let goal = {};
  const lose = () => {
    const [x, z] = frontOf(index)();
    goal = index === ABYDOS ? { x: x + 1, z, d: 20, el: 0.6 } : { x, z, d: 17, el: 0.6 };
    Object.assign(view, goal);
    loseCity(index);
  };
  const end = END_OF[city.id];
  return {
    id: "raid-" + city.id,
    group: "raids",
    name: `The raid on ${city.n}`,
    note: `${NOT_YET} ${ENDS[end]}`,
    forms: [
      {
        name: "From start to finish",
        seconds: RAID_LASTS + SLOWED,
        follows: true,
        at() {
          for (const part in goal) {
            view[part] += (goal[part] - view[part]) * 0.16;
          }
          return [view.x, view.z];
        },
        get d() {
          return view.d;
        },
        get el() {
          return view.el;
        },
        az: 0.05,
        set() {
          lose();
          // The map shows it whole until somebody has come and told the pharaoh.
          state.q = [{ look: { raid: index } }];
        },
        then() {
          const { x } = cityModels[index];
          state.q = [];
          beginRaid(index, x, (what, where) => {
            if (what) {
              const look = RAID_VIEWS[what] ?? RAID_WIDE;
              const close = what in RAID_VIEWS;
              goal = { ...look, x: close ? where.x : x + (where.x - x) * 0.5, z: where.z - 0.2 };
            }
          });
          raid.seed = end + 3 * index;
        },
        wait: 0,
      },
      {
        name: "What is left",
        set: lose,
        at: () => [view.x, view.z],
        d: index === ABYDOS ? 20 : 17,
        el: 0.6,
        wait: 6,
      },
    ],
  };
});

export const BROKEN_THINGS = [...raids, ...wear];
