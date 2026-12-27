// What follows when an official turns out to be honest or not.
import { clamp } from "../lib/maths.js";
import { FACTION_OF } from "./factions.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";

export function honestyRipples(change) {
  state.candor = clamp(state.candor + change * 0.3, -0.6, 0.8);
  for (const who in state.pers) {
    const nature = state.pers[who];
    if (change > 0) {
      if (nature.honest > 0.5) {
        nature.honest = clamp(nature.honest + 0.15, 0, 1);
      } else if (nature.greed > 0.55) {
        const faction = FACTION_OF[who];
        if (faction) {
          state.fac[faction].amb = clamp(state.fac[faction].amb + 0.18, 0.5, 1.7);
        }
      }
    } else {
      nature.honest = clamp(nature.honest - (nature.honest > 0.5 ? 0.12 : 0.06), 0, 1);
      const faction = FACTION_OF[who];
      if (faction && nature.greed > 0.55) {
        state.fac[faction].amb = clamp(state.fac[faction].amb - 0.12, 0.5, 1.7);
      }
    }
  }
  for (const city of state.cities) {
    if (change > 0 && city.noble.greed > 0.5 && random() < 0.55) {
      city.hold = randInt(1, 2);
    } else if (change < 0) {
      city.hold = 0;
    }
  }
}
