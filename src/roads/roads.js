// The roads that a pharaoh has laid, and the canals. Only a builders' guild can lay a road. Anybody can dig a canal, but a
// guild is about five times as fast. There is one at a time, and the desert takes back one that nobody looks after. This file knows which roads there are and what each is worth, and imports as little as it can, because the
// mine, the border and the drawing all ask it. roads-season.js is what happens as a season ends, and scenes.js what people say.
import { crewOfGuild, guildPower, guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { expertsGoTo, jobAt, nobodyStaysForNothing, taskPower } from "../guilds/guild-tasks.js";
import { cuttingTakes } from "../canals/woods-in-the-way.js";
import { state } from "../rules/state.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { WOOD_ROADS } from "../map/far-woods.js";
import { TOWN_CANALS } from "../map/town-canal-lines.js";
import { roadHelps } from "../mines/mines.js";

// `each` is what the crews use up in a season, and `first` what it takes to begin. The seasons are for a full guild that has
// nothing else to do.
export const ROAD_KINDS = {
  desert: { seasons: 4, each: { stone: 1, grain: 2 }, first: {} },
  army: { seasons: 6, each: { stone: 2, grain: 2 }, first: {} },
  wood: { seasons: 3, each: { stone: 1, grain: 1 }, first: {} },
  canal: { seasons: 5, each: { grain: 3 }, first: {} },
  sphinx: { seasons: 9, each: { stone: 2, grain: 1 }, first: { gold: 3 } },
};
// `long` is how much work it is, next to others of its kind. `cities` are the ones a canal brings water to
// (src/canals/canals.js). `foe` is who comes that way (src/invasion/enemies.js), `city` whose god walks on it, and `from` the
// city that it begins in.
export const ROADS = {
  ...MINE_ROADS, // to any mine there could be. `to` is the mine, and `on` the one where the road before it ends
  mine: { ...MINE_ROADS.mine, from: 4 },
  ...WOOD_ROADS, // to any far wood there could be. `wood` is where it goes
  libya: { kind: "army", foe: "libya", from: 1 },
  kush: { kind: "army", foe: "kush", from: 8 },
  coast: { kind: "army", foe: "coast", from: 0 },
  thebes: { kind: "sphinx", city: 4 },
  abydos: { kind: "sphinx", city: 6 },
  arm: { kind: "canal", long: 1.6 },
  edfu: { kind: "canal" },
  wadi: { kind: "canal" },
  sais: { kind: "canal", long: 1.1 },
  memphis: { kind: "canal", long: 1.3 },
  karnak: { kind: "canal", long: 1.4 },
  // The old arm, dug further, so it has to be there first.
  fayum: { kind: "canal", long: 1.2, after: "arm" },
  // To a town that grew far from the river and has no water of its own (src/growing-towns/). `town` is its id.
  ...Object.fromEntries(
    Object.entries(TOWN_CANALS).map(([id, { town, long, after }]) => [
      id,
      { kind: "canal", long, after, town },
    ]),
  ),
};
export const ROAD_IDS = Object.keys(ROADS);
export const PAVED = 0.35; // of a sphinx road's work is the road itself, and the rest is the sphinxes
const BY_HAND = 0.2; // of what a full guild digs in a season, when farmers and villagers dig a canal without one
const BY_HAND_EATS = 1 / 3; // of the grain
const SLOWER_WITH_A_BUILDING = 0.6;
const CARVERS_NEEDED = 0.15; // of a full guild of artists
const TAKEN_SEASONS = 3; // to drag somebody else’s sphinxes here

// Missing in games saved before there were roads.
const look = () => state?.roads?.list || [];
export const roadStore = () => (state.roads ??= { list: [], now: null });
export const allRoads = look;
export const roadOf = (id) => look().find((road) => road.id === id);
export const kindOf = (road) => ROADS[road.id].kind;
export const isFinished = (road) => road.done >= 1;
// One job at a time: true while they're on a road or a canal.
export const buildersAreLaying = () => !!roadBeingLaid() && paceOf(roadBeingLaid()) > 0;
export const seasonsOf = ({ id, taken }) =>
  taken ? TAKEN_SEASONS : ROAD_KINDS[ROADS[id].kind].seasons * (ROADS[id].long ?? 1);

// The builders lay a road for a god and drag the stones in. Only carvers can turn those into sphinxes, where they stand.
export const carversAreReady = () => guildPower("artists") >= CARVERS_NEEDED;
export const isPaved = (road) => kindOf(road) === "sphinx" && road.done >= PAVED;
export const needsCarvers = (road) => isPaved(road) && !isFinished(road) && !road.taken && !carversAreReady();
export const roadBeingLaid = () => (state?.roads?.now ? roadOf(state.roads.now) : undefined);

// How much good a road does, from 0 to 1. Sand takes it away.
export function roadIsWorth(id) {
  const road = roadOf(id);
  return road && isFinished(road) ? 1 - road.sand : 0;
}

export const buildersGuild = () =>
  guildsOf("builders")
    .filter((guild) => isWholeGuild(guild) && !guild.closed && crewOfGuild(guild))
    .sort((one, other) => crewOfGuild(other).men - crewOfGuild(one).men)[0];

export const buildersLove = () => crewOfGuild(buildersGuild() || {})?.love ?? 0;
export const LOVED = 70;
export const DISLIKED = 38;

// People without a guild dig a canal themselves, and go on beside the guild when there is one.
export const paceOf = (road) => guildPace(road) + (kindOf(road) === "canal" ? BY_HAND : 0);

// How much of a full guild's work goes into the road. Those who were sent there do it, with whoever helps them, or else the ones
// who are at a building do a little beside that.
function guildPace(road) {
  const guild = buildersGuild();
  // A wall takes all of them, but people can be digging meanwhile.
  if (!guild || state.guilds?.cityWork) {
    return 0;
  }
  const love = buildersLove();
  const beside = crewOfGuild(guild).place === "site" ? SLOWER_WITH_A_BUILDING * guildPower("builders") : 0;
  return (
    (taskPower("works") || Math.min(1.2, beside)) *
    (love >= LOVED ? 1.2 : love < DISLIKED ? 0.6 : 1) *
    (needsCarvers(road) ? 0 : 1)
  );
}

// What the crews use up in a season and don't have now.
export const eachSeason = (road, withGuild = guildPace(road) > 0) => {
  const { each } = ROAD_KINDS[kindOf(road)];
  return withGuild || kindOf(road) !== "canal" ? each : { grain: each.grain * BY_HAND_EATS };
};
export const missingFor = (road) => {
  const each = eachSeason(road);
  return Object.keys(each).find((thing) => state[thing] < each[thing]);
};

// How much further a road will be when this season ends, if nothing changes.
export function nextShare(road) {
  if (isFinished(road) || missingFor(road)) {
    return 0;
  }
  const stopsAt = kindOf(road) !== "sphinx" || road.taken || carversAreReady() ? 1 : PAVED;
  return Math.max(
    0,
    Math.min(stopsAt - road.done, (paceOf(road) * (1 - cuttingTakes(road.id))) / seasonsOf(road)),
  );
}

// In seasons, if nothing changes, or null if nobody is working on it.
export function seasonsToGo(road) {
  const pace = paceOf(road);
  return pace ? Math.max(1, Math.ceil(((1 - road.done) * seasonsOf(road)) / pace)) : null;
}

export const buildersAreFree = () => !!buildersGuild() && !jobAt("works");
/** Whether the guild would do the work, if it began now. */
export const guildWouldDig = (road) => buildersAreFree() || guildPace(road) > 0;
/** How many seasons it takes from now, with the guild or without. */
export const seasonsWith = (road, guild) =>
  Math.max(1, Math.ceil(((1 - road.done) * seasonsOf(road)) / (guild ? 1 : BY_HAND)));
// A canal needs no guild, and only waits for whatever else is being dug or laid.
const somebodyIsFree = (id) =>
  ROADS[id].kind === "canal" ? !roadBeingLaid() && isReady(id) : buildersAreFree();
export const isReady = (id) => {
  const before = ROADS[id].after && roadOf(ROADS[id].after);
  return !ROADS[id].after || (!!before && isFinished(before));
};
export const canLay = (id) =>
  somebodyIsFree(id) &&
  !roadOf(id)?.going &&
  !(roadOf(id) && (isFinished(roadOf(id)) || needsCarvers(roadOf(id)))) &&
  Object.entries(ROAD_KINDS[ROADS[id].kind].first).every(
    ([thing, amount]) => roadOf(id) || state[thing] >= amount,
  );

export function layRoad(id) {
  if (!canLay(id)) {
    return null;
  }
  const store = roadStore();
  let road = roadOf(id);
  if (!road) {
    const { first } = ROAD_KINDS[ROADS[id].kind];
    for (const thing in first) {
      state[thing] -= first[thing];
    }
    road = { id, done: 0, sand: 0, begun: state.turn, reign: state.reign, king: state.king.n };
    if (kindOf(road) === "canal") {
      road.fields = 0;
    }
    store.list.push(road);
  }
  store.now = id;
  store.led = 1;
  expertsGoTo("works");
  delete road.waits;
  return road;
}

export function stopLaying() {
  roadStore().now = null;
  nobodyStaysForNothing();
}

// A row of sphinxes that somebody else paid for. They only have to be dragged here, and everybody who can read knows whose
// they were.
export function takeOldSphinxes(id) {
  const road = { id, done: 0, sand: 0, begun: state.turn, reign: state.reign, king: state.king.n, taken: 1 };
  roadStore().list.push(road);
  roadStore().now = id;
  roadStore().led = 1;
  expertsGoTo("works");
  return road;
}

// ---- What they do for you ----

const FEWER_DIE = 0.5;
const MORE_GOLD = 0.15; // what used to be lost with the donkeys on the way
const WITHOUT_A_ROAD = 0.5; // of the digging, because the rest of the time goes on carrying
/** How much of their time the people at a mine can dig. */
export const desertPace = (metal = "gold") => WITHOUT_A_ROAD + (1 - WITHOUT_A_ROAD) * roadHelps(metal);
export const desertRoadKills = () => 1 - FEWER_DIE * roadHelps("gold");
export const desertRoadBrings = (metal = "gold") => 1 + MORE_GOLD * roadHelps(metal);
