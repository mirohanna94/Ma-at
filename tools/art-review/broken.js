// What time and enemies do to things: monuments and statues wearing away, and a raid on every city.
import { box, builtMaterial, landModel, onStand } from "./game-on-film.js";
import { breakOnce } from "../../src/art/break-once.js";
import { brokenMonument } from "../../src/art/broken-monuments.js";
import { brokenStoneLook, godShapes, goldenLook, tornGod } from "../../src/art/gods.js";
import { landKinds } from "../../src/art/land-models.js";
import { monumentModel } from "../../src/art/monuments.js";
import { osirisModel } from "../../src/art/osiris-statue.js";
import { SANDSTONE } from "../../src/art/palette.js";
import { raid } from "../../src/movement/raid-clock.js";
import { cityLots } from "../../src/map/city-lots.js";
import { showLand } from "../../src/art/living-land.js";
import { cityBuildsForItself } from "../../src/rules/city-growth.js";
import { landMemory } from "../../src/rules/land.js";
import { state } from "../../src/rules/state.js";
import { CITIES } from "../../src/text/cities.js";
import { growCity } from "./grown-city.js";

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
  note: "“Battered” is new. The game still has the older one, which looks darker.",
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

// ---- Your statue pulled down. Each fall is worked out as it happens, and then kept as one still shape ----

const SIZE = 1.5; // as on the map, where the plinth keeps its own size
const STATUE_PLINTH = { foot: 0.12 / SIZE, ledge: [0.31 / SIZE, 0.43 / SIZE] };
const FALLS = [3, 8, 14, 21, 30, 34];
const falling = {
  id: "statue-pharaoh",
  group: "statues",
  name: "Your statue is pulled down",
  note: "It breaks differently each time.",
  forms: FALLS.map((seed, i) => {
    let fall;
    let lying = false;
    return {
      name: `Fall ${i + 1}`,
      seconds: 6,
      turns: 0.12,
      el: 0.42,
      az: 0.35,
      fits: { d: 6, look: 0.35 },
      model() {
        const { shape, look } = landKinds.seatedPharaoh;
        fall = breakOnce(shape, { seed, ...STATUE_PLINTH });
        lying = false;
        const group = onStand([landKinds.statuePlinth.shape, landKinds.statuePlinth.look]);
        const pieces = fall.group(look);
        pieces.scale.setScalar(SIZE);
        group.add(pieces);
        return group;
      },
      step(seconds, shown) {
        fall.step(seconds);
        if (fall.done && !lying) {
          lying = true;
          shown.remove(shown.children[1]);
          const heap = onStand([fall.still(), landKinds.seatedPharaoh.look]);
          heap.scale.setScalar(SIZE);
          shown.add(heap);
        }
      },
    };
  }),
};

// The same on the map: a city that can't stand you any more pulls it down.
const pulledOver = {
  id: "statue-ropes",
  group: "statues",
  name: "A city pulls your statue down",
  forms: [7, 5, 3, 2].map((index) => {
    const statueOf = () => landMemory().cities[index].works.find(({ kind }) => kind === "pharaoh");
    return {
      name: CITIES[index].n,
      seconds: 11,
      d: 6,
      el: 0.45,
      set() {
        growCity(index, 40, { you: 95 });
        for (let i = 0; i < 6 && !statueOf(); i++) {
          cityBuildsForItself(index, landMemory().cities[index], () => {});
        }
      },
      at() {
        const { x, z } = cityLots(index, state.cities[index].at).statues[statueOf().place];
        return [x, z + 0.3];
      },
      wait: 3,
      last() {
        statueOf().fallen = state.turn;
        showLand();
      },
    };
  }),
};

export const BROKEN_THINGS = [falling, pulledOver, ...wear];
