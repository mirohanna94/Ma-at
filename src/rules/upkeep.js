// Everything that has been put up wears away again unless somebody looks after it. `wear` goes from 0, when it's new, to 1,
// when it's a ruin. Things that are `kept` have people living beside them, who are paid in stone once a year and hold the
// wear where it is. Mending takes it all away. The great Osiris at Abydos is looked after in the same way.
// The statues that stand in the cities belong to the cities: a contented one looks after its own.
import { costOf } from "../map/sites.js";
import { CITY_SPOTS, SITE_SPOTS } from "../map/geography.js";
import { clamp } from "../lib/maths.js";
import { CITIES } from "../text/cities.js";
import { UPKEEP_NOTES } from "../text/upkeep.js";
import { wreckedCityMends } from "../guilds/city-walls.js";
import { CITY_WORK_NOTES } from "../guilds/city-walls-text.js";
import { note, shiftLoyalty } from "./chronicle.js";
import { randInt } from "./random.js";
import { state } from "./state.js";

// Seasons from new to ruin. A reign is about twenty.
const LASTS = { quay: 18, fort: 20, temple: 27, osiris: 27, obelisks: 32, pyramid: 40 };
const STATUE_LASTS = 30;
const STAGES = [0.25, 0.58, 1];
const RAIDED = { pyramid: STAGES[0], temple: STAGES[2] }; // the one is too big to break, and the other is where the gold is
const FLOOD_TAKES = 0.09; // a flood that comes too high, from what stands near the river
const NEAR_THE_RIVER = ["quay", "fort", "temple"];
export const KEEP_COSTS = 1; // stone a year
const WAYS_TO_FALL = 9999;
export const WAYS_TO_BREAK = 6; // how each of them looks is in src/art/broken-monuments.js
const MENDING = 0.6; // of what it took to build, for a complete ruin
const OSIRIS_COST = 16;
const CONTENT = 46;
const RAID_REACH = 9; // how far from a lost city the enemy goes looking for things to break
export const ABYDOS = CITIES.findIndex((city) => city.id === "abd");

const round = (number) => Math.round(number * 1000) / 1000;

// 0 whole, 1 worn, 2 crumbling, 3 ruined.
export const howWorn = (thing) => STAGES.filter((step) => (thing?.wear || 0) >= step).length;

// Missing in games saved before he could wear away.
export const osiris = () => (state.osiris ??= { wear: 0 });
export const osirisLooks = () => (state.osiris?.down ? "down" : howWorn(state.osiris));

// Which way he broke, and how worn he was when it happened. The seed is missing in saves from before he could break differently.
export const howOsirisFell = () => ({ seed: osiris().down?.seed ?? 1, worn: howWorn(osiris()) });

export const monuments = () => [...state.built, osiris()];

export const isInEnemyHands = (thing) => !thing.type && !!state.cities[ABYDOS].held;

export function mendingCost(thing) {
  const whole = thing.type ? costOf(thing) : OSIRIS_COST;
  return Math.max(1, Math.round(whole * MENDING * (thing.down ? 1 : thing.wear || 0)));
}
export const needsMending = (thing) => !!thing.down || howWorn(thing) > 0;
export const canMend = (thing) =>
  needsMending(thing) && !isInEnemyHands(thing) && state.stone >= mendingCost(thing);

export function mend(thing) {
  if (!canMend(thing)) {
    return false;
  }
  state.stone = Math.round((state.stone - mendingCost(thing)) * 10) / 10;
  const wasDown = thing.down;
  thing.wear = 0;
  delete thing.down;
  delete thing.torn;
  delete thing.foe;
  delete thing.enemy;
  delete thing.told;
  note(wasDown ? UPKEEP_NOTES.raised : UPKEEP_NOTES.mended(thing), "good");
  if (!thing.type || thing.type === "temple") {
    shiftLoyalty("priests", wasDown ? 8 : 3);
  }
  if (!thing.type) {
    const city = state.cities[ABYDOS];
    city.you = clamp(city.you + (wasDown ? 10 : 4), 0, 100);
  }
  return true;
}

