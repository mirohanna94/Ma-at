// Everything that can be filmed for the review page, and every form of it. To add something, add it here, then run
// film.mjs with its id. README.md says how.
//
//   id, group, name    the group is one of those in page/things.json
//   note               one line for the page, if there is something to know
//   forms              each has a name, and is either
//     model            a function that gives one model on a plain stand (onStand or landModel). The camera fits the
//                      largest form. az is which side it starts from, el how far it looks down
//     set, at          the game's map: set() changes the reign before the map is drawn, at gives the middle of the
//                      picture. d, az and el place the camera. then() runs once the map has settled, wait is how many
//                      seconds pass after that
//     view             where the camera is in each picture, instead of `at`, for a scene that has its own camera
//     seconds          how long the clip is, when it isn't the usual length
//     lead             seconds that pass after last(), before the clip begins
import { landModel, onStand } from "./game-on-film.js";
import { BROKEN_THINGS, gods } from "./broken.js";
import { DITCH_THINGS } from "./ditches.js";
import {
  DISTRICT_THINGS,
  MEMPHIS_CLIP,
  MEMPHIS_VIEWS,
  OTHER_CITY_VIEWS,
  TEMPLES_BY_GOD,
} from "./districts.js";
import { TOGETHER_THINGS } from "./together.js";
import { FALLS } from "./falls.js";
import { GIZA_VIEWS, SPHINX_ALONE } from "./giza.js";
import { frontOf, growCity } from "./grown-city.js";
import { JOB_THINGS } from "./jobs.js";
import { LOST_TEMPLE_THINGS } from "./lost-temples.js";
import { RAIDS } from "./raids.js";
import { ageOfFestival, beginFestival } from "../../src/center-stage/festival.js";
import { SCENES } from "../../src/center-stage/festival-script.js";
import { waitForNight } from "../../src/art/daylight.js";
import { viewOfFestival } from "../../src/ui/center-stage.js";
import { cityModels } from "../../src/art/city-models.js";
import { monumentModel } from "../../src/art/monuments.js";
import { cedarBoat, felucca } from "../../src/art/sailing-boats.js";
import { showState } from "../../src/art/show-state.js";
import { makeGuildOf } from "../../src/guilds/guilds.js";
import { CANAAN_TOWNS, LIBYAN_CAMPS, NUBIAN_PLACES } from "../../src/map/foreign-lands.js";
import { DESERT_PLACES } from "../../src/map/desert-spots.js";
import { FARM_SPOTS } from "../../src/map/land-spots.js";
import { CITY_SPOTS, riverZ, workSpot } from "../../src/map/geography.js";
import { MEDJAY_POST } from "../../src/map/medjay-spots.js";
import { roadAt } from "../../src/map/road-lines.js";
import { SEAMS } from "../../src/map/mine-spots.js";
import { settleMines } from "../../src/mines/mines.js";
import { canalTo, TOWN_CANALS } from "../../src/map/town-canal-lines.js";
import { GROWING_SPOTS } from "../../src/map/growing-town-spots.js";
import { TEMPLE_GROWS_AT } from "../../src/growing-towns/gods.js";
import { SETTLEMENT_SPOTS } from "../../src/map/settlement-spots.js";
import { WOODS } from "../../src/map/wood-spots.js";
import { woods } from "../../src/rules/acacia.js";
import { barge } from "../../src/movement/boats.js";
import { drawFrame } from "../../src/movement/frame.js";
import { boatAtTheWeavers } from "../../src/movement/sail-stops.js";
import { metalBoats } from "../../src/movement/metal-boats.js";
import { fleet } from "../../src/rules/boats.js";
import { feluccas } from "../../src/rules/feluccas.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { landMemory } from "../../src/rules/land.js";
import { newChief } from "../../src/rules/medjay.js";
import { state } from "../../src/rules/state.js";
import { CITIES } from "../../src/text/cities.js";
import { SETTLEMENTS } from "../../src/text/settlements.js";

const forms = (names, make) => names.map((name, index) => ({ name, ...make(index) }));

// ---- Cities ----

