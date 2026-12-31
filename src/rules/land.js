// What the land remembers. Work done somewhere stays on the land, spreads, and falls apart when it is left.
// Nothing here changes the numbers of the game: it only decides what the map shows (src/art/living-land.js).
import { clamp } from "../lib/maths.js";
import { cityBuildsForItself } from "./city-growth.js";
import { desertPassesSeason } from "./desert.js";
import { settlementsPassSeason } from "./settlements.js";
import { growingTownsGrow } from "../growing-towns/towns.js";
import { harmPassesSeason } from "./city-harm.js";
import { greatCityPassesSeason } from "./great-cities.js";
import { state } from "./state.js";
import { FIELD_LANDS, LAND_NEWS } from "../text/land.js";
import { WORKPLACES } from "../text/places.js";

// No more than there are places for in src/map/land-spots.js. A field with every hand it can use keeps them all.
export const MOST_FARMS = { delta: 60, middle: 32, thebes: 40 };
export const MOST_DITCHES = 10;
export const MOST_HOUSES = 46;

// How many working seasons (two a year) it takes a farm to become the next thing.
const FARM_GROWTH = [1, 2, 3, 5, 9, 16];
export const VILLAGE = 5;
// How many working seasons a farm is left alone before it goes to weeds, is shut up, falls in, and is gone.
const FARM_DECAY = [1, 3, 6, 14];
const CRAFTS = ["quarry", "mine", "copper", "vines", "ovens", "barracks"];
const CRAFT_GROWTH = [1, 4, 9, 18, 32, 52];

const BAD_NEWS = [
  "washed",
  "emptied",
  "fallen",
  "silted",
  "leftAlone",
  "masonsGone",
  "cityShrinks",
  "pharaohFallen",
  "toolsDown",
  "townFades",
  "townEmpty",
  "helperFades",
  "farTownFades",
  "growingEmpty",
  "desertLeft",
];

const countPassed = (steps, value) => steps.filter((step) => value >= step).length;

export function farmSize(age) {
  return countPassed(FARM_GROWTH, age);
}

export function farmDecay(idle) {
  return countPassed(FARM_DECAY, idle);
}

// How big a workplace has become, 0 to 6, from all the hands that ever worked a season there.
export const craftSizeOf = (work) => countPassed(CRAFT_GROWTH, work);
export function craftSize(place) {
  return craftSizeOf(landMemory().crafts[place].work);
}

function freshCity(size) {
  return { size, most: size };
}

function emptyMemory() {
  return {
    farms: Object.fromEntries(Object.keys(MOST_FARMS).map((field) => [field, { age: [], idle: [] }])),
    ditches: 0,
    wet: 0,
    crafts: Object.fromEntries(CRAFTS.map((place) => [place, { work: 0, idle: 0 }])),
    towns: {},
    cities: state.cities.map((city, index) => freshCity(3 + ((index * 5) % 4))),
    news: [],
  };
}

// Games saved before the land remembered anything get the land their last year of work would have made.
export function landMemory() {
  if (!state.land) {
    state.land = emptyMemory();
    for (let turn = Math.max(0, state.turn - 30); turn < state.turn; turn++) {
      const season = turn % 3;
      rememberWork(state.last[season] || state.at, season);
    }
    state.land.news = [];
  }
  for (const place of CRAFTS) {
    state.land.crafts[place] ??= { work: 0, idle: 0 }; // older saves have no copper mine
  }
  return state.land;
}

function farmsPassSeason(where, season, report) {
  const land = state.land;
  if (season === 0) {
    // A flood that is too high takes the newest walls in every fourth farm, unless the dykes hold.
    if (state.flood === "over" && state.dyke < 0.35) {
      for (const field in land.farms) {
        const { age } = land.farms[field];
        let lost = 0;
        for (let i = 1; i < age.length; i += 4) {
          lost += age[i] > 1 ? 1 : 0;
          age[i] = Math.max(0, age[i] - 4);
        }
        if (lost > 1) {
          report("washed", ["farm", field, 1], 3 + lost, FIELD_LANDS[field]);
        }
      }
    }
    return;
  }
  for (const field in land.farms) {
    const { age, idle } = land.farms[field];
    const hands = where[field] || 0;
    const canKeep = Math.round((MOST_FARMS[field] * hands) / WORKPLACES[field].cap);
    const before = age.length;
    if (canKeep > before) {
      const opened = Math.min(canKeep - before, Math.ceil(hands * 0.6));
      for (let i = 0; i < opened; i++) {
        age.push(0);
        idle.push(0);
      }
      report(opened > 1 ? "farms" : "farm", ["farm", field, before], 2 + opened, FIELD_LANDS[field], opened);
    }
    // When the river comes up short, the water never reaches the farms at the edge.
    const reached = state.flood === "low" && season === 2 ? Math.ceil(canKeep * 0.7) : canKeep;
    let villages = 0;
    let lastVillage = 0;
    let emptied = 0;
    let lastEmptied = 0;
    let fallen = 0;
    let returned = 0;
    age.forEach((seasons, index) => {
      if (index < reached) {
        returned += idle[index] >= FARM_DECAY[1] ? 1 : 0;
        if (idle[index] >= FARM_DECAY[3]) {
          age[index] = 0;
        }
        idle[index] = 0;
        if (index < before) {
          age[index]++;
        }
        if (farmSize(age[index]) >= VILLAGE && farmSize(seasons) < VILLAGE) {
          villages++;
          lastVillage = index;
        }
      } else {
        idle[index]++;
        if (idle[index] === FARM_DECAY[1]) {
          emptied++;
          lastEmptied = index;
        }
        if (idle[index] === FARM_DECAY[2]) {
          fallen++;
          lastEmptied = index;
        }
      }
    });
    const name = FIELD_LANDS[field];
    if (villages) {
      report(
        villages > 1 ? "villages" : "village",
        ["farm", field, lastVillage],
        9 + villages,
        name,
        villages,
      );
    }
    if (returned) {
      report("returned", ["farm", field, 0], 6 + returned, name, returned);
    }
    if (fallen) {
      report("fallen", ["farm", field, lastEmptied], 5 + fallen, name, fallen);
    } else if (emptied) {
      report("emptied", ["farm", field, lastEmptied], 4 + emptied, name, emptied);
    }
  }
}

