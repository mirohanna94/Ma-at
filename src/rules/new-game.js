// Setting up a new game.
import { clearLine } from "../audience/waiting-list.js";
import { citiesRemember } from "../events/city-stay.js";
import { beginMines, settleMines } from "../mines/mines.js";
import { SITE_BY_ID, SITES } from "../map/sites.js";
import { layOutPalace } from "../palace/store.js";
import { askWhatToBuild } from "./building.js";
import { addWeapons } from "./metals.js";
import { rollLand } from "./city-land.js";
import { rollNature } from "./sliders.js";
import { newDoctor } from "./doctor.js";
import { resetFactions } from "./factions.js";
import { newRoyalChild } from "./family.js";
import { addCousins } from "./kin.js";
import { askForOath, makeKing } from "./king.js";
import { pickName } from "./people-names.js";
import { randInt, random, rollTraits } from "./random.js";
import { freeSites, sitesTaken } from "./river.js";
import { rollFlood } from "./season.js";
import { freshState, setState, state } from "./state.js";
import { ROYAL_NAMES } from "../text/people.js";

// His father lives on for four to twelve years after the last lesson, so he is crowned at twenty-one to twenty-nine. The
// younger he is, the smaller his children are and the longer he rules, so that he gets to know them before he dies.
export const LAST_LESSON_AT = 17;
export const YEARS_TO_WAIT = [4, 12];
const FATHERS_WEAPONS = 2; // for as many hundreds of men, and not very sharp
const FIRST_CHILD_AT = 16;
const SEASONS_TO_LIVE = [21, 29]; // when he is crowned as early as he can be, and one fewer for each year after that

function setUpReign(saved, childhood) {
  const crownedAt = LAST_LESSON_AT + randInt(...YEARS_TO_WAIT);
  if (!saved) {
    for (const who of ["vizier", "eyes", "priest", "general", "governor", "queen"]) {
      state.pers[who] = rollNature();
    }
    newDoctor();
    state.scribe = {
      n: "Ankhu",
      age: randInt(50, 56),
      warm: 0,
      since: 1,
    };
  }
  state.king = makeKing(
    childhood?.name || pickName(ROYAL_NAMES.k),
    false,
    childhood?.traits || rollTraits(),
    crownedAt,
    "heir",
  );
  state.king.left = randInt(...SEASONS_TO_LIVE) - (crownedAt - LAST_LESSON_AT - YEARS_TO_WAIT[0]);
  state.king.knows = childhood?.knows;
  resetFactions();
  if (saved) {
    for (const key in state) {
      delete state[key];
    }
    Object.assign(state, saved);
    state.built.forEach((building) => {
      if (!building.at) {
        building.at = "x";
      }
    });
    for (const building of [...state.built, state.site].filter(Boolean)) {
      if (!SITE_BY_ID[building.at]) {
        const site =
          freeSites(building.type)[0] ||
          SITES.find((site2) => site2.k.includes("quay") && !sitesTaken().includes(site2.id)) ||
          SITES[0];
        building.at = site.id;
      }
    }
  } else {
    rollLand();
    const oldest = crownedAt - FIRST_CHILD_AT;
    state.kids = [
      newRoyalChild(state.king.tr, oldest, random() < 0.4),
      newRoyalChild(state.king.tr, Math.max(0, oldest - randInt(2, 5)), random() < 0.6),
    ];
    addCousins(3);
    layOutPalace();
    state.at.delta = 5;
    state.at.middle = 4;
    state.at.thebes = 4;
    state.at.ovens = 1;
    addWeapons(FATHERS_WEAPONS, 0.35);
    state.next = rollFlood();
    state.flood = "fair";
    beginMines();
    citiesRemember(state.king);
    askForOath();
    askWhatToBuild();
    const jobs = {
      delta: 0,
      middle: 0,
      thebes: 0,
      canals: 0,
      site: 0,
      quarry: 0,
      old: 0,
      barracks: 0,
      ovens: 0,
      vines: 0,
      mine: 0,
      copper: 0,
    };
    state.last[0] = {
      ...jobs,
      canals: 3,
      site: 5,
      quarry: 4,
      ovens: 2,
    };
    state.last[1] = state.last[2] = {
      ...jobs,
      delta: 5,
      middle: 4,
      thebes: 4,
      ovens: 1,
    };
  }
}

// `childhood` is { name, traits, knows }, if the player grew up first (childhood.js).
export function newGame(saved, childhood) {
  setState(freshState());
  clearLine();
  setUpReign(saved, childhood);
  settleMines();
}
