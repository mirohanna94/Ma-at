// What cities do by themselves when life in them is good: they put up buildings and statues, and a wider wall.
// Nobody orders it. Nothing here changes the numbers of the game: like the rest of src/rules/land.js, it's for the map.
import { hatesKing } from "./cities.js";
import { state } from "./state.js";
import { cityLots } from "../map/city-lots.js";
import { unevenness } from "../map/land-spots.js";
import { CITIES } from "../text/cities.js";

// How many houses have to stand outside the walls before a city builds, and how many more for each thing it has.
const FIRST_HOUSES = 7;
const HOUSES_EACH = 1.5;
const SEASONS_BETWEEN = 3;
const WALL_HOUSES = 15;
const PIECES_A_SEASON = 2;
const LOVED = 62;

// How much each city wants each building. Anything left out counts as 1.
const OWN_WISHES = {
  bub: { fireTower: 2.5, granary: 2, pool: 2 },
  mem: { masonsYard: 4, cityBarracks: 2, fireTower: 2 },
  her: { granary: 3, cityBarracks: 2 },
  hrm: { library: 5, school: 3 },
  wst: { library: 3, masonsYard: 2, pool: 2 },
  sai: { fireTower: 3, school: 2 },
  abd: { masonsYard: 2, library: 2, pool: 2 },
  edf: { cityBarracks: 4, archeryRange: 3 },
  ele: { masonsYard: 3, fireTower: 2, archeryRange: 2 },
};
const OWN_STATUES = {
  bub: ["lionGoddess", "namingStone"],
  mem: ["sphinx", "lionGoddess", "namingStone"],
  her: ["kneelingPharaoh", "sphinx", "namingStone"],
  hrm: ["scribeStatue", "namingStone"],
  wst: ["kneelingPharaoh", "sphinx", "scribeStatue", "namingStone"],
  sai: ["sphinx", "namingStone"],
  abd: ["namingStone", "sphinx"],
  edf: ["namingStone"],
  ele: ["kneelingPharaoh", "namingStone"],
};

// Different in every game, because it follows how the people are doing, but it doesn't use up the game's own dice.
const chance = (index, step) =>
  unevenness(state.turn * 0.73 + state.cities[index].folk * 0.31, index + step * 0.17);

function wishes(index, home, has) {
  const fellLately = home.fell !== undefined && state.turn - home.fell < 12;
  const list = {
    granary: 1.5 + (state.hungryYear ? 3 : 0),
    school: 2,
    library: has("school") ? 1.5 : 0,
    masonsYard: 1 + (state.site || state.built.length ? 1 : 0),
    cityBarracks: 0.6 + (state.training > 0.5 ? 1.5 : 0) + (fellLately ? 4 : 0),
    archeryRange: has("cityBarracks") ? 2 : 0,
    fireTower: 1,
    pool: state.cities[index].folk > 60 ? 1.2 : 0,
  };
  const own = OWN_WISHES[CITIES[index].id];
  return Object.keys(list)
    .filter((kind) => list[kind] && !has(kind))
    .map((kind, step) => ({ kind, want: list[kind] * (own[kind] ?? 1) * (0.4 + chance(index, step)) }))
    .sort((one, other) => other.want - one.want);
}

const freePlace = (works, lots, list) =>
  lots[list].findIndex((lot, place) => !works.some((work) => work.list === list && work.place === place));

function nextStatue(index, has) {
  const city = state.cities[index];
  if (city.you > LOVED && !has("pharaoh")) {
    return "pharaoh";
  }
  return OWN_STATUES[CITIES[index].id].find(
    (kind) => !has(kind) && (kind !== "scribeStatue" || has("library")),
  );
}

// A statue of the pharaoh lasts as long as the city can stand him. Older pharaohs are left in peace.
function judgeStatues(index, home, report) {
  const city = state.cities[index];
  for (const work of home.works) {
    if (work.kind !== "pharaoh" || work.reign !== state.reign) {
      continue;
    }
    if (!work.fallen && hatesKing(city)) {
      work.fallen = state.turn || 1;
      report("pharaohFallen", ["city", index], 13, index);
    } else if (work.fallen && city.you > LOVED) {
      work.fallen = 0;
      report("pharaohRaised", ["city", index], 11, index);
    }
  }
}

