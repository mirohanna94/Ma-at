// What time and enemies do to things: monuments and statues wearing away, and a raid on every city.
import { box, builtMaterial, landModel, onStand } from "./game-on-film.js";
import { breakOnce } from "../../src/art/break-once.js";
import { brokenMonument } from "../../src/art/broken-monuments.js";
import { cityModels } from "../../src/art/city-models.js";
import { brokenStoneLook, godShapes, goldenLook, tornGod } from "../../src/art/gods.js";
import { landKinds } from "../../src/art/land-models.js";
import { monumentModel } from "../../src/art/monuments.js";
import { osirisModel } from "../../src/art/osiris-statue.js";
import { SANDSTONE } from "../../src/art/palette.js";
import { beginRaid, raid, RAID_LASTS } from "../../src/movement/raid-clock.js";
import { cityLots } from "../../src/map/city-lots.js";
import { showLand } from "../../src/art/living-land.js";
import { cityBuildsForItself } from "../../src/rules/city-growth.js";
import { landMemory } from "../../src/rules/land.js";
import { state } from "../../src/rules/state.js";
import { RAID_VIEWS, RAID_WIDE } from "../../src/ui/raid-view.js";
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
  note: id === "osiris" ? "What raiders leave of him is new, and not in the game yet." : undefined,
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
  note: `${NOT_YET} It breaks differently each time.`,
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
  note: NOT_YET,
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

// What stands on a roof is seen a little further back than the ground below it, as goTo in raid-view.js has it.
const seenFrom = ({ x, z, y = 0 }, { d, el, back = 0 }) => ({ d, el, x, z: z - 0.2 - back - y * 0.8 });
const ONE_FIGHT = { d: 5.4, el: 0.42, back: 0.35 };
const ONE_ON_A_ROOF = { d: 6.8, el: 0.42, back: 0.35 }; // the two may stand on roofs of different heights
const CLOSE_FROM = 8; // the seconds before the close-ups begin, when the pairs have spread out
const CLOSE_LASTS = 9;

const raids = CITIES.map((city, index) => {
  // The picture goes with what is happening, as showRaidPart in src/ui/raid-view.js does: close in for the fight.
  const view = {};
  let goal = {};
  const lose = () => {
    const [x, z] = frontOf(index)();
    goal = index === ABYDOS ? { x: x + 1, z, d: 20, el: 0.6 } : { x, z, d: 17, el: 0.6 };
    Object.assign(view, goal);
    loseCity(index);
  };
  const end = END_OF[city.id];
  const begin = (tell) => {
    state.q = [];
    beginRaid(index, cityModels[index].x, tell);
    raid.seed = end + 3 * index;
  };
  const untold = () => {
    lose();
    // The map shows it whole until somebody has come and told the pharaoh.
    state.q = [{ look: { raid: index } }];
  };
  // The close-ups go from one pair to another, first one on a roof and then one in the street, while each still fights.
  let watched = null;
  let seen = [];
  let sinceCut = 0;
  const watch = () => {
    sinceCut += 1;
    const left = (fight) => fight.to - raid.age;
    if (watched && left(watched) > 0 && sinceCut < 60) {
      return;
    }
    const wantsRoof = !watched?.y;
    const worth = (fight) => left(fight) + (!!fight.y === wantsRoof ? 100 : 0);
    const [next] = raid.fights
      .filter((fight) => !seen.includes(fight) && raid.age > fight.from && left(fight) > 1)
      .sort((one, other) => worth(other) - worth(one));
    if (next) {
      watched = next;
      seen.push(next);
      sinceCut = 0;
      goal = seenFrom(next, next.y ? ONE_ON_A_ROOF : ONE_FIGHT);
    }
  };
  const follow = () => {
    for (const part in goal) {
      view[part] += (goal[part] - view[part]) * 0.16;
    }
    return [view.x, view.z];
  };
  // The camera glides to wherever `goal` is. `look` may move the goal first.
  const moving = (form, look) => ({
    follows: true,
    at() {
      look?.();
      return follow();
    },
    get d() {
      return view.d;
    },
    get el() {
      return view.el;
    },
    az: 0.05,
    set: untold,
    ...form,
  });
  return {
    id: "raid-" + city.id,
    group: "raids",
    name: `The raid on ${city.n}`,
    note: `Not in the game yet, which has an older raid. ${ENDS[end]}`,
    forms: [
      moving({
        name: "From start to finish",
        seconds: RAID_LASTS + SLOWED,
        then: () =>
          begin((what, where) => {
            if (what) {
              const { x } = cityModels[index];
              const look = RAID_VIEWS[what] ?? RAID_WIDE;
              goal =
                what in RAID_VIEWS
                  ? seenFrom(where, look)
                  : { ...look, x: x + (where.x - x) * 0.5, z: where.z - 0.2 };
            }
          }),
        wait: 0,
      }),
      moving(
        {
          name: "Man against man",
          seconds: CLOSE_LASTS,
          rate: 20,
          then() {
            watched = null;
            seen = [];
            begin(null);
          },
          wait: CLOSE_FROM,
        },
        watch,
      ),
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

export const BROKEN_THINGS = [...raids, falling, pulledOver, ...wear];
