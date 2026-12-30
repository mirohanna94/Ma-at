// Every job, filmed in each month of the season: where to look, and what has to be true for the work to be going on.
// things.js turns these into forms.
import { state } from "../../src/rules/state.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { placeEveryone, sendCrew } from "../../src/rules/orders.js";
import { showState, buildingSpot } from "../../src/art/show-state.js";
import { drawFrame } from "../../src/movement/frame.js";
import { landPassesSeason } from "../../src/rules/land.js";
import { workSpot, riverZ, CITY_SPOTS } from "../../src/map/geography.js";
import { fieldEdge } from "../../src/map/river-shape.js";
import { YARDS, BANK_SPOTS, PLOTS } from "../../src/map/river-life-spots.js";
import { WOODS } from "../../src/map/wood-spots.js";
import { landIsFree } from "../../src/movement/river-yards.js";
import { bankWorkStandsOn } from "../../src/movement/bank-work.js";
import { plotIsWorked } from "../../src/movement/river-fields.js";
import { metalYard } from "../../src/movement/jobs/metal-shops.js";
import { carversYard } from "../../src/movement/statue-carvers.js";
import { receive } from "../../src/rules/metals.js";
import { makeFromCopper } from "../../src/rules/copper-goods.js";
import { beginBlock, carveNext } from "../../src/rules/statues.js";
import { cutTheWoods, woods, treesToCut, placesToPlant } from "../../src/rules/acacia.js";
import { fleet } from "../../src/rules/boats.js";
import { feluccas } from "../../src/rules/feluccas.js";
import { metalBoats } from "../../src/movement/metal-boats.js";
import { donkeyTrains } from "../../src/movement/donkey-trains.js";
import { cityModels } from "../../src/art/city-models.js";

const crewOf = (city) => cityCrews().find((one) => one.city === city);
const spot = (place, along = 0, away = 0) => {
  const p = workSpot(place);
  return [p.x + along, p.z + away];
};
const yard = (trade, near) => {
  const y = YARDS.filter(
    (one) =>
      one.trade === trade && one.chance < 0.97 && landIsFree(one) && !bankWorkStandsOn(one.x, one.side),
  ).sort((a, b) => (b.side - a.side) * 100 + Math.abs(a.x - near) - Math.abs(b.x - near))[0];
  return [y.x, y.z];
};
const bank = (city) => {
  const m = cityModels[city];
  const side = m.z > riverZ(m.x) ? 1 : -1;
  return [m.x, riverZ(m.x) + side * 2.4];
};

