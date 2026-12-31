// How many people in a city love each god, what the pharaoh does to a god, and what happens when two gods have too many
// followers in one city. Cities never split. Their people get in each other's way, then they quarrel, and somebody has to
// come to the pharaoh about it.
import { note } from "../rules/chronicle.js";
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { EVERYWHERE, GOD_FACETS, GOD_OF_HOME, GODS } from "../text/god-facets.js";
import { BELIEF_NOTES } from "./beliefs-text.js";
import {
  belief,
  beliefDice,
  chooseSide,
  cityBelief,
  godName,
  godOfCity,
  isBanned,
  wrongGod,
} from "./belief-store.js";
import { cityTurns, faith, faithOf, THEBES } from "./faith.js";

export { isBanned } from "./belief-store.js";

const MANY = 24; // fewer than this, and nobody minds them
const PACE = 0.13;
const CALMS = 2.5; // each season, when there is nothing to quarrel about
const DIFFERENT = ["hathor", "bastet"]; // gods whom people dance for,
const SOLEMN = ["anubis", "osiris"]; // and gods of the dead, whose people want it quiet
const NEGLECTED = 16; // as in rules/temples.js
export const STEPS = [30, 60, 90]; // pushing in the market, somebody at the door, a fight in the street
const DRIFTS = 0.05; // how likely a season is to change what a city's people are like, by one notch

const living = (city) => !state.cities[city].dead && !state.cities[city].held;

// From 0 to 100. A god of whom nobody has heard there has none.
export function followersOf(god, cityIndex) {
  const { god: home, follow, came } = faithOf(cityIndex);
  if (GOD_OF_HOME[home] === god) {
    return follow;
  }
  if (came && GOD_OF_HOME[came.from] === god) {
    return came.share;
  }
  return cityBelief(cityIndex).also[god] || 0;
}

export function shiftFollowers(god, cityIndex, change) {
  const city = faithOf(cityIndex);
  if (GOD_OF_HOME[city.god] === god) {
    city.follow = clamp(city.follow + change, 0, 100);
  } else if (city.came && GOD_OF_HOME[city.came.from] === god) {
    city.came.share = clamp(city.came.share + change, 0, 100);
  } else {
    const { also } = cityBelief(cityIndex);
    also[god] = clamp((also[god] || 0) + change, 0, 100);
  }
}

// The god with most followers after the city's own.
export function rivalIn(cityIndex) {
  const own = godOfCity(cityIndex);
  return GODS.filter((god) => god !== own)
    .map((god) => ({ god, share: followersOf(god, cityIndex) }))
    .sort((one, other) => other.share - one.share)[0];
}

const farApart = (one, other) =>
  (DIFFERENT.includes(one) && SOLEMN.includes(other)) || (SOLEMN.includes(one) && DIFFERENT.includes(other));

export const quarrelStep = (cityIndex) =>
  STEPS.filter((step) => cityBelief(cityIndex).quarrel >= step).length;
export function calmQuarrel(cityIndex, change) {
  const city = cityBelief(cityIndex);
  city.quarrel = clamp(city.quarrel + change, 0, 100);
  if (city.quarrel < STEPS[0]) {
    delete city.refused;
  }
}

function quarrelGrows(cityIndex) {
  const { god, share } = rivalIn(cityIndex);
  const crowded = share - MANY;
  if (crowded <= 0) {
    calmQuarrel(cityIndex, -CALMS);
    return;
  }
  const own = godOfCity(cityIndex);
  const worse =
    (farApart(own, god) ? 1.7 : 1) *
    (state.hungryYear ? 1.6 : 1) *
    (state.cities[cityIndex].folk < 40 ? 1.4 : state.cities[cityIndex].folk > 62 ? 0.6 : 1);
  // Past the point where somebody comes about it, it takes years of looking away.
  const slower = cityBelief(cityIndex).quarrel >= STEPS[1] ? 0.3 : 1;
  calmQuarrel(cityIndex, (crowded * PACE * worse - 1) * slower);
  // It only comes to a fight in the street if the pharaoh was asked, and wouldn't do anything about it.
  if (!cityBelief(cityIndex).refused) {
    cityBelief(cityIndex).quarrel = Math.min(cityBelief(cityIndex).quarrel, STEPS[2] - 5);
  }
}

// ---- Banning a god