export function keepPeopleAt(thing) {
  thing.kept = 1;
}
export function sendPeopleHome(thing) {
  delete thing.kept;
  delete thing.unpaid;
}

// Whether what it was built for still works.
export const stillServes = (building) => howWorn(building) < 3;

function wearAway(thing, floodedNow) {
  const before = howWorn(thing);
  const wet = floodedNow && NEAR_THE_RIVER.includes(thing.type) ? FLOOD_TAKES : 0;
  thing.wear = Math.min(1, round((thing.wear || 0) + 1 / LASTS[thing.type || "osiris"] + wet));
  const after = howWorn(thing);
  if (after > before && UPKEEP_NOTES.worse[after]) {
    note(UPKEEP_NOTES.worse[after](thing), "bad");
  }
  return after > before && after === 2;
}

// Gives back what began to crumble this season, so that somebody can come and say so.
export function monumentsPassSeason() {
  const flood = state.season === 0;
  const crumbling = [];
  for (const thing of monuments()) {
    if (thing.down || isInEnemyHands(thing)) {
      continue;
    }
    let lookedAfter = thing.kept;
    if (thing.kept && flood) {
      if (state.stone >= KEEP_COSTS) {
        state.stone = Math.round((state.stone - KEEP_COSTS) * 10) / 10;
        delete thing.unpaid;
      } else {
        thing.unpaid = 1;
        note(UPKEEP_NOTES.noStone(thing), "bad");
      }
    }
    lookedAfter = thing.kept && !thing.unpaid;
    if (!lookedAfter && wearAway(thing, flood && state.flood === "over")) {
      crumbling.push(thing);
    }
  }
  const sadToSee = monuments().filter(
    (thing) => (!thing.type || thing.type === "temple") && (thing.down || howWorn(thing) > 1),
  ).length;
  shiftLoyalty("priests", -0.5 * Math.min(3, sadToSee));
  return crumbling;
}

// The statues of a contented city are washed and mended by the people who live there. The others wear away.
export function cityStatuesPassSeason() {
  state.land?.cities.forEach((home, index) => {
    const city = state.cities[index];
    for (const work of home?.works ?? []) {
      if (work.list !== "statues") {
        continue;
      }
      const cared = !city.dead && !city.held && city.folk >= CONTENT;
      work.wear = round(clamp((work.wear || 0) + (cared ? -0.12 : 1 / STATUE_LASTS), 0, 1));
    }
    if (city.wrecked && !city.held && !city.dead && wreckedCityMends(index)) {
      note(CITY_WORK_NOTES.healed.replace("{city}", CITIES[index].n), "good");
    }
  });
}

export function isNearCity(building, index) {
  const { at } = state.cities[index];
  const x = at ? SITE_SPOTS[at].x : CITY_SPOTS[index].x;
  return Math.abs(SITE_SPOTS[building.at].x - x) < RAID_REACH;
}

// What an enemy does on the day they take a city: they wreck it, break up whatever the pharaoh built nearby, and pull
// down his statues. At Abydos they go for Osiris. `foe` is what people call them, and `enemy` is their key in invasion/enemies.js.
export function enemiesWreck(index, foe, enemy) {
  const city = state.cities[index];
  city.wrecked = 1;
  for (const building of state.built) {
    if (isNearCity(building, index)) {
      building.torn = randInt(1, WAYS_TO_BREAK);
      building.foe = foe;
      if (enemy) {
        building.enemy = enemy;
      }
      delete building.told;
      building.wear = Math.max(building.wear || 0, RAIDED[building.type] ?? STAGES[1]);
      delete building.kept;
      note(UPKEEP_NOTES.brokenInto(foe, building), "bad");
    }
  }
  for (const work of state.land?.cities[index]?.works ?? []) {
    if (work.kind === "pharaoh") {
      work.fallen ||= state.turn || 1;
    }
  }
  if (index === ABYDOS && !osiris().down) {
    Object.assign(osiris(), { down: { foe, turn: state.turn, seed: randInt(1, WAYS_TO_FALL) } });
    delete osiris().kept;
    note(UPKEEP_NOTES.pulledDown(foe), "bad");
  }
}