// where() gives the middle of the picture, d how far the camera is, and dx and dz move the picture a little. months is how
// many months to film, or which. young land has had less time for things to grow over the place.
const JOBS = {
  sowing: {
    az: -0.55,
    el: 0.95,
    dz: -0.7,
    season: 1,
    d: 8,
    where: () => {
      const p = PLOTS.filter((q) => plotIsWorked(q, 0.95) && q.side > 0 && q.chance < 0.4 && q.x > 0).sort(
        (a, b) => Math.abs(a.x - 44) - Math.abs(b.x - 44),
      )[0];
      return [p.x, riverZ(p.x) + p.side * 1.9];
    },
  },
  reaping: {
    az: -0.55,
    el: 0.95,
    dz: -0.7,
    season: 2,
    d: 8,
    where: () => JOBS.sowing.where(),
  },
  threshing: { az: 2.7, dz: 0.2, season: 2, young: 1, d: 6.5, where: () => yard("bricks", 25) },
  bread: { dz: -0.8, season: 1, d: 10, at: { ovens: 2 }, where: () => spot("ovens") },
  vines: { season: 1, d: 14, at: { vines: 3 }, where: () => spot("vines", 0, 0.8) },
  grapes: { season: 2, d: 14, at: { vines: 3 }, where: () => spot("vines", 0, 0.8) },
  canals: { season: 1, d: 13, at: { canals: 3 }, where: () => spot("canals") },
  fishing: {
    season: 0,
    d: 10,
    months: 1,
    where: () => {
      const s = BANK_SPOTS.filter((b) => b.chance < 0.5 && b.x > 20 && b.side > 0)[0];
      return [s.x, riverZ(s.x) + 1.8];
    },
  },
  shaduf: {
    season: 1,
    d: 6.5,
    months: 1,
    where: () => {
      const i = BANK_SPOTS.findIndex(
        (b, n) => b.x > 5 && b.chance < 0.8 && b.side > 0 && [0, 3, 6].includes((n * 3 + 1) % 7),
      );
      const s = BANK_SPOTS[i];
      return [s.x, riverZ(s.x) + 1.7];
    },
  },
  bricks: { dz: -0.7, season: 0, young: 1, d: 6.5, where: () => yard("bricks", 25) },
  storeroom: { dz: -0.7, season: 1, young: 1, d: 6.5, where: () => yard("bricks", 25) },
  pots: { dz: -0.7, season: 1, young: 1, d: 6.5, months: 2, where: () => yard("pots", 20) },
  papyrus: { dz: 0.3, season: 1, d: 8, crew: [3, "scrolls"], shop: "scrolls" },
  linen: { el: 0.75, dz: -0.6, young: 1, season: 1, d: 8, crew: [5, "looms"], shop: "looms" },
  acacia: {
    dx: 0.5,
    el: 0.75,
    dz: 0.9,
    young: 1,
    season: 1,
    d: 10,
    crew: [2, "wood"],
    set: () => {
      woods();
      cutTheWoods("all");
    },
    where: () => {
      const s = WOODS[2][treesToCut(2)[1]];
      return [s.x, s.z];
    },
  },
  planting: {
    months: [1],
    el: 0.75,
    dz: -2.1,
    young: 1,
    season: 1,
    d: 9,
    crew: [2, "wood"],
    set: () => {
      woods();
      cutTheWoods("plant");
    },
    where: () => {
      const p = placesToPlant(2);
      const s = WOODS[2][p[1].i ?? p[1]];
      return [s.x, s.z];
    },
  },
  quarry: { season: 1, d: 13, at: { quarry: 4 }, where: () => spot("quarry") },
  hauling: {
    grow: 0,
    season: 0,
    young: 1,
    d: 13,
    months: 2,
    where: () => {
      const y = yard("stone", 25);
      return [y[0], (y[1] + riverZ(y[0]) + fieldEdge(y[0])) / 2];
    },
  },
  statue: {
    az: 2.8,
    el: 0.95,
    dz: -0.7,
    young: 1,
    season: 1,
    d: 7,
    crew: [6, "statues"],
    set: () => {
      carveNext("pharaoh");
      beginBlock(crewOf(6)).done = 1;
    },
    where: () => {
      const y = carversYard(6);
      return [y.x, y.z];
    },
  },
  sphinx: {
    months: [2, 4],
    az: 2.8,
    el: 0.95,
    dz: -0.7,
    young: 1,
    season: 1,
    d: 7,
    crew: [6, "statues"],
    set: () => {
      carveNext("god");
      beginBlock(crewOf(6)).done = 1;
    },
    where: () => {
      const y = carversYard(6);
      return [y.x, y.z];
    },
  },
  building: {
    dz: -2,
    young: 1,
    season: 1,
    d: 11,
    at: { site: 4 },
    set: () => {
      state.site = { at: "abyhill", type: "temple", p: 12, c: 24 };
    },
    where: () => [buildingSpot[0], buildingSpot[1] + 1],
  },
  oldtemple: { season: 1, d: 14, at: { old: 3 }, where: () => spot("old") },
  gold: { dz: -1.6, season: 1, d: 12, at: { mine: 4 }, where: () => spot("mine", -1, 1) },
  copper: { dz: -1, season: 1, d: 11, at: { copper: 3 }, where: () => spot("copper", -1, 0.5) },
  refiners: { dz: -0.5, season: 1, d: 6, crew: [1, "refine"], set: () => receive("gold", 4, 1), metal: 1 },
  smiths: {
    az: -0.35,
    el: 1.0,
    dz: -0.9,
    young: 1,
    season: 1,
    d: 6,
    crew: [7, "smithy"],
    set: () => receive("copper", 4, 7),
    metal: 7,
  },
  bowls: {
    az: -0.35,
    el: 1.0,
    dz: -0.9,
    young: 1,
    season: 1,
    d: 6,
    months: [4],
    crew: [7, "crafts"],
    set: () => {
      receive("copper", 4, 7);
      makeFromCopper("homes");
    },
    metal: 7,
  },
  doors: {
    az: -0.35,
    el: 1.0,
    dz: -0.9,
    young: 1,
    season: 1,
    d: 6,
    months: [4],
    crew: [7, "crafts"],
    set: () => {
      receive("copper", 4, 7);
      makeFromCopper("temples");
    },
    metal: 7,
  },
  soldiers: { season: 1, d: 9, dx: 1.8, dz: -1.6, at: { barracks: 4 }, where: () => spot("barracks") },
  cedar: {
    dz: -0.3,
    season: 1,
    d: 7.5,
    set: () => {
      fleet();
      feluccas();
      state.fleet.building = 1;
    },
    where: () => {
      const x = CITY_SPOTS[1].x + 6.6;
      return [x, riverZ(x) + CITY_SPOTS[1].s * (fieldEdge(x) + 0.4)];
    },
  },
  feluccas: {
    dz: -0.3,
    season: 1,
    d: 8,
    set: () => {
      fleet();
      feluccas().making = 1;
    },
    where: () => {
      const x = CITY_SPOTS[1].x + 10;
      return [x, riverZ(x) + CITY_SPOTS[1].s * (fieldEdge(x) + 0.4)];
    },
  },
  boats: {
    season: 1,
    d: 11,
    months: 1,
    set: () => {
      feluccas();
      fleet();
      state.metals.loads.push(
        {
          id: 1,
          metal: "copper",
          to: 1,
          from: 40,
          months: 1,
          of: 1,
          by: "cedar",
          boat: fleet().boats[0].id,
          n: 3,
        },
        { id: 2, metal: "linen", to: 1, from: 44, months: 1, of: 1, by: "felucca", n: 2 },
      );
    },
    follow: () => {
      const b = metalBoats()[0];
      return [b.x + 1, b.z];
    },
  },
  donkeys: {
    season: 1,
    d: 8,
    az: 2.8,
    young: 1,
    months: 1,
    set: () => {
      state.metals.loads.push({
        id: 3,
        metal: "copper",
        to: 7,
        from: 42,
        months: 4,
        of: 4,
        by: "donkey",
        n: 3,
      });
    },
    follow: () => {
      const b = donkeyTrains()[0];
      return [b.x - 0.9, b.z];
    },
  },
};

