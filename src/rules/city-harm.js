// What a raid, a revolt and hungry years do to a growing city, and how long it takes to come back.
// A raid burns in from the side the enemy came from. A revolt burns from the middle out. Hunger puts no fire to anything: the
// families on the edge leave first, and their empty houses stay behind until the sand has covered them.
import { landMemory } from "./land.js";
import { state } from "./state.js";
import { clamp } from "../lib/maths.js";

export const NORTH = -1;
export const SOUTH = 1;
export const DESERT = 0;
const COME_FROM = { coast: NORTH, kush: SOUTH, libya: DESERT };

const TAKEN = 0.6; // of the houses burn when a city falls
const RIOT = 0.12; // and when the crowd begins to burn things
const RIOT_SPREADS = 0.07; // more in every season that nobody calms them
const RIOT_MOST = 0.45;
const REBUILT_A_SEASON = 0.085;
const SCARS_FADE = 0.1;
const SAND_COVERS = 0.006; // of the size of the city, in a season

// { raid, revolt }, each { most, healed, scar, turn, size, side }: how much of the city burned and how big it was then, how much of that has been built again,
// from the middle out, and how black the walls still are after that.
const harmOf = (home) => (home.harm ??= {});
export const cityHarm = (index) => landMemory().cities[index]?.harm ?? {};

function burn(home, kind, share, side) {
  const harm = harmOf(home);
  const old = harm[kind];
  const left = old ? old.most * (1 - old.healed) : 0;
  harm[kind] = {
    most: Math.max(share, left),
    healed: 0,
    scar: 1,
    turn: state.turn,
    size: left ? old.size : (home.built ?? 0.3), // the same fire goes on where it was
    ...(side !== undefined && { side }),
  };
}

export function raidersBurn(index, foe, share = TAKEN) {
  burn(landMemory().cities[index], "raid", share, COME_FROM[foe] ?? DESERT);
}

/** The builders' guild can put a city up again faster than the people who live there. */
export function housesStandAgain(index, share) {
  const { raid } = cityHarm(index);
  if (raid && raid.turn !== state.turn) {
    raid.healed = Math.max(raid.healed, share);
  }
}

export function crowdBurns(index, share) {
  burn(landMemory().cities[index], "revolt", share);
}

export function harmPassesSeason(home, city) {
  // The empty houses: `stood` is how far they reach, and `built` how far people still live.
  home.stood = Math.max(home.built, (home.stood ?? home.built) - SAND_COVERS);
  const harm = harmOf(home);
  if (city.stage === 2) {
    const now = harm.revolt?.healed === 0 ? harm.revolt.most : 0;
    burn(home, "revolt", now ? Math.min(RIOT_MOST, now + RIOT_SPREADS) : RIOT);
  }
  for (const kind of ["raid", "revolt"]) {
    const one = harm[kind];
    if (!one || one.turn === state.turn || city.held || city.stage === 2) {
      continue; // nobody builds while the enemy or the crowd has the streets
    }
    if (one.healed < 1) {
      one.healed = clamp(one.healed + REBUILT_A_SEASON, 0, 1);
    } else {
      one.scar -= SCARS_FADE;
      if (one.scar <= 0) {
        delete harm[kind];
      }
    }
  }
}