const CITY_FORMS = [
  ["At the start", () => {}],
  ["Grown for thirty years", (index) => growCity(index, 75)],
  ["Hates you, and stops work", (index) => growCity(index, 75, { you: 12 })],
  ["Rioting", (index) => growCity(index, 75, { you: 12, folk: 20, stage: 2 })],
];
const cities = CITIES.map((city, index) => ({
  id: "city-" + city.id,
  group: "cities",
  name: city.n,
  forms: CITY_FORMS.map(([name, set]) => ({
    name,
    set: () => set(index),
    at: frontOf(index),
    d: 16.5,
    el: 0.68,
    az: 0.12,
  })),
}));

// The festival of drunkenness, by night and in the morning, as it is seen in the game. Memphis has grown, and Edfu is small.
const festivalForm = ([name, part, city, from]) => ({
  name,
  set: () => city === 1 && growCity(city, 75),
  view: () => viewOfFestival(city, part, Math.min(ageOfFestival(), 99)),
  at: frontOf(city),
  last() {
    waitForNight(part === "dawn");
    beginFestival(city, part);
  },
  lead: from,
  seconds: SCENES[part].takes - from,
  rate: 24,
});
const festival = {
  id: "festival",
  group: "cities",
  name: "The festival of drunkenness",
  forms: [
    ["The night", "night", 1, 0],
    ["The morning", "dawn", 1, 0],
    ["The night in a small city", "night", 7, 0],
  ].map(festivalForm),
};

// The scribes' guild sends somebody down to the vineyard when the jars are shut. Shown from the city, and at the vineyard.
const scribesBoat = {
  id: "scribes-boat",
  group: "cities",
  name: "A scribe comes to label the wine",
  forms: [
    ["Sets out", 0.4],
    ["Arrives at the vineyard", 3],
  ].map(([name, lead], arrives) => ({
    name,
    set() {
      state.season = 2;
      state.turn = 23;
      state.aud = 4;
      state.last = [{}, {}, { vines: 2 }];
      cityCrews().forEach((crew) => crew.city === 2 && makeGuildOf(crew, "winemakers"));
      cityCrews().forEach((crew) => crew.city === (arrives ? 0 : 1) && makeGuildOf(crew, "scribes"));
    },
    last() {
      state.season = 0;
      state.turn = 24;
      showState(true);
    },
    at: () => {
      const { x, z } = workSpot("vines");
      return arrives ? [x - 1.6, z - 0.8] : [CITY_SPOTS[1].x - 1.6, riverZ(CITY_SPOTS[1].x - 1.6) - 2.6];
    },
    d: 9,
    el: 0.5,
    lead,
    seconds: 12,
  })),
};

const march = (city, more) => {
  growCity(city, 75);
  state.invasion = { id: 1, foe: "libya", why: "hunger", city, n: 3, began: 23, at: 25, ask: [], ...more };
};
const enemies = {
  id: "enemy-camp",
  group: "cities",
  name: "An enemy at Sais",
  forms: [
    { name: "Camped on the hills", set: () => march(5, { here: 1 }) },
    {
      name: "Holding the city",
      set: () => {
        march(5, { over: "lost" });
        state.cities[5].wrecked = 1;
        Object.assign(state.cities[5].statue, { cut: 1, enemy: 1 });
        state.cities[5].held = { turn: state.turn };
      },
    },
    {
      name: "Given land beside it",
      set: () => {
        march(5, { over: "settled" });
        state.cities[5].settlers = 1;
      },
    },
  ].map((form) => ({
    ...form,
    at: () => [cityModels[5].x + 0.6, cityModels[5].z - 3],
    d: 17,
    el: 0.6,
    az: 2.85,
  })),
};