// What each month of a job is called on the page.
const WORDS = {
  sowing: [
    "Ploughing and sowing",
    [
      "The first furrows",
      "A quarter of the strip each month",
      "The first rows are green",
      "All of it is sown",
    ],
  ],
  reaping: [
    "The harvest",
    [
      "The first rows are cut",
      "The grain is cut with sickles",
      "The sheaves are gathered",
      "Only stubble is left",
    ],
  ],
  threshing: [
    "Threshing",
    [
      "Cows tread the grain out",
      "The chaff blows away",
      "The scribe counts the sacks",
      "The heap is at its highest",
    ],
  ],
  bread: ["Bakers", ["Grain comes in", "It’s ground to flour", "The ovens are lit", "People come for bread"]],
  vines: [
    "The vineyard, planting",
    ["Bare canes are tied up", "The first leaves", "The vines are in full leaf", "Small green grapes"],
  ],
  grapes: [
    "The vineyard, harvest",
    ["The grapes darken", "Heavy with purple grapes", "Picked row by row", "Trodden in the vat"],
  ],
  canals: [
    "Canal diggers",
    ["The reeds are cut", "The mud is dug out", "The banks are made good", "The water runs in"],
  ],
  shaduf: ["Watering the fields", ["A bucket on a long pole lifts water out of the river"]],
  fishing: ["Fishermen", ["In the flood they cast their nets from reed boats"]],
  bricks: [
    "Brickmakers",
    [
      "Mud from the flood goes into moulds",
      "The bricks dry in the sun",
      "The first stacks",
      "Enough to build with",
    ],
  ],
  storeroom: [
    "Building a storeroom",
    ["The first bricks are laid", "The walls go up", "Almost at the top", "Ready for the harvest"],
  ],
  pots: ["Potters and the market", ["Pots are made and fired", "People sell from mats beside the road"]],
  papyrus: [
    "Papyrus makers",
    [
      "The reeds are cut",
      "The strips are laid and pressed",
      "The sheets dry in the sun",
      "The rolls go down to the boat",
    ],
  ],
  linen: [
    "Linen makers",
    ["The flax is pulled", "It’s soaked and spun", "It’s woven", "The cloth whitens in the sun"],
  ],
  acacia: [
    "Woodcutters",
    ["The first tree", "The branches come off", "The logs are stacked", "They’re carried to the river"],
  ],
  planting: ["Planting acacia", ["Holes are dug and young trees go in"]],
  quarry: [
    "Stonecutters",
    [
      "A great stone is marked in red",
      "The granite is pounded away around it",
      "It’s levered on to a sledge",
      "It’s hauled to a raft",
    ],
  ],
  hauling: ["Hauling stone", ["A team pulls the sledge down to the water", "A raft takes the blocks away"]],
  statue: [
    "Statue carvers",
    [
      "The pharaoh begins to come out of the block",
      "The face and shoulders",
      "The arms and hands",
      "Closer every month",
    ],
  ],
  sphinx: ["Sphinx carvers", ["The head comes out of the granite first", "Then the back"]],
  building: [
    "Builders",
    ["Stone comes by sledge", "A ramp climbs beside the walls", "The ramp grows", "The painters come"],
  ],
  oldtemple: [
    "Taking the old temple apart",
    [
      "Ladders go up, and the old priest comes out",
      "The columns are pulled over",
      "More of them fall",
      "The stone is dragged away",
    ],
  ],
  gold: [
    "Gold miners",
    [
      "Fires crack the rock",
      "The rock is broken up",
      "It’s washed on sloping tables",
      "The gold is packed in jars",
    ],
  ],
  copper: [
    "Copper miners",
    ["The ore is dug", "Charcoal is burnt", "The furnaces are lit", "The bars are stacked"],
  ],
  refiners: [
    "Gold refiners",
    ["The gold comes in", "The furnace is lit", "It’s melted and beaten", "The bars are ready"],
  ],
  smiths: [
    "Weapon makers",
    ["The copper comes in", "The furnace is lit", "The first spears", "The racks are full"],
  ],
  bowls: ["Coppersmiths", ["Bowls and mirrors for people’s homes"]],
  doors: ["Coppersmiths", ["Doors for the temples"]],
  soldiers: ["Soldiers", ["They fight straw men", "Archery", "Wrestling and stick fighting", "The parade"]],
  cedar: ["Cedar boat builders", ["The keel", "The ribs", "The hull closes", "Nearly ready for the water"]],
  feluccas: [
    "Felucca builders",
    ["The first one is started", "Three at a time", "The ribs go in", "The first is almost finished"],
  ],
  boats: ["Boats that carry goods", ["A cedar boat with copper, and feluccas with linen"]],
  donkeys: ["Donkey drivers", ["They carry what doesn’t fit on a boat"]],
};

