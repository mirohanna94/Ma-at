// Setting up a new game.
import { citiesRemember } from "../events/city-stay.js";
import { SITE_BY_ID, SITES } from "../map/sites.js";
import { askWhatToBuild } from "./building.js";
import { rollNature } from "./characters.js";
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

// He is crowned at eighteen, so his children are small. He rules for longer than those who come after him, who are
// crowned later in life, so that the children are old enough to know before he dies.
const CROWNED_AT = 18;
const SEASONS_TO_LIVE = [24, 32];

function setUpReign(saved, childhood) {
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
    CROWNED_AT,
    "heir",
  );
  state.king.left = randInt(...SEASONS_TO_LIVE);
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
    state.kids = [
      newRoyalChild(state.king.tr, 2, random() < 0.4),
      newRoyalChild(state.king.tr, 0, random() < 0.6),
    ];
    addCousins(3);
    state.at.delta = 5;
    state.at.middle = 4;
    state.at.thebes = 4;
    state.at.ovens = 1;
    state.next = rollFlood();
    state.flood = "fair";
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
  setUpReign(saved, childhood);
}
