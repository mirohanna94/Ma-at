// The four factions (priests, army, governors, family): loyalty, plots and seizing the crown.
import { randInt, random } from "./random.js";
import { state } from "./state.js";

// The game goes on for as long as somebody can follow. How it could end is still to be designed.
export const REIGNS = Infinity;
export const FACTIONS = ["priests", "army", "gov", "family"];

export const FACTION_LEADER = {
  priests: "priest",
  army: "general",
  gov: "governor",
  family: "queen",
};

export const FACTION_OF = {
  priest: "priests",
  general: "army",
  governor: "gov",
  queen: "family",
};

export function resetFactions() {
  for (const faction of FACTIONS) {
    state.fac[faction] = {
      L: randInt(48, 72),
      amb: +(0.7 + random() * 0.75).toFixed(2),
      plot: 0,
      clue: 0,
      exposed: 0,
      seen: 0,
    };
  }
}

export function eachFaction(action) {
  return FACTIONS.forEach(action);
}