const HANDS = {
  delta: 6,
  middle: 4,
  thebes: 5,
  canals: 2,
  ovens: 1,
  quarry: 2,
  barracks: 1,
  vines: 1,
  mine: 1,
  copper: 1,
};

function setUp(job) {
  Object.assign(state, { turn: 24 + job.season, season: job.season });
  state.metals = {
    id: 0,
    loads: [],
    store: {},
    heap: 0,
    arms: { men: 0, q: 0 },
    found: 1,
    herders: "left",
  };
  cityCrews();
  if (job.crew) {
    sendCrew(crewOf(job.crew[0]), job.crew[1]);
  }
  job.set?.();
  placeEveryone();
  for (let i = 0; i < (job.grow ?? (job.young ? 3 : 15)); i++) {
    state.season = i % 3;
    landPassesSeason({ ...state.at, ...HANDS });
  }
  state.season = job.season;
  Object.assign(state, { log: [], q: [], aud: 4 });
  Object.assign(state.at, { delta: 6, middle: 4, thebes: 5 }, job.at);
  if (job.season) {
    Object.assign(state.planted, { delta: 6, middle: 4, thebes: 5, vines: 3 });
  }
}

function middleOf(job) {
  let middle;
  if (job.follow) {
    middle = job.follow();
  } else if (job.where) {
    middle = job.where();
  } else if (job.metal !== undefined) {
    const { x, z, side } = metalYard(job.metal);
    middle = [x, z + side * 0.4];
  } else {
    middle = globalThis.bankPlace(job.crew[0]) ?? [cityModels[job.crew[0]].x, 0];
  }
  return [middle[0] + (job.dx ?? 0), middle[1] + (job.dz ?? 0)];
}

export const JOB_THINGS = Object.entries(WORDS).map(([id, [name, captions]]) => {
  const job = JOBS[id];
  const months = Array.isArray(job.months) ? job.months : [1, 2, 3, 4].slice(0, job.months ?? 4);
  return {
    id: "job-" + id,
    group: "work",
    name,
    forms: months.map((month, index) => ({
      name: captions[index],
      set: () => setUp(job),
      then() {
        state.aud = 5 - month;
        showState();
      },
      wait: 33,
      at: () => middleOf(job),
      follows: !!job.follow,
      d: job.d,
      az: job.az,
      el: job.el,
    })),
  };
});