function canalsPassSeason(where, report) {
  const land = state.land;
  const before = Math.floor(land.ditches);
  const wetBefore = Math.floor(land.wet);
  if (where.canals) {
    land.ditches = Math.min(MOST_DITCHES, land.ditches + where.canals * 0.25);
    land.wet = Math.min(land.ditches, land.wet + where.canals);
  } else {
    land.wet = Math.max(0, land.wet - 0.25);
  }
  const dug = Math.floor(land.ditches) - before;
  if (dug) {
    report(dug > 1 ? "ditches" : "ditch", ["ditch", before], 5 + dug, dug);
  } else if (Math.floor(land.wet) < wetBefore) {
    report("silted", ["ditch", Math.floor(land.wet)], 3);
  }
}

function craftsPassSeason(where, report) {
  for (const place of CRAFTS) {
    const craft = state.land.crafts[place];
    const before = countPassed(CRAFT_GROWTH, craft.work);
    if (where[place]) {
      craft.work += where[place];
      craft.idle = 0;
      const grown = countPassed(CRAFT_GROWTH, craft.work);
      if (grown > before) {
        report(place, ["craft", place], 7 + grown, grown);
      }
    } else if (craft.work) {
      craft.idle++;
      if (craft.idle === 7 && before > 1) {
        report("leftAlone", ["craft", place], 4, place);
      }
    }
  }
}

// A temple keeps its village: the people who serve it move in.
export function templeAt(place) {
  return state.built.some((building) => building.at === place && building.type === "temple");
}

// The people who build a monument live beside it, and some stay when it is done.
function townsPassSeason(where, report) {
  const { towns } = state.land;
  const building = state.site
    ? state.site.at
    : state.built.length
      ? state.built[state.built.length - 1].at
      : "";
  if (where.site && building) {
    const town = (towns[building] ??= { work: 0, idle: 0 });
    if (!town.work) {
      report("masons", ["town", building], 6);
    }
    town.work += where.site;
    town.idle = 0;
  }
  for (const place in towns) {
    if (place !== building || !where.site) {
      towns[place].idle++;
      if (towns[place].idle === 6 && !templeAt(place)) {
        report("masonsGone", ["town", place], 3);
      }
    }
  }
}

function citiesPassSeason(report) {
  state.cities.forEach((city, index) => {
    const home = (state.land.cities[index] ??= freshCity(4));
    if (home.at !== city.at) {
      // The whole city moved to a new site and starts again there.
      home.at = city.at;
      home.size = home.most = 4;
      home.works = [];
      home.wall = 0;
      delete home.harm;
      delete home.stood;
    }
    const dry = state.river && state.river.i === index;
    const goal = city.dead
      ? 0
      : clamp((city.folk * 0.55 + city.bond * 0.45 - 28) * 1.15, 0, MOST_HOUSES) *
        (dry ? 0.5 : 1) *
        (city.stage === 2 ? 0.5 : 1);
    const before = home.size;
    home.size += clamp((goal - home.size) * 0.07, -2.5, 2);
    home.most = Math.max(home.most, home.size);
    greatCityPassesSeason(home);
    harmPassesSeason(home, city);
    const passed = (step) => before < step && home.size >= step;
    if (!city.dead) {
      if ([12, 24, 36].some(passed)) {
        report("cityGrows", ["city", index], 8 + home.size / 6, index, Math.round(home.size));
      } else if (home.most - home.size > 4 && Math.floor(before / 6) > Math.floor(home.size / 6)) {
        report("cityShrinks", ["city", index], 8, index);
      }
    }
    cityBuildsForItself(index, home, report);
  });
}

function rememberWork(where, season, alsoTell) {
  const news = [];
  const [before] = state.land.news;
  const report = (kind, at, weight, ...details) => {
    // Look somewhere else than last season, unless nothing else happened.
    const seen = before && before.at[0] === at[0] && before.at[1] === at[1];
    news.push({
      t: LAND_NEWS[kind](...details),
      at,
      w: seen ? weight / 2 : weight,
      bad: BAD_NEWS.includes(kind) ? 1 : 0,
    });
  };
  farmsPassSeason(where, season, report);
  canalsPassSeason(where, report);
  craftsPassSeason(where, report);
  townsPassSeason(where, report);
  citiesPassSeason(report);
  settlementsPassSeason(MOST_FARMS, report);
  desertPassesSeason(report);
  alsoTell?.(report);
  state.land.news = news.sort((one, other) => other.w - one.w).slice(0, 6);
}

export function landPassesSeason(where) {
  landMemory();
  rememberWork(where, state.season, growingTownsGrow);
}

export function countFarms() {
  let farms = 0;
  let villages = 0;
  for (const { age, idle } of Object.values(landMemory().farms)) {
    age.forEach((seasons, index) => {
      if (farmDecay(idle[index]) < 2) {
        farmSize(seasons) >= VILLAGE ? villages++ : farms++;
      }
    });
  }
  return { farms, villages };
}