// The Medjay by the royal tombs with a large school, and in the streets when they're hard and when they're patient.
const THEBES = CITIES.findIndex(({ id }) => id === "wst");
const police = (more) => () => {
  growCity(THEBES, 75);
  newChief();
  Object.assign(state.medjay, more);
};
// Beside a patrol in the city, or a chase.
const thebesStreets = (runsHome) => ({
  follows: true,
  at() {
    const one = globalThis.patrolIn(THEBES, runsHome);
    return one ? [one.x, one.z] : [cityModels[THEBES].x, cityModels[THEBES].z + 1.2];
  },
  d: 1.6,
  el: 0.8,
  az: 0.1,
});
const medjay = {
  id: "medjay",
  group: "cities",
  name: "The Medjay",
  forms: [
    {
      name: "Their post and the school for scouts",
      set: police({ school: { level: 3, pupils: "desert", since: 1, ready: 0 } }),
      at: () => [MEDJAY_POST.x, MEDJAY_POST.z],
      d: 8,
      el: 0.62,
      az: 0.2,
    },
    { name: "Hard", set: police({ manner: 1, fear: 80, crime: 15 }), ...thebesStreets() },
    {
      name: "Patient, with more thieves about",
      set: police({ manner: -1, fear: 5, crime: 72 }),
      ...thebesStreets(true),
    },
    {
      name: "Guarding a canal that is being dug",
      set() {
        const crew = cityCrews().find(({ city }) => city === 7);
        makeGuildOf(crew, "builders");
        crew.place = "works";
        state.roads = {
          list: [{ id: "edfu", done: 0.5, sand: 0, fields: 0, begun: 1, reign: 1, king: "Ramses" }],
          now: "edfu",
          led: 1,
        };
        Object.assign(state, { grain: 90, stone: 20 });
        police({ guards: { works: 1 } })();
      },
      at: () => {
        const { x, z } = roadAt("edfu", 0.5);
        return [x, z];
      },
      d: 6,
      el: 0.65,
      az: 0.2,
    },
    {
      name: "Guarding the gold mine",
      set() {
        police({ guards: { mine: 1 } })();
        cityCrews()
          .slice(0, 1)
          .forEach((crew) => (crew.place = "mine"));
        state.at.mine = 2;
      },
      at: () => [workSpot("mine").x - 0.6, workSpot("mine").z + 0.8],
      d: 10,
      el: 0.6,
      az: 0.2,
    },
  ],
};

const wallPieces = {
  id: "city-wall",
  group: "cities",
  name: "The new city wall",
  forms: [
    ["Wall", "cityWall"],
    ["Tower", "cityWallTower"],
    ["Gate", "cityWallGate"],
    ["Ruined", "cityWallRuin"],
  ].map(([name, kind]) => ({ name, model: () => landModel(kind) })),
};

// ---- Statues and buildings that cities put up ----

const models = (id, group, name, list, camera) => ({
  id,
  group,
  name,
  forms: list.map(([form, kind, more]) => ({
    name: form,
    model: () => landModel(kind),
    ...camera,
    ...more,
  })),
});
const statues = [
  models(
    "town-statues",
    "statues",
    "Other statues in the cities",
    [
      ["Kneeling pharaoh", "kneelingPharaoh"],
      ["Sphinx", "sphinx"],
      ["Lion goddess", "lionGoddess"],
      ["Scribe", "scribeStatue"],
      ["Naming stone", "namingStone", { az: 0.25 }],
    ],
    {},
  ),
];
const cityWorks = models(
  "city-works",
  "buildings",
  "What cities build by themselves",
  [
    ["School", "school"],
    ["Library", "library"],
    ["Granary", "granary"],
    ["Masons’ yard", "masonsYard"],
    ["Barracks", "cityBarracks"],
    ["Archery range", "archeryRange"],
    ["Fire tower", "fireTower"],
    ["Garden and pool", "pool"],
  ],
  { el: 0.5 },
);

const MONUMENTS = [
  ["pyramid", "Your pyramid"],
  ["temple", "Your temple"],
  ["obelisks", "Your obelisks"],
  ["fort", "Your fort"],
  ["quay", "Your quay"],
];
const monuments = MONUMENTS.map(([type, name]) => ({
  id: "monument-" + type,
  group: "buildings",
  name,
  forms: forms(["Just begun", "Half built", "Almost done", "Finished"], (i) => ({
    model: () => monumentModel(type, [0.15, 0.5, 0.85, 1][i]),
    el: 0.4,
  })),
}));

const houses = models(
  "houses",
  "buildings",
  "Houses",
  [
    ["Reed hut", "hut"],
    ["Brick house", "houseLow"],
    ["With an awning", "houseAwning"],
    ["Two floors", "houseTall"],
    ["Whitewashed", "houseWhite"],
    ["Left empty", "houseEmpty"],
    ["Fallen in", "ruin"],
    ["Under the sand", "drift"],
  ],
  { el: 0.45 },
);

// ---- A mine that is supposed to be finished ----