export function banGod(god) {
  const { banned } = belief();
  if (banned[god] !== undefined || god === "amun") {
    return;
  }
  banned[god] = state.turn || 1;
  wrongGod(god, 50);
  CITIES.forEach((place, index) => {
    if (!living(index)) {
      return;
    }
    const city = faithOf(index);
    if (city.came && GOD_OF_HOME[city.came.from] === god) {
      const share = city.came.share;
      city.came = null;
      cityBelief(index).also[god] = Math.round(share);
    }
    if (godOfCity(index) === god) {
      // They go on loving the god at home. The big temple is Amun's from now on.
      const kept = Math.round(city.follow * 0.7);
      city.came = { from: THEBES, share: 45, told: 2 };
      cityTurns(index);
      cityBelief(index).also[god] = kept;
      calmQuarrel(index, 25);
    }
  });
  note(BELIEF_NOTES.banned.replaceAll("{god}", godName(god)), "bad");
}

export function allowGod(god) {
  delete belief().banned[god];
  wrongGod(god, -35);
  note(BELIEF_NOTES.allowed.replaceAll("{god}", godName(god)), "good");
}

// ---- Each season

export function followingsPassSeason() {
  const store = belief();
  faith().cities.forEach((city, index) => {
    if (!living(index)) {
      return;
    }
    const own = cityBelief(index);
    const { cities } = state;
    if (own.of !== godOfCity(index)) {
      if (own.of && faithOf(index).god !== index && !isBanned(own.of)) {
        wrongGod(own.of, 8);
        own.also[own.of] = Math.max(own.also[own.of] || 0, 30); // his last followers
      }
      delete own.also[godOfCity(index)];
      chooseSide(index);
    }
    if (cities[index].god < NEGLECTED) {
      wrongGod(godOfCity(index), 3);
    }
    for (const god of Object.keys(own.also)) {
      const wanders =
        (beliefDice() - 0.5) * 3 + (EVERYWHERE.includes(god) ? (20 - own.also[god]) * 0.03 : -0.6);
      own.also[god] = clamp(own.also[god] + wanders, 0, 100);
      if (!own.also[god] && !EVERYWHERE.includes(god)) {
        delete own.also[god];
      }
    }
    quarrelGrows(index);
    peopleChange(own, cities[index]);
  });
  for (const god of Object.keys(store.wrong)) {
    store.wrong[god] = isBanned(god) ? store.wrong[god] : Math.max(0, store.wrong[god] - 1);
  }
}

// The way you rule changes what a city's people are like: a hungry, frightened city grows harsh and close.
function peopleChange(own, city) {
  if (beliefDice() >= DRIFTS) {
    return;
  }
  const notch = (slider, by) => (own.tr[slider] = clamp(own.tr[slider] + by, 0, 3));
  const [slider, by] =
    city.folk < 38
      ? [oneSlider([1, 3, 4]), 1]
      : city.folk > 62
        ? [oneSlider([1, 3, 4]), -1]
        : city.god < 25
          ? [2, 1]
          : city.god > 60
            ? [2, -1]
            : [0, 0];
  notch(slider, by);
  // Now and then that is enough for them to love another side of the same god.
  if (by && beliefDice() < 0.3) {
    chooseSide(CITIES.findIndex((place, index) => cityBelief(index) === own));
  }
}
const oneSlider = (list) => list[Math.floor(beliefDice() * list.length)];

// The old temple outside Thebes belonged to somebody too, and there is still a face on the wall.
export function oldTempleStripped(gangs) {
  const store = belief();
  wrongGod(store.old, 6 * gangs);
  if (!store.oldTold) {
    store.oldTold = 1;
    note(BELIEF_NOTES.oldTemple.replaceAll("{god}", godName(store.old)), "odd");
  }
}

// Gifts to a temple make up for some of it, wherever that god is worshipped.
export const godIsGiven = (cityIndex, amount) => wrongGod(godOfCity(cityIndex), -amount * 6);

// Which side of their god a city's people love, for the words and for how the city looks.
export function sideOfCity(cityIndex) {
  const own = cityBelief(cityIndex);
  if (own.of !== godOfCity(cityIndex)) {
    chooseSide(cityIndex);
  }
  return GOD_FACETS[own.of].sides[own.side];
}
export const whatTheyLove = (cityIndex) => sideOfCity(cityIndex).people;