// People who can't stand the pharaoh stop working. The map shows them sitting in the road: src/movement/angry-city.js.
function judgeWork(index, home, report) {
  const city = state.cities[index];
  if (city.dead || city.held) {
    delete home.toolsDown;
  } else if (!home.toolsDown && hatesKing(city)) {
    home.toolsDown = 1;
    report("toolsDown", ["city", index], 14, index);
  } else if (home.toolsDown && !hatesKing(city)) {
    delete home.toolsDown;
    report("backToWork", ["city", index], 12, index);
  }
}

// What the pharaoh gives a city goes in front of what it put up for itself. Older gifts are left where they are, unless there's
// no room for anything else.
export function putUpStatue(index, kind, more) {
  const home = state.land.cities[index];
  home.works ??= [];
  const lots = cityLots(index, home.at);
  let place = freePlace(home.works, lots, "statues");
  if (place < 0) {
    const theirs = home.works.filter((work) => work.list === "statues");
    const makesWay = theirs.find((work) => !work.given && work.kind !== "pharaoh") ?? theirs[0];
    home.works = home.works.filter((work) => work !== makesWay);
    place = makesWay.place;
  }
  home.works.push({ kind, list: "statues", place, ...more });
}

function buildSomething(index, home, report) {
  const lots = cityLots(index, home.at);
  const has = (kind) =>
    home.works.some((work) => work.kind === kind && (kind !== "pharaoh" || work.reign === state.reign));
  const statue = nextStatue(index, has);
  const statuePlace = freePlace(home.works, lots, "statues");
  const buildingPlace = freePlace(home.works, lots, "buildings");
  const statues = home.works.filter((work) => work.list === "statues").length;
  const statueNow = statue && statuePlace >= 0 && (buildingPlace < 0 || statues * 2 < home.works.length);
  if (statueNow) {
    const work = { kind: statue, list: "statues", place: statuePlace };
    if (statue === "pharaoh") {
      Object.assign(work, { reign: state.reign, king: state.king.n });
      report("pharaohStatue", ["city", index], 12, index);
    } else {
      report("cityBuilds", ["city", index], 10, index, statue);
    }
    home.works.push(work);
    return true;
  }
  const [wish] = wishes(index, home, has);
  if (!wish || buildingPlace < 0) {
    return false;
  }
  home.works.push({ kind: wish.kind, list: "buildings", place: buildingPlace });
  report("cityBuilds", ["city", index], 10, index, wish.kind);
  return true;
}

function buildWall(index, home, report) {
  const pieces = cityLots(index, home.at).wall.length;
  const before = home.wall ?? 0;
  if (pieces < 8 || before >= pieces || (!before && home.size < WALL_HOUSES)) {
    return;
  }
  home.wall = Math.min(pieces, before + PIECES_A_SEASON);
  if (!before) {
    report("newWall", ["city", index], 11, index);
  } else if (home.wall === pieces) {
    report("wallDone", ["city", index], 10, index);
  }
}

// Called for every city at the end of a season. `home` is what the land remembers of it.
export function cityBuildsForItself(index, home, report) {
  const city = state.cities[index];
  home.works ??= [];
  judgeStatues(index, home, report);
  judgeWork(index, home, report);
  if (city.held) {
    home.fell = state.turn;
  }
  if (city.dead || city.held || city.stage || city.folk < 42) {
    return;
  }
  buildWall(index, home, report);
  home.rested = (home.rested ?? 0) + 1;
  const enough = home.size >= FIRST_HOUSES + home.works.length * HOUSES_EACH;
  if (
    enough &&
    home.rested >= SEASONS_BETWEEN &&
    chance(index, 9) < 0.5 &&
    buildSomething(index, home, report)
  ) {
    home.rested = 0;
  }
}