const secretMine = {
  id: "secret-mine",
  group: "towns",
  name: "A mine that was called finished",
  note: "The master of the miners lied, and his own people are still digging",
  forms: [
    "An old fire and fresh tracks",
    "They dig, and a boy keeps watch",
    "Loading the donkeys",
    "Out by the back",
  ].map((name, month) => ({
    name,
    set() {
      const said = { turn: 12, until: 15, lie: 1, guild: 1, secret: { since: 21, taken: 4 } };
      state.mines = {
        at: { gold: "thebes" },
        seams: { thebes: { metal: "gold", left: 40, was: 60, guess: 50, shut: 20, said } },
      };
      settleMines();
      landMemory().crafts.mine = { work: 40, idle: 0 };
      state.aud = 4 - month;
    },
    at: () => [SEAMS.thebes.x + (month === 3 ? 9 : 4.2), SEAMS.thebes.z + (month === 3 ? 5.6 : 3)],
    d: 11,
    el: 0.62,
    seconds: 8,
    wait: month === 3 ? 4 : 12,
  })),
};

// ---- Farms and towns ----

const farmSpot = () => FARM_SPOTS.thebes.find((spot) => spot.row === 1 && spot.x > 52);
const farm = {
  id: "farm",
  group: "towns",
  name: "A farm",
  forms: [
    ["First hut", 0, 0],
    ["Farmhouse", 5, 0],
    ["Village", 20, 0],
    ["Shut up", 20, 4],
    ["Fallen in", 20, 8],
    ["Under the sand", 20, 20],
  ].map(([name, age, idle]) => ({
    name,
    set() {
      const { farms } = landMemory();
      const count = FARM_SPOTS.thebes.length;
      farms.thebes = { age: Array(count).fill(age), idle: Array(count).fill(idle) };
    },
    at: () => [farmSpot().x, farmSpot().z + farmSpot().side * 0.3],
    d: 9,
    el: 0.65,
  })),
};

const towns = Object.entries(SETTLEMENTS).map(([id, { n }]) => ({
  id: "town-" + id,
  group: "towns",
  name: n,
  forms: [
    ["The first families", { size: 4, most: 4, idle: 0 }],
    ["Its own landmark", { size: 10, most: 10, idle: 0, landmark: 1 }],
    ["A real town", { size: 22, most: 22, idle: 0, landmark: 1, built: "market" }],
    ["Left empty", { size: 0, most: 22, idle: 2, landmark: 1 }],
  ].map(([name, town]) => ({
    name,
    set: () => (landMemory().settlements = { [id]: { ...town } }),
    at: () => [SETTLEMENT_SPOTS[id].x, SETTLEMENT_SPOTS[id].z + 0.4],
    d: 12.5,
    el: 0.65,
  })),
}));

// The towns that grow out of what the pharaoh does, each at a village, a town and, far from any city, a city of its own.
const GROWING = {
  "helper:7": { trade: "soldiers" },
  "helper:1": { trade: "builders" },
  "helper:6": { trade: "keepers" },
  "helper:4": { trade: "merchants" },
  "canal:fayum": {},
  "mine:west": {},
  "mine:first": {},
  "stop:coast": {},
  "fort:kush": {},
};
const governed = { kind: "liked", since: 1, reign: 1, person: { n: "Hori", r: "", look: {} } };
const TOWN_GODS_SHOWN = {
  "mine:west": { name: "hathor" },
  "mine:first": { name: "amun", from: 4 },
  "canal:fayum": { name: "heryshef", from: 2 },
  "stop:coast": { name: "anubis" },
  "fort:kush": { name: "khnum", from: 8 },
};
const growing = Object.entries(GROWING).map(([id, more]) => ({
  id: "growing-" + id.replace(":", "-"),
  group: "towns",
  name: id,
  forms: [
    ["The first families", 4],
    ["A town", 11],
    ["A city", 23],
    ["Emptying", 5, 11],
    ["A village that digs for water", 6],
  ]
    .filter(
      ([, size]) => (size < 20 || !id.startsWith("helper")) && (size !== 6 || /^(mine|stop|fort)/.test(id)),
    )
    .map(([name, size, most = size]) => ({
      name,
      set: () =>
        (state.growingTowns = {
          used: {},
          list: {
            [id]: {
              ...{ size, most, idle: 0, since: 1, ...more },
              ...(id in TOWN_GODS_SHOWN
                ? { god: TOWN_GODS_SHOWN[id], temple: TEMPLE_GROWS_AT.filter((from) => most >= from).length }
                : {}),
              ...(size > 20 ? { governor: governed } : {}),
              ...(id.startsWith("canal") || size < 6
                ? {}
                : { water: { dug: size === 6 ? 1 : 3, since: state.turn - 9 } }),
            },
          },
        }),
      at: () => [GROWING_SPOTS[id].x, GROWING_SPOTS[id].z + (GROWING_SPOTS[id].pool ? 1.6 : 0.6)],
      d: 12.5,
      el: 0.65,
    })),
}));

// A canal to a village that had no water, half dug and years later. The camera looks along it from the end where the village is.
const townCanals = ["mine:first", "mine:west", "stop:kush"].map((id) => ({
  id: "canal-to-" + id.replace(":", "-"),
  group: "towns",
  name: "A canal to " + id,
  forms: [
    ["Being dug", 6, 0.8, 0.5],
    ["Years later", 16, 1, 1],
  ].map(([name, size, done, fields]) => ({
    name,
    set: () => {
      const canal = canalTo(id);
      state.growingTowns = { used: {}, list: { [id]: { size, most: size, idle: 0, since: 1 } } };
      state.roads = {
        list: [
          ...(TOWN_CANALS[canal].after ? [{ id: TOWN_CANALS[canal].after, done: 1, fields: 1 }] : []),
          { id: canal, done, fields },
        ].map((road) => ({ ...road, sand: 0, begun: 1, reign: 1, king: state.king.n })),
        now: done < 1 ? canal : null,
      };
    },
    at: () => {
      const { x, z } = roadAt(canalTo(id), 0.75);
      return [(x + GROWING_SPOTS[id].x) / 2, (z + GROWING_SPOTS[id].z) / 2 - 1];
    },
    d: 17,
    el: 0.75,
  })),
}));

// A wood far out in a valley, with its road and the town that lives off it.
const woodTowns = ["valley9", "valley3", "valley11"].map((wood) => ({
  id: "wood-town-" + wood,
  group: "towns",
  name: "A town beside a wood, " + wood,
  forms: [
    ["The trees that came up by themselves", 0, 10, 0.6],
    ["The first families", 5, 18, 1],
    ["Years later", 20, 38, 1],
  ].map(([name, size, trees, done]) => ({
    name,
    set: () => {
      const id = "wood:" + wood;
      state.growingTowns = {
        used: {},
        list: size
          ? {
              [id]: {
                ...{ size, most: size, idle: 0, since: 1, god: { name: "hathor" } },
                temple: TEMPLE_GROWS_AT.filter((from) => size >= from).length,
                ...(size > 15 ? { governor: governed } : {}),
              },
            }
          : {},
      };
      woods().valleys[wood] = { since: 1 };
      woods().trees[wood] = Array.from({ length: 40 }, (_, i) =>
        i >= trees ? -1 : i < 10 ? 18 : i % 5 === 2 ? 0 : 18 - ((i * 7) % 17),
      );
      state.roads = {
        list: [{ id: "wood:" + wood, done, sand: 0, begun: 1, reign: 1, king: state.king.n }],
        now: done < 1 ? "wood:" + wood : null,
      };
    },
    at: () => {
      const { x, z } = GROWING_SPOTS["wood:" + wood];
      return [(x + WOODS[wood][0].x) / 2, (z + WOODS[wood][0].z) / 2 + 0.8];
    },
    d: 17,
    el: 0.7,
  })),
}));

const desert = {
  id: "desert",
  group: "towns",
  name: "An oasis in the desert",
  forms: forms(["Bare", "A well", "Trees and a hut", "A garden", "Fully alive"], (stage) => ({
    set: () => (landMemory().desert = { alive: stage ? 2 + stage * 3 : 0, most: stage ? 2 + stage * 3 : 0 }),
    at: () => [DESERT_PLACES[1].x, DESERT_PLACES[1].z],
    d: 12,
    el: 0.65,
  })),
};

// ---- Boats ----

const weaversGuild = () =>
  makeGuildOf(
    cityCrews().find((crew) => crew.city === 4),
    "weavers",
  );
// The first boat that ties up there.
let tiedUpAt = null;
const atTheWeavers = {
  last() {
    tiedUpAt = null;
    weaversGuild();
    for (let i = 0; i < 4000 && boatAtTheWeavers()?.doing !== "ties"; i++) {
      drawFrame(1 / 12);
    }
    const boat = boatAtTheWeavers();
    tiedUpAt = boat && [boat.x, riverZ(boat.x) + boat.d];
  },
  at: () => tiedUpAt ?? [cityModels[4].x, riverZ(cityModels[4].x)],
  seconds: 24,
  d: 6,
  el: 0.7,
};
const boats = [
  {
    id: "felucca",
    group: "boats",
    name: "Felucca",
    forms: [
      ["A patched sail", () => onStand([felucca("poor")])],
      ["A weavers’ guild’s sail", () => onStand([felucca("fine")])],
      ["Tied up", () => landModel("feluccaTiedUp")],
    ].map(([name, model]) => ({ name, model, el: 0.2, az: 1.1 })),
  },
  {
    id: "cedar-boat",
    group: "boats",
    name: "Cedar cargo boat",
    forms: [
      ["Going south, under a patched sail", () => onStand([cedarBoat({ kind: "poor" })])],
      ["Under a weavers’ guild’s sail", () => onStand([cedarBoat({ kind: "fine" })])],
      ["Going north, rowed", () => landModel("cedarBoatRowing")],
      ["Tied up", () => landModel("cedarBoatTiedUp")],
    ].map(([name, model]) => ({ name, model, el: 0.25, az: 1.1 })),
  },
  {
    id: "sails",
    group: "boats",
    name: "Sails on the river",
    note: "Big and whole for as long as there’s a weavers’ guild",
    forms: [
      { name: "Without a weavers’ guild" },
      { name: "With one", set: weaversGuild },
      { name: "A boat gets the guild’s sail at the weavers’ town", ...atTheWeavers },
    ].map((form) => ({
      at: () => [metalBoats()[0].x + 0.6, metalBoats()[0].z],
      follows: true,
      wait: 3,
      d: 10,
      el: 0.5,
      ...form,
      set() {
        fleet();
        feluccas();
        const load = { metal: "copper", from: 1, to: 7, months: 1, of: 2, n: 3 };
        state.metals.loads.push(
          { ...load, id: 1, by: "boat", boat: fleet().boats[0].id },
          { ...load, id: 2, by: "felucca", metal: "linen", n: 2 },
        );
        form.set?.();
      },
    })),
  },
  models("merchant-boat", "boats", "Merchants’ boat", [["Tied up at their landing", "merchantBoat"]], {
    az: 1.1,
  }),
  models("reed-boat", "boats", "Reed boat", [["Fishermen’s boat", "canoe"]], { az: 1.1 }),
  {
    id: "barge",
    group: "boats",
    name: "Your barge",
    forms: [
      { name: "At the palace quay", at: () => [barge.st.x, riverZ(barge.st.x) - 0.6], d: 8.5, el: 0.5 },
      {
        name: "Sailing",
        then: () => barge.sailTo(60, 1, 60),
        wait: 4.5,
        follows: true,
        at: () => [barge.st.x, riverZ(barge.st.x)],
        d: 8.5,
        el: 0.5,
      },
      {
        name: "The army leaves",
        then: () => (state.away = { n: 3 }),
        wait: 2,
        at: () => [24, riverZ(24)],
        d: 13,
      },
    ],
  },
];

// ---- The river and the seasons ----

const wholeValley = { at: [61, riverZ(61) + 2], d: 25, el: 0.6 };
const river = [
  {
    id: "seasons",
    group: "river",
    name: "The three seasons",
    forms: forms(["Flood", "Planting", "Harvest"], (season) => ({
      set: () => (state.season = season),
      wait: 14,
      ...wholeValley,
    })),
  },
  {
    id: "floods",
    group: "river",
    name: "How high the flood comes",
    forms: ["low", "fair", "good", "over"].map((flood, i) => ({
      name: ["Too low", "Fair", "Good", "Too high"][i],
      set: () => Object.assign(state, { season: 0, flood }),
      wait: 14,
      ...wholeValley,
    })),
  },
  {
    id: "lands",
    group: "river",
    name: "The lands around Egypt",
    forms: [
      ["Nubia: Kerma", [NUBIAN_PLACES.kerma.x, NUBIAN_PLACES.kerma.z], 22],
      ["Nubia: Napata", [NUBIAN_PLACES.napata.x, NUBIAN_PLACES.napata.z - 3], 24],
      ["Libya", [LIBYAN_CAMPS[0].x, LIBYAN_CAMPS[0].z], 15],
      ["Canaan", [Object.values(CANAAN_TOWNS)[0].x, Object.values(CANAAN_TOWNS)[0].z], 20],
    ].map(([name, at, d]) => ({ name, at, d, el: 0.65 })),
  },
];

// ---- Guilds that work at home. A month of theirs takes a minute on the map ----

const GUILD_WORK = {
  scribes: ["Scribes", ["Letters in the sand", "Making papyrus", "Copying", "Rolls go to the palace"]],
  artists: ["Artists", ["Colours are ground", "The figures are cut", "They’re painted", "The gold goes on"]],
  merchants: ["Merchants", ["Packing", "Bargaining", "Loading the boat", "Home with cedar and gold"]],
  keepers: ["Keepers of the dead", ["Washing", "Wrapping in linen", "The coffins", "The last prayers"]],
  physicians: ["Physicians", ["Herbs are ground", "People wait their turn", "Medicines", "Clean linen"]],
};
const guilds = Object.entries(GUILD_WORK).map(([trade, [name, months]]) => ({
  id: "guild-" + trade,
  group: "work",
  name,
  forms: forms(months, (month) => ({
    set() {
      cityCrews();
      makeGuildOf(
        cityCrews().find((crew) => crew.city === (trade === "keepers" ? 6 : 4)),
        trade,
      ).how = "thriving";
      state.aud = 4;
    },
    then() {
      state.aud = 4 - month;
      showState();
    },
    wait: 38,
    at() {
      const [place] = globalThis.guildYards[trade].places();
      return [place.x, place.z + place.side * 0.15];
    },
    d: 6.4,
    el: 0.7,
    az: trade === "keepers" ? 2.9 : 0.15,
  })),
}));

// The reeds are cut on the bank and carried to a yard by the houses of the city.
const PAPYRUS_CITY = 7;
const papyrusGuild = {
  id: "guild-papyrusmakers",
  group: "work",
  name: "Papyrus makers",
  note: "Without a guild, all of it is done on the bank",
  forms: [
    ["Reeds are cut and packed", 1, "bank", 16],
    ["Baskets on their way to the guild", 1, "way", 42],
    ["Strips are laid and pressed", 2, "yard", 60],
    ["Sheets dry, and the baskets go back", 3, "yard", 22],
    ["Rolls are made up", 4, "yard", 22],
  ].map(([name, month, where, wait]) => ({
    name,
    set() {
      const crew = cityCrews().find(({ city }) => city === PAPYRUS_CITY);
      makeGuildOf(crew, "papyrusmakers");
      crew.place = "scrolls";
      state.aud = 4;
    },
    then() {
      state.aud = 5 - month;
      showState();
    },
    wait,
    follows: true,
    at() {
      const guild = [...globalThis.papyrusGuilds.values()].find(
        ({ city, yard }) => yard && city === PAPYRUS_CITY,
      );
      if (!guild) {
        return [cityModels[PAPYRUS_CITY].x, cityModels[PAPYRUS_CITY].z];
      }
      const { bank, yard } = guild;
      const share = { bank: 0.08, way: 0.5, yard: 1 }[where];
      return [bank.x + (yard.x - bank.x) * share, bank.z + (yard.z - bank.z) * share];
    },
    d: where === "way" ? 7 : 4,
    el: 0.65,
    az: 0.2,
  })),
};

export const THINGS = [
  ...gods,
  ...BROKEN_THINGS,
  ...LOST_TEMPLE_THINGS,
  ...FALLS,
  ...RAIDS,
  ...statues,
  ...cities,
  ...DISTRICT_THINGS,
  MEMPHIS_CLIP,
  MEMPHIS_VIEWS,
  OTHER_CITY_VIEWS,
  TEMPLES_BY_GOD,
  GIZA_VIEWS,
  SPHINX_ALONE,
  festival,
  scribesBoat,
  enemies,
  medjay,
  wallPieces,
  cityWorks,
  ...monuments,
  houses,
  farm,
  ...towns,
  ...growing,
  ...townCanals,
  ...woodTowns,
  desert,
  secretMine,
  ...boats,
  ...river,
  ...JOB_THINGS,
  ...DITCH_THINGS,
  ...TOGETHER_THINGS,
  ...guilds,
  papyrusGuild,
];
